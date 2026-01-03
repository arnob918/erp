"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createDepartment, createDesignation, deleteDepartment } from "@/actions/staff";
import { toast } from "sonner";
import { Plus, Trash2, Building2, Loader2 } from "lucide-react";

type Department = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  _count?: { staff: number; designations: number };
};

type Designation = {
  id: string;
  name: string;
  department: { name: string };
  _count?: { staff: number };
};

export function DepartmentsClient({ departments, designations }: { departments: Department[]; designations: Designation[] }) {
  const [isLoading, setIsLoading] = useState(false);
  const [deptOpen, setDeptOpen] = useState(false);
  const [desOpen, setDesOpen] = useState(false);

  async function handleCreateDept(formData: FormData) {
    setIsLoading(true);
    try {
      const result = await createDepartment(formData);
      if (result.success) {
        toast.success(result.message);
        setDeptOpen(false);
      } else {
        toast.error(result.message || "Failed to create department");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateDes(formData: FormData) {
    setIsLoading(true);
    try {
      const result = await createDesignation(formData);
      if (result.success) {
        toast.success(result.message);
        setDesOpen(false);
      } else {
        toast.error(result.message || "Failed to create designation");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDeleteDept(id: string) {
    const result = await deleteDepartment(id);
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Departments</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Manage departments and designations</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={deptOpen} onOpenChange={setDeptOpen}>
            <DialogTrigger asChild>
              <Button variant="outline"><Plus className="mr-2 h-4 w-4" />Add Department</Button>
            </DialogTrigger>
            <DialogContent>
              <form action={handleCreateDept}>
                <DialogHeader><DialogTitle>Add Department</DialogTitle></DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input id="name" name="name" placeholder="Department name" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input id="description" name="description" placeholder="Optional description" />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Create
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog open={desOpen} onOpenChange={setDesOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
                <Plus className="mr-2 h-4 w-4" />Add Designation
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form action={handleCreateDes}>
                <DialogHeader><DialogTitle>Add Designation</DialogTitle></DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="departmentId">Department *</Label>
                    <Select name="departmentId" required>
                      <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                      <SelectContent>
                        {departments.map((dept) => (<SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input id="name" name="name" placeholder="Designation name" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input id="description" name="description" placeholder="Optional description" />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Create
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5" />Departments</CardTitle>
            <CardDescription>{departments.length} departments</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departments.map((dept) => (
                  <TableRow key={dept.id}>
                    <TableCell className="font-medium">{dept.name}</TableCell>
                    <TableCell>{dept._count?.staff || 0}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={dept.isActive ? "bg-emerald-100 text-emerald-700" : "bg-zinc-100 text-zinc-700"}>
                        {dept.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteDept(dept.id)} disabled={(dept._count?.staff ?? 0) > 0}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Designations</CardTitle>
            <CardDescription>{designations.length} designations</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Staff</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {designations.map((des) => (
                  <TableRow key={des.id}>
                    <TableCell className="font-medium">{des.name}</TableCell>
                    <TableCell>{des.department.name}</TableCell>
                    <TableCell>{des._count?.staff || 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
