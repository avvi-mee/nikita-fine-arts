"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";

/** On desktop, a small round "View" label follows the mouse over anything marked data-cursor="view". */
export default function ViewCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 600, damping: 45, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 600, damping: 45, mass: 0.6 });
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setActive(Boolean((e.target as Element).closest?.('[data-cursor="view"]')));
    };
    const leave = () => setActive(false);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [x, y]);

  return (
    <motion.div
      aria-hidden
      style={{ x: sx, y: sy }}
      className="pointer-events-none fixed top-0 left-0 z-[70] -mt-9 -ml-9 hidden md:block"
    >
      <motion.div
        animate={{ scale: active ? 1 : 0.3, opacity: active ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="grid size-[72px] place-items-center rounded-full bg-black/75 text-[13px] font-medium text-white backdrop-blur-md"
      >
        View
      </motion.div>
    </motion.div>
  );
}
