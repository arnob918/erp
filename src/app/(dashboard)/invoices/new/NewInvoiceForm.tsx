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
import { createInvoice } from "@/actions/invoices";
import { toast } from "sonner";
import { ArrowLeft, Loader2, FileText, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

type Client = { id: string; name: string; code: string };
type Product = { id: string; name: string; sku: string; sellingPrice: number };

type InvoiceItem = {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
};

export function NewInvoiceForm({ clients, products }: { clients: Client[]; products: Product[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);

  function addItem() {
    const product = products.find((p) => p.id === selectedProduct);
    if (!product) return;

    const existing = items.find((i) => i.productId === selectedProduct);
    if (existing) {
      setItems(items.map((i) => 
        i.productId === selectedProduct 
          ? { ...i, quantity: i.quantity + quantity, total: (i.quantity + quantity) * i.unitPrice - i.discount }
          : i
      ));
    } else {
      const unitPrice = product.sellingPrice;
      setItems([...items, {
        productId: product.id,
        productName: product.name,
        quantity,
        unitPrice,
        discount: 0,
        total: quantity * unitPrice,
      }]);
    }
    setSelectedProduct("");
    setQuantity(1);
  }

  function removeItem(productId: string) {
    setItems(items.filter((i) => i.productId !== productId));
  }

  async function handleSubmit(formData: FormData) {
    if (items.length === 0) {
      toast.error("Please add at least one item");
      return;
    }

    setIsLoading(true);
    setErrors({});
    formData.set("items", JSON.stringify(items));

    try {
      const result = await createInvoice(formData);
      if (result.success) {
        toast.success(result.message);
        router.push("/invoices");
      } else {
        if (result.errors) setErrors(result.errors);
        toast.error(result.message || "Failed to create invoice");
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
        <Link href="/invoices"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">New Invoice</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Create a new sales invoice</p>
        </div>
      </div>

      <form action={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Items Card */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Invoice Items</CardTitle>
                <CardDescription>Add products to the invoice</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                      <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (<SelectItem key={p.id} value={p.id}>{p.name} - ৳{p.sellingPrice}</SelectItem>))}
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
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.productId}>
                          <TableCell className="font-medium">{item.productName}</TableCell>
                          <TableCell className="text-right">৳{item.unitPrice.toLocaleString()}</TableCell>
                          <TableCell className="text-right">{item.quantity}</TableCell>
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

          {/* Invoice Details */}
          <div className="space-y-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" />Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clientId">Client *</Label>
                  <Select name="clientId" required>
                    <SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger>
                    <SelectContent>
                      {clients.map((c) => (<SelectItem key={c.id} value={c.id}>{c.name} ({c.code})</SelectItem>))}
                    </SelectContent>
                  </Select>
                  {errors.clientId && <p className="text-sm text-red-500">{errors.clientId[0]}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="invoiceDate">Date *</Label>
                  <Input id="invoiceDate" name="invoiceDate" type="date" required defaultValue={new Date().toISOString().split("T")[0]} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="saleType">Sale Type *</Label>
                  <Select name="saleType" defaultValue="CASH">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CASH">Cash</SelectItem>
                      <SelectItem value="CREDIT">Credit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tax">Tax</Label>
                    <Input id="tax" name="tax" type="number" step="0.01" placeholder="0.00" defaultValue="0" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="discount">Discount</Label>
                    <Input id="discount" name="discount" type="number" step="0.01" placeholder="0.00" defaultValue="0" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" name="notes" placeholder="Optional notes" rows={2} />
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Subtotal:</span>
                    <span>৳{subtotal.toLocaleString()}</span>
                  </div>
                </div>

                <Button type="submit" disabled={isLoading || items.length === 0} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
                  {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating...</> : <><FileText className="mr-2 h-4 w-4" />Create Invoice</>}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
