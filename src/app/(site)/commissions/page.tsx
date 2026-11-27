import type { Metadata } from "next";
import BookingButton from "@/components/site/BookingButton";
import Faq from "@/components/site/Faq";
import { Reveal, RevealGroup, RevealItem } from "@/components/site/Motion";
import { COMMISSION_STEPS, commissionFaq, deliveryTime, firstName, startingPrice } from "@/lib/copy";
import { getSiteData } from "@/lib/store";

export const metadata: Metadata = {
  title: "Commissions",
  description: "Commission an original, hand-made artwork: a portrait, a place, a still life or your own idea.",
  alternates: { canonical: "/commissions" },
};

export default async function CommissionsPage() {
  const { settings: s } = await getSiteData();
  const artist = firstName(s);
  const book = (
    <BookingButton
      label="Book a commission"
      heading="Book a commission"
      intro={`Hi ${artist}, I'd like to book a commission.`}
      whatsapp={s.whatsapp_number}
      artist={artist}
      className="btn btn-primary"
      fields={[
        { name: "name", label: "Your name", required: true, autoComplete: "name" },
        { name: "city", label: "City", required: true, autoComplete: "address-level2" },
        { name: "idea", label: "What would you like made?", required: true, multiline: true, placeholder: "A portrait of my parents, a still life for my living room…" },
        { name: "size", label: "Size", placeholder: "e.g. A3, 30 × 40 cm" },
        { name: "date", label: "Needed by", placeholder: "e.g. 15 December" },
      ]}
    />
  );

  return (
    <>
      <section className="wrap pt-16 pb-20 text-center md:pt-24 md:pb-28">
        <div className="rise">
          <h1 className="headline mx-auto max-w-[14ch]">Artwork made just for you.</h1>
          <p className="mx-auto mt-6 max-w-[52ch] text-[19px] text-muted md:text-[21px]">{s.commission_text}</p>
        </div>
        <div style={{ "--delay": "100ms" } as React.CSSProperties} className="rise mt-12 flex flex-wrap justify-center gap-4">
          <div className="min-w-44 rounded-[24px] bg-alt px-8 py-6">
            <p className="text-sm text-muted">Starting at</p>
            <p className="mt-1 text-[32px] font-semibold tracking-[-0.02em]">{startingPrice(s)}</p>
          </div>
          <div className="min-w-44 rounded-[24px] bg-alt px-8 py-6">
            <p className="text-sm text-muted">Ready in</p>
            <p className="mt-1 text-[32px] font-semibold tracking-[-0.02em]">{deliveryTime(s)}</p>
          </div>
        </div>
        <div style={{ "--delay": "200ms" } as React.CSSProperties} className="rise mt-10">
          {book}
        </div>
      </section>

      <section className="bg-alt" aria-labelledby="how">
        <div className="section wrap">
          <Reveal>
            <h2 id="how" className="title">
              How it works.
            </h2>
          </Reveal>
          <RevealGroup as="ol" className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
            {COMMISSION_STEPS.map((step, i) => (
              <RevealItem as="li" key={step.title}>
                <span className="text-[56px] leading-none font-semibold tracking-[-0.03em] text-accent-text">{i + 1}</span>
                <h3 className="mt-5 text-[24px] font-semibold tracking-[-0.01em]">{step.title}</h3>
                <p className="mt-2 max-w-[36ch] text-muted">{step.body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="section wrap max-w-[860px]" aria-labelledby="faq">
        <Reveal>
          <h2 id="faq" className="title">
            Questions, answered.
          </h2>
        </Reveal>
        <Reveal className="mt-10">
          <Faq items={commissionFaq(s)} />
        </Reveal>
        <Reveal className="mt-16 text-center">{book}</Reveal>
      </section>
    </>
  );
}
