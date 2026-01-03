import { getBrands } from "@/actions/products";
import { BrandsClient } from "./BrandsClient";

export default async function BrandsPage() {
  const brands = await getBrands();
  return <BrandsClient brands={brands} />;
}
