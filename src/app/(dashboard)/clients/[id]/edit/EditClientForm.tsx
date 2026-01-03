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
import { updateClient } from "@/actions/clients";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Save, User } from "lucide-react";
import Link from "next/link";

type ClientGroup = { id: string; name: string };
type Client = {
  id: string;
  code: string;
  name: string;
  email: string | null;
  phone: string;
  altPhone: string | null;
  address: string | null;
  groupId: string | null;
  creditLimit: number;
  openingBalance: number;
  currentBalance: number;
  notes: string | null;
  isActive: boolean;
  group: { id: string; name: string } | null;
};

export function EditClientForm({ client, groups }: { client: Client; groups: ClientGroup[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isActive, setIsActive] = useState(client.isActive);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setErrors({});
    formData.set("id", client.id);
    formData.set("isActive", isActive.toString());

    try {
      const result = await updateClient(formData);
      if (result.success) {
        toast.success(result.message);
        router.push(`/clients/${client.id}`);
      } else {
        if (result.errors) setErrors(result.errors);
        toast.error(result.message || "Failed to update client");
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
        <Link href={`/clients/${client.id}`}>
          <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Edit Client</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400 font-mono">{client.code} - {client.name}</p>
        </div>
      </div>

      <form action={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" />Basic Information</CardTitle>
              <CardDescription>Update client details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" name="name" defaultValue={client.name} required />
                {errors.name && <p className="text-sm text-red-500">{errors.name[0]}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone *</Label>
                  <Input id="phone" name="phone" defaultValue={client.phone} required />
                  {errors.phone && <p className="text-sm text-red-500">{errors.phone[0]}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="altPhone">Alt Phone</Label>
                  <Input id="altPhone" name="altPhone" defaultValue={client.altPhone || ""} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={client.email || ""} />
                {errors.email && <p className="text-sm text-red-500">{errors.email[0]}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea id="address" name="address" defaultValue={client.address || ""} rows={2} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="groupId">Group</Label>
                <Select name="groupId" defaultValue={client.groupId || ""}>
                  <SelectTrigger><SelectValue placeholder="Select group" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="no-group">No Group</SelectItem>
                    {groups.map((group) => (<SelectItem key={group.id} value={group.id}>{group.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Financial & Settings</CardTitle>
              <CardDescription>Update credit and status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="creditLimit">Credit Limit (৳)</Label>
                <Input id="creditLimit" name="creditLimit" type="number" step="0.01" defaultValue={client.creditLimit} />
              </div>

              <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-800/50">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Opening Balance</span>
                  <span className="font-medium">৳{client.openingBalance.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-zinc-500">Current Balance</span>
                  <span className={`font-bold ${client.currentBalance > 0 ? "text-red-600" : "text-emerald-600"}`}>
                    ৳{client.currentBalance.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" name="notes" defaultValue={client.notes || ""} rows={3} placeholder="Additional notes" />
              </div>

              <div className="flex items-center space-x-2 pt-4">
                <Checkbox id="isActive" checked={isActive} onCheckedChange={(checked) => setIsActive(checked === true)} />
                <Label htmlFor="isActive" className="text-sm font-medium leading-none cursor-pointer">Active Client</Label>
              </div>

              <div className="flex gap-4 pt-6">
                <Button type="submit" disabled={isLoading} className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
                  {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : <><Save className="mr-2 h-4 w-4" />Save Changes</>}
                </Button>
                <Link href={`/clients/${client.id}`}>
                  <Button type="button" variant="outline" disabled={isLoading}>Cancel</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
