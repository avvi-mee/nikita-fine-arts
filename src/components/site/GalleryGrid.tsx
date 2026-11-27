"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Artwork, Category } from "@/lib/types";
import Segmented from "../ui/Segmented";
import ArtCard from "./ArtCard";
import { EASE } from "./Motion";

export default function GalleryGrid({ artworks, categories, siteName }: { artworks: Artwork[]; categories: Category[]; siteName: string }) {
  const [filter, setFilter] = useState("all");
  const options = [
    { value: "all", label: "All" },
    ...categories.filter((c) => artworks.some((a) => a.category_id === c.id)).map((c) => ({ value: c.id, label: c.name })),
    { value: "available", label: "Available" },
    { value: "sold", label: "Sold" },
  ];
  const shown = artworks.filter((a) =>
    filter === "all" ? true : filter === "available" || filter === "sold" ? a.status === filter : a.category_id === filter,
  );

  return (
    <>
      <div className="mt-10 flex justify-center">
        <Segmented label="Filter artworks" options={options} value={filter} onChange={setFilter} />
      </div>

      {shown.length === 0 ? (
        <p className="mt-20 text-center text-[19px] text-muted">Nothing here yet. Try another filter.</p>
      ) : (
        // CSS columns keep each artwork's real proportions (masonry)
        <motion.ul layout className="mt-12 columns-2 gap-4 sm:gap-6 md:columns-3 lg:columns-4 lg:gap-8">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((art, i) => (
              <motion.li
                key={art.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="mb-8 break-inside-avoid lg:mb-12"
              >
                <ArtCard
                  art={art}
                  siteName={siteName}
                  priority={i < 4}
                  heading="h2"
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </>
  );
}
