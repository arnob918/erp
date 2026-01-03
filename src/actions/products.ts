"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { 
  createProductSchema, 
  updateProductSchema,
  createCategorySchema,
  createBrandSchema,
  createProductReceiveSchema,
} from "@/lib/validations";
import { revalidatePath } from "next/cache";
import type { ActionResponse, ProductWithRelations } from "@/types";
import { CODE_PREFIXES } from "@/lib/constants";
import type { Category, Brand } from "@/generated/prisma";

// ============================================
// CATEGORY ACTIONS
// ============================================

export async function getCategories(): Promise<Category[]> {
  return db.category.findMany({
    orderBy: { name: "asc" },
    include: {
      parent: true,
      _count: { select: { products: true } },
    },
  });
}

export async function createCategory(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const rawData = {
      name: formData.get("name") as string,
      description: formData.get("description") as string || undefined,
      parentId: formData.get("parentId") as string || null,
      isActive: formData.get("isActive") !== "false",
    };

    const validatedData = createCategorySchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    await db.category.create({ data: validatedData.data });
    revalidatePath("/products/categories");
    return { success: true, message: "Category created successfully" };
  } catch (error) {
    console.error("Create category error:", error);
    return { success: false, message: "Failed to create category" };
  }
}

export async function deleteCategory(id: string): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const category = await db.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true, children: true } } },
    });

    if (category?._count.products && category._count.products > 0) {
      return { success: false, message: "Cannot delete category with products" };
    }
    if (category?._count.children && category._count.children > 0) {
      return { success: false, message: "Cannot delete category with subcategories" };
    }

    await db.category.delete({ where: { id } });
    revalidatePath("/products/categories");
    return { success: true, message: "Category deleted successfully" };
  } catch (error) {
    console.error("Delete category error:", error);
    return { success: false, message: "Failed to delete category" };
  }
}

// ============================================
// BRAND ACTIONS
// ============================================

export async function getBrands(): Promise<Brand[]> {
  return db.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
}

export async function createBrand(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const rawData = {
      name: formData.get("name") as string,
      logo: formData.get("logo") as string || undefined,
      description: formData.get("description") as string || undefined,
      isActive: formData.get("isActive") !== "false",
    };

    const validatedData = createBrandSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    await db.brand.create({ data: validatedData.data });
    revalidatePath("/products/brands");
    return { success: true, message: "Brand created successfully" };
  } catch (error) {
    console.error("Create brand error:", error);
    return { success: false, message: "Failed to create brand" };
  }
}

export async function deleteBrand(id: string): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const brand = await db.brand.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (brand?._count.products && brand._count.products > 0) {
      return { success: false, message: "Cannot delete brand with products" };
    }

    await db.brand.delete({ where: { id } });
    revalidatePath("/products/brands");
    return { success: true, message: "Brand deleted successfully" };
  } catch (error) {
    console.error("Delete brand error:", error);
    return { success: false, message: "Failed to delete brand" };
  }
}

// ============================================
// PRODUCT ACTIONS
// ============================================

async function generateProductCode(): Promise<string> {
  const lastProduct = await db.product.findFirst({
    orderBy: { sku: "desc" },
    where: { sku: { startsWith: CODE_PREFIXES.PRODUCT } },
    select: { sku: true },
  });

  if (!lastProduct) {
    return `${CODE_PREFIXES.PRODUCT}-0001`;
  }

  const lastNumber = parseInt(lastProduct.sku.split("-")[1], 10);
  const newNumber = (lastNumber + 1).toString().padStart(4, "0");
  return `${CODE_PREFIXES.PRODUCT}-${newNumber}`;
}

export async function getProducts(filters?: {
  categoryId?: string;
  brandId?: string;
  isActive?: boolean;
  search?: string;
}): Promise<ProductWithRelations[]> {
  const where: Record<string, unknown> = {};

  if (filters?.categoryId) where.categoryId = filters.categoryId;
  if (filters?.brandId) where.brandId = filters.brandId;
  if (filters?.isActive !== undefined) where.isActive = filters.isActive;
  if (filters?.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { sku: { contains: filters.search, mode: "insensitive" } },
      { model: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const products = await db.product.findMany({
    where,
    include: { category: true, brand: true, stock: true },
    orderBy: { createdAt: "desc" },
  });

  return products as ProductWithRelations[];
}

export async function getProductById(id: string): Promise<ProductWithRelations | null> {
  const product = await db.product.findUnique({
    where: { id },
    include: { category: true, brand: true, stock: true },
  });
  return product as ProductWithRelations | null;
}

export async function createProduct(formData: FormData): Promise<ActionResponse<ProductWithRelations>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const rawData = {
      sku: formData.get("sku") as string || await generateProductCode(),
      name: formData.get("name") as string,
      model: formData.get("model") as string || undefined,
      categoryId: formData.get("categoryId") as string,
      brandId: formData.get("brandId") as string || null,
      description: formData.get("description") as string || undefined,
      unit: formData.get("unit") as string || "pcs",
      costPrice: parseFloat(formData.get("costPrice") as string),
      sellingPrice: parseFloat(formData.get("sellingPrice") as string),
      alertQuantity: parseInt(formData.get("alertQuantity") as string) || 10,
      image: formData.get("image") as string || undefined,
      isActive: formData.get("isActive") !== "false",
    };

    const validatedData = createProductSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const product = await db.product.create({
      data: {
        ...validatedData.data,
        stock: {
          create: { quantity: 0, reservedQuantity: 0 },
        },
      },
      include: { category: true, brand: true, stock: true },
    });

    revalidatePath("/products");
    return { success: true, message: "Product created successfully", data: product as ProductWithRelations };
  } catch (error) {
    console.error("Create product error:", error);
    return { success: false, message: "Failed to create product" };
  }
}

