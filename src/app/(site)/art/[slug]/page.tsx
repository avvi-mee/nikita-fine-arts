import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ArtCard from "@/components/site/ArtCard";
import ArtViewer from "@/components/site/ArtViewer";
import BookingButton from "@/components/site/BookingButton";
import { firstName } from "@/lib/copy";
import { absoluteUrl, emailLink, formatPrice, jsonLd, publicArtworks, siteUrl } from "@/lib/format";
import { getSiteData } from "@/lib/store";
import type { Artwork } from "@/lib/types";

const describe = (art: Artwork, artistName: string) =>
  art.description || `${art.title}, ${art.medium}. An original artwork by ${artistName}.`;

async function findArt(slug: string) {
  const data = await getSiteData();
  const list = publicArtworks(data.artworks);
  const index = list.findIndex((a) => a.slug === slug);
  return { data, list, index, art: list[index] };
}

export async function generateStaticParams() {
  const { artworks } = await getSiteData();
  return publicArtworks(artworks).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/art/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { art, data } = await findArt(slug);
  if (!art) return { title: "Artwork not found" };
  const description = describe(art, data.settings.artist_name);
  return {
    title: art.title,
    description,
    alternates: { canonical: `/art/${art.slug}` },
    openGraph: {
      title: art.title,
      description,
      type: "article",
      images: [{ url: art.image_url, width: art.image_width, height: art.image_height, alt: art.title }],
    },
    twitter: { card: "summary_large_image", images: [art.image_url] },
  };
}

export default function ArtPage({ params }: PageProps<"/art/[slug]">) {
  return (
    <Suspense fallback={<ArtSkeleton />}>
      <ArtDetail params={params} />
    </Suspense>
  );
}

