import type { Metadata } from "next";
import { firstName } from "@/lib/copy";
import { emailLink, instagramLink, whatsappLink } from "@/lib/format";
import { getSiteData } from "@/lib/store";

export const metadata: Metadata = {
  title: "Contact",
  description: "Message the artist on WhatsApp, email or Instagram.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { settings: s } = await getSiteData();
  const handle = s.instagram_handle.replace(/^@/, "");
  const digits = s.whatsapp_number.replace(/\D/g, "");
  // Indian numbers read best as +91 97640 95214
  const phone = digits.length === 12 && digits.startsWith("91") ? `+91 ${digits.slice(2, 7)} ${digits.slice(7)}` : `+${digits}`;
  const cards = [
    { label: "WhatsApp", detail: phone, note: "Fastest reply", href: whatsappLink(s, `Hi ${firstName(s)}! I found your artwork and wanted to say hello.`), external: true },
    { label: "Email", detail: s.email, note: "For longer questions", href: emailLink(s, `Hello from your website`), external: false },
    { label: "Instagram", detail: `@${handle}`, note: "See new work first", href: instagramLink(s), external: true },
  ];

  return (
    <section className="wrap pt-16 pb-24 md:pt-24 md:pb-36">
      <div className="rise text-center">
        <h1 className="headline">Say hello.</h1>
        <p className="mx-auto mt-4 max-w-[40ch] text-[19px] text-muted">Questions about an artwork, a commission or delivery. Pick whichever is easiest.</p>
      </div>
      <div className="mt-14 grid gap-4 md:grid-cols-3 md:gap-6">
        {cards.map((c, i) => (
          <div key={c.label} className="rise" style={{ "--delay": `${100 + i * 80}ms` } as React.CSSProperties}>
            <a
              href={c.href}
              {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex min-h-48 flex-col justify-between rounded-[28px] bg-alt p-7 transition-transform duration-500 ease-apple hover:-translate-y-1 active:scale-[0.98] md:min-h-64 md:p-8"
            >
              <span className="text-sm text-muted">{c.note}</span>
              <span>
                <span className="block text-[32px] font-semibold tracking-[-0.02em]">{c.label}</span>
                <span className="mt-1 block truncate text-[17px] text-accent-text">{c.detail}</span>
              </span>
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
