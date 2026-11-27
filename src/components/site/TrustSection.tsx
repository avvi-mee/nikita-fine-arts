import { trustPoints } from "@/lib/copy";
import { instagramLink } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { Reveal, RevealGroup, RevealItem } from "./Motion";

/** Reasons to trust the artist, plus links to the real Google listing and Instagram (no invented reviews). */
export default function TrustSection({ settings: s }: { settings: Settings }) {
  const handle = s.instagram_handle.replace(/^@/, "");
  const links = [
    s.google_reviews_url && {
      href: s.google_reviews_url,
      label: "Find the studio on Google",
      body: "See the studio's location and what visitors say in their reviews.",
      cta: "Read reviews on Google",
    },
    handle && {
      href: instagramLink(s),
      label: `@${handle} on Instagram`,
      body: "Follow new work, studio moments and work in progress.",
      cta: "Open Instagram",
    },
  ].filter(Boolean) as { href: string; label: string; body: string; cta: string }[];

  return (
    <section className="section wrap" aria-labelledby="trust">
      <Reveal>
        <h2 id="trust" className="title max-w-[18ch]">
          Buy with confidence.
        </h2>
      </Reveal>
      <RevealGroup as="ul" className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
        {trustPoints(s).map((p) => (
          <RevealItem as="li" key={p.title} className="border-t border-ink pt-6">
            <h3 className="text-[21px] font-semibold tracking-[-0.01em]">{p.title}</h3>
            <p className="mt-2 max-w-[36ch] text-muted">{p.body}</p>
          </RevealItem>
        ))}
      </RevealGroup>
      {links.length > 0 && (
        <RevealGroup className="mt-14 grid gap-4 md:grid-cols-2 md:gap-6">
          {links.map((l) => (
            <RevealItem key={l.href}>
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col justify-between gap-8 rounded-[28px] bg-alt p-7 transition-transform duration-500 ease-apple hover:-translate-y-1 active:scale-[0.98] md:p-9"
              >
                <span>
                  <span className="block text-[24px] font-semibold tracking-[-0.02em]">{l.label}</span>
                  <span className="mt-2 block text-muted">{l.body}</span>
                </span>
                <span className="link self-start text-[17px] text-ink">{l.cta}</span>
              </a>
            </RevealItem>
          ))}
        </RevealGroup>
      )}
    </section>
  );
}
