"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { createSupplier } from "@/actions/suppliers";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Truck } from "lucide-react";
import Link from "next/link";

export default function NewSupplierPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isActive, setIsActive] = useState(true);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setErrors({});
    formData.set("isActive", isActive.toString());

    try {
      const result = await createSupplier(formData);
      if (result.success) {
        toast.success(result.message);
        router.push("/suppliers");
      } else {
        if (result.errors) setErrors(result.errors);
        toast.error(result.message || "Failed to create supplier");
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
        <Link href="/suppliers"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Add New Supplier</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Create a new supplier record</p>
        </div>
      </div>

      <Card className="border-0 shadow-lg max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Truck className="h-5 w-5" />Supplier Information</CardTitle>
          <CardDescription>Fill in the details to create a new supplier</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" name="name" placeholder="Supplier name" required disabled={isLoading} />
                {errors.name && <p className="text-sm text-red-500">{errors.name[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input id="companyName" name="companyName" placeholder="Company name" disabled={isLoading} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input id="phone" name="phone" placeholder="+880 1XXX XXXXXX" required disabled={isLoading} />
                {errors.phone && <p className="text-sm text-red-500">{errors.phone[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="altPhone">Alt. Phone</Label>
                <Input id="altPhone" name="altPhone" placeholder="Alternative phone" disabled={isLoading} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="supplier@example.com" disabled={isLoading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vatNumber">VAT Number</Label>
                <Input id="vatNumber" name="vatNumber" placeholder="VAT registration number" disabled={isLoading} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea id="address" name="address" placeholder="Supplier address" disabled={isLoading} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="openingBalance">Opening Balance</Label>
              <Input id="openingBalance" name="openingBalance" type="number" step="0.01" placeholder="0.00" disabled={isLoading} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" placeholder="Additional notes" disabled={isLoading} />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="isActive" checked={isActive} onCheckedChange={(checked) => setIsActive(checked as boolean)} />
              <Label htmlFor="isActive">Supplier is active</Label>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={isLoading} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating...</> : <><Truck className="mr-2 h-4 w-4" />Create Supplier</>}
              </Button>
              <Link href="/suppliers"><Button type="button" variant="outline" disabled={isLoading}>Cancel</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
