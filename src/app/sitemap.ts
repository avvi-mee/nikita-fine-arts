import type { MetadataRoute } from "next";
import { absoluteUrl, publicArtworks, siteUrl } from "@/lib/format";
import { getSiteData } from "@/lib/store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { artworks } = await getSiteData();
  const base = siteUrl();
  return [
    ...["", "/gallery", "/commissions", "/about", "/contact"].map((path) => ({ url: `${base}${path}` })),
    ...publicArtworks(artworks).map((a) => ({ url: `${base}/art/${a.slug}`, lastModified: a.created_at, images: [absoluteUrl(a.image_url)] })),
  ];
}
