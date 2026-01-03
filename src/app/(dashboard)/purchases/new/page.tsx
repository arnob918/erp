import { getSuppliers } from "@/actions/suppliers";
import { getProducts } from "@/actions/products";
import { NewPOForm } from "./NewPOForm";

export default async function NewPOPage() {
  const [suppliers, products] = await Promise.all([getSuppliers(), getProducts()]);
  return <NewPOForm suppliers={suppliers} products={products} />;
}
