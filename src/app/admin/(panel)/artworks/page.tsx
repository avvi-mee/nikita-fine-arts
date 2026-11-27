import ArtworksManager from "@/components/admin/ArtworksManager";
import PageHeader from "@/components/admin/PageHeader";
import { sortedCategories } from "@/lib/format";
import { getSiteData } from "@/lib/store";

export default async function ArtworksPage() {
  const { artworks, categories } = await getSiteData();
  return (
    <>
      <PageHeader title="Artworks" description="Upload, edit and arrange the drawings on your site." />
      <ArtworksManager artworks={artworks} categories={sortedCategories(categories)} />
    </>
  );
}
