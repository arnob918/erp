// Environment variables
export const env = {
  DATABASE_URL: process.env.DATABASE_URL!,
  JWT_SECRET: process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production",
  NODE_ENV: process.env.NODE_ENV || "development",
};

// Application constants
export const APP_NAME = "ERP System";
export const APP_DESCRIPTION = "Enterprise Resource Planning System";

// Pagination defaults
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;

// Code prefixes for auto-generated codes
export const CODE_PREFIXES = {
  CLIENT: "CLT",
  SUPPLIER: "SUP",
  PRODUCT: "PRD",
  INVOICE: "INV",
  PURCHASE_ORDER: "PO",
  WORK_ORDER: "WO",
  PRODUCT_RECEIVE: "RCV",
  EMPLOYEE: "EMP",
} as const;

// Role permissions matrix
export const ROLE_PERMISSIONS = {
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
} as const;

// Invoice status colors
export const INVOICE_STATUS_COLORS = {
  PAID: "bg-green-100 text-green-800",
  ONGOING: "bg-blue-100 text-blue-800",
  DUE: "bg-red-100 text-red-800",
  CANCELLED: "bg-gray-100 text-gray-800",
} as const;

// Work order status colors
export const WORK_ORDER_STATUS_COLORS = {
  PENDING: "bg-yellow-100 text-yellow-800",
  IN_PROGRESS: "bg-blue-100 text-blue-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-gray-100 text-gray-800",
} as const;

// Priority colors
export const PRIORITY_COLORS = {
  LOW: "bg-gray-100 text-gray-800",
  MEDIUM: "bg-blue-100 text-blue-800",
  HIGH: "bg-orange-100 text-orange-800",
  URGENT: "bg-red-100 text-red-800",
} as const;
