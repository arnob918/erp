"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { createPurchaseOrder } from "@/actions/purchases";
import { toast } from "sonner";
import { ArrowLeft, Loader2, ShoppingCart, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

type Supplier = { id: string; name: string; code: string };
type Product = { 
  id: string; 
  name: string; 
  sku: string; 
  costPrice: { toNumber: () => number };
  stock?: { quantity: number } | null;
};

type POItem = {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  stockQty: number;
  unitPrice: number;
  total: number;
};

export function NewPOForm({ suppliers, products }: { suppliers: Supplier[]; products: Product[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [items, setItems] = useState<POItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  const total = items.reduce((sum, item) => sum + item.total, 0);

  function addItem() {
    const product = products.find((p) => p.id === selectedProduct);
    if (!product) return;

    const existing = items.find((i) => i.productId === selectedProduct);
    if (existing) {
      setItems(items.map((i) => 
        i.productId === selectedProduct 
          ? { ...i, quantity: i.quantity + quantity, total: (i.quantity + quantity) * i.unitPrice }
          : i
      ));
    } else {
      const unitPrice = product.costPrice.toNumber();
      setItems([...items, {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantity,
        stockQty: product.stock?.quantity || 0,
        unitPrice,
        total: quantity * unitPrice,
      }]);
    }
    setSelectedProduct("");
    setQuantity(1);
  }

  function removeItem(productId: string) {
    setItems(items.filter((i) => i.productId !== productId));
  }

  function updateQuantity(productId: string, newQty: number) {
    if (newQty < 1) return;
    setItems(items.map((i) => 
      i.productId === productId 
        ? { ...i, quantity: newQty, total: newQty * i.unitPrice }
        : i
    ));
  }

  function updatePrice(productId: string, newPrice: number) {
    if (newPrice < 0) return;
    setItems(items.map((i) => 
      i.productId === productId 
        ? { ...i, unitPrice: newPrice, total: i.quantity * newPrice }
        : i
    ));
  }

  async function handleSubmit(formData: FormData) {
    if (items.length === 0) {
      toast.error("Please add at least one item");
      return;
    }

    setIsLoading(true);
    setErrors({});
    formData.set("items", JSON.stringify(items.map(({ productId, quantity, unitPrice }) => ({ productId, quantity, unitPrice }))));

    try {
      const result = await createPurchaseOrder(formData);
      if (result.success) {
        toast.success(result.message);
        router.push("/purchases");
      } else {
        if (result.errors) setErrors(result.errors);
        toast.error(result.message || "Failed to create PO");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/purchases"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">New Purchase Order</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Create a new purchase order for your supplier</p>
        </div>
      </div>

      <form action={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Products Card */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Products</CardTitle>
                <CardDescription>Add products to the purchase order</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                      <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name} ({p.sku}) - Stock: {p.stock?.quantity || 0}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Input type="number" min="1" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} className="w-24" placeholder="Qty" />
                  <Button type="button" onClick={addItem} disabled={!selectedProduct}><Plus className="h-4 w-4" /></Button>
                </div>

                {items.length > 0 && (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead className="text-center">Stock Qty</TableHead>
                        <TableHead className="text-center">Order Qty</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.productId}>
                          <TableCell className="font-medium">{item.productName}</TableCell>
                          <TableCell className="font-mono text-sm">{item.sku}</TableCell>
                          <TableCell className="text-center">
                            <Badge variant="secondary" className={item.stockQty < 10 ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}>
                              {item.stockQty}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Input 
                              type="number" 
                              min="1" 
                              value={item.quantity} 
                              onChange={(e) => updateQuantity(item.productId, parseInt(e.target.value) || 1)}
                              className="w-20 text-center mx-auto"
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <Input 
                              type="number" 
                              min="0" 
                              step="0.01"
                              value={item.unitPrice} 
                              onChange={(e) => updatePrice(item.productId, parseFloat(e.target.value) || 0)}
                              className="w-28 text-right ml-auto"
                            />
                          </TableCell>
                          <TableCell className="text-right font-medium">৳{item.total.toLocaleString()}</TableCell>
                          <TableCell className="text-right">
                            <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(item.productId)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>

          {/* PO Details */}
          <div className="space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><ShoppingCart className="h-5 w-5" />PO Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="supplierId">Supplier *</Label>
                  <Select name="supplierId" required>
                    <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                    <SelectContent>
                      {suppliers.map((s) => (<SelectItem key={s.id} value={s.id}>{s.name} ({s.code})</SelectItem>))}
                    </SelectContent>
                  </Select>
                  {errors.supplierId && <p className="text-sm text-red-500">{errors.supplierId[0]}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="orderDate">Order Date *</Label>
                  <Input id="orderDate" name="orderDate" type="date" required defaultValue={new Date().toISOString().split("T")[0]} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expectedDelivery">Expected Delivery</Label>
                  <Input id="expectedDelivery" name="expectedDelivery" type="date" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" name="notes" placeholder="Additional notes" rows={2} />
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span>৳{total.toLocaleString()}</span>
                  </div>
                </div>

                <Button type="submit" disabled={isLoading || items.length === 0} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
                  {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating...</> : <><ShoppingCart className="mr-2 h-4 w-4" />Create PO</>}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
