"use client";

import { useEffect } from "react";
import YARL, { type SlideImage } from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";

/** Full-screen viewer: pinch or scroll to zoom, swipe or arrow keys for next/previous, Esc to close. */
export default function Lightbox({ slides, index, onClose }: { slides: SlideImage[]; index: number; onClose: () => void }) {
  useEffect(() => {
    const block = (e: MouseEvent) => e.preventDefault();
    document.addEventListener("contextmenu", block);
    return () => document.removeEventListener("contextmenu", block);
  }, []);

  return (
    <YARL
      open
      close={onClose}
      index={index}
      slides={slides}
      plugins={[Zoom]}
      zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true }}
      animation={{ fade: 300, swipe: 450 }}
      controller={{ closeOnBackdropClick: true }}
      styles={{ container: { backgroundColor: "rgba(0, 0, 0, 0.94)" } }}
    />
  );
}
