import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getInvoiceById } from "@/actions/invoices";
import { ArrowLeft, FileText, CreditCard, User, CalendarDays } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { InvoicePDFDownload } from "./InvoicePDFDownload";

export default async function InvoiceViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = await getInvoiceById(id);

  if (!invoice) {
    notFound();
  }

  // Serialize Decimal fields for display and client component
  const serializedInvoice = {
    ...invoice,
    subtotal: invoice.subtotal.toNumber(),
    tax: invoice.tax.toNumber(),
    discount: invoice.discount.toNumber(),
    total: invoice.total.toNumber(),
    paidAmount: invoice.paidAmount.toNumber(),
    dueAmount: invoice.dueAmount.toNumber(),
    items: invoice.items.map(item => ({
      ...item,
      unitPrice: item.unitPrice.toNumber(),
      discount: item.discount.toNumber(),
      total: item.total.toNumber(),
    })),
    payments: invoice.payments.map(p => ({
      ...p,
      amount: p.amount.toNumber(),
    })),
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      PAID: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
      ONGOING: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      DUE: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      CANCELLED: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400",
    };
    return styles[status as keyof typeof styles] || styles.ONGOING;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/invoices">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Invoice {invoice.invoiceNo}</h1>
            <Badge variant="secondary" className={getStatusBadge(invoice.status)}>{invoice.status}</Badge>
            <Badge variant="outline">{invoice.saleType}</Badge>
          </div>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">
            Created on {format(new Date(invoice.invoiceDate), "dd MMM yyyy")}
          </p>
        </div>
        <InvoicePDFDownload invoice={serializedInvoice} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Invoice Details */}
        <Card className="border-0 shadow-lg lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" />Invoice Details</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="bg-blue-50 dark:bg-blue-900/20">
                  <TableHead className="font-bold">SN</TableHead>
                  <TableHead className="font-bold">Description</TableHead>
                  <TableHead className="font-bold text-center">Unit</TableHead>
                  <TableHead className="font-bold text-center">Quantity</TableHead>
                  <TableHead className="font-bold text-right">Unit Price</TableHead>
                  <TableHead className="font-bold text-right">Total Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {serializedInvoice.items.map((item, index) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-bold bg-blue-50 dark:bg-blue-900/20">{index + 1}</TableCell>
                    <TableCell className="font-medium">{item.product.name}</TableCell>
                    <TableCell className="text-center">{item.product.unit || "Noc"}</TableCell>
                    <TableCell className="text-center">{item.quantity}</TableCell>
                    <TableCell className="text-right">৳{item.unitPrice.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-medium">৳{item.total.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Totals */}
            <div className="mt-6 border-t pt-4">
              <div className="flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Sub total</span>
                    <span className="font-medium">৳{serializedInvoice.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Tax</span>
                    <span className="font-medium">৳{serializedInvoice.tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Discount</span>
                    <span className="font-medium text-red-600">-৳{serializedInvoice.discount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-bold">Total</span>
                    <span className="font-bold text-lg">৳{serializedInvoice.total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-emerald-600">
                    <span>Paid</span>
                    <span className="font-medium">৳{serializedInvoice.paidAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-red-600">
                    <span className="font-bold">Due</span>
                    <span className="font-bold">৳{serializedInvoice.dueAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Client & Payment Info */}
        <div className="space-y-6">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" />Bill To</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="font-bold text-lg">{invoice.client.name}</p>
                <p className="text-zinc-500 font-mono text-sm">{invoice.client.code}</p>
              </div>
              {invoice.client.address && (
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{invoice.client.address}</p>
              )}
              <p className="text-sm">{invoice.client.phone}</p>
              <Link href={`/clients/${invoice.client.id}`}>
                <Button variant="outline" size="sm" className="mt-2">View Client</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><CalendarDays className="h-5 w-5" />Dates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-zinc-500">Invoice Date</span>
                <span className="font-medium">{format(new Date(invoice.invoiceDate), "dd/MM/yyyy")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Due Date</span>
                <span className="font-medium">
                  {invoice.dueDate ? format(new Date(invoice.dueDate), "dd/MM/yyyy") : "-"}
                </span>
              </div>
            </CardContent>
          </Card>

          {serializedInvoice.payments.length > 0 && (
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" />Payments</CardTitle>
                <CardDescription>{serializedInvoice.payments.length} payment(s)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {serializedInvoice.payments.map((payment) => (
                    <div key={payment.id} className="flex justify-between border-b pb-2">
                      <div>
                        <p className="text-sm font-medium">{format(new Date(payment.paymentDate), "dd MMM yyyy")}</p>
                        <p className="text-xs text-zinc-500">{payment.paymentMethod}</p>
                      </div>
                      <span className="font-bold text-emerald-600">৳{payment.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {invoice.notes && (
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{invoice.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
