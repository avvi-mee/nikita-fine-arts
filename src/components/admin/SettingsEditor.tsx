"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { saveSettings } from "@/app/admin/actions";
import { accentVars } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { useUnsavedGuard } from "@/lib/unsaved";
import ImageField from "./ImageField";
import Switch from "./Switch";
import { useAction } from "./Toast";

const ACCENTS = [
  { name: "White", hex: "#FFFFFF" },
  { name: "Blue", hex: "#0071E3" },
  { name: "Graphite", hex: "#3A3A3C" },
  { name: "Forest", hex: "#2F6B4F" },
  { name: "Plum", hex: "#6E3FA3" },
  { name: "Crimson", hex: "#B3261E" },
  { name: "Ochre", hex: "#8A5A00" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[24px] bg-card p-5 ring-1 ring-hairline md:p-8">
      <h2 className="mb-5 text-[21px] font-semibold tracking-[-0.01em]">{title}</h2>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export default function SettingsEditor({ settings, mode }: { settings: Settings; mode: "site" | "pages" }) {
  const [form, setForm] = useState(settings);
  const [synced, setSynced] = useState(settings);
  if (settings !== synced) {
    setSynced(settings);
    setForm(settings);
  }
  const [run, saving] = useAction();
  const dirty = JSON.stringify(form) !== JSON.stringify(settings);
  useUnsavedGuard(dirty);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => setForm((f) => ({ ...f, [key]: value }));
  const input = (key: keyof Settings, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={`s-${key}`}>
        {label}
      </label>
      <input
        id={`s-${key}`}
        className="field"
        value={String(form[key] ?? "")}
        onChange={(e) => set(key, (props.type === "number" ? Number(e.target.value) : e.target.value) as never)}
        {...props}
      />
    </div>
  );
  const area = (key: keyof Settings, label: string, hint?: string) => (
    <div>
      <label className="label" htmlFor={`s-${key}`}>
        {label}
      </label>
      <textarea id={`s-${key}`} className="field min-h-32" value={String(form[key])} onChange={(e) => set(key, e.target.value as never)} />
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveSettings(form));
      }}
      className="space-y-6"
    >
      {mode === "site" ? (
        <>
          <Preview settings={form} />
          <Section title="Name and logo">
            {input("site_name", "Website name", { required: true })}
            {input("artist_name", "Artist name", { required: true })}
            {input("tagline", "Tagline")}
            <div className="grid gap-5 sm:grid-cols-2">
              <ImageField label="Logo" url={form.logo_url} maxSize={600} aspect="aspect-square" hint="Square works best. Leave empty to show the name only." onUploaded={(i) => set("logo_url", i.url)} />
              <ImageField label="Favicon" url={form.favicon_url} maxSize={256} aspect="aspect-square" hint="The small icon in browser tabs." onUploaded={(i) => set("favicon_url", i.url)} />
            </div>
          </Section>
          <Section title="Home page hero">
            <ImageField label="Hero image" url={form.hero_image_url} onUploaded={(i) => set("hero_image_url", i.url)} />
            {input("hero_heading", "Heading")}
            {input("hero_subheading", "Subheading")}
          </Section>
          <Section title="Accent colour">
            <div className="flex flex-wrap items-center gap-3">
              {ACCENTS.map((a) => (
                <button
                  key={a.hex}
                  type="button"
                  onClick={() => set("accent_color", a.hex)}
                  aria-label={a.name}
                  aria-pressed={form.accent_color.toLowerCase() === a.hex.toLowerCase()}
                  className="grid size-11 place-items-center rounded-full ring-offset-2 ring-offset-card transition-transform duration-300 hover:scale-105 aria-pressed:ring-2 aria-pressed:ring-ink"
                  style={{ background: a.hex }}
                />
              ))}
              <label className="flex min-h-11 items-center gap-2 rounded-full bg-ink/[0.06] py-1 pr-4 pl-1 text-sm font-medium">
                <input type="color" value={form.accent_color} onChange={(e) => set("accent_color", e.target.value)} className="size-9 cursor-pointer rounded-full" />
                Custom
              </label>
            </div>
          </Section>
          <Section title="Contact">
            {input("whatsapp_number", "WhatsApp number", { inputMode: "tel", placeholder: "919876543210" })}
            <p className="-mt-3 text-sm text-muted">Include the country code, digits only. For India start with 91.</p>
            {input("email", "Email", { type: "email" })}
            {input("instagram_handle", "Instagram handle", { placeholder: "yourhandle" })}
            {input("google_reviews_url", "Google listing link", { type: "url", placeholder: "https://www.google.com/search?…" })}
            <p className="-mt-3 text-sm text-muted">Shown as “Read reviews on Google” in the trust section. Leave empty to hide it.</p>
          </Section>
          <Section title="Search and intro">
            {area("seo_description", "Search description", "Shown under your site name in Google and in link previews.")}
            <Switch label="Play the intro animation on first visit" checked={form.show_intro_animation} onChange={(v) => set("show_intro_animation", v)} />
          </Section>
        </>
      ) : (
        <>
          <Section title="Story section">
            {input("story_heading", "Heading")}
            {area("story_text", "Story lines", "One short line per row. Each row fades in as visitors scroll.")}
            <ImageField label="Story image" url={form.story_image_url} onUploaded={(i) => set("story_image_url", i.url)} />
          </Section>
          <Section title="About">
            {area("about_text", "About text", "Leave a blank line between paragraphs.")}
            <ImageField label="Portrait" url={form.about_photo_url} aspect="aspect-[4/5]" onUploaded={(i) => set("about_photo_url", i.url)} />
          </Section>
          <Section title="Commissions">
            {area("commission_text", "Commission text")}
            <div className="grid gap-5 sm:grid-cols-2">
              {input("commission_starting_price", "Starting price (₹)", { type: "number", min: 0, inputMode: "numeric" })}
              {input("commission_delivery_time", "Delivery time", { placeholder: "2–3 weeks" })}
            </div>
          </Section>
        </>
      )}

      <AnimatePresence>
        {dirty && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="sticky bottom-20 z-40 flex items-center justify-between gap-3 rounded-[22px] bg-glass p-3 pl-5 shadow-soft ring-1 ring-hairline backdrop-blur-xl md:bottom-6"
          >
            <span className="font-medium">Unsaved changes</span>
            <div className="flex gap-2">
              <button type="button" className="btn btn-quiet" onClick={() => setForm(settings)}>
                Discard
              </button>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

/** Small, static rendering of the live nav bar and hero so changes can be judged before saving. */
function Preview({ settings }: { settings: Settings }) {
  return (
    <div className="overflow-hidden rounded-[24px] ring-1 ring-hairline" style={accentVars(settings.accent_color)} aria-label="Preview">
      <div className="relative aspect-[16/10] bg-alt sm:aspect-[16/8]">
        {settings.hero_image_url && <Image src={settings.hero_image_url} alt="" fill sizes="(min-width: 1024px) 800px, 100vw" className="object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/40 to-transparent" />
        <div className="absolute inset-x-0 top-0 flex h-11 items-center justify-between border-b border-hairline bg-glass px-4 backdrop-blur-xl">
          <span className="flex items-center gap-2 text-[13px] font-semibold">
            {settings.logo_url && <Image src={settings.logo_url} alt="" width={20} height={20} className="size-5 rounded object-contain" />}
            {settings.site_name || "Your name"}
          </span>
          <span className="hidden gap-4 text-[12px] text-muted sm:flex">
            <span>Gallery</span>
            <span>Commissions</span>
            <span>About</span>
            <span>Contact</span>
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-5 text-center sm:p-8">
          <p className="text-[clamp(1.25rem,4vw,2.25rem)] leading-tight font-semibold tracking-[-0.02em]">{settings.hero_heading}</p>
          <p className="mt-1 text-sm text-muted">{settings.hero_subheading}</p>
          <div className="mt-3 flex justify-center gap-2 text-[12px] font-medium">
            <span className="rounded-full bg-accent px-3 py-1.5 text-[var(--on-accent)]">View Gallery</span>
            <span className="rounded-full bg-ink/10 px-3 py-1.5">Commission a Painting</span>
          </div>
        </div>
      </div>
    </div>
  );
}