async function ArtDetail({ params }: { params: PageProps<"/art/[slug]">["params"] }) {
  const { slug } = await params;
  const { data, list, index, art } = await findArt(slug);
  if (!art) notFound();
  const s = data.settings;
  const category = data.categories.find((c) => c.id === art.category_id);
  const url = `${siteUrl()}/art/${art.slug}`;
  const price = art.price ? formatPrice(art.price) : "";
  const prev = list[(index - 1 + list.length) % list.length];
  const next = list[(index + 1) % list.length];
  const more = [
    ...list.filter((a) => a.id !== art.id && a.category_id === art.category_id),
    ...list.filter((a) => a.id !== art.id && a.category_id !== art.category_id),
  ].slice(0, 4);

  const artist = firstName(s);
  const booking = {
    className: "btn btn-primary",
    whatsapp: s.whatsapp_number,
    artist,
    link: url,
    item: { title: art.title, detail: art.status === "sold" ? "Sold" : price || "Price on request", image: art.image_url, color: art.dominant_color },
    fields: [
      { name: "name", label: "Your name", required: true, autoComplete: "name" },
      { name: "city", label: "City", required: true, autoComplete: "address-level2" },
      { name: "note", label: "Message", multiline: true, placeholder: "Framing, delivery date, or any question" },
    ],
  };

  const details = [
    ["Category", category?.name],
    ["Medium", art.medium],
    ["Size", art.size],
    ["Year", art.year ? String(art.year) : ""],
  ].filter(([, v]) => v);

  // Lets Google show the price and "in stock / sold" under this page in search results.
  const schema = {
    "@type": "Product",
    name: art.title,
    image: absoluteUrl(art.image_url),
    description: describe(art, s.artist_name),
    url,
    category: category?.name,
    brand: { "@type": "Brand", name: s.site_name },
    ...(art.price > 0 && {
      offers: {
        "@type": "Offer",
        price: art.price,
        priceCurrency: "INR",
        availability: `https://schema.org/${art.status === "sold" ? "SoldOut" : "InStock"}`,
        url,
      },
    }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      {/* Signature detail: the page takes on a soft wash of the drawing's own colour */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 animate-[fade-in_1.2s_var(--ease)_both]"
        style={{ background: `color-mix(in oklab, ${art.dominant_color} 16%, var(--canvas))` }}
      />

      <article className="wrap grid grid-cols-1 gap-10 pt-8 pb-20 md:pt-14 lg:grid-cols-[1.4fr_1fr] lg:gap-16 lg:pb-28">
        {/* z-10 keeps the hover zoom panel above the details column it covers */}
        <div className="lg:sticky lg:top-[84px] lg:z-10 lg:self-start">
          <ArtViewer
            art={art}
            index={index}
            siteName={s.site_name}
            slides={list.map((a) => ({ src: a.image_url, width: a.image_width, height: a.image_height, alt: a.title }))}
          />
        </div>

        <div className="rise lg:pt-6">
          <Link href="/gallery" className="link text-[15px]">
            Back to gallery
          </Link>
          <h1 className="title mt-2">{art.title}</h1>
          <p className="mt-3 text-[24px] font-medium tracking-[-0.01em]">
            {art.status === "sold" ? "Sold" : price || "Price on request"}
          </p>

          <dl className="mt-8 divide-y divide-hairline border-y border-hairline">
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6 py-3 text-[15px]">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>

          {art.description && <p className="mt-8 max-w-[52ch] whitespace-pre-line text-muted">{art.description}</p>}

          <div className="mt-10 flex flex-col gap-3">
            {art.status === "sold" ? (
              <>
                <p className="text-[19px] font-semibold">This piece has found a home.</p>
                <BookingButton
                  label="Request a similar piece"
                  heading="Request a similar piece"
                  intro={`Hi ${artist}, I saw "${art.title}" has sold. Could you make a similar piece for me?`}
                  {...booking}
                />
              </>
            ) : (
              <BookingButton
                label="Book this painting"
                heading={`Book “${art.title}”`}
                intro={`Hi ${artist}, I'd like to book "${art.title}"${price ? ` (${price})` : ""}.`}
                {...booking}
              />
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <a href={emailLink(s, `Enquiry: ${art.title}`)} className="btn btn-secondary">
                Enquire by Email
              </a>
              <a href={`https://ig.me/m/${s.instagram_handle.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                Message on Instagram
              </a>
            </div>
          </div>

          <ul className="mt-8 space-y-2 text-[15px] text-muted">
            {[`Made by hand by ${s.artist_name}`, "Book now, no payment on this website", `Reply from ${artist} personally on WhatsApp`].map((line) => (
              <li key={line} className="flex items-center gap-3">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-ink" aria-hidden>
                  <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {line}
              </li>
            ))}
          </ul>

          {list.length > 1 && (
            <nav aria-label="More artworks" className="mt-12 flex justify-between gap-4 border-t border-hairline pt-6 text-[15px]">
              <Link href={`/art/${prev.slug}`} className="link max-w-[45%] truncate">
                Previous: {prev.title}
              </Link>
              <Link href={`/art/${next.slug}`} className="link max-w-[45%] truncate">
                Next: {next.title}
              </Link>
            </nav>
          )}
        </div>
      </article>

      {more.length > 0 && (
        <section className="wrap pb-24 md:pb-36" aria-labelledby="more-works">
          <h2 id="more-works" className="text-[28px] font-semibold tracking-[-0.02em]">
            More works
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-8">
            {more.map((a) => (
              <li key={a.id}>
                <ArtCard art={a} siteName={s.site_name} sizes="(min-width: 1024px) 25vw, 50vw" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function ArtSkeleton() {
  return (
    <div className="wrap grid gap-10 pt-14 pb-24 lg:grid-cols-[1.4fr_1fr] lg:gap-16" aria-busy="true" aria-label="Loading artwork">
      <div className="skeleton aspect-[4/5] rounded-[24px]" />
      <div className="space-y-4 pt-6">
        <div className="skeleton h-12 w-3/4" />
        <div className="skeleton h-8 w-1/3" />
        <div className="skeleton mt-8 h-40" />
        <div className="skeleton h-12 rounded-full" />
      </div>
    </div>
  );
}
