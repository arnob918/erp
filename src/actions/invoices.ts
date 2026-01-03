"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createInvoiceSchema, createPaymentSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import type { ActionResponse, InvoiceWithRelations } from "@/types";
import { CODE_PREFIXES } from "@/lib/constants";
import type { Invoice, Payment } from "@/generated/prisma";

// ============================================
// INVOICE ACTIONS
// ============================================

async function generateInvoiceNo(): Promise<string> {
  const lastInvoice = await db.invoice.findFirst({
    orderBy: { invoiceNo: "desc" },
    select: { invoiceNo: true },
  });

  if (!lastInvoice) {
    return `${CODE_PREFIXES.INVOICE}-0001`;
  }

  const lastNumber = parseInt(lastInvoice.invoiceNo.split("-")[1], 10);
  const newNumber = (lastNumber + 1).toString().padStart(4, "0");
  return `${CODE_PREFIXES.INVOICE}-${newNumber}`;
}

export async function getInvoices(filters?: {
  clientId?: string;
  status?: string;
  saleType?: string;
  search?: string;
}) {
  const where: Record<string, unknown> = {};

  if (filters?.clientId) where.clientId = filters.clientId;
  if (filters?.status) where.status = filters.status;
  if (filters?.saleType) where.saleType = filters.saleType;
  if (filters?.search) {
    where.OR = [
      { invoiceNo: { contains: filters.search, mode: "insensitive" } },
      { client: { name: { contains: filters.search, mode: "insensitive" } } },
    ];
  }

  return db.invoice.findMany({
    where,
    include: { client: true, createdByUser: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getInvoiceById(id: string): Promise<InvoiceWithRelations | null> {
  const invoice = await db.invoice.findUnique({
    where: { id },
    include: {
      client: true,
      items: { include: { product: true } },
      payments: true,
      createdByUser: true,
    },
  });
  return invoice as InvoiceWithRelations | null;
}

export async function createInvoice(formData: FormData): Promise<ActionResponse<Invoice>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const itemsJson = formData.get("items") as string;
    const items = JSON.parse(itemsJson);

    const rawData = {
      clientId: formData.get("clientId") as string,
      invoiceDate: new Date(formData.get("invoiceDate") as string),
      dueDate: formData.get("dueDate") ? new Date(formData.get("dueDate") as string) : null,
      saleType: formData.get("saleType") as "CASH" | "CREDIT",
      tax: parseFloat(formData.get("tax") as string) || 0,
      discount: parseFloat(formData.get("discount") as string) || 0,
      notes: formData.get("notes") as string || undefined,
      items,
    };

    const validatedData = createInvoiceSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const invoiceNo = await generateInvoiceNo();
    
    // Calculate totals
    let subtotal = 0;
    const processedItems = validatedData.data.items.map((item) => {
      const total = item.quantity * item.unitPrice - (item.discount || 0);
      subtotal += total;
      return { ...item, total };
    });

    const total = subtotal + validatedData.data.tax - validatedData.data.discount;
    const paidAmount = validatedData.data.saleType === "CASH" ? total : 0;
    const dueAmount = total - paidAmount;
    const status = paidAmount >= total ? "PAID" : (dueAmount > 0 ? "DUE" : "ONGOING");

    const invoice = await db.$transaction(async (tx) => {
      // Create invoice
      const inv = await tx.invoice.create({
        data: {
          invoiceNo,
          clientId: validatedData.data.clientId,
          invoiceDate: validatedData.data.invoiceDate,
          dueDate: validatedData.data.dueDate,
          saleType: validatedData.data.saleType,
          subtotal,
          tax: validatedData.data.tax,
          discount: validatedData.data.discount,
          total,
          paidAmount,
          dueAmount,
          status,
          notes: validatedData.data.notes,
          createdBy: currentUser.id,
          items: {
            create: processedItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              discount: item.discount || 0,
              total: item.total,
            })),
          },
        },
      });

      // Update stock for each item
      for (const item of processedItems) {
        await tx.stock.update({
          where: { productId: item.productId },
          data: {
            quantity: { decrement: item.quantity },
          },
        });
      }

      // Update client balance
      await tx.client.update({
        where: { id: validatedData.data.clientId },
        data: {
          currentBalance: { increment: dueAmount },
        },
      });

      return inv;
    });

    revalidatePath("/invoices");
    revalidatePath("/stock");
    return { success: true, message: "Invoice created successfully", data: invoice };
  } catch (error) {
    console.error("Create invoice error:", error);
    return { success: false, message: "Failed to create invoice" };
  }
}

export async function updateInvoiceStatus(id: string, status: string): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    await db.invoice.update({
      where: { id },
      data: { status: status as "PAID" | "ONGOING" | "DUE" | "CANCELLED" },
    });

    revalidatePath("/invoices");
    revalidatePath(`/invoices/${id}`);
    return { success: true, message: "Invoice status updated" };
  } catch (error) {
    console.error("Update invoice status error:", error);
    return { success: false, message: "Failed to update status" };
  }
}

// ============================================
// PAYMENT ACTIONS
// ============================================

export async function getPayments(clientId?: string): Promise<Payment[]> {
  const where = clientId ? { clientId } : {};
  return db.payment.findMany({
    where,
    include: { client: true, invoice: true, receivedByUser: true },
    orderBy: { paymentDate: "desc" },
  });
}

export async function createPayment(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const rawData = {
      invoiceId: formData.get("invoiceId") as string || null,
      clientId: formData.get("clientId") as string,
      amount: parseFloat(formData.get("amount") as string),
      paymentMethod: formData.get("paymentMethod") as string,
      referenceNo: formData.get("referenceNo") as string || undefined,
      paymentDate: new Date(formData.get("paymentDate") as string),
      notes: formData.get("notes") as string || undefined,
    };

    const validatedData = createPaymentSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    await db.$transaction(async (tx) => {
      // Create payment
      await tx.payment.create({
        data: {
          ...validatedData.data,
          receivedBy: currentUser.id,
        },
      });

      // Update invoice if linked
      if (validatedData.data.invoiceId) {
        const invoice = await tx.invoice.findUnique({
          where: { id: validatedData.data.invoiceId },
        });

        if (invoice) {
          const newPaidAmount = invoice.paidAmount.toNumber() + validatedData.data.amount;
          const newDueAmount = invoice.total.toNumber() - newPaidAmount;
          const newStatus = newDueAmount <= 0 ? "PAID" : "DUE";

          await tx.invoice.update({
            where: { id: validatedData.data.invoiceId },
            data: {
              paidAmount: newPaidAmount,
              dueAmount: Math.max(0, newDueAmount),
              status: newStatus,
            },
          });
        }
      }

      // Update client balance
      await tx.client.update({
        where: { id: validatedData.data.clientId },
        data: {
          currentBalance: { decrement: validatedData.data.amount },
        },
      });
    });

    revalidatePath("/invoices");
    revalidatePath("/clients");
    return { success: true, message: "Payment recorded successfully" };
  } catch (error) {
    console.error("Create payment error:", error);
    return { success: false, message: "Failed to record payment" };
  }
}
