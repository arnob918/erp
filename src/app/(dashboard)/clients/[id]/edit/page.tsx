import { notFound } from "next/navigation";
import { getClientById, getClientGroups } from "@/actions/clients";
import { EditClientForm } from "./EditClientForm";

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [client, groups] = await Promise.all([
    getClientById(id),
    getClientGroups(),
  ]);

  if (!client) {
    notFound();
  }

  // Serialize Decimal fields for client component
  const serializedClient = {
    ...client,
    creditLimit: client.creditLimit.toNumber(),
    openingBalance: client.openingBalance.toNumber(),
    currentBalance: client.currentBalance.toNumber(),
  };

  return <EditClientForm client={serializedClient} groups={groups} />;
}
