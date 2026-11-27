import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ArtImage from "@/components/site/ArtImage";
import { Reveal, RevealGroup, RevealItem } from "@/components/site/Motion";
import { publicArtworks } from "@/lib/format";
import { getSiteData } from "@/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData();
  return { title: "About", description: settings.about_text.slice(0, 160), alternates: { canonical: "/about" } };
}

export default async function AboutPage() {
  const { settings: s, artworks } = await getSiteData();
  const paragraphs = s.about_text.split(/\n\s*\n/).filter(Boolean);
  // Recent drawings stand in as studio/process photos.
  const studio = [...publicArtworks(artworks)].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 3);

  return (
    <>
      <section className="wrap grid grid-cols-1 items-center gap-10 pt-12 pb-20 md:pt-20 lg:grid-cols-2 lg:gap-20 lg:pb-32">
        <div className="rise">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-alt">
            {s.about_photo_url && (
              <Image src={s.about_photo_url} alt={s.artist_name} fill preload sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            )}
          </div>
        </div>
        <div className="rise" style={{ "--delay": "80ms" } as React.CSSProperties}>
          <h1 className="headline">About</h1>
          <div className="mt-8 space-y-5 text-[19px] leading-[1.6] text-muted md:text-[21px]">
            {paragraphs.map((p, i) => (
              <p key={i} className="max-w-[46ch]">
                {p}
              </p>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/gallery" className="btn btn-primary">
              View Gallery
            </Link>
            <Link href="/contact" className="btn btn-secondary">
              Get in touch
            </Link>
          </div>
        </div>
      </section>

      {studio.length > 0 && (
        <section className="bg-alt" aria-labelledby="studio">
          <div className="section wrap">
            <Reveal>
              <h2 id="studio" className="title">
                Recently in the studio.
              </h2>
            </Reveal>
            <RevealGroup className="mt-12 grid items-start gap-4 sm:grid-cols-3 md:gap-6">
              {studio.map((a) => (
                <RevealItem key={a.id}>
                  <ArtImage art={a} watermark={s.site_name} sizes="(min-width: 640px) 33vw, 100vw" className="rounded-[24px]" />
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      )}
    </>
  );
}
