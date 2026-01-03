import { getClientGroups } from "@/actions/clients";
import { NewClientForm } from "./NewClientForm";

export default async function NewClientPage() {
  const groups = await getClientGroups();
  return <NewClientForm groups={groups} />;
}
