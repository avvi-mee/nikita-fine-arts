"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useEffectEvent, useId, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { EASE } from "./Motion";

export type BookingField = {
  name: string;
  label: string;
  required?: boolean;
  multiline?: boolean;
  placeholder?: string;
  autoComplete?: string;
};

type Props = {
  label: string;
  heading: string;
  /** First line of the WhatsApp message, e.g. `Hi Nikita, I'd like to book "Fern".` */
  intro: string;
  whatsapp: string;
  fields: BookingField[];
  link?: string;
  item?: { title: string; detail: string; image: string; color?: string };
  artist: string;
  className?: string;
};

const noSubscribe = () => () => {};

/** Booking flow: button → short form → WhatsApp opens with the booking already written. Nothing is stored. */
export default function BookingButton(props: Props) {
  const [open, setOpen] = useState(false);
  // false on the server and during hydration, true after: portals can only target <body> in the browser
  const isClient = useSyncExternalStore(noSubscribe, () => true, () => false);
  return (
    <>
      <button type="button" className={props.className} onClick={() => setOpen(true)}>
        {props.label}
      </button>
      {/* Portal to <body>: an animated (transformed) ancestor would otherwise trap the fixed overlay inside it */}
      {isClient &&
        createPortal(<AnimatePresence>{open && <BookingSheet {...props} onClose={() => setOpen(false)} />}</AnimatePresence>, document.body)}
    </>
  );
}

function BookingSheet({ heading, intro, whatsapp, fields, link, item, artist, onClose }: Props & { onClose: () => void }) {
  const id = useId();
  const [waUrl, setWaUrl] = useState("");
  const onEscape = useEffectEvent(onClose);

  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onEscape();
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const lines = fields
      .map((f) => [f.label, String(data.get(f.name) ?? "").trim()])
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`);
    const text = [intro, "", ...lines, ...(link ? ["", link] : [])].join("\n");
    const url = `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
    setWaUrl(url);
    window.open(url, "_blank", "noopener");
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" data-lenis-prevent>
      <motion.div
        className="absolute inset-0 bg-black/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        initial={{ y: 48, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 48, opacity: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-[28px] bg-card p-6 ring-1 ring-hairline pb-[max(24px,env(safe-area-inset-bottom))] shadow-soft sm:max-w-md sm:rounded-[28px] sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted">{waUrl ? "Step 2 of 2: send on WhatsApp" : "Step 1 of 2: your details"}</p>
            <h2 id={`${id}-title`} className="mt-1 text-[24px] leading-tight font-semibold tracking-[-0.02em]">
              {heading}
            </h2>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-full bg-ink/[0.06]">
            <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M1 1l12 12M13 1L1 13" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {item && (
          <div className="mt-5 flex items-center gap-4 rounded-2xl bg-ink/[0.06] p-3">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl" style={{ backgroundColor: item.color }}>
              <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">{item.title}</p>
              <p className="text-sm text-muted">{item.detail}</p>
            </div>
          </div>
        )}

        {!waUrl ? (
          <form onSubmit={submit} className="mt-6 space-y-4">
            {fields.map((f, i) => (
              <div key={f.name}>
                <label className="label" htmlFor={`${id}-${f.name}`}>
                  {f.label}
                  {!f.required && " (optional)"}
                </label>
                {f.multiline ? (
                  <textarea id={`${id}-${f.name}`} name={f.name} required={f.required} placeholder={f.placeholder} autoFocus={i === 0} className="field min-h-24" />
                ) : (
                  <input
                    id={`${id}-${f.name}`}
                    name={f.name}
                    required={f.required}
                    placeholder={f.placeholder}
                    autoComplete={f.autoComplete}
                    autoFocus={i === 0}
                    className="field"
                  />
                )}
              </div>
            ))}
            <button className="btn btn-primary w-full">Continue on WhatsApp</button>
            <p className="text-center text-sm text-muted">No payment here. You confirm price and delivery with {artist} on WhatsApp.</p>
          </form>
        ) : (
          <div className="mt-8 text-center">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
              className="mx-auto grid size-16 place-items-center rounded-full bg-[#25d366] text-white"
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </motion.div>
            <p className="mt-5 text-[21px] font-semibold tracking-[-0.01em]">Your message is ready.</p>
            <p className="mx-auto mt-2 max-w-[34ch] text-muted">
              Press send in WhatsApp to share your booking. {artist} replies personally to confirm.
            </p>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6 w-full">
              Open WhatsApp again
            </a>
            <button type="button" onClick={onClose} className="btn btn-quiet mt-3 w-full">
              Done
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
