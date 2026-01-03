"use server";

import { db } from "@/lib/db";
import { 
  createSession, 
  deleteSession, 
  getCurrentUser, 
  hashPassword, 
  verifyPassword 
} from "@/lib/auth";
import { 
  createUserSchema, 
  loginSchema, 
  updateUserSchema,
  changePasswordSchema,
  type CreateUserInput,
  type LoginInput,
  type UpdateUserInput,
} from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResponse, UserWithRole } from "@/types";
import { ROLE_PERMISSIONS } from "@/lib/constants";

// ============================================
// AUTHENTICATION ACTIONS
// ============================================

export async function login(formData: FormData): Promise<ActionResponse> {
  try {
    const rawData = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    };

    const validatedData = loginSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Invalid credentials",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const { email, password } = validatedData.data;

    const user = await db.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user || !user.isActive) {
      return {
        success: false,
        message: "Invalid email or password",
      };
    }

    const isValidPassword = await verifyPassword(password, user.password);
    if (!isValidPassword) {
      return {
        success: false,
        message: "Invalid email or password",
      };
    }

    // Update last login
    await db.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    await createSession(user.id);

    return {
      success: true,
      message: "Login successful",
    };
  } catch (error) {
    console.error("Login error:", error);
    return {
      success: false,
      message: "An error occurred during login",
    };
  }
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}

// ============================================
// USER CRUD ACTIONS
// ============================================

export async function getUsers(): Promise<UserWithRole[]> {
  const users = await db.user.findMany({
    include: {
      role: true,
      department: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return users as UserWithRole[];
}

export async function getUserById(id: string): Promise<UserWithRole | null> {
  const user = await db.user.findUnique({
    where: { id },
    include: {
      role: true,
      department: true,
    },
  });
  return user as UserWithRole | null;
}

export async function createUser(formData: FormData): Promise<ActionResponse<UserWithRole>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    // Check permission
    const permissions = currentUser.role.permissions as Record<string, unknown>;
    if (currentUser.role.type !== "SUPER_ADMIN" && 
        !(permissions?.users as Record<string, boolean>)?.create) {
      return { success: false, message: "Permission denied" };
    }

    const rawData: CreateUserInput = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      name: formData.get("name") as string,
      phone: formData.get("phone") as string || undefined,
      roleId: formData.get("roleId") as string,
      departmentId: formData.get("departmentId") as string || null,
      isActive: formData.get("isActive") === "true",
    };

    const validatedData = createUserSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const { password, ...userData } = validatedData.data;

    // Check if email already exists
    const existingUser = await db.user.findUnique({
      where: { email: userData.email },
    });
    if (existingUser) {
      return {
        success: false,
        message: "Email already exists",
      };
    }

    const hashedPassword = await hashPassword(password);

    const user = await db.user.create({
      data: {
        ...userData,
        password: hashedPassword,
      },
      include: {
        role: true,
        department: true,
      },
    });

    revalidatePath("/settings/users");

    return {
      success: true,
      message: "User created successfully",
      data: user as UserWithRole,
    };
  } catch (error) {
    console.error("Create user error:", error);
    return {
      success: false,
      message: "Failed to create user",
    };
  }
}

export async function updateUser(formData: FormData): Promise<ActionResponse<UserWithRole>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    const id = formData.get("id") as string;

    // Check permission (users can update their own profile)
    const permissions = currentUser.role.permissions as Record<string, unknown>;
    if (currentUser.id !== id && 
        currentUser.role.type !== "SUPER_ADMIN" && 
        !(permissions?.users as Record<string, boolean>)?.edit) {
      return { success: false, message: "Permission denied" };
    }

    const rawData: UpdateUserInput = {
      id,
      email: formData.get("email") as string || undefined,
      name: formData.get("name") as string || undefined,
      phone: formData.get("phone") as string || undefined,
      roleId: formData.get("roleId") as string || undefined,
      departmentId: formData.get("departmentId") as string || null,
      isActive: formData.has("isActive") ? formData.get("isActive") === "true" : undefined,
    };

    const validatedData = updateUserSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const { id: userId, ...updateData } = validatedData.data;

    // Check if email is taken by another user
    if (updateData.email) {
      const existingUser = await db.user.findFirst({
        where: {
          email: updateData.email,
          NOT: { id: userId },
        },
      });
      if (existingUser) {
        return {
          success: false,
          message: "Email already in use",
        };
      }
    }

    const user = await db.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        role: true,
        department: true,
      },
    });

    revalidatePath("/settings/users");
    revalidatePath(`/settings/users/${userId}`);

    return {
      success: true,
      message: "User updated successfully",
      data: user as UserWithRole,
    };
  } catch (error) {
    console.error("Update user error:", error);
    return {
      success: false,
      message: "Failed to update user",
    };
  }
}

