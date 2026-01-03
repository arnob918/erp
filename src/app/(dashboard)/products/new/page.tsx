import { getCategories, getBrands } from "@/actions/products";
import { NewProductForm } from "./NewProductForm";

export default async function NewProductPage() {
  const [categories, brands] = await Promise.all([getCategories(), getBrands()]);
  return <NewProductForm categories={categories} brands={brands} />;
}
