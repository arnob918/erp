import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getExpenses, getExpenseCategories } from "@/actions/purchases";
import { Plus, Receipt } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default async function ExpenseListPage() {
  const [expenses, categories] = await Promise.all([getExpenses(), getExpenseCategories()]);
  
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount.toNumber(), 0);
  const categoryTotals = categories.map(cat => ({
    ...cat,
    total: expenses.filter(e => e.categoryId === cat.id).reduce((sum, e) => sum + e.amount.toNumber(), 0)
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Expense History</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">View all recorded business expenses</p>
        </div>
        <Link href="/purchases/expenses">
          <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
            <Plus className="mr-2 h-4 w-4" />New Expense
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-0 shadow-md">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-xl bg-red-100 p-3 dark:bg-red-900/30">
              <Receipt className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Total Expenses</p>
              <p className="text-2xl font-bold text-red-600">৳{totalExpenses.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        {categoryTotals.slice(0, 3).map((cat) => (
          <Card key={cat.id} className="border-0 shadow-md">
            <CardContent className="p-6">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{cat.name}</p>
              <p className="text-xl font-bold text-zinc-900 dark:text-white">৳{cat.total.toLocaleString()}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Receipt className="h-5 w-5" />All Expenses</CardTitle>
          <CardDescription>{expenses.length} expense{expenses.length !== 1 ? "s" : ""} recorded</CardDescription>
        </CardHeader>
        <CardContent>
          {expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Receipt className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-4 text-zinc-500 dark:text-zinc-400">No expenses recorded yet</p>
              <Link href="/purchases/expenses"><Button variant="link" className="mt-2">Record your first expense</Button></Link>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Recorded By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell className="font-medium">{format(new Date(expense.expenseDate), "dd MMM yyyy")}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {expense.category.name}
                      </Badge>
                    </TableCell>
                    <TableCell>{expense.title}</TableCell>
                    <TableCell>
                      {expense.paymentMethod ? (
                        <Badge variant="outline">{expense.paymentMethod}</Badge>
                      ) : "-"}
                    </TableCell>
                    <TableCell className="font-mono text-sm">{expense.referenceNo || "-"}</TableCell>
                    <TableCell className="text-right font-bold text-red-600">৳{expense.amount.toNumber().toLocaleString()}</TableCell>
                    <TableCell className="text-zinc-500">{expense.createdByUser.name}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
