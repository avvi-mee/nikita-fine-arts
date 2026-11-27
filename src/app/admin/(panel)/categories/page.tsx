import CategoriesManager from "@/components/admin/CategoriesManager";
import PageHeader from "@/components/admin/PageHeader";
import { sortedCategories } from "@/lib/format";
import { getSiteData } from "@/lib/store";

export default async function CategoriesPage() {
  const { artworks, categories } = await getSiteData();
  return (
    <>
      <PageHeader title="Categories" description="Group your drawings. Drag to change the order of the gallery filters." />
      <CategoriesManager categories={sortedCategories(categories)} artworks={artworks} />
    </>
  );
}
