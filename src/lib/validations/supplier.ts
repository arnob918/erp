import { z } from "zod";

// Supplier validation
export const createSupplierSchema = z.object({
  name: z.string().min(2, "Supplier name must be at least 2 characters"),
  companyName: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().min(8, "Phone number must be at least 8 characters"),
  altPhone: z.string().optional(),
  address: z.string().optional(),
  vatNumber: z.string().optional(),
  openingBalance: z.coerce.number().default(0),
  notes: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const updateSupplierSchema = createSupplierSchema.partial().extend({
  id: z.string().uuid(),
});

// Supplier Payment validation
export const createSupplierPaymentSchema = z.object({
  supplierId: z.string().uuid("Invalid supplier"),
  amount: z.coerce.number().positive("Amount must be positive"),
  paymentMethod: z.enum(["CASH", "BANK", "CHECK", "MOBILE"]),
  referenceNo: z.string().optional(),
  paymentDate: z.coerce.date(),
  notes: z.string().optional(),
});

// Type exports
export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
export type CreateSupplierPaymentInput = z.infer<typeof createSupplierPaymentSchema>;
