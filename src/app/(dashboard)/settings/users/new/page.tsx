import { getRoles } from "@/actions/auth";
import { db } from "@/lib/db";
import { NewUserForm } from "./NewUserForm";

export default async function NewUserPage() {
  const [roles, departments] = await Promise.all([
    getRoles(),
    db.department.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return <NewUserForm roles={roles} departments={departments} />;
}
