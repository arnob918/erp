import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getPurchaseOrders } from "@/actions/purchases";
import { Plus, MoreHorizontal, Eye, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export default async function PurchasesPage() {
  const purchaseOrders = await getPurchaseOrders();

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      APPROVED: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      RECEIVED: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
      CANCELLED: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400",
    };
    return styles[status as keyof typeof styles] || styles.PENDING;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Purchase Orders</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Manage your purchase orders and supplier transactions</p>
        </div>
        <Link href="/purchases/new">
          <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
            <Plus className="mr-2 h-4 w-4" />New PO
          </Button>
        </Link>
      </div>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ShoppingCart className="h-5 w-5" />PO History</CardTitle>
          <CardDescription>{purchaseOrders.length} purchase order{purchaseOrders.length !== 1 ? "s" : ""}</CardDescription>
        </CardHeader>
        <CardContent>
          {purchaseOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ShoppingCart className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-4 text-zinc-500 dark:text-zinc-400">No purchase orders found</p>
              <Link href="/purchases/new"><Button variant="link" className="mt-2">Create your first PO</Button></Link>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PO Number</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {purchaseOrders.map((po) => (
                  <TableRow key={po.id}>
                    <TableCell className="font-mono text-sm">{po.poNumber}</TableCell>
                    <TableCell className="font-medium">{po.supplier.name}</TableCell>
                    <TableCell>{formatDistanceToNow(new Date(po.orderDate), { addSuffix: true })}</TableCell>
                    <TableCell>{po.items.length} item{po.items.length !== 1 ? "s" : ""}</TableCell>
                    <TableCell className="text-right font-medium">৳{po.total.toNumber().toLocaleString()}</TableCell>
                    <TableCell><Badge variant="secondary" className={getStatusBadge(po.status)}>{po.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild><Link href={`/purchases/${po.id}`} className="cursor-pointer"><Eye className="mr-2 h-4 w-4" />View Details</Link></DropdownMenuItem>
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
