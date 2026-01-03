import { getExpenseCategories } from "@/actions/purchases";
import { NewExpenseForm } from "./NewExpenseForm";

export default async function NewExpensePage() {
  const categories = await getExpenseCategories();
  return <NewExpenseForm categories={categories} />;
}
