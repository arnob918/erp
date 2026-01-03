"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { 
  createSupplierSchema, 
  updateSupplierSchema,
  createSupplierPaymentSchema,
} from "@/lib/validations";
import { revalidatePath } from "next/cache";
import type { ActionResponse } from "@/types";
import { CODE_PREFIXES } from "@/lib/constants";
import type { Supplier, SupplierPayment } from "@/generated/prisma";

// ============================================
// SUPPLIER ACTIONS
// ============================================

async function generateSupplierCode(): Promise<string> {
  const lastSupplier = await db.supplier.findFirst({
    orderBy: { code: "desc" },
    select: { code: true },
  });

  if (!lastSupplier) {
    return `${CODE_PREFIXES.SUPPLIER}-0001`;
  }

  const lastNumber = parseInt(lastSupplier.code.split("-")[1], 10);
  const newNumber = (lastNumber + 1).toString().padStart(4, "0");
  return `${CODE_PREFIXES.SUPPLIER}-${newNumber}`;
}

export async function getSuppliers(filters?: {
  isActive?: boolean;
  search?: string;
}): Promise<Supplier[]> {
  const where: Record<string, unknown> = {};

  if (filters?.isActive !== undefined) {
    where.isActive = filters.isActive;
  }
  if (filters?.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { code: { contains: filters.search, mode: "insensitive" } },
      { companyName: { contains: filters.search, mode: "insensitive" } },
      { phone: { contains: filters.search } },
    ];
  }

  return db.supplier.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

export async function getSupplierById(id: string): Promise<Supplier | null> {
  return db.supplier.findUnique({ where: { id } });
}

export async function createSupplier(formData: FormData): Promise<ActionResponse<Supplier>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    const rawData = {
      name: formData.get("name") as string,
      companyName: formData.get("companyName") as string || undefined,
      email: formData.get("email") as string || undefined,
      phone: formData.get("phone") as string,
      altPhone: formData.get("altPhone") as string || undefined,
      address: formData.get("address") as string || undefined,
      vatNumber: formData.get("vatNumber") as string || undefined,
      openingBalance: parseFloat(formData.get("openingBalance") as string) || 0,
      notes: formData.get("notes") as string || undefined,
      isActive: formData.get("isActive") !== "false",
    };

    const validatedData = createSupplierSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const code = await generateSupplierCode();

    const supplier = await db.supplier.create({
      data: {
        ...validatedData.data,
        code,
        currentBalance: validatedData.data.openingBalance || 0,
      },
    });

    revalidatePath("/suppliers");
    return { success: true, message: "Supplier created successfully", data: supplier };
  } catch (error) {
    console.error("Create supplier error:", error);
    return { success: false, message: "Failed to create supplier" };
  }
}

export async function updateSupplier(formData: FormData): Promise<ActionResponse<Supplier>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    const id = formData.get("id") as string;

    const rawData = {
      id,
      name: formData.get("name") as string || undefined,
      companyName: formData.get("companyName") as string || undefined,
      email: formData.get("email") as string || undefined,
      phone: formData.get("phone") as string || undefined,
      altPhone: formData.get("altPhone") as string || undefined,
      address: formData.get("address") as string || undefined,
      vatNumber: formData.get("vatNumber") as string || undefined,
      notes: formData.get("notes") as string || undefined,
      isActive: formData.has("isActive") ? formData.get("isActive") === "true" : undefined,
    };

    const validatedData = updateSupplierSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const { id: supplierId, ...updateData } = validatedData.data;

    const supplier = await db.supplier.update({
      where: { id: supplierId },
      data: updateData,
    });

    revalidatePath("/suppliers");
    revalidatePath(`/suppliers/${supplierId}`);
    return { success: true, message: "Supplier updated successfully", data: supplier };
  } catch (error) {
    console.error("Update supplier error:", error);
    return { success: false, message: "Failed to update supplier" };
  }
}

export async function deleteSupplier(id: string): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    const supplier = await db.supplier.findUnique({
      where: { id },
      include: { _count: { select: { purchaseOrders: true } } },
    });

    if (supplier?._count.purchaseOrders && supplier._count.purchaseOrders > 0) {
      return { success: false, message: "Cannot delete supplier with purchase orders" };
    }

    await db.supplier.delete({ where: { id } });
    revalidatePath("/suppliers");
    return { success: true, message: "Supplier deleted successfully" };
  } catch (error) {
    console.error("Delete supplier error:", error);
    return { success: false, message: "Failed to delete supplier" };
  }
}

// ============================================
// SUPPLIER PAYMENT ACTIONS
// ============================================

export async function getSupplierPayments(supplierId?: string): Promise<SupplierPayment[]> {
  const where = supplierId ? { supplierId } : {};
  return db.supplierPayment.findMany({
    where,
    include: { supplier: true, createdByUser: true },
    orderBy: { paymentDate: "desc" },
  });
}

export async function createSupplierPayment(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    const rawData = {
      supplierId: formData.get("supplierId") as string,
      amount: parseFloat(formData.get("amount") as string),
      paymentMethod: formData.get("paymentMethod") as string,
      referenceNo: formData.get("referenceNo") as string || undefined,
      paymentDate: new Date(formData.get("paymentDate") as string),
      notes: formData.get("notes") as string || undefined,
    };

    const validatedData = createSupplierPaymentSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    // Create payment and update supplier balance
    await db.$transaction(async (tx) => {
      await tx.supplierPayment.create({
        data: {
          ...validatedData.data,
          createdBy: currentUser.id,
        },
      });

      await tx.supplier.update({
        where: { id: validatedData.data.supplierId },
        data: {
          currentBalance: {
            decrement: validatedData.data.amount,
          },
        },
      });
    });

    revalidatePath("/suppliers");
    revalidatePath(`/suppliers/${rawData.supplierId}/statement`);
    return { success: true, message: "Payment recorded successfully" };
  } catch (error) {
    console.error("Create supplier payment error:", error);
    return { success: false, message: "Failed to record payment" };
  }
}

// Get supplier statement
export async function getSupplierStatement(supplierId: string) {
  const supplier = await db.supplier.findUnique({
    where: { id: supplierId },
    include: {
      payments: {
        orderBy: { paymentDate: "desc" },
        include: { createdByUser: true },
      },
      purchaseOrders: {
        orderBy: { orderDate: "desc" },
        include: { items: { include: { product: true } } },
      },
      productReceives: {
        orderBy: { receiveDate: "desc" },
        include: { product: true },
      },
    },
  });
  return supplier;
}
