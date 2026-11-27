"use client";

import { useAnimate } from "motion/react";
import { useEffect } from "react";

// Whether a visit plays the intro is decided before first paint by the script in app/layout.tsx.
export const INTRO_DONE = "intro:done";

/** First visit per session: the site name letter-spaces in, then the panel lifts away. Any click, scroll or key skips it. */
export default function Intro({ name }: { name: string }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "play") return;
    let finished = false;
    const finish = async () => {
      if (finished) return;
      finished = true;
      events.forEach((ev) => window.removeEventListener(ev, finish));
      await animate(scope.current, { y: "-100%" }, { duration: 0.9, ease: [0.65, 0, 0.35, 1] });
      root.dataset.intro = "done";
      window.dispatchEvent(new Event(INTRO_DONE));
    };
    const events = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
    events.forEach((ev) => window.addEventListener(ev, finish, { passive: true }));
    animate("p", { opacity: [0, 1], letterSpacing: ["0.35em", "-0.02em"] }, { duration: 1.1, ease: [0.25, 0.1, 0.25, 1] });
    const timer = setTimeout(finish, 1300);
    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, finish));
    };
  }, [animate, scope]);

  return (
    <div
      ref={scope}
      aria-hidden
      className="fixed inset-0 z-[90] hidden place-items-center bg-canvas [html[data-intro=play]_&]:grid"
    >
      <p className="px-6 text-center text-[clamp(2rem,6vw,4.5rem)] font-semibold tracking-[-0.02em] opacity-0">{name}</p>
    </div>
  );
}

/** Calls `ready` once the intro is out of the way (immediately when it isn't playing). */
export function onIntroDone(ready: () => void) {
  if (document.documentElement.dataset.intro !== "play") {
    const id = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(id);
  }
  window.addEventListener(INTRO_DONE, ready, { once: true });
  return () => window.removeEventListener(INTRO_DONE, ready);
}
