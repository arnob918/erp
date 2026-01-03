import { 
  User, 
  Role, 
  Department, 
  Client, 
  ClientGroup,
  Supplier,
  Product,
  Category,
  Brand,
  Invoice,
  InvoiceItem,
  PurchaseOrder,
  Staff,
  Designation,
  Expense,
  ExpenseCategory,
  Payment,
  Stock,
} from "@/generated/prisma";

// Extended types with relations
export type UserWithRole = User & {
  role: Role;
  department: Department | null;
};

export type ClientWithGroup = Client & {
  group: ClientGroup | null;
};

export type ProductWithRelations = Product & {
  category: Category;
  brand: Brand | null;
  stock: Stock | null;
};

export type InvoiceWithRelations = Invoice & {
  client: Client;
  items: (InvoiceItem & { product: Product })[];
  payments: Payment[];
  createdByUser: User;
};

export type PurchaseOrderWithRelations = PurchaseOrder & {
  supplier: Supplier;
  items: { product: Product; quantity: number; unitPrice: number; total: number }[];
  createdByUser: User;
};

export type StaffWithRelations = Staff & {
  department: Department;
  designation: Designation;
};

export type ExpenseWithCategory = Expense & {
  category: ExpenseCategory;
  createdByUser: User;
};

// Action response types
export type ActionResponse<T = void> = {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
};

// Pagination types
export type PaginationParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

export type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  };
};

// Dashboard stats types
export type DashboardStats = {
  totalCashSales: number;
  totalCreditSales: number;
  totalExpenses: number;
  supplierPaymentDue: number;
  supplierPaymentDone: number;
  recentInvoices: InvoiceWithRelations[];
  monthlySalesData: { month: string; amount: number }[];
  dueAnalysisData: { status: string; count: number; amount: number }[];
};

// Search filter types
export type ClientFilters = {
  groupId?: string;
  isActive?: boolean;
  search?: string;
};

export type ProductFilters = {
  categoryId?: string;
  brandId?: string;
  isActive?: boolean;
  search?: string;
};

export type InvoiceFilters = {
  clientId?: string;
  status?: string;
  saleType?: string;
  startDate?: Date;
  endDate?: Date;
  search?: string;
};

export type StaffFilters = {
  departmentId?: string;
  designationId?: string;
  status?: string;
  search?: string;
};