export async function deleteUser(id: string): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    // Only super admin can delete users
    if (currentUser.role.type !== "SUPER_ADMIN") {
      return { success: false, message: "Permission denied" };
    }

    // Prevent self-deletion
    if (currentUser.id === id) {
      return { success: false, message: "Cannot delete your own account" };
    }

    await db.user.delete({
      where: { id },
    });

    revalidatePath("/settings/users");

    return {
      success: true,
      message: "User deleted successfully",
    };
  } catch (error) {
    console.error("Delete user error:", error);
    return {
      success: false,
      message: "Failed to delete user",
    };
  }
}

export async function changePassword(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Unauthorized" };
    }

    const rawData = {
      currentPassword: formData.get("currentPassword") as string,
      newPassword: formData.get("newPassword") as string,
      confirmPassword: formData.get("confirmPassword") as string,
    };

    const validatedData = changePasswordSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const { currentPassword, newPassword } = validatedData.data;

    // Verify current password
    const isValidPassword = await verifyPassword(currentPassword, currentUser.password);
    if (!isValidPassword) {
      return {
        success: false,
        message: "Current password is incorrect",
      };
    }

    const hashedPassword = await hashPassword(newPassword);

    await db.user.update({
      where: { id: currentUser.id },
      data: { password: hashedPassword },
    });

    return {
      success: true,
      message: "Password changed successfully",
    };
  } catch (error) {
    console.error("Change password error:", error);
    return {
      success: false,
      message: "Failed to change password",
    };
  }
}

// ============================================
// ROLE ACTIONS
// ============================================

export async function getRoles() {
  return db.role.findMany({
    orderBy: { name: "asc" },
  });
}

export async function seedDefaultRoles(): Promise<ActionResponse> {
  try {
    const existingRoles = await db.role.count();
    if (existingRoles > 0) {
      return { success: true, message: "Roles already exist" };
    }

    await db.role.createMany({
      data: [
        {
          name: "Super Admin",
          type: "SUPER_ADMIN",
          permissions: ROLE_PERMISSIONS.SUPER_ADMIN,
          description: "Full system access",
        },
        {
          name: "Sub Admin",
          type: "SUB_ADMIN",
          permissions: ROLE_PERMISSIONS.SUB_ADMIN,
          description: "Limited admin access - cannot edit completed tasks or manage users",
        },
        {
          name: "Normal User",
          type: "NORMAL",
          permissions: ROLE_PERMISSIONS.NORMAL,
          description: "Basic access - dashboard, products, invoices, suppliers, clients, stock",
        },
      ],
    });

    return { success: true, message: "Default roles created" };
  } catch (error) {
    console.error("Seed roles error:", error);
    return { success: false, message: "Failed to seed roles" };
  }
}

export async function seedDefaultAdmin(): Promise<ActionResponse> {
  try {
    const existingAdmin = await db.user.findFirst({
      where: { role: { type: "SUPER_ADMIN" } },
    });

    if (existingAdmin) {
      return { success: true, message: "Admin already exists" };
    }

    const superAdminRole = await db.role.findFirst({
      where: { type: "SUPER_ADMIN" },
    });

    if (!superAdminRole) {
      return { success: false, message: "Super Admin role not found. Seed roles first." };
    }

    const hashedPassword = await hashPassword("admin123");

    await db.user.create({
      data: {
        email: "admin@erp.com",
        password: hashedPassword,
        name: "System Admin",
        roleId: superAdminRole.id,
        isActive: true,
      },
    });

    return { 
      success: true, 
      message: "Default admin created: admin@erp.com / admin123" 
    };
  } catch (error) {
    console.error("Seed admin error:", error);
    return { success: false, message: "Failed to seed admin" };
  }
}
