"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { updateArtwork } from "@/app/admin/actions";
import { formatPrice } from "@/lib/format";
import type { Artwork, ArtworkStatus, Category } from "@/lib/types";
import { useUnsavedGuard } from "@/lib/unsaved";
import Segmented from "../ui/Segmented";
import ImageField from "./ImageField";
import Switch from "./Switch";
import { useAction } from "./Toast";

const STATUS_OPTIONS: { value: ArtworkStatus; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "sold", label: "Sold" },
  { value: "hidden", label: "Hidden" },
];

export default function EditSheet({
  artwork,
  categories,
  onClose,
}: {
  artwork: Artwork;
  categories: Category[];
  onClose: () => void;
}) {
  const [form, setForm] = useState(artwork);
  const [run, saving] = useAction();
  const dirty = JSON.stringify(form) !== JSON.stringify(artwork);
  const firstField = useRef<HTMLInputElement>(null);
  useUnsavedGuard(dirty);

  const set = <K extends keyof Artwork>(key: K, value: Artwork[K]) => setForm((f) => ({ ...f, [key]: value }));
  const close = () => {
    if (!dirty || window.confirm("Discard your changes to this drawing?")) onClose();
  };
  const onEscape = useEffectEvent(close);

  useEffect(() => {
    firstField.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onEscape();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, []);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    run(() => updateArtwork(form.id, form), "Saved · Live now", onClose);
  };

  return (
    <div className="fixed inset-0 z-[55]">
      <motion.div
        className="absolute inset-0 bg-black/30"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={close}
      />
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-title"
        onSubmit={save}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 40 }}
        className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col bg-canvas shadow-soft"
      >
        <header className="flex items-center justify-between border-b border-hairline px-5 py-3">
          <button type="button" onClick={close} className="btn btn-quiet">
            Cancel
          </button>
          <h2 id="edit-title" className="truncate px-3 font-semibold">
            Edit drawing
          </h2>
          <button className="btn btn-primary" disabled={saving || !dirty}>
            {saving ? "Saving…" : "Save"}
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-6">
          {/* Live preview of the public card */}
          <div className="mx-auto w-56">
            <div
              className="relative overflow-hidden rounded-[22px] shadow-soft"
              style={{ aspectRatio: `${form.image_width || 4} / ${form.image_height || 5}`, background: form.dominant_color }}
            >
              <Image src={form.image_url} alt="" fill sizes="224px" className="object-cover" />
              {form.status === "sold" && (
                <span className="absolute top-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                  Sold
                </span>
              )}
            </div>
            <p className="mt-3 font-medium">{form.title || "Untitled"}</p>
            <p className="text-sm text-muted">{form.price ? formatPrice(form.price) : "Price on request"}</p>
          </div>

          <ImageField
            label="Image"
            url={form.image_url}
            onUploaded={(img) =>
              setForm((f) => ({
                ...f,
                image_url: img.url,
                image_width: img.width,
                image_height: img.height,
                blur_placeholder: img.blur,
                dominant_color: img.color,
              }))
            }
          />

          <div>
            <label className="label" htmlFor="f-title">
              Title
            </label>
            <input ref={firstField} id="f-title" className="field" value={form.title} onChange={(e) => set("title", e.target.value)} required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="f-cat">
                Category
              </label>
              <select id="f-cat" className="field" value={form.category_id} onChange={(e) => set("category_id", e.target.value)}>
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="f-price">
                Price (₹)
              </label>
              <input
                id="f-price"
                className="field"
                type="number"
                inputMode="numeric"
                min={0}
                value={form.price || ""}
                onChange={(e) => set("price", Number(e.target.value))}
              />
            </div>
            <div>
              <label className="label" htmlFor="f-medium">
                Medium
              </label>
              <input id="f-medium" className="field" placeholder="Graphite on paper" value={form.medium} onChange={(e) => set("medium", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="f-size">
                Size
              </label>
              <input id="f-size" className="field" placeholder="30 × 40 cm" value={form.size} onChange={(e) => set("size", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="f-year">
                Year
              </label>
              <input
                id="f-year"
                className="field"
                type="number"
                inputMode="numeric"
                value={form.year || ""}
                onChange={(e) => set("year", Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="f-desc">
              Description
            </label>
            <textarea id="f-desc" className="field min-h-32" value={form.description} onChange={(e) => set("description", e.target.value)} />
          </div>

          <div>
            <span className="label">Status</span>
            <Segmented label="Status" options={STATUS_OPTIONS} value={form.status} onChange={(v) => set("status", v)} />
          </div>

          <Switch label="Feature on the home page" checked={form.is_featured} onChange={(v) => set("is_featured", v)} />
        </div>
      </motion.form>
    </div>
  );
}
