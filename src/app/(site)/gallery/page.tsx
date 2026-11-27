import type { Metadata } from "next";
import GalleryGrid from "@/components/site/GalleryGrid";
import { publicArtworks, sortedCategories } from "@/lib/format";
import { getSiteData } from "@/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData();
  return {
    title: "Gallery",
    description: `Original artwork by ${settings.artist_name}, available to book directly from the artist.`,
    alternates: { canonical: "/gallery" },
  };
}

export default async function GalleryPage() {
  const { settings, artworks, categories } = await getSiteData();
  return (
    <div className="wrap pt-16 pb-24 md:pt-24 md:pb-36">
      <div className="rise text-center">
        <h1 className="headline">Gallery</h1>
        <p className="mx-auto mt-4 max-w-[40ch] text-[19px] text-muted">Every piece here is an original, made by hand. Tap one to see it up close and book it.</p>
      </div>
      <GalleryGrid artworks={publicArtworks(artworks)} categories={sortedCategories(categories)} siteName={settings.site_name} />
    </div>
  );
}
