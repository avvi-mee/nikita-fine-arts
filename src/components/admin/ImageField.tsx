"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/image-client";
import type { UploadedImage } from "@/lib/types";
import { useToast } from "./Toast";

/** One replaceable image: shows the current one, uploads a new one with a progress bar. */
export default function ImageField({
  label,
  url,
  onUploaded,
  maxSize,
  aspect = "aspect-[4/3]",
  hint,
}: {
  label: string;
  url: string;
  onUploaded: (img: UploadedImage) => void;
  maxSize?: number;
  aspect?: string;
  hint?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const toast = useToast();

  async function pick(file: File | undefined) {
    if (!file) return;
    setProgress(0);
    try {
      onUploaded(await uploadImage(file, setProgress, maxSize));
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-4">
        <div className={`relative w-28 shrink-0 overflow-hidden rounded-2xl bg-alt ring-1 ring-hairline ${aspect}`}>
          {url && <Image src={url} alt="" fill sizes="112px" className="object-cover" />}
          {progress !== null && (
            <div className="absolute inset-x-2 bottom-2 h-1.5 overflow-hidden rounded-full bg-black/20">
              <div className="h-full origin-left rounded-full bg-accent" style={{ transform: `scaleX(${progress / 100})` }} />
            </div>
          )}
        </div>
        <div>
          <button type="button" className="btn btn-secondary" onClick={() => input.current?.click()} disabled={progress !== null}>
            {progress !== null ? `Uploading ${Math.round(progress)}%` : url ? "Replace" : "Upload"}
          </button>
          {hint && <p className="mt-2 text-sm text-muted">{hint}</p>}
        </div>
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}
