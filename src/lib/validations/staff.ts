import { z } from "zod";

// Department validation
export const createDepartmentSchema = z.object({
  name: z.string().min(2, "Department name must be at least 2 characters"),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const updateDepartmentSchema = createDepartmentSchema.partial().extend({
  id: z.string().uuid(),
});

// Designation validation
export const createDesignationSchema = z.object({
  name: z.string().min(2, "Designation name must be at least 2 characters"),
  departmentId: z.string().uuid("Invalid department"),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const updateDesignationSchema = createDesignationSchema.partial().extend({
  id: z.string().uuid(),
});

// Staff validation
export const createStaffSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().min(8, "Phone number must be at least 8 characters"),
  address: z.string().optional(),
  departmentId: z.string().uuid("Invalid department"),
  designationId: z.string().uuid("Invalid designation"),
  joiningDate: z.coerce.date(),
  salary: z.coerce.number().min(0, "Salary must be non-negative"),
  status: z.enum(["ACTIVE", "ON_LEAVE", "TERMINATED"]).default("ACTIVE"),
  photo: z.string().url().optional().or(z.literal("")),
  emergencyContact: z.string().optional(),
});

export const updateStaffSchema = createStaffSchema.partial().extend({
  id: z.string().uuid(),
});

// Attendance validation
export const createAttendanceSchema = z.object({
  staffId: z.string().uuid("Invalid staff"),
  date: z.coerce.date(),
  checkIn: z.string().optional(), // Time string HH:mm
  checkOut: z.string().optional(),
  status: z.enum(["PRESENT", "ABSENT", "LATE", "HALF_DAY", "LEAVE"]),
  notes: z.string().optional(),
});

// Staff Payment validation
export const createStaffPaymentSchema = z.object({
  staffId: z.string().uuid("Invalid staff"),
  amount: z.coerce.number().positive("Amount must be positive"),
  paymentType: z.enum(["SALARY", "BONUS", "ADVANCE", "DEDUCTION"]),
  paymentMonth: z.string().regex(/^\d{4}-\d{2}$/, "Invalid month format (YYYY-MM)").optional(),
  paymentDate: z.coerce.date(),
  paymentMethod: z.enum(["CASH", "BANK"]).optional(),
  referenceNo: z.string().optional(),
  notes: z.string().optional(),
});

// Type exports
export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;
export type CreateDesignationInput = z.infer<typeof createDesignationSchema>;
export type UpdateDesignationInput = z.infer<typeof updateDesignationSchema>;
export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
export type CreateAttendanceInput = z.infer<typeof createAttendanceSchema>;
export type CreateStaffPaymentInput = z.infer<typeof createStaffPaymentSchema>;
