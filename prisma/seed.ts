import { PrismaClient } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

// Create Prisma client with adapter for Prisma 7
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const ROLE_PERMISSIONS = {
  SUPER_ADMIN: {
    dashboard: true,
    clients: { view: true, create: true, edit: true, delete: true },
    suppliers: { view: true, create: true, edit: true, delete: true },
    products: { view: true, create: true, edit: true, delete: true },
    stock: { view: true, manage: true },
    invoices: { view: true, create: true, edit: true, delete: true },
    purchases: { view: true, create: true, edit: true, delete: true },
    expenses: { view: true, create: true, edit: true, delete: true },
    staff: { view: true, create: true, edit: true, delete: true },
    settings: { view: true, manage: true },
    users: { view: true, create: true, edit: true, delete: true },
  },
  SUB_ADMIN: {
    dashboard: true,
    clients: { view: true, create: true, edit: true, delete: true },
    suppliers: { view: true, create: true, edit: true, delete: true },
    products: { view: true, create: true, edit: true, delete: true },
    stock: { view: true, manage: true },
    invoices: { view: true, create: true, edit: true, delete: true },
    purchases: { view: true, create: true, edit: true, delete: true },
    expenses: { view: true, create: true, edit: true, delete: true },
    staff: { view: true, create: true, edit: true, delete: false },
    settings: { view: true, manage: false },
    users: { view: true, create: false, edit: false, delete: false },
  },
  NORMAL: {
    dashboard: true,
    clients: { view: true, create: true, edit: false, delete: false },
    suppliers: { view: true, create: false, edit: false, delete: false },
    products: { view: true, create: false, edit: false, delete: false },
    stock: { view: true, manage: false },
    invoices: { view: true, create: true, edit: false, delete: false },
    purchases: { view: false, create: false, edit: false, delete: false },
    expenses: { view: false, create: false, edit: false, delete: false },
    staff: { view: false, create: false, edit: false, delete: false },
    settings: { view: false, manage: false },
    users: { view: false, create: false, edit: false, delete: false },
  },
};

