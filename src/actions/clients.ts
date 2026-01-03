"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { 
  createClientSchema, 
  updateClientSchema,
  createClientGroupSchema,
  type CreateClientInput,
  type UpdateClientInput,
} from "@/lib/validations";
import { revalidatePath } from "next/cache";
import type { ActionResponse, ClientWithGroup } from "@/types";
import { CODE_PREFIXES } from "@/lib/constants";

// ============================================
// CLIENT GROUP ACTIONS
// ============================================

export async function getClientGroups() {
  return db.clientGroup.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { clients: true },
      },
    },
  });
}

export async function createClientGroup(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    const rawData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string || undefined,
    };

    const validatedData = createClientGroupSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    await db.clientGroup.create({
      data: validatedData.data,
    });

    revalidatePath("/clients/groups");
    return { success: true, message: "Client group created successfully" };
  } catch (error) {
    console.error("Create client group error:", error);
    return { success: false, message: "Failed to create client group" };
  }
}

export async function deleteClientGroup(id: string): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    // Check if group has clients
    const group = await db.clientGroup.findUnique({
      where: { id },
      include: { _count: { select: { clients: true } } },
    });

    if (group?._count.clients && group._count.clients > 0) {
      return { success: false, message: "Cannot delete group with clients" };
    }

    await db.clientGroup.delete({ where: { id } });
    revalidatePath("/clients/groups");
    return { success: true, message: "Client group deleted successfully" };
  } catch (error) {
    console.error("Delete client group error:", error);
    return { success: false, message: "Failed to delete client group" };
  }
}

// ============================================
// CLIENT ACTIONS
// ============================================

async function generateClientCode(): Promise<string> {
  const lastClient = await db.client.findFirst({
    orderBy: { code: "desc" },
    select: { code: true },
  });

  if (!lastClient) {
    return `${CODE_PREFIXES.CLIENT}-0001`;
  }

  const lastNumber = parseInt(lastClient.code.split("-")[1], 10);
  const newNumber = (lastNumber + 1).toString().padStart(4, "0");
  return `${CODE_PREFIXES.CLIENT}-${newNumber}`;
}

export async function getClients(filters?: {
  groupId?: string;
  isActive?: boolean;
  search?: string;
}): Promise<ClientWithGroup[]> {
  const where: Record<string, unknown> = {};

  if (filters?.groupId) {
    where.groupId = filters.groupId;
  }
  if (filters?.isActive !== undefined) {
    where.isActive = filters.isActive;
  }
  if (filters?.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { code: { contains: filters.search, mode: "insensitive" } },
      { phone: { contains: filters.search } },
      { email: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const clients = await db.client.findMany({
    where,
    include: { group: true },
    orderBy: { createdAt: "desc" },
  });

  return clients as ClientWithGroup[];
}

export async function getClientById(id: string): Promise<ClientWithGroup | null> {
  const client = await db.client.findUnique({
    where: { id },
    include: { group: true },
  });
  return client as ClientWithGroup | null;
}

export async function createClient(formData: FormData): Promise<ActionResponse<ClientWithGroup>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    const rawData: CreateClientInput = {
      name: formData.get("name") as string,
      email: formData.get("email") as string || undefined,
      phone: formData.get("phone") as string,
      altPhone: formData.get("altPhone") as string || undefined,
      address: formData.get("address") as string || undefined,
      groupId: formData.get("groupId") as string || null,
      creditLimit: parseFloat(formData.get("creditLimit") as string) || 0,
      openingBalance: parseFloat(formData.get("openingBalance") as string) || 0,
      notes: formData.get("notes") as string || undefined,
      isActive: formData.get("isActive") !== "false",
    };

    const validatedData = createClientSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const code = await generateClientCode();

    const client = await db.client.create({
      data: {
        ...validatedData.data,
        code,
        currentBalance: validatedData.data.openingBalance || 0,
      },
      include: { group: true },
    });

    revalidatePath("/clients");
    return {
      success: true,
      message: "Client created successfully",
      data: client as ClientWithGroup,
    };
  } catch (error) {
    console.error("Create client error:", error);
    return { success: false, message: "Failed to create client" };
  }
}

export async function updateClient(formData: FormData): Promise<ActionResponse<ClientWithGroup>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    const id = formData.get("id") as string;

    const rawData: UpdateClientInput = {
      id,
      name: formData.get("name") as string || undefined,
      email: formData.get("email") as string || undefined,
      phone: formData.get("phone") as string || undefined,
      altPhone: formData.get("altPhone") as string || undefined,
      address: formData.get("address") as string || undefined,
      groupId: formData.get("groupId") as string || null,
      creditLimit: formData.has("creditLimit") ? parseFloat(formData.get("creditLimit") as string) : undefined,
      notes: formData.get("notes") as string || undefined,
      isActive: formData.has("isActive") ? formData.get("isActive") === "true" : undefined,
    };

    const validatedData = updateClientSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const { id: clientId, ...updateData } = validatedData.data;

    const client = await db.client.update({
      where: { id: clientId },
      data: updateData,
      include: { group: true },
    });

    revalidatePath("/clients");
    revalidatePath(`/clients/${clientId}`);
    return {
      success: true,
      message: "Client updated successfully",
      data: client as ClientWithGroup,
    };
  } catch (error) {
    console.error("Update client error:", error);
    return { success: false, message: "Failed to update client" };
  }
}

export async function deleteClient(id: string): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    // Check if client has invoices
    const client = await db.client.findUnique({
      where: { id },
      include: { _count: { select: { invoices: true } } },
    });

    if (client?._count.invoices && client._count.invoices > 0) {
      return { success: false, message: "Cannot delete client with invoices" };
    }

    await db.client.delete({ where: { id } });
    revalidatePath("/clients");
    return { success: true, message: "Client deleted successfully" };
  } catch (error) {
    console.error("Delete client error:", error);
    return { success: false, message: "Failed to delete client" };
  }
}

// Client Statement
export async function getClientStatement(clientId: string) {
  const client = await db.client.findUnique({
    where: { id: clientId },
    include: {
      invoices: {
        orderBy: { invoiceDate: "desc" },
        include: { items: { include: { product: true } } },
      },
      payments: {
        orderBy: { paymentDate: "desc" },
      },
      workOrders: {
        orderBy: { createdAt: "desc" },
      },
    },
  });
  return client;
}
