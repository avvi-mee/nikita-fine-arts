"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { useRef } from "react";

/**
 * Apple-style pinned section: the drawing stays centred and grows to fill the screen while
 * the story lines cross-fade beside it. Reduced motion gets a plain image and list instead (CSS switch,
 * so server and client render the same markup).
 */
export default function StoryScroll({ heading, lines, image }: { heading: string; lines: string[]; image: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 0.55], [0.42, 1]);
  const scrim = useTransform(scrollYProgress, [0.25, 0.55], [0, 1]);
  const headingOpacity = useTransform(scrollYProgress, [0, 0.12, 0.2], [1, 1, 0]);

  return (
    <>
      <section className="section wrap hidden motion-reduce:block" aria-label={heading}>
        <h2 className="title max-w-[18ch]">{heading}</h2>
        {image && (
          <div className="relative mt-10 aspect-[4/3] overflow-hidden rounded-[28px]">
            <Image src={image} alt="" fill sizes="(min-width: 1200px) 1120px, 100vw" className="object-cover" />
          </div>
        )}
        <ul className="mt-10 space-y-4 text-[21px]">
          {lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>

      <section
        ref={ref}
        className="relative motion-reduce:hidden"
        style={{ height: `${160 + lines.length * 60}vh` }}
        aria-labelledby="story-heading"
      >
        <div className="sticky top-[52px] h-[calc(100svh-52px)] overflow-hidden">
          <motion.div style={{ scale }} className="absolute inset-0 overflow-hidden rounded-[28px] will-change-transform">
            {image && <Image src={image} alt="" fill sizes="100vw" className="object-cover" />}
          </motion.div>
          <motion.div
            style={{ opacity: scrim }}
            className="absolute inset-0 bg-gradient-to-t from-canvas/90 via-canvas/20 to-transparent md:bg-gradient-to-r md:from-canvas/90 md:via-canvas/40"
          />

          <motion.h2 id="story-heading" style={{ opacity: headingOpacity }} className="title wrap absolute inset-x-0 top-10 text-center md:top-16">
            {heading}
          </motion.h2>

          <div className="wrap absolute inset-x-0 bottom-16 md:top-1/2 md:bottom-auto md:-translate-y-1/2">
            <div className="relative h-[7.5em] max-w-[22ch] text-[clamp(1.5rem,1rem+2vw,2.5rem)] leading-[1.15] font-semibold tracking-[-0.02em] md:h-[6em]">
              {lines.map((line, i) => (
                <StoryLine key={i} progress={scrollYProgress} index={i} count={lines.length}>
                  {line}
                </StoryLine>
              ))}
            </div>
          </div>
        </div>
        <ul className="sr-only">
          {lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>
    </>
  );
}

function StoryLine({
  progress,
  index,
  count,
  children,
}: {
  progress: MotionValue<number>;
  index: number;
  count: number;
  children: React.ReactNode;
}) {
  // Lines share the scroll range after the image has grown; each fades in, holds, then fades out.
  const start = 0.3 + (index / count) * 0.65;
  const end = 0.3 + ((index + 1) / count) * 0.65;
  const fade = (end - start) * 0.3;
  const last = index === count - 1;
  const opacity = useTransform(progress, [start, start + fade, end - fade, end], [0, 1, 1, last ? 1 : 0]);
  const y = useTransform(progress, [start, start + fade, end - fade, end], [24, 0, 0, last ? 0 : -24]);
  return (
    <motion.p aria-hidden style={{ opacity, y }} className="absolute inset-x-0 bottom-0 md:top-0 md:bottom-auto">
      {children}
    </motion.p>
  );
}
