"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { 
  createDepartmentSchema,
  createDesignationSchema,
  createStaffSchema,
  updateStaffSchema,
  createAttendanceSchema,
  createStaffPaymentSchema,
} from "@/lib/validations";
import { revalidatePath } from "next/cache";
import type { ActionResponse, StaffWithRelations } from "@/types";
import { CODE_PREFIXES } from "@/lib/constants";
import type { Department, Designation, Staff, Attendance, StaffPayment } from "@/generated/prisma";

// ============================================
// DEPARTMENT ACTIONS
// ============================================

export async function getDepartments(): Promise<Department[]> {
  return db.department.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { staff: true, designations: true } },
    },
  });
}

export async function createDepartment(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const rawData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string || undefined,
      isActive: formData.get("isActive") !== "false",
    };

    const validatedData = createDepartmentSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    await db.department.create({ data: validatedData.data });
    revalidatePath("/staff/departments");
    return { success: true, message: "Department created successfully" };
  } catch (error) {
    console.error("Create department error:", error);
    return { success: false, message: "Failed to create department" };
  }
}

export async function deleteDepartment(id: string): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const dept = await db.department.findUnique({
      where: { id },
      include: { _count: { select: { staff: true } } },
    });

    if (dept?._count.staff && dept._count.staff > 0) {
      return { success: false, message: "Cannot delete department with staff" };
    }

    await db.department.delete({ where: { id } });
    revalidatePath("/staff/departments");
    return { success: true, message: "Department deleted successfully" };
  } catch (error) {
    console.error("Delete department error:", error);
    return { success: false, message: "Failed to delete department" };
  }
}

// ============================================
// DESIGNATION ACTIONS
// ============================================

export async function getDesignations(departmentId?: string) {
  const where = departmentId ? { departmentId } : {};
  return db.designation.findMany({
    where,
    include: { department: true, _count: { select: { staff: true } } },
    orderBy: { name: "asc" },
  });
}

export async function createDesignation(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const rawData = {
      name: formData.get("name") as string,
      departmentId: formData.get("departmentId") as string,
      description: formData.get("description") as string || undefined,
      isActive: formData.get("isActive") !== "false",
    };

    const validatedData = createDesignationSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    await db.designation.create({ data: validatedData.data });
    revalidatePath("/staff/departments");
    return { success: true, message: "Designation created successfully" };
  } catch (error) {
    console.error("Create designation error:", error);
    return { success: false, message: "Failed to create designation" };
  }
}

// ============================================
// STAFF ACTIONS
// ============================================

async function generateEmployeeId(): Promise<string> {
  const lastStaff = await db.staff.findFirst({
    orderBy: { employeeId: "desc" },
    select: { employeeId: true },
  });

  if (!lastStaff) {
    return `${CODE_PREFIXES.EMPLOYEE}-0001`;
  }

  const lastNumber = parseInt(lastStaff.employeeId.split("-")[1], 10);
  const newNumber = (lastNumber + 1).toString().padStart(4, "0");
  return `${CODE_PREFIXES.EMPLOYEE}-${newNumber}`;
}

export async function getStaff(filters?: {
  departmentId?: string;
  status?: string;
  search?: string;
}): Promise<StaffWithRelations[]> {
  const where: Record<string, unknown> = {};

  if (filters?.departmentId) where.departmentId = filters.departmentId;
  if (filters?.status) where.status = filters.status;
  if (filters?.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { employeeId: { contains: filters.search, mode: "insensitive" } },
      { phone: { contains: filters.search } },
    ];
  }

  const staff = await db.staff.findMany({
    where,
    include: { department: true, designation: true },
    orderBy: { createdAt: "desc" },
  });

  return staff as StaffWithRelations[];
}

export async function getStaffById(id: string): Promise<StaffWithRelations | null> {
  const staff = await db.staff.findUnique({
    where: { id },
    include: { department: true, designation: true },
  });
  return staff as StaffWithRelations | null;
}

export async function createStaff(formData: FormData): Promise<ActionResponse<Staff>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const rawData = {
      name: formData.get("name") as string,
      email: formData.get("email") as string || undefined,
      phone: formData.get("phone") as string,
      address: formData.get("address") as string || undefined,
      departmentId: formData.get("departmentId") as string,
      designationId: formData.get("designationId") as string,
      joiningDate: new Date(formData.get("joiningDate") as string),
      salary: parseFloat(formData.get("salary") as string),
      status: (formData.get("status") as string) || "ACTIVE",
      photo: formData.get("photo") as string || undefined,
      emergencyContact: formData.get("emergencyContact") as string || undefined,
    };

    const validatedData = createStaffSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const employeeId = await generateEmployeeId();

    const staff = await db.staff.create({
      data: {
        ...validatedData.data,
        employeeId,
      },
    });

    revalidatePath("/staff");
    return { success: true, message: "Staff created successfully", data: staff };
  } catch (error) {
    console.error("Create staff error:", error);
    return { success: false, message: "Failed to create staff" };
  }
}

