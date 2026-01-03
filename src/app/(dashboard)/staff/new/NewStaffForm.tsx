"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createStaff } from "@/actions/staff";
import { toast } from "sonner";
import { ArrowLeft, Loader2, UserPlus } from "lucide-react";
import Link from "next/link";

type Department = { id: string; name: string };
type Designation = { id: string; name: string; departmentId: string };

export function NewStaffForm({ departments, designations }: { departments: Department[]; designations: Designation[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [selectedDept, setSelectedDept] = useState<string>("");

  const filteredDesignations = designations.filter(d => d.departmentId === selectedDept);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setErrors({});

    try {
      const result = await createStaff(formData);
      if (result.success) {
        toast.success(result.message);
        router.push("/staff");
      } else {
        if (result.errors) setErrors(result.errors);
        toast.error(result.message || "Failed to add staff");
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
        <Link href="/staff"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Add New Staff</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Create a new staff member record</p>
        </div>
      </div>

      <Card className="border-0 shadow-lg max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" />Staff Information</CardTitle>
          <CardDescription>Fill in the details to add a new staff member</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" name="name" placeholder="Full name" required disabled={isLoading} />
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
                <Input id="email" name="email" type="email" placeholder="staff@example.com" disabled={isLoading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergencyContact">Emergency Contact</Label>
                <Input id="emergencyContact" name="emergencyContact" placeholder="Emergency phone" disabled={isLoading} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea id="address" name="address" placeholder="Full address" disabled={isLoading} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="departmentId">Department *</Label>
                <Select name="departmentId" required onValueChange={setSelectedDept}>
                  <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (<SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>))}
                  </SelectContent>
                </Select>
                {errors.departmentId && <p className="text-sm text-red-500">{errors.departmentId[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="designationId">Designation *</Label>
                <Select name="designationId" required disabled={!selectedDept}>
                  <SelectTrigger><SelectValue placeholder="Select designation" /></SelectTrigger>
                  <SelectContent>
                    {filteredDesignations.map((des) => (<SelectItem key={des.id} value={des.id}>{des.name}</SelectItem>))}
                  </SelectContent>
                </Select>
                {errors.designationId && <p className="text-sm text-red-500">{errors.designationId[0]}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="joiningDate">Joining Date *</Label>
                <Input id="joiningDate" name="joiningDate" type="date" required disabled={isLoading} />
                {errors.joiningDate && <p className="text-sm text-red-500">{errors.joiningDate[0]}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary">Salary *</Label>
                <Input id="salary" name="salary" type="number" step="0.01" placeholder="0.00" required disabled={isLoading} />
                {errors.salary && <p className="text-sm text-red-500">{errors.salary[0]}</p>}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={isLoading} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Adding...</> : <><UserPlus className="mr-2 h-4 w-4" />Add Staff</>}
              </Button>
              <Link href="/staff"><Button type="button" variant="outline" disabled={isLoading}>Cancel</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
