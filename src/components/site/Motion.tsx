"use client";

import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

export const EASE = [0.25, 0.1, 0.25, 1] as const;

/** Lenis smooth scrolling + reduced-motion handling for the whole public site. */
export function SiteMotion({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.8, ease: EASE }}>
      {!reduce && (
        <ReactLenis
          root
          options={{
            lerp: 0.1,
            // let the lightbox and open menus scroll/zoom on their own
            prevent: (node) => node.classList?.contains("yarl__portal") || node.hasAttribute?.("data-lenis-prevent"),
          }}
        />
      )}
      {children}
    </MotionConfig>
  );
}

/** Fades in and slides up 24px when scrolled into view. */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

const group = { hidden: {}, shown: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 24 }, shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } };

/** Reveals its RevealItem children one after another, 80ms apart. */
export function RevealGroup({ children, className, as = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "ul" | "ol" }) {
  const Tag = motion[as];
  return (
    <Tag className={className} variants={group} initial="hidden" whileInView="shown" viewport={{ once: true, margin: "0px 0px -80px 0px" }}>
      {children}
    </Tag>
  );
}

export function RevealItem({ children, className, as = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "li" }) {
  const Tag = motion[as];
  return (
    <Tag className={className} variants={item}>
      {children}
    </Tag>
  );
}
