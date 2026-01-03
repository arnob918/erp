import { z } from "zod";

// Category validation
export const createCategorySchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters"),
  description: z.string().optional(),
  parentId: z.string().uuid().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const updateCategorySchema = createCategorySchema.partial().extend({
  id: z.string().uuid(),
});

// Brand validation
export const createBrandSchema = z.object({
  name: z.string().min(2, "Brand name must be at least 2 characters"),
  logo: z.string().url().optional().or(z.literal("")),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const updateBrandSchema = createBrandSchema.partial().extend({
  id: z.string().uuid(),
});

// Product validation
export const createProductSchema = z.object({
  sku: z.string().min(2, "SKU must be at least 2 characters"),
  name: z.string().min(2, "Product name must be at least 2 characters"),
  model: z.string().optional(),
  categoryId: z.string().uuid("Invalid category"),
  brandId: z.string().uuid().optional().nullable(),
  description: z.string().optional(),
  unit: z.string().default("pcs"),
  costPrice: z.coerce.number().min(0, "Cost price must be non-negative"),
  sellingPrice: z.coerce.number().min(0, "Selling price must be non-negative"),
  alertQuantity: z.coerce.number().int().min(0).default(10),
  image: z.string().url().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema.partial().extend({
  id: z.string().uuid(),
});

// Product Receive validation
export const createProductReceiveSchema = z.object({
  supplierId: z.string().uuid("Invalid supplier"),
  purchaseOrderId: z.string().uuid().optional().nullable(),
  productId: z.string().uuid("Invalid product"),
  quantity: z.coerce.number().int().positive("Quantity must be positive"),
  unitCost: z.coerce.number().min(0, "Unit cost must be non-negative"),
  receiveDate: z.coerce.date(),
  notes: z.string().optional(),
});

// Type exports
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateBrandInput = z.infer<typeof createBrandSchema>;
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateProductReceiveInput = z.infer<typeof createProductReceiveSchema>;
