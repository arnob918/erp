import { z } from "zod";

// Client Group validation
export const createClientGroupSchema = z.object({
  name: z.string().min(2, "Group name must be at least 2 characters"),
  description: z.string().optional(),
});

export const updateClientGroupSchema = createClientGroupSchema.partial().extend({
  id: z.string().uuid(),
});

// Client validation
export const createClientSchema = z.object({
  name: z.string().min(2, "Client name must be at least 2 characters"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().min(8, "Phone number must be at least 8 characters"),
  altPhone: z.string().optional(),
  address: z.string().optional(),
  groupId: z.string().uuid().optional().nullable(),
  creditLimit: z.coerce.number().min(0).default(0),
  openingBalance: z.coerce.number().default(0),
  notes: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const updateClientSchema = createClientSchema.partial().extend({
  id: z.string().uuid(),
});

// Type exports
export type CreateClientGroupInput = z.infer<typeof createClientGroupSchema>;
export type UpdateClientGroupInput = z.infer<typeof updateClientGroupSchema>;
export type CreateClientInput = z.infer<typeof createClientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;