async function main() {
  console.log("🌱 Starting database seed...");

  // Create Roles
  console.log("Creating roles...");
  const superAdminRole = await prisma.role.upsert({
    where: { name: "Super Admin" },
    update: {},
    create: {
      name: "Super Admin",
      type: "SUPER_ADMIN",
      permissions: ROLE_PERMISSIONS.SUPER_ADMIN,
      description: "Full system access",
    },
  });

  const subAdminRole = await prisma.role.upsert({
    where: { name: "Sub Admin" },
    update: {},
    create: {
      name: "Sub Admin",
      type: "SUB_ADMIN",
      permissions: ROLE_PERMISSIONS.SUB_ADMIN,
      description: "Limited admin access - cannot edit completed tasks or manage users",
    },
  });

  await prisma.role.upsert({
    where: { name: "Normal User" },
    update: {},
    create: {
      name: "Normal User",
      type: "NORMAL",
      permissions: ROLE_PERMISSIONS.NORMAL,
      description: "Basic access - dashboard, products, invoices, suppliers, clients, stock",
    },
  });

  console.log("✅ Roles created");

  // Create Departments
  console.log("Creating departments...");
  const salesDept = await prisma.department.upsert({
    where: { name: "Sales" },
    update: {},
    create: {
      name: "Sales",
      description: "Sales and customer relations",
    },
  });

  const purchaseDept = await prisma.department.upsert({
    where: { name: "Purchase" },
    update: {},
    create: {
      name: "Purchase",
      description: "Procurement and supplier relations",
    },
  });

  await prisma.department.upsert({
    where: { name: "Inventory" },
    update: {},
    create: {
      name: "Inventory",
      description: "Stock and warehouse management",
    },
  });

  const financeDept = await prisma.department.upsert({
    where: { name: "Finance" },
    update: {},
    create: {
      name: "Finance",
      description: "Accounting and financial management",
    },
  });

  await prisma.department.upsert({
    where: { name: "Human Resources" },
    update: {},
    create: {
      name: "Human Resources",
      description: "HR and employee management",
    },
  });

  console.log("✅ Departments created");

  // Create Designations
  console.log("Creating designations...");
  await prisma.designation.upsert({
    where: { name_departmentId: { name: "Manager", departmentId: salesDept.id } },
    update: {},
    create: {
      name: "Manager",
      departmentId: salesDept.id,
      description: "Sales Manager",
    },
  });

  await prisma.designation.upsert({
    where: { name_departmentId: { name: "Executive", departmentId: salesDept.id } },
    update: {},
    create: {
      name: "Executive",
      departmentId: salesDept.id,
      description: "Sales Executive",
    },
  });

  await prisma.designation.upsert({
    where: { name_departmentId: { name: "Manager", departmentId: purchaseDept.id } },
    update: {},
    create: {
      name: "Manager",
      departmentId: purchaseDept.id,
      description: "Purchase Manager",
    },
  });

  await prisma.designation.upsert({
    where: { name_departmentId: { name: "Accountant", departmentId: financeDept.id } },
    update: {},
    create: {
      name: "Accountant",
      departmentId: financeDept.id,
      description: "Accountant",
    },
  });

  console.log("✅ Designations created");

  // Create Admin User
  console.log("Creating admin user...");
  const hashedPassword = await bcrypt.hash("admin123", 12);

  await prisma.user.upsert({
    where: { email: "admin@erp.com" },
    update: {},
    create: {
      email: "admin@erp.com",
      password: hashedPassword,
      name: "System Admin",
      roleId: superAdminRole.id,
      isActive: true,
    },
  });

  console.log("✅ Admin user created: admin@erp.com / admin123");

  // Create Expense Categories
  console.log("Creating expense categories...");
  const expenseCategories = [
    "Office Supplies",
    "Utilities",
    "Rent",
    "Transportation",
    "Marketing",
    "Maintenance",
    "Miscellaneous",
  ];

  for (const category of expenseCategories) {
    await prisma.expenseCategory.upsert({
      where: { name: category },
      update: {},
      create: { name: category },
    });
  }

  console.log("✅ Expense categories created");

  // Create Sample Categories
  console.log("Creating product categories...");
  const electronicsCategory = await prisma.category.upsert({
    where: { name: "Electronics" },
    update: {},
    create: {
      name: "Electronics",
      description: "Electronic devices and accessories",
    },
  });

  await prisma.category.upsert({
    where: { name: "Mobile Phones" },
    update: {},
    create: {
      name: "Mobile Phones",
      description: "Smartphones and mobile devices",
      parentId: electronicsCategory.id,
    },
  });

  await prisma.category.upsert({
    where: { name: "Computers" },
    update: {},
    create: {
      name: "Computers",
      description: "Laptops and desktops",
      parentId: electronicsCategory.id,
    },
  });

  await prisma.category.upsert({
    where: { name: "Accessories" },
    update: {},
    create: {
      name: "Accessories",
      description: "Device accessories",
    },
  });

  console.log("✅ Product categories created");

  // Create Sample Brands
  console.log("Creating brands...");
  const brands = ["Samsung", "Apple", "Dell", "HP", "Lenovo", "Sony", "LG"];

  for (const brand of brands) {
    await prisma.brand.upsert({
      where: { name: brand },
      update: {},
      create: {
        name: brand,
        description: `${brand} products`,
      },
    });
  }

  console.log("✅ Brands created");

  // Create Client Groups
  console.log("Creating client groups...");
  const clientGroups = ["Regular", "Premium", "VIP", "Wholesale"];

  for (const group of clientGroups) {
    await prisma.clientGroup.upsert({
      where: { name: group },
      update: {},
      create: {
        name: group,
        description: `${group} customers`,
      },
    });
  }

  console.log("✅ Client groups created");

  console.log("\n🎉 Database seeded successfully!");
  console.log("\n📝 Login credentials:");
  console.log("   Email: admin@erp.com");
  console.log("   Password: admin123");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
