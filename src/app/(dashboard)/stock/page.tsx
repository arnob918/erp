import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getStock } from "@/actions/products";
import { Package, AlertTriangle } from "lucide-react";

export default async function StockPage() {
  const stock = await getStock();

  const lowStockItems = stock.filter((s) => s.quantity <= s.product.alertQuantity);
  const outOfStockItems = stock.filter((s) => s.quantity === 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Stock Management</h1>
        <p className="mt-1 text-zinc-500 dark:text-zinc-400">Monitor and manage your inventory levels</p>
      </div>

      {/* Stock Alerts */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-0 shadow-md">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-xl bg-blue-100 p-3 dark:bg-blue-900/30">
              <Package className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Total Products</p>
              <p className="text-2xl font-bold text-zinc-900 dark:text-white">{stock.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-xl bg-orange-100 p-3 dark:bg-orange-900/30">
              <AlertTriangle className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Low Stock</p>
              <p className="text-2xl font-bold text-orange-600">{lowStockItems.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-xl bg-red-100 p-3 dark:bg-red-900/30">
              <Package className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Out of Stock</p>
              <p className="text-2xl font-bold text-red-600">{outOfStockItems.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Package className="h-5 w-5" />Inventory Overview</CardTitle>
          <CardDescription>Current stock levels for all products</CardDescription>
        </CardHeader>
        <CardContent>
          {stock.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Package className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-4 text-zinc-500 dark:text-zinc-400">No stock data available</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Product Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Brand</TableHead>
                  <TableHead className="text-right">In Stock</TableHead>
                  <TableHead className="text-right">Reserved</TableHead>
                  <TableHead className="text-right">Available</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stock.map((item) => {
                  const available = item.quantity - item.reservedQuantity;
                  const isLow = item.quantity <= item.product.alertQuantity;
                  const isOut = item.quantity === 0;
                  
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-sm">{item.product.sku}</TableCell>
                      <TableCell className="font-medium">{item.product.name}</TableCell>
                      <TableCell>{item.product.category?.name || "-"}</TableCell>
                      <TableCell>{item.product.brand?.name || "-"}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">{item.reservedQuantity}</TableCell>
                      <TableCell className="text-right font-medium">{available}</TableCell>
                      <TableCell>
                        {isOut ? (
                          <Badge variant="secondary" className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Out of Stock</Badge>
                        ) : isLow ? (
                          <Badge variant="secondary" className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">Low Stock</Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">In Stock</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
