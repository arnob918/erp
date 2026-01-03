import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getStaff } from "@/actions/staff";
import { Plus, MoreHorizontal, Pencil, Eye, Users } from "lucide-react";
import Link from "next/link";

export default async function StaffPage() {
  const staff = await getStaff();

  const getStatusBadge = (status: string) => {
    const styles = {
      ACTIVE: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
      ON_LEAVE: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      TERMINATED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    };
    return styles[status as keyof typeof styles] || styles.ACTIVE;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Staff</h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">Manage your employees and staff members</p>
        </div>
        <Link href="/staff/new">
          <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25">
            <Plus className="mr-2 h-4 w-4" />Add Staff
          </Button>
        </Link>
      </div>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" />Staff List</CardTitle>
          <CardDescription>{staff.length} staff member{staff.length !== 1 ? "s" : ""}</CardDescription>
        </CardHeader>
        <CardContent>
          {staff.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-4 text-zinc-500 dark:text-zinc-400">No staff members found</p>
              <Link href="/staff/new"><Button variant="link" className="mt-2">Add your first staff member</Button></Link>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead className="text-right">Salary</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-mono text-sm">{member.employeeId}</TableCell>
                    <TableCell className="font-medium">{member.name}</TableCell>
                    <TableCell>{member.department.name}</TableCell>
                    <TableCell>{member.designation.name}</TableCell>
                    <TableCell>{member.phone}</TableCell>
                    <TableCell className="text-right font-medium">৳{member.salary.toNumber().toLocaleString()}</TableCell>
                    <TableCell><Badge variant="secondary" className={getStatusBadge(member.status)}>{member.status.replace("_", " ")}</Badge></TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild><Link href={`/staff/${member.id}`} className="cursor-pointer"><Eye className="mr-2 h-4 w-4" />View</Link></DropdownMenuItem>
                          <DropdownMenuItem asChild><Link href={`/staff/${member.id}/edit`} className="cursor-pointer"><Pencil className="mr-2 h-4 w-4" />Edit</Link></DropdownMenuItem>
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
