import { z } from "zod";

// Invoice Item validation
const invoiceItemSchema = z.object({
  productId: z.string().uuid("Invalid product"),
  quantity: z.coerce.number().int().positive("Quantity must be positive"),
  unitPrice: z.coerce.number().min(0, "Unit price must be non-negative"),
  discount: z.coerce.number().min(0).default(0),
});

// Invoice validation
export const createInvoiceSchema = z.object({
  clientId: z.string().uuid("Invalid client"),
  invoiceDate: z.coerce.date(),
  dueDate: z.coerce.date().optional().nullable(),
  saleType: z.enum(["CASH", "CREDIT"]),
  tax: z.coerce.number().min(0).default(0),
  discount: z.coerce.number().min(0).default(0),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
});

export const updateInvoiceSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["PAID", "ONGOING", "DUE", "CANCELLED"]).optional(),
  dueDate: z.coerce.date().optional().nullable(),
  notes: z.string().optional(),
});

// Payment validation
export const createPaymentSchema = z.object({
  invoiceId: z.string().uuid().optional().nullable(),
  clientId: z.string().uuid("Invalid client"),
  amount: z.coerce.number().positive("Amount must be positive"),
  paymentMethod: z.enum(["CASH", "BANK", "CHECK", "MOBILE"]),
  referenceNo: z.string().optional(),
  paymentDate: z.coerce.date(),
  notes: z.string().optional(),
});

// Type exports
export type InvoiceItemInput = z.infer<typeof invoiceItemSchema>;
export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;
export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>;
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
