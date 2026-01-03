"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Truck,
  Package,
  ShoppingCart,
  Warehouse,
  FileText,
  UserCog,
  Settings,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

type NavItem = {
  title: string;
  href?: string;
  icon: React.ElementType;
  children?: { title: string; href: string }[];
};

const navigationItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Clients",
    icon: Users,
    children: [
      { title: "New Client", href: "/clients/new" },
      { title: "Client Groups", href: "/clients/groups" },
      { title: "Client List", href: "/clients" },
    ],
  },
  {
    title: "Suppliers",
    icon: Truck,
    children: [
      { title: "New Supplier", href: "/suppliers/new" },
      { title: "Supplier List", href: "/suppliers" },
    ],
  },
  {
    title: "Products",
    icon: Package,
    children: [
      { title: "New Product", href: "/products/new" },
      { title: "Categories", href: "/products/categories" },
      { title: "Brands", href: "/products/brands" },
      { title: "Product List", href: "/products" },
      { title: "Product Receive", href: "/products/receive" },
    ],
  },
  {
    title: "Purchase",
    icon: ShoppingCart,
    children: [
      { title: "New PO", href: "/purchases/new" },
      { title: "PO List", href: "/purchases" },
      { title: "Expenses", href: "/purchases/expenses" },
      { title: "Expenses List", href: "/purchases/expenses/list" },
    ],
  },
  {
    title: "Stock",
    href: "/stock",
    icon: Warehouse,
  },
  {
    title: "Invoices",
    icon: FileText,
    children: [
      { title: "New Invoice", href: "/invoices/new" },
      { title: "Invoice List", href: "/invoices" },
    ],
  },
  {
    title: "Staff",
    icon: UserCog,
    children: [
      { title: "New Staff", href: "/staff/new" },
      { title: "Staff List", href: "/staff" },
      { title: "Attendance", href: "/staff/attendance" },
      { title: "Payments", href: "/staff/payments" },
      { title: "Departments", href: "/staff/departments" },
    ],
  },
  {
    title: "Settings",
    icon: Settings,
    children: [
      { title: "Users", href: "/settings/users" },
      { title: "Profile", href: "/settings/profile" },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleExpand = (title: string) => {
    setExpandedItems((prev) =>
      prev.includes(title)
        ? prev.filter((item) => item !== title)
        : [...prev, title]
    );
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href;
  };

  const isParentActive = (item: NavItem) => {
    if (item.href) return isActive(item.href);
    return item.children?.some((child) => isActive(child.href)) ?? false;
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-zinc-200 px-6 dark:border-zinc-800">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-blue-600 to-indigo-600">
            <span className="text-sm font-bold text-white">E</span>
          </div>
          <span className="text-xl font-bold bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            ERP System
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="h-[calc(100vh-4rem)] overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navigationItems.map((item) => (
            <li key={item.title}>
              {item.href ? (
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                      : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.title}
                </Link>
              ) : (
                <>
                  <button
                    onClick={() => toggleExpand(item.title)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isParentActive(item)
                        ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                        : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <item.icon className="h-5 w-5" />
                      {item.title}
                    </span>
                    {expandedItems.includes(item.title) ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>
                  {expandedItems.includes(item.title) && item.children && (
                    <ul className="mt-1 space-y-1 pl-10">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            className={cn(
                              "block rounded-lg px-3 py-2 text-sm transition-colors",
                              isActive(child.href)
                                ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                            )}
                          >
                            {child.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