export async function updateProduct(formData: FormData): Promise<ActionResponse<ProductWithRelations>> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const id = formData.get("id") as string;
    const rawData = {
      id,
      name: formData.get("name") as string || undefined,
      model: formData.get("model") as string || undefined,
      categoryId: formData.get("categoryId") as string || undefined,
      brandId: formData.get("brandId") as string || null,
      description: formData.get("description") as string || undefined,
      unit: formData.get("unit") as string || undefined,
      costPrice: formData.has("costPrice") ? parseFloat(formData.get("costPrice") as string) : undefined,
      sellingPrice: formData.has("sellingPrice") ? parseFloat(formData.get("sellingPrice") as string) : undefined,
      alertQuantity: formData.has("alertQuantity") ? parseInt(formData.get("alertQuantity") as string) : undefined,
      image: formData.get("image") as string || undefined,
      isActive: formData.has("isActive") ? formData.get("isActive") === "true" : undefined,
    };

    const validatedData = updateProductSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const { id: productId, ...updateData } = validatedData.data;

    const product = await db.product.update({
      where: { id: productId },
      data: updateData,
      include: { category: true, brand: true, stock: true },
    });

    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    return { success: true, message: "Product updated successfully", data: product as ProductWithRelations };
  } catch (error) {
    console.error("Update product error:", error);
    return { success: false, message: "Failed to update product" };
  }
}

export async function deleteProduct(id: string): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const product = await db.product.findUnique({
      where: { id },
      include: { _count: { select: { invoiceItems: true } } },
    });

    if (product?._count.invoiceItems && product._count.invoiceItems > 0) {
      return { success: false, message: "Cannot delete product with invoice history" };
    }

    await db.product.delete({ where: { id } });
    revalidatePath("/products");
    return { success: true, message: "Product deleted successfully" };
  } catch (error) {
    console.error("Delete product error:", error);
    return { success: false, message: "Failed to delete product" };
  }
}

// ============================================
// PRODUCT RECEIVE ACTIONS
// ============================================

async function generateReceiveNo(): Promise<string> {
  const lastReceive = await db.productReceive.findFirst({
    orderBy: { receiveNo: "desc" },
    select: { receiveNo: true },
  });

  if (!lastReceive) {
    return `${CODE_PREFIXES.PRODUCT_RECEIVE}-0001`;
  }

  const lastNumber = parseInt(lastReceive.receiveNo.split("-")[1], 10);
  const newNumber = (lastNumber + 1).toString().padStart(4, "0");
  return `${CODE_PREFIXES.PRODUCT_RECEIVE}-${newNumber}`;
}

export async function getProductReceives() {
  return db.productReceive.findMany({
    include: { supplier: true, product: true, receivedByUser: true },
    orderBy: { receiveDate: "desc" },
  });
}

export async function createProductReceive(formData: FormData): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) return { success: false, message: "Unauthorized" };

    const rawData = {
      supplierId: formData.get("supplierId") as string,
      purchaseOrderId: formData.get("purchaseOrderId") as string || null,
      productId: formData.get("productId") as string,
      quantity: parseInt(formData.get("quantity") as string),
      unitCost: parseFloat(formData.get("unitCost") as string),
      receiveDate: new Date(formData.get("receiveDate") as string),
      notes: formData.get("notes") as string || undefined,
    };

    const validatedData = createProductReceiveSchema.safeParse(rawData);
    if (!validatedData.success) {
      return {
        success: false,
        message: "Validation failed",
        errors: validatedData.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const receiveNo = await generateReceiveNo();
    const totalCost = validatedData.data.quantity * validatedData.data.unitCost;

    await db.$transaction(async (tx) => {
      // Create receive record
      await tx.productReceive.create({
        data: {
          ...validatedData.data,
          receiveNo,
          totalCost,
          receivedBy: currentUser.id,
        },
      });

      // Update stock
      await tx.stock.upsert({
        where: { productId: validatedData.data.productId },
        update: {
          quantity: { increment: validatedData.data.quantity },
          lastRestocked: new Date(),
        },
        create: {
          productId: validatedData.data.productId,
          quantity: validatedData.data.quantity,
          lastRestocked: new Date(),
        },
      });

      // Update supplier balance
      await tx.supplier.update({
        where: { id: validatedData.data.supplierId },
        data: {
          currentBalance: { increment: totalCost },
        },
      });
    });

    revalidatePath("/products/receive");
    revalidatePath("/stock");
    return { success: true, message: "Product received successfully" };
  } catch (error) {
    console.error("Create product receive error:", error);
    return { success: false, message: "Failed to record product receive" };
  }
}

// ============================================
// STOCK ACTIONS
// ============================================

export async function getStock() {
  return db.stock.findMany({
    include: {
      product: {
        include: { category: true, brand: true },
      },
    },
    orderBy: { product: { name: "asc" } },
  });
}
