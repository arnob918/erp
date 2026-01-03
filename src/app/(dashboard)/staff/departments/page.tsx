import { getDepartments, getDesignations } from "@/actions/staff";
import { DepartmentsClient } from "./DepartmentsClient";

export default async function DepartmentsPage() {
  const [departments, designations] = await Promise.all([getDepartments(), getDesignations()]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <DepartmentsClient departments={departments as any} designations={designations as any} />;
}
