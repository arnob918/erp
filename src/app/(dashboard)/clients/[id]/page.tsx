import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getClientById, getClientStatement } from "@/actions/clients";
import { ArrowLeft, Edit, Phone, Mail, MapPin, User, CreditCard, Wallet, FileText, CalendarDays } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function ClientViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [client, clientStatement] = await Promise.all([
    getClientById(id),
    getClientStatement(id),
  ]);

  if (!client) {
    notFound();
  }

  const invoices = clientStatement?.invoices || [];
  const payments = clientStatement?.payments || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/clients">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">{client.name}</h1>
            <Badge variant={client.isActive ? "default" : "secondary"} className={client.isActive ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : ""}>
              {client.isActive ? "Active" : "Inactive"}
            </Badge>
          </div>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400 font-mono">{client.code}</p>
        </div>
        <Link href={`/clients/${id}/edit`}>
          <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
            <Edit className="mr-2 h-4 w-4" />Edit Client
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Client Info Card */}
        <Card className="border-0 shadow-lg lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" />Client Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
                <Phone className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Phone</p>
                <p className="font-medium">{client.phone}</p>
                {client.altPhone && <p className="text-sm text-zinc-500">{client.altPhone}</p>}
              </div>
            </div>

            {client.email && (
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
                  <Mail className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Email</p>
                  <p className="font-medium">{client.email}</p>
                </div>
              </div>
            )}

            {client.address && (
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-orange-100 p-2 dark:bg-orange-900/30">
                  <MapPin className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Address</p>
                  <p className="font-medium">{client.address}</p>
                </div>
              </div>
            )}

            {client.group && (
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-zinc-100 p-2 dark:bg-zinc-800">
                  <User className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
                </div>
                <div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Group</p>
                  <p className="font-medium">{client.group.name}</p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-zinc-100 p-2 dark:bg-zinc-800">
                <CalendarDays className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
              </div>
              <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Member Since</p>
                <p className="font-medium">{format(new Date(client.createdAt), "dd MMM yyyy")}</p>
              </div>
            </div>

            {client.notes && (
              <div className="border-t pt-4 mt-4">
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Notes</p>
                <p className="text-sm">{client.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Financial Summary */}
        <Card className="border-0 shadow-lg lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Wallet className="h-5 w-5" />Financial Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-zinc-50 p-4 dark:bg-zinc-800/50">
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="h-4 w-4 text-zinc-500" />
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">Credit Limit</span>
                </div>
                <p className="text-2xl font-bold text-zinc-900 dark:text-white">৳{client.creditLimit.toNumber().toLocaleString()}</p>
              </div>
              <div className="rounded-xl bg-zinc-50 p-4 dark:bg-zinc-800/50">
                <div className="flex items-center gap-2 mb-2">
                  <Wallet className="h-4 w-4 text-zinc-500" />
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">Opening Balance</span>
                </div>
                <p className="text-2xl font-bold text-zinc-900 dark:text-white">৳{client.openingBalance.toNumber().toLocaleString()}</p>
              </div>
              <div className={`rounded-xl p-4 ${client.currentBalance.toNumber() > 0 ? "bg-red-50 dark:bg-red-900/20" : "bg-emerald-50 dark:bg-emerald-900/20"}`}>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4 text-zinc-500" />
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">Current Due</span>
                </div>
                <p className={`text-2xl font-bold ${client.currentBalance.toNumber() > 0 ? "text-red-600" : "text-emerald-600"}`}>
                  ৳{Math.abs(client.currentBalance.toNumber()).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Invoices */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" />Recent Invoices</CardTitle>
          <CardDescription>{invoices.length} invoice{invoices.length !== 1 ? "s" : ""}</CardDescription>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <p className="text-center text-zinc-500 py-8">No invoices found for this client</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice No</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Due</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.slice(0, 10).map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-mono">{invoice.invoiceNo}</TableCell>
                    <TableCell>{format(new Date(invoice.invoiceDate), "dd MMM yyyy")}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={invoice.saleType === "CASH" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}>
                        {invoice.saleType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">৳{invoice.total.toNumber().toLocaleString()}</TableCell>
                    <TableCell className="text-right text-emerald-600">৳{invoice.paidAmount.toNumber().toLocaleString()}</TableCell>
                    <TableCell className="text-right text-red-600">৳{invoice.dueAmount.toNumber().toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={
                        invoice.status === "PAID" ? "bg-emerald-100 text-emerald-700" :
                        invoice.status === "DUE" ? "bg-red-100 text-red-700" :
                        "bg-orange-100 text-orange-700"
                      }>
                        {invoice.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Recent Payments */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Wallet className="h-5 w-5" />Payment History</CardTitle>
          <CardDescription>{payments.length} payment{payments.length !== 1 ? "s" : ""}</CardDescription>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-center text-zinc-500 py-8">No payments found for this client</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.slice(0, 10).map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{format(new Date(payment.paymentDate), "dd MMM yyyy")}</TableCell>
                    <TableCell><Badge variant="outline">{payment.paymentMethod}</Badge></TableCell>
                    <TableCell className="font-mono text-sm">{payment.referenceNo || "-"}</TableCell>
                    <TableCell className="text-right font-bold text-emerald-600">৳{payment.amount.toNumber().toLocaleString()}</TableCell>
                    <TableCell className="text-zinc-500">{payment.notes || "-"}</TableCell>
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
