import { getClients } from "@/actions/clients";
import { getProducts } from "@/actions/products";
import { NewInvoiceForm } from "./NewInvoiceForm";

export default async function NewInvoicePage() {
  const [clients, products] = await Promise.all([getClients(), getProducts()]);
  
  // Serialize Decimal fields for client component
  const serializedClients = clients.map(c => ({
    ...c,
    creditLimit: c.creditLimit.toNumber(),
    openingBalance: c.openingBalance.toNumber(),
    currentBalance: c.currentBalance.toNumber(),
  }));
  
  const serializedProducts = products.map(p => ({
    ...p,
    costPrice: p.costPrice.toNumber(),
    sellingPrice: p.sellingPrice.toNumber(),
  }));
  
  return <NewInvoiceForm clients={serializedClients} products={serializedProducts} />;
}
