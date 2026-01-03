import { getClientGroups } from "@/actions/clients";
import { ClientGroupsClient } from "./ClientGroupsClient";

export default async function ClientGroupsPage() {
  const groups = await getClientGroups();
  return <ClientGroupsClient groups={groups} />;
}
