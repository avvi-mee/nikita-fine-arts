"use client";

import Image from "next/image";
import { useState, ViewTransition } from "react";
import type { Artwork } from "@/lib/types";

type Props = {
  art: Pick<Artwork, "slug" | "title" | "image_url" | "image_width" | "image_height" | "blur_placeholder" | "dominant_color">;
  sizes: string;
  watermark: string;
  priority?: boolean;
  className?: string;
};

/**
 * An artwork image that starts blurred and sharpens once loaded, carries a light watermark,
 * blocks right-click saving, and morphs between pages (same name on gallery card and detail page).
 */
export default function ArtImage({ art, sizes, watermark, priority, className = "" }: Props) {
  const [loaded, setLoaded] = useState(false);
  return (
    <ViewTransition name={`art-${art.slug}`} share="morph" default="none">
      <div
        className={`relative overflow-hidden select-none ${className}`}
        style={{ aspectRatio: `${art.image_width} / ${art.image_height}`, backgroundColor: art.dominant_color }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {art.blur_placeholder && (
          <div
            aria-hidden
            className="absolute inset-0 scale-110 bg-cover bg-center blur-xl"
            style={{ backgroundImage: `url(${art.blur_placeholder})` }}
          />
        )}
        <Image
          src={art.image_url}
          alt={art.title}
          fill
          sizes={sizes}
          preload={priority}
          draggable={false}
          onLoad={() => setLoaded(true)}
          // Above-the-fold images show as soon as they arrive (no wait for JS); the rest fade from blur to sharp.
          className={`object-cover transition-[opacity,transform] duration-700 ease-apple ${loaded || priority ? "scale-100 opacity-100" : "scale-[1.02] opacity-0"}`}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute right-3 bottom-2.5 text-[11px] font-medium tracking-wide text-white/75 [text-shadow:0_1px_3px_rgba(0,0,0,0.45)]"
        >
          © {watermark}
        </span>
      </div>
    </ViewTransition>
  );
}
