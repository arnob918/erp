"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { ActionResponse } from "@/types";
import { CODE_PREFIXES } from "@/lib/constants";
import { z } from "zod";

// ============================================
// PURCHASE ORDER ACTIONS
// ============================================

const createPOSchema = z.object({
  supplierId: z.string().min(1, "Supplier is required"),
  orderDate: z.date(),
  expectedDate: z.date().optional().nullable(),
  notes: z.string().optional(),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().min(1),
    unitPrice: z.number().min(0),
  })).min(1, "At least one item required"),
});

async function generatePONumber(): Promise<string> {
  const lastPO = await db.purchaseOrder.findFirst({
    orderBy: { poNumber: "desc" },
    select: { poNumber: true },
  });

  if (!lastPO) {
    return `${CODE_PREFIXES.PURCHASE_ORDER}-0001`;
  }

  const lastNumber = parseInt(lastPO.poNumber.split("-")[1], 10);
  const newNumber = (lastNumber + 1).toString().padStart(4, "0");
  return `${CODE_PREFIXES.PURCHASE_ORDER}-${newNumber}`;
}

export async function getPurchaseOrders(filters?: {
  supplierId?: string;
  status?: string;
}) {
  const where: Record<string, unknown> = {};

  if (filters?.supplierId) where.supplierId = filters.supplierId;
  if (filters?.status) where.status = filters.status;

  return db.purchaseOrder.findMany({
    where,
    include: { 
      supplier: true, 
      createdByUser: true,
      items: { include: { product: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getPurchaseOrderById(id: string) {
  return db.purchaseOrder.findUnique({
    where: { id },
    include: {
      supplier: true,
      items: { include: { product: true } },
      createdByUser: true,
    },
  });
}

export async function createPurchaseOrder(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const itemsJson = formData.get("items") as string;
    const items = JSON.parse(itemsJson);

    const rawData = {
      supplierId: formData.get("supplierId") as string,
      orderDate: new Date(formData.get("orderDate") as string),
      expectedDate: formData.get("expectedDelivery") 
        ? new Date(formData.get("expectedDelivery") as string) 
        : null,
      notes: formData.get("notes") as string || undefined,
      items,
    };

    const validatedData = createPOSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const poNumber = await generatePONumber();

    // Calculate totals
    let subtotal = 0;
    const processedItems = validatedData.data.items.map((item) => {
      const itemTotal = item.quantity * item.unitPrice;
      subtotal += itemTotal;
      return { ...item, total: itemTotal };
    });

    await db.purchaseOrder.create({
      data: {
        poNumber,
        supplierId: validatedData.data.supplierId,
        orderDate: validatedData.data.orderDate,
        expectedDate: validatedData.data.expectedDate,
        subtotal,
        total: subtotal, // No tax/discount for now
        status: "PENDING",
        notes: validatedData.data.notes,
        createdBy: currentUser.id,
        items: {
          create: processedItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            receivedQuantity: 0,
            total: item.total,
          })),
        },
      },
    });

    revalidatePath("/purchases");
    return { success: true, message: "Purchase order created successfully" };
  } catch (error) {
    console.error("Create PO error:", error);
    return { success: false, message: "Failed to create purchase order" };
  }
}

export async function updatePOStatus(id: string, status: string): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    await db.purchaseOrder.update({
      where: { id },
      data: { status: status as "PENDING" | "PARTIAL" | "RECEIVED" | "CANCELLED" },
    });

    revalidatePath("/purchases");
    return { success: true, message: "Status updated" };
  } catch (error) {
    console.error("Update PO status error:", error);
    return { success: false, message: "Failed to update status" };
  }
}

// ============================================
// EXPENSE ACTIONS
// ============================================

const createExpenseSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  amount: z.number().min(0.01, "Amount must be greater than 0"),
  expenseDate: z.date(),
  paymentMethod: z.enum(["CASH", "BANK", "CHECK", "MOBILE"]).optional(),
  referenceNo: z.string().optional(),
});

export async function getExpenseCategories() {
  return db.expenseCategory.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { expenses: true } } },
  });
}

export async function createExpenseCategory(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const name = formData.get("name") as string;
    const description = formData.get("description") as string || undefined;

    await db.expenseCategory.create({
      data: { name, description },
    });

    revalidatePath("/expenses");
    return { success: true, message: "Category created" };
  } catch (error) {
    console.error("Create expense category error:", error);
    return { success: false, message: "Failed to create category" };
  }
}

export async function getExpenses(filters?: {
  categoryId?: string;
  month?: string;
}) {
  const where: Record<string, unknown> = {};

  if (filters?.categoryId) where.categoryId = filters.categoryId;
  if (filters?.month) {
    const [year, month] = filters.month.split("-").map(Number);
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);
    where.expenseDate = { gte: startOfMonth, lte: endOfMonth };
  }

  return db.expense.findMany({
    where,
    include: { category: true, createdByUser: true },
    orderBy: { expenseDate: "desc" },
  });
}

export async function createExpense(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const paymentMethodRaw = formData.get("paymentMethod") as string;
    const paymentMethod = paymentMethodRaw && ["CASH", "BANK", "CHECK", "MOBILE"].includes(paymentMethodRaw) 
      ? paymentMethodRaw as "CASH" | "BANK" | "CHECK" | "MOBILE" 
      : undefined;

    const rawData = {
      categoryId: formData.get("categoryId") as string,
      title: formData.get("description") as string, // Using description as title
      description: formData.get("notes") as string || undefined,
      amount: parseFloat(formData.get("amount") as string),
      expenseDate: new Date(formData.get("expenseDate") as string),
      paymentMethod,
      referenceNo: formData.get("referenceNo") as string || undefined,
    };

    const validatedData = createExpenseSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    await db.expense.create({
      data: {
        categoryId: validatedData.data.categoryId,
        title: validatedData.data.title,
        description: validatedData.data.description,
        amount: validatedData.data.amount,
        expenseDate: validatedData.data.expenseDate,
        paymentMethod: validatedData.data.paymentMethod,
        referenceNo: validatedData.data.referenceNo,
        createdBy: currentUser.id,
      },
    });

    revalidatePath("/expenses");
    return { success: true, message: "Expense recorded successfully" };
  } catch (error) {
    console.error("Create expense error:", error);
    return { success: false, message: "Failed to record expense" };
  }
}