export async function updateStaff(formData: FormData): Promise<ActionResponse<Staff>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const id = formData.get("id") as string;
    const rawData = {
      id,
      name: formData.get("name") as string || undefined,
      email: formData.get("email") as string || undefined,
      phone: formData.get("phone") as string || undefined,
      address: formData.get("address") as string || undefined,
      departmentId: formData.get("departmentId") as string || undefined,
      designationId: formData.get("designationId") as string || undefined,
      salary: formData.has("salary") ? parseFloat(formData.get("salary") as string) : undefined,
      status: formData.get("status") as string || undefined,
      emergencyContact: formData.get("emergencyContact") as string || undefined,
    };

    const validatedData = updateStaffSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const { id: staffId, ...updateData } = validatedData.data;

    const staff = await db.staff.update({
      where: { id: staffId },
      data: updateData,
    });

    revalidatePath("/staff");
    revalidatePath(`/staff/${staffId}`);
    return { success: true, message: "Staff updated successfully", data: staff };
  } catch (error) {
    console.error("Update staff error:", error);
    return { success: false, message: "Failed to update staff" };
  }
}

export async function deleteStaff(id: string): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    await db.staff.delete({ where: { id } });
    revalidatePath("/staff");
    return { success: true, message: "Staff deleted successfully" };
  } catch (error) {
    console.error("Delete staff error:", error);
    return { success: false, message: "Failed to delete staff" };
  }
}

// ============================================
// ATTENDANCE ACTIONS
// ============================================

export async function getAttendance(filters?: {
  staffId?: string;
  date?: Date;
  month?: string; // YYYY-MM
}): Promise<Attendance[]> {
  const where: Record<string, unknown> = {};

  if (filters?.staffId) where.staffId = filters.staffId;
  if (filters?.date) {
    const startOfDay = new Date(filters.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(filters.date);
    endOfDay.setHours(23, 59, 59, 999);
    where.date = { gte: startOfDay, lte: endOfDay };
  }
  if (filters?.month) {
    const [year, month] = filters.month.split("-").map(Number);
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);
    where.date = { gte: startOfMonth, lte: endOfMonth };
  }

  return db.attendance.findMany({
    where,
    include: { staff: true },
    orderBy: { date: "desc" },
  });
}

export async function createAttendance(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const rawData = {
      staffId: formData.get("staffId") as string,
      date: new Date(formData.get("date") as string),
      checkIn: formData.get("checkIn") as string || undefined,
      checkOut: formData.get("checkOut") as string || undefined,
      status: formData.get("status") as string,
      notes: formData.get("notes") as string || undefined,
    };

    const validatedData = createAttendanceSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    // Parse time strings to Date
    const date = validatedData.data.date;
    let checkIn: Date | undefined;
    let checkOut: Date | undefined;

    if (validatedData.data.checkIn) {
      const [hours, minutes] = validatedData.data.checkIn.split(":").map(Number);
      checkIn = new Date(date);
      checkIn.setHours(hours, minutes, 0, 0);
    }

    if (validatedData.data.checkOut) {
      const [hours, minutes] = validatedData.data.checkOut.split(":").map(Number);
      checkOut = new Date(date);
      checkOut.setHours(hours, minutes, 0, 0);
    }

    await db.attendance.upsert({
      where: {
        staffId_date: {
          staffId: validatedData.data.staffId,
          date: validatedData.data.date,
        },
      },
      update: {
        checkIn,
        checkOut,
        status: validatedData.data.status as "PRESENT" | "ABSENT" | "LATE" | "HALF_DAY" | "LEAVE",
        notes: validatedData.data.notes,
      },
      create: {
        staffId: validatedData.data.staffId,
        date: validatedData.data.date,
        checkIn,
        checkOut,
        status: validatedData.data.status as "PRESENT" | "ABSENT" | "LATE" | "HALF_DAY" | "LEAVE",
        notes: validatedData.data.notes,
      },
    });

    revalidatePath("/staff/attendance");
    return { success: true, message: "Attendance recorded successfully" };
  } catch (error) {
    console.error("Create attendance error:", error);
    return { success: false, message: "Failed to record attendance" };
  }
}

// ============================================
// STAFF PAYMENT ACTIONS
// ============================================

export async function getStaffPayments(filters?: {
  staffId?: string;
  paymentType?: string;
  month?: string;
}): Promise<StaffPayment[]> {
  const where: Record<string, unknown> = {};

  if (filters?.staffId) where.staffId = filters.staffId;
  if (filters?.paymentType) where.paymentType = filters.paymentType;
  if (filters?.month) where.paymentMonth = filters.month;

  return db.staffPayment.findMany({
    where,
    include: { staff: true, paidByUser: true },
    orderBy: { paymentDate: "desc" },
  });
}

export async function createStaffPayment(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const rawData = {
      staffId: formData.get("staffId") as string,
      amount: parseFloat(formData.get("amount") as string),
      paymentType: formData.get("paymentType") as string,
      paymentMonth: formData.get("paymentMonth") as string || undefined,
      paymentDate: new Date(formData.get("paymentDate") as string),
      paymentMethod: formData.get("paymentMethod") as string || undefined,
      referenceNo: formData.get("referenceNo") as string || undefined,
      notes: formData.get("notes") as string || undefined,
    };

    const validatedData = createStaffPaymentSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    await db.staffPayment.create({
      data: {
        ...validatedData.data,
        paidBy: currentUser.id,
      },
    });

    revalidatePath("/staff/payments");
    return { success: true, message: "Payment recorded successfully" };
  } catch (error) {
    console.error("Create staff payment error:", error);
    return { success: false, message: "Failed to record payment" };
  }
}
