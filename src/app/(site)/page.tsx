import Image from "next/image";
import Link from "next/link";
import ArtCard from "@/components/site/ArtCard";
import Hero from "@/components/site/Hero";
import Intro from "@/components/site/Intro";
import { Reveal, RevealGroup, RevealItem } from "@/components/site/Motion";
import StoryScroll from "@/components/site/StoryScroll";
import TrustSection from "@/components/site/TrustSection";
import { firstName, PROCESS_STEPS } from "@/lib/copy";
import type { Metadata } from "next";
import { absoluteUrl, instagramLink, jsonLd, publicArtworks, siteUrl, storyLines, whatsappLink } from "@/lib/format";
import { getSiteData } from "@/lib/store";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const { settings: s, artworks } = await getSiteData();
  const visible = publicArtworks(artworks);
  // Tells Google the site's name and who the artist is (helps searches for the artist's name).
  const schema = {
    "@graph": [
      { "@type": "WebSite", name: s.site_name, url: siteUrl() },
      {
        "@type": "Person",
        name: s.artist_name,
        jobTitle: "Artist",
        url: siteUrl(),
        description: s.seo_description,
        image: s.about_photo_url ? absoluteUrl(s.about_photo_url) : undefined,
        sameAs: s.instagram_handle ? [instagramLink(s)] : undefined,
      },
    ],
  };
  const featured = (visible.some((a) => a.is_featured) ? visible.filter((a) => a.is_featured) : visible).slice(0, 6);
  const aboutLines = s.about_text.split(/\n\s*\n/)[0];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      {s.show_intro_animation && <Intro name={s.site_name} />}
      <Hero image={s.hero_image_url} heading={s.hero_heading} subheading={s.hero_subheading} />
      <StoryScroll heading={s.story_heading} lines={storyLines(s.story_text)} image={s.story_image_url} />

      {featured.length > 0 && (
        <section className="section wrap" aria-labelledby="featured">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="featured" className="title">
              Featured works
            </h2>
            <Link href="/gallery" className="link text-[17px]">
              See the full gallery
            </Link>
          </Reveal>
          {/* Two columns, the right one dropped lower for a staggered rhythm */}
          <div className="mt-14 grid gap-14 md:grid-cols-2 md:gap-x-12 md:gap-y-24 md:pb-32">
            {featured.map((art, i) => (
              <Reveal key={art.id} className={i % 2 === 1 ? "md:translate-y-32" : ""} delay={(i % 2) * 0.08}>
                <ArtCard art={art} siteName={s.site_name} sizes="(min-width: 768px) 50vw, 100vw" large />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <TrustSection settings={s} />

      <section className="bg-alt" aria-labelledby="process">
        <div className="section wrap">
          <Reveal>
            <h2 id="process" className="title">
              From first idea to finished artwork.
            </h2>
          </Reveal>
          <RevealGroup as="ol" className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
            {PROCESS_STEPS.map((step, i) => (
              <RevealItem as="li" key={step.title}>
                <span className="text-[56px] leading-none font-semibold tracking-[-0.03em] text-accent-text">{i + 1}</span>
                <h3 className="mt-5 text-[24px] font-semibold tracking-[-0.01em]">{step.title}</h3>
                <p className="mt-2 max-w-[36ch] text-muted">{step.body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="section wrap grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16" aria-labelledby="about-teaser">
        <Reveal>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-alt">
            {s.about_photo_url && (
              <Image src={s.about_photo_url} alt={s.artist_name} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            )}
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 id="about-teaser" className="title">
            The hand behind the work.
          </h2>
          <p className="mt-5 line-clamp-3 max-w-[44ch] text-[19px] text-muted">{aboutLines}</p>
          <Link href="/about" className="link mt-4 text-[17px]">
            Read the story
          </Link>
        </Reveal>
      </section>

      <section className="bg-alt" aria-labelledby="cta">
        <Reveal className="section wrap text-center">
          <h2 id="cta" className="headline">
            Own an original.
          </h2>
          <p className="mx-auto mt-5 max-w-[40ch] text-[19px] text-muted">
            Choose a piece and book it in a minute. {firstName(s)} replies to you personally on WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/gallery" className="btn btn-primary">
              Choose a painting
            </Link>
            <a
              href={whatsappLink(s, `Hi ${firstName(s)}, I'd like to know more about your artwork.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              Message on WhatsApp
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
