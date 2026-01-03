"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { createExpense, createExpenseCategory } from "@/actions/purchases";
import { toast } from "sonner";
import { Plus, Receipt, Loader2, List } from "lucide-react";
import Link from "next/link";

type ExpenseCategory = { id: string; name: string };

export function NewExpenseForm({ categories }: { categories: ExpenseCategory[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  async function handleCreateCategory(formData: FormData) {
    setIsLoading(true);
    try {
      const result = await createExpenseCategory(formData);
      if (result.success) {
        toast.success(result.message);
        setCatOpen(false);
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateExpense(formData: FormData) {
    setIsLoading(true);
    setErrors({});
    try {
      const result = await createExpense(formData);
      if (result.success) {
        toast.success(result.message);
        router.push("/purchases/expenses/list");
      } else {
        if (result.errors) setErrors(result.errors);
        toast.error(result.message);
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">New Expense</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Record business expenses (non-product related)</p>
        </div>
        <div className="flex gap-2">
          <Link href="/purchases/expenses/list">
            <Button variant="outline"><List className="mr-2 h-4 w-4" />View History</Button>
          </Link>
          <Dialog open={catOpen} onOpenChange={setCatOpen}>
            <DialogTrigger asChild>
              <Button variant="outline"><Plus className="mr-2 h-4 w-4" />Add Category</Button>
            </DialogTrigger>
            <DialogContent>
              <form action={handleCreateCategory}>
                <DialogHeader>
                  <DialogTitle>Add Expense Category</DialogTitle>
                  <DialogDescription>Create a new expense category</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input id="name" name="name" placeholder="Category name" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input id="description" name="description" placeholder="Optional description" />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Create
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="border-0 shadow-lg max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Receipt className="h-5 w-5" />Expense Details</CardTitle>
          <CardDescription>Enter expense information and amount</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleCreateExpense} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="categoryId">Category *</Label>
              <Select name="categoryId" required>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (<SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>))}
                </SelectContent>
              </Select>
              {errors.categoryId && <p className="text-sm text-red-500">{errors.categoryId[0]}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Title/Description *</Label>
              <Input id="description" name="description" placeholder="What is this expense for?" required />
              {errors.title && <p className="text-sm text-red-500">{errors.title[0]}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (৳) *</Label>
                <Input id="amount" name="amount" type="number" step="0.01" placeholder="0.00" required />
                {errors.amount && <p className="text-sm text-red-500">{errors.amount[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="expenseDate">Expense Date *</Label>
                <Input id="expenseDate" name="expenseDate" type="date" required defaultValue={new Date().toISOString().split("T")[0]} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Select name="paymentMethod">
                  <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CASH">Cash</SelectItem>
                    <SelectItem value="BANK">Bank Transfer</SelectItem>
                    <SelectItem value="CHECK">Check</SelectItem>
                    <SelectItem value="MOBILE">Mobile Banking</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="referenceNo">Reference No</Label>
                <Input id="referenceNo" name="referenceNo" placeholder="Invoice/receipt number" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea id="notes" name="notes" placeholder="Any additional details about this expense" rows={3} />
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={isLoading} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Recording...</> : <><Receipt className="mr-2 h-4 w-4" />Record Expense</>}
              </Button>
              <Link href="/purchases/expenses/list">
                <Button type="button" variant="outline" disabled={isLoading}>Cancel</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
