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
import { createClient } from "@/actions/clients";
import { toast } from "sonner";
import { ArrowLeft, Loader2, UserPlus } from "lucide-react";
import Link from "next/link";

type ClientGroup = { id: string; name: string };

export function NewClientForm({ groups }: { groups: ClientGroup[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isActive, setIsActive] = useState(true);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setErrors({});
    formData.set("isActive", isActive.toString());

    try {
      const result = await createClient(formData);
      if (result.success) {
        toast.success(result.message);
        router.push("/clients");
      } else {
        if (result.errors) setErrors(result.errors);
        toast.error(result.message || "Failed to create client");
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
        <Link href="/clients"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Add New Client</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Create a new client record</p>
        </div>
      </div>

      <Card className="border-0 shadow-lg max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" />Client Information</CardTitle>
          <CardDescription>Fill in the details to create a new client</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" name="name" placeholder="Client name" required disabled={isLoading} />
                {errors.name && <p className="text-sm text-red-500">{errors.name[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input id="phone" name="phone" placeholder="+880 1XXX XXXXXX" required disabled={isLoading} />
                {errors.phone && <p className="text-sm text-red-500">{errors.phone[0]}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="client@example.com" disabled={isLoading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="altPhone">Alt. Phone</Label>
                <Input id="altPhone" name="altPhone" placeholder="Alternative phone" disabled={isLoading} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea id="address" name="address" placeholder="Client address" disabled={isLoading} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="groupId">Group</Label>
                <Select name="groupId">
                  <SelectTrigger><SelectValue placeholder="Select group" /></SelectTrigger>
                  <SelectContent>
                    {groups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>{group.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="creditLimit">Credit Limit</Label>
                <Input id="creditLimit" name="creditLimit" type="number" step="0.01" placeholder="0.00" disabled={isLoading} />
              </div>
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
              <Label htmlFor="isActive">Client is active</Label>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={isLoading} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating...</> : <><UserPlus className="mr-2 h-4 w-4" />Create Client</>}
              </Button>
              <Link href="/clients"><Button type="button" variant="outline" disabled={isLoading}>Cancel</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
