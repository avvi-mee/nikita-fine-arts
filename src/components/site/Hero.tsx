"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { onIntroDone } from "./Intro";
import { EASE } from "./Motion";

export default function Hero({ image, heading, subheading }: { image: string; heading: string; subheading: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  useEffect(() => onIntroDone(() => setReady(true)), []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const parallax = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "20%"]);
  const words = heading.split(/\s+/).filter(Boolean);
  const after = words.length * 0.08 + 0.3;

  return (
    <section ref={ref} className="relative h-[calc(100svh-52px)] min-h-[560px] overflow-hidden" aria-labelledby="hero-heading">
      <motion.div style={{ y: parallax }} className="absolute inset-0">
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.1 }}
          animate={ready ? { scale: 1 } : undefined}
          transition={{ duration: 2, ease: EASE }}
        >
          {image && <Image src={image} alt="" fill preload sizes="100vw" className="object-cover" />}
        </motion.div>
      </motion.div>
      {/* Keeps the heading readable on any artwork */}
      <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/50 to-canvas/0" />

      <div className="wrap relative flex h-full flex-col items-center justify-end pb-20 text-center md:pb-28">
        <h1 id="hero-heading" className="headline max-w-[16ch]">
          {words.map((word, i) => (
            <motion.span
              key={i}
              className="inline-block whitespace-pre"
              initial={{ opacity: 0, y: 24 }}
              animate={ready ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.9, ease: EASE, delay: i * 0.08 }}
            >
              {word}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          ))}
        </h1>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={ready ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.9, ease: EASE, delay: after }}
        >
          <p className="mx-auto mt-5 max-w-[40ch] text-[19px] text-muted md:text-[21px]">{subheading}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/gallery" className="btn btn-primary">
              View Gallery
            </Link>
            <Link href="/commissions" className="btn btn-secondary">
              Commission a Painting
            </Link>
          </div>
        </motion.div>
      </div>

      <motion.div
        aria-hidden
        className="absolute bottom-6 left-1/2 -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ delay: after + 0.6, duration: 0.8 }}
      >
        <div className="relative h-10 w-px overflow-hidden bg-ink/15">
          <motion.div
            className="absolute inset-x-0 top-0 h-4 bg-ink/60"
            animate={reduce ? undefined : { y: [-16, 40] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </motion.div>
    </section>
  );
}
