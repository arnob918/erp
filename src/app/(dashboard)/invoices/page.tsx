import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getInvoices } from "@/actions/invoices";
import { Plus, MoreHorizontal, Eye, FileText } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { DownloadInvoiceButton } from "./DownloadInvoiceButton";

export default async function InvoicesPage() {
  const invoices = await getInvoices();

  const getStatusBadge = (status: string) => {
    const styles = {
      PAID: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
      DUE: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      ONGOING: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      CANCELLED: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400",
    };
    return styles[status as keyof typeof styles] || styles.ONGOING;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Invoices</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Manage your sales and billing</p>
        </div>
        <Link href="/invoices/new">
          <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
            <Plus className="mr-2 h-4 w-4" />New Invoice
          </Button>
        </Link>
      </div>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" />Invoice List</CardTitle>
          <CardDescription>{invoices.length} invoice{invoices.length !== 1 ? "s" : ""} created</CardDescription>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-4 text-zinc-500 dark:text-zinc-400">No invoices found</p>
              <Link href="/invoices/new"><Button variant="link" className="mt-2">Create your first invoice</Button></Link>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice No</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Due</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-mono text-sm">{invoice.invoiceNo}</TableCell>
                    <TableCell className="font-medium">{invoice.client.name}</TableCell>
                    <TableCell>{formatDistanceToNow(new Date(invoice.invoiceDate), { addSuffix: true })}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={invoice.saleType === "CASH" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"}>
                        {invoice.saleType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">৳{invoice.total.toNumber().toLocaleString()}</TableCell>
                    <TableCell className="text-right text-emerald-600">৳{invoice.paidAmount.toNumber().toLocaleString()}</TableCell>
                    <TableCell className="text-right text-red-600">৳{invoice.dueAmount.toNumber().toLocaleString()}</TableCell>
                    <TableCell><Badge variant="secondary" className={getStatusBadge(invoice.status)}>{invoice.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild><Link href={`/invoices/${invoice.id}`} className="cursor-pointer"><Eye className="mr-2 h-4 w-4" />View</Link></DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DownloadInvoiceButton invoiceId={invoice.id} />
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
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

