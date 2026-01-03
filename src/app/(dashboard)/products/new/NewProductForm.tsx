"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { createProduct } from "@/actions/products";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Package } from "lucide-react";
import Link from "next/link";

type Category = { id: string; name: string };
type Brand = { id: string; name: string };

export function NewProductForm({ categories, brands }: { categories: Category[]; brands: Brand[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isActive, setIsActive] = useState(true);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setErrors({});
    formData.set("isActive", isActive.toString());

    try {
      const result = await createProduct(formData);
      if (result.success) {
        toast.success(result.message);
        router.push("/products");
      } else {
        if (result.errors) setErrors(result.errors);
        toast.error(result.message || "Failed to create product");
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
        <Link href="/products"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Add New Product</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Create a new product in your inventory</p>
        </div>
      </div>

      <Card className="border-0 shadow-lg max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Package className="h-5 w-5" />Product Information</CardTitle>
          <CardDescription>Fill in the details to create a new product</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" name="name" placeholder="Product name" required disabled={isLoading} />
                {errors.name && <p className="text-sm text-red-500">{errors.name[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="model">Model</Label>
                <Input id="model" name="model" placeholder="Model number" disabled={isLoading} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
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
                <Label htmlFor="brandId">Brand</Label>
                <Select name="brandId">
                  <SelectTrigger><SelectValue placeholder="Select brand" /></SelectTrigger>
                  <SelectContent>
                    {brands.map((brand) => (<SelectItem key={brand.id} value={brand.id}>{brand.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="costPrice">Cost Price *</Label>
                <Input id="costPrice" name="costPrice" type="number" step="0.01" placeholder="0.00" required disabled={isLoading} />
                {errors.costPrice && <p className="text-sm text-red-500">{errors.costPrice[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="sellingPrice">Selling Price *</Label>
                <Input id="sellingPrice" name="sellingPrice" type="number" step="0.01" placeholder="0.00" required disabled={isLoading} />
                {errors.sellingPrice && <p className="text-sm text-red-500">{errors.sellingPrice[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Input id="unit" name="unit" placeholder="pcs" defaultValue="pcs" disabled={isLoading} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="alertQuantity">Alert Quantity</Label>
              <Input id="alertQuantity" name="alertQuantity" type="number" placeholder="10" defaultValue="10" disabled={isLoading} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" placeholder="Product description" disabled={isLoading} />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="isActive" checked={isActive} onCheckedChange={(checked) => setIsActive(checked as boolean)} />
              <Label htmlFor="isActive">Product is active</Label>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={isLoading} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating...</> : <><Package className="mr-2 h-4 w-4" />Create Product</>}
              </Button>
              <Link href="/products"><Button type="button" variant="outline" disabled={isLoading}>Cancel</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
