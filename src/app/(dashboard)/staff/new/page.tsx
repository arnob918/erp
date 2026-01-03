import { getDepartments, getDesignations } from "@/actions/staff";
import { NewStaffForm } from "./NewStaffForm";

export default async function NewStaffPage() {
  const [departments, designations] = await Promise.all([getDepartments(), getDesignations()]);
  return <NewStaffForm departments={departments} designations={designations} />;
}
