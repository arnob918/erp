import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getProducts } from "@/actions/products";
import { Plus, MoreHorizontal, Pencil, Eye, Package } from "lucide-react";
import Link from "next/link";

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Products</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Manage your products and inventory</p>
        </div>
        <Link href="/products/new">
          <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
            <Plus className="mr-2 h-4 w-4" />Add Product
          </Button>
        </Link>
      </div>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Package className="h-5 w-5" />Product List</CardTitle>
          <CardDescription>{products.length} product{products.length !== 1 ? "s" : ""} in inventory</CardDescription>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Package className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-4 text-zinc-500 dark:text-zinc-400">No products found</p>
              <Link href="/products/new"><Button variant="link" className="mt-2">Add your first product</Button></Link>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Brand</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.category.name}</TableCell>
                    <TableCell>{product.brand?.name || "-"}</TableCell>
                    <TableCell className="text-right">৳{product.costPrice.toNumber().toLocaleString()}</TableCell>
                    <TableCell className="text-right">৳{product.sellingPrice.toNumber().toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <span className={product.stock && product.stock.quantity <= product.alertQuantity ? "text-red-600 font-medium" : ""}>
                        {product.stock?.quantity || 0}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={product.isActive ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-zinc-100 text-zinc-700"}>
                        {product.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild><Link href={`/products/${product.id}`} className="cursor-pointer"><Eye className="mr-2 h-4 w-4" />View</Link></DropdownMenuItem>
                          <DropdownMenuItem asChild><Link href={`/products/${product.id}/edit`} className="cursor-pointer"><Pencil className="mr-2 h-4 w-4" />Edit</Link></DropdownMenuItem>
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
