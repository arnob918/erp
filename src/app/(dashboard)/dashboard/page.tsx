import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { 
  DollarSign, 
  CreditCard, 
  TrendingDown, 
  Truck, 
  FileText,
  Users,
  Package,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import Link from "next/link";

async function getDashboardStats() {
  const [
    totalCashInvoices,
    totalCreditInvoices,
    totalExpenses,
    supplierPaymentDone,
    recentInvoices,
    clientCount,
    productCount,
    staffCount,
  ] = await Promise.all([
    // Total Cash Sales
    db.invoice.aggregate({
      where: { saleType: "CASH", status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
    // Total Credit Sales
    db.invoice.aggregate({
      where: { saleType: "CREDIT", status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
    // Total Expenses
    db.expense.aggregate({
      _sum: { amount: true },
    }),
    // Supplier Payment Done
    db.supplierPayment.aggregate({
      _sum: { amount: true },
    }),
    // Recent Invoices
    db.invoice.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { client: true },
    }),
    // Client Count
    db.client.count({ where: { isActive: true } }),
    // Product Count
    db.product.count({ where: { isActive: true } }),
    // Staff Count
    db.staff.count({ where: { status: "ACTIVE" } }),
  ]);

  // Calculate Supplier Payment Due
  const supplierTotal = await db.supplier.aggregate({
    _sum: { currentBalance: true },
  });

  return {
    totalCashSales: totalCashInvoices._sum.total?.toNumber() || 0,
    totalCreditSales: totalCreditInvoices._sum.total?.toNumber() || 0,
    totalExpenses: totalExpenses._sum.amount?.toNumber() || 0,
    supplierPaymentDone: supplierPaymentDone._sum.amount?.toNumber() || 0,
    supplierPaymentDue: supplierTotal._sum.currentBalance?.toNumber() || 0,
    recentInvoices,
    clientCount,
    productCount,
    staffCount,
  };
}

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  const statCards = [
    {
      title: "Cash Sales",
      value: `৳${stats.totalCashSales.toLocaleString()}`,
      description: "Total cash transactions",
      icon: DollarSign,
      trend: "+12.5%",
      trendUp: true,
      color: "from-emerald-500 to-green-600",
    },
    {
      title: "Credit Sales",
      value: `৳${stats.totalCreditSales.toLocaleString()}`,
      description: "Total credit transactions",
      icon: CreditCard,
      trend: "+8.2%",
      trendUp: true,
      color: "from-blue-500 to-indigo-600",
    },
    {
      title: "Expenses",
      value: `৳${stats.totalExpenses.toLocaleString()}`,
      description: "All expenses",
      icon: TrendingDown,
      trend: "-3.1%",
      trendUp: false,
      color: "from-orange-500 to-red-600",
    },
    {
      title: "Supplier Due",
      value: `৳${stats.supplierPaymentDue.toLocaleString()}`,
      description: "Pending payments",
      icon: Truck,
      trend: "Due",
      trendUp: false,
      color: "from-purple-500 to-pink-600",
    },
  ];

  const quickStats = [
    { title: "Active Clients", value: stats.clientCount, icon: Users },
    { title: "Products", value: stats.productCount, icon: Package },
    { title: "Staff Members", value: stats.staffCount, icon: Users },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-1 text-zinc-500 dark:text-zinc-400">
          Welcome to your ERP dashboard. Here&apos;s an overview of your business.
        </p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="relative overflow-hidden border-0 shadow-lg">
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-5`} />
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                {stat.title}
              </CardTitle>
              <div className={`rounded-lg bg-gradient-to-br ${stat.color} p-2.5 shadow-lg`}>
                <stat.icon className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-zinc-900 dark:text-white">
                {stat.value}
              </div>
              <div className="flex items-center gap-1 mt-1">
                {stat.trendUp ? (
                  <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 text-red-500" />
                )}
                <span className={`text-sm font-medium ${stat.trendUp ? "text-emerald-500" : "text-red-500"}`}>
                  {stat.trend}
                </span>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  {stat.description}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        {quickStats.map((stat) => (
          <Card key={stat.title} className="border-0 shadow-md">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="rounded-xl bg-zinc-100 p-3 dark:bg-zinc-800">
                <stat.icon className="h-6 w-6 text-zinc-600 dark:text-zinc-400" />
              </div>
              <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{stat.title}</p>
                <p className="text-2xl font-bold text-zinc-900 dark:text-white">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Invoices */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Invoices</CardTitle>
            <CardDescription>Latest billing transactions</CardDescription>
          </div>
          <Link 
            href="/invoices"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {stats.recentInvoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-4 text-zinc-500 dark:text-zinc-400">No invoices yet</p>
              <Link 
                href="/invoices/new"
                className="mt-2 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Create your first invoice
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {stats.recentInvoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between rounded-lg bg-zinc-50 p-4 dark:bg-zinc-800/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-lg bg-white p-2 shadow-sm dark:bg-zinc-800">
                      <FileText className="h-5 w-5 text-zinc-500" />
                    </div>
                    <div>
                      <p className="font-medium text-zinc-900 dark:text-white">
                        {invoice.invoiceNo}
                      </p>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        {invoice.client.name}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-zinc-900 dark:text-white">
                      ৳{invoice.total.toNumber().toLocaleString()}
                    </p>
                    <Badge
                      variant="secondary"
                      className={
                        invoice.status === "PAID"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                          : invoice.status === "DUE"
                          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                          : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                      }
                    >
                      {invoice.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
