"use client";

import { AnimatePresence, motion, useMotionTemplate, useMotionValue } from "motion/react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import type { SlideImage } from "yet-another-react-lightbox";
import type { Artwork } from "@/lib/types";
import ArtImage from "./ArtImage";
import { EASE } from "./Motion";

// Loaded on first open so the lightbox never weighs down the page.
const Lightbox = dynamic(() => import("./Lightbox"), { ssr: false });

const ZOOM = 2.5;
// The details column is 1fr next to the image's 1.4fr, so this makes the zoom panel cover it exactly.
const PANEL_RATIO = 1 / 1.4;

/**
 * Large artwork image. On desktop, hovering shows a lens and a magnified zoom panel over the details column;
 * clicking (or tapping on phones) opens the full-screen lightbox with pinch/scroll zoom.
 */
export default function ArtViewer({
  art,
  slides,
  index,
  siteName,
}: {
  art: Artwork;
  slides: SlideImage[];
  index: number;
  siteName: string;
}) {
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState<{ w: number; h: number; panel: number } | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const lensX = useMotionValue(0);
  const lensY = useMotionValue(0);
  const bgX = useMotionValue(0);
  const bgY = useMotionValue(0);
  const bgPosition = useMotionTemplate`${bgX}px ${bgY}px`;

  const start = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !window.matchMedia("(min-width: 1024px)").matches) return;
    const r = wrap.current!.getBoundingClientRect();
    setBox({ w: r.width, h: r.height, panel: Math.min(r.width * PANEL_RATIO, r.height) });
    move(e, r);
  };

  const move = (e: React.PointerEvent, rect?: DOMRect) => {
    const r = rect ?? wrap.current!.getBoundingClientRect();
    const lens = Math.min(r.width * PANEL_RATIO, r.height) / ZOOM;
    const x = Math.min(Math.max(e.clientX - r.left - lens / 2, 0), r.width - lens);
    const y = Math.min(Math.max(e.clientY - r.top - lens / 2, 0), r.height - lens);
    lensX.set(x);
    lensY.set(y);
    bgX.set(-x * ZOOM);
    bgY.set(-y * ZOOM);
  };

  return (
    <div ref={wrap} className="relative" onPointerEnter={start} onPointerMove={(e) => {
        if (box) move(e);
      }} onPointerLeave={() => setBox(null)}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`View ${art.title} full screen`}
        className="block w-full cursor-zoom-in rounded-[24px]"
      >
        <ArtImage art={art} priority sizes="(min-width: 1024px) 58vw, 100vw" watermark={siteName} className="rounded-[24px] shadow-soft" />
      </button>

      <AnimatePresence>
        {box && (
          <>
            <motion.div
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 rounded-xl bg-white/25 ring-1 ring-black/25 backdrop-brightness-105"
              style={{ x: lensX, y: lensY, width: box.panel / ZOOM, height: box.panel / ZOOM }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
            <motion.div
              aria-hidden
              className="pointer-events-none absolute top-0 z-20 overflow-hidden rounded-[24px] bg-canvas bg-no-repeat shadow-soft ring-1 ring-hairline"
              style={{
                left: "calc(100% + 4rem)",
                width: box.panel,
                height: box.panel,
                backgroundImage: `url(${art.image_url})`,
                backgroundSize: `${box.w * ZOOM}px ${box.h * ZOOM}px`,
                backgroundPosition: bgPosition,
                backgroundColor: art.dominant_color,
              }}
              initial={{ opacity: 0, scale: 0.96, x: -12 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.96, x: -12 }}
              transition={{ duration: 0.35, ease: EASE }}
            />
          </>
        )}
      </AnimatePresence>

      {open && <Lightbox slides={slides} index={index} onClose={() => setOpen(false)} />}
    </div>
  );
}
