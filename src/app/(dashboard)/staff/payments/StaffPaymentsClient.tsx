"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { createStaffPayment } from "@/actions/staff";
import { toast } from "sonner";
import { Plus, DollarSign, Loader2 } from "lucide-react";
import { format } from "date-fns";

type StaffMember = { 
  id: string; 
  name: string; 
  employeeId: string;
  salary: { toNumber: () => number };
  department: { name: string };
  designation: { name: string };
};

type Payment = {
  id: string;
  amount: { toNumber: () => number };
  paymentType: string;
  paymentMonth: string | null;
  paymentDate: Date;
  paymentMethod: string | null;
  referenceNo: string | null;
  notes: string | null;
  staff: { name: string; employeeId: string; salary: { toNumber: () => number } };
  paidByUser: { name: string };
};

export function StaffPaymentsClient({ payments, staff }: { payments: Payment[]; staff: StaffMember[] }) {
  const [isLoading, setIsLoading] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const selectedStaffMember = staff.find((s) => s.id === selectedStaff);
  const totalPaid = payments.reduce((sum, p) => sum + p.amount.toNumber(), 0);

  async function handleCreatePayment(formData: FormData) {
    setIsLoading(true);
    setErrors({});
    try {
      const result = await createStaffPayment(formData);
      if (result.success) {
        toast.success(result.message);
        setPaymentOpen(false);
        setSelectedStaff("");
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
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Staff Payments</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Track and manage staff salary payments</p>
        </div>
        <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
              <Plus className="mr-2 h-4 w-4" />New Payment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <form action={handleCreatePayment}>
              <DialogHeader>
                <DialogTitle>Record Staff Payment</DialogTitle>
                <DialogDescription>Enter staff details and payment amount</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="staffId">Staff Member *</Label>
                  <Select name="staffId" required value={selectedStaff} onValueChange={setSelectedStaff}>
                    <SelectTrigger><SelectValue placeholder="Select staff" /></SelectTrigger>
                    <SelectContent>
                      {staff.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name} ({s.employeeId}) - {s.designation.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.staffId && <p className="text-sm text-red-500">{errors.staffId[0]}</p>}
                </div>

                {selectedStaffMember && (
                  <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-800/50 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Department</span>
                      <span className="font-medium">{selectedStaffMember.department.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Designation</span>
                      <span className="font-medium">{selectedStaffMember.designation.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Monthly Salary</span>
                      <span className="font-bold text-emerald-600">৳{selectedStaffMember.salary.toNumber().toLocaleString()}</span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="paymentType">Payment Type *</Label>
                    <Select name="paymentType" required defaultValue="SALARY">
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SALARY">Salary</SelectItem>
                        <SelectItem value="BONUS">Bonus</SelectItem>
                        <SelectItem value="ADVANCE">Advance</SelectItem>
                        <SelectItem value="OVERTIME">Overtime</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paymentMonth">Payment Month</Label>
                    <Input id="paymentMonth" name="paymentMonth" type="month" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount *</Label>
                    <Input 
                      id="amount" 
                      name="amount" 
                      type="number" 
                      step="0.01" 
                      placeholder="0.00" 
                      required 
                      defaultValue={selectedStaffMember?.salary.toNumber() || ""}
                    />
                    {errors.amount && <p className="text-sm text-red-500">{errors.amount[0]}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paymentDate">Payment Date *</Label>
                    <Input id="paymentDate" name="paymentDate" type="date" required defaultValue={new Date().toISOString().split("T")[0]} />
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
                        <SelectItem value="MOBILE">Mobile Banking</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="referenceNo">Reference No</Label>
                    <Input id="referenceNo" name="referenceNo" placeholder="Optional" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" name="notes" placeholder="Additional notes" rows={2} />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DollarSign className="mr-2 h-4 w-4" />}
                  Record Payment
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Card */}
      <Card className="border-0 shadow-md">
        <CardContent className="flex items-center gap-4 p-6">
          <div className="rounded-xl bg-emerald-100 p-3 dark:bg-emerald-900/30">
            <DollarSign className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Total Payments</p>
            <p className="text-2xl font-bold text-emerald-600">৳{totalPaid.toLocaleString()}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><DollarSign className="h-5 w-5" />Payment History</CardTitle>
          <CardDescription>{payments.length} payment{payments.length !== 1 ? "s" : ""} recorded</CardDescription>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <DollarSign className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-4 text-zinc-500 dark:text-zinc-400">No payments recorded yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead>Employee ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Month</TableHead>
                  <TableHead className="text-right">Salary</TableHead>
                  <TableHead className="text-right">Paid Amount</TableHead>
                  <TableHead>Paid By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{format(new Date(payment.paymentDate), "dd MMM yyyy")}</TableCell>
                    <TableCell className="font-medium">{payment.staff.name}</TableCell>
                    <TableCell className="font-mono text-sm">{payment.staff.employeeId}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={
                        payment.paymentType === "SALARY" ? "bg-blue-100 text-blue-700" :
                        payment.paymentType === "BONUS" ? "bg-emerald-100 text-emerald-700" :
                        "bg-orange-100 text-orange-700"
                      }>
                        {payment.paymentType}
                      </Badge>
                    </TableCell>
                    <TableCell>{payment.paymentMonth || "-"}</TableCell>
                    <TableCell className="text-right text-zinc-500">৳{payment.staff.salary.toNumber().toLocaleString()}</TableCell>
                    <TableCell className="text-right font-medium text-emerald-600">৳{payment.amount.toNumber().toLocaleString()}</TableCell>
                    <TableCell className="text-zinc-500">{payment.paidByUser.name}</TableCell>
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
