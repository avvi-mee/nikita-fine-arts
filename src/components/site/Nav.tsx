"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { EASE } from "./Motion";

const LINKS = [
  { href: "/gallery", label: "Gallery" },
  { href: "/commissions", label: "Commissions" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Nav({ name, logo }: { name: string; logo: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const active = (href: string) => pathname.startsWith(href) || (href === "/gallery" && pathname.startsWith("/art/"));

  return (
    <header className="sticky top-0 z-50 h-[52px]">
      {/* Two layers so only opacity animates as the bar becomes more solid on scroll */}
      <div className="absolute inset-0 border-b border-hairline bg-glass backdrop-blur-xl backdrop-saturate-150" />
      <div
        className={`absolute inset-0 bg-canvas transition-opacity duration-500 ease-apple ${scrolled ? "opacity-60" : "opacity-0"}`}
      />
      <nav
        aria-label="Main"
        className={`wrap relative flex h-full items-center justify-between transition-transform duration-500 ease-apple ${
          scrolled ? "scale-[0.97]" : ""
        }`}
      >
        <Link href="/" className="flex min-h-11 items-center gap-2.5 text-[17px] font-semibold tracking-[-0.01em]" onClick={() => setOpen(false)}>
          {logo && <Image src={logo} alt="" width={28} height={28} className="size-7 rounded-md object-contain" />}
          {name}
        </Link>
        <ul className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active(l.href) ? "page" : undefined}
                className={`link text-[14px] ${active(l.href) ? "text-ink" : "text-ink/70 hover:text-ink"}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="-mr-2 grid size-11 place-items-center md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="relative block h-3 w-[18px]">
            <span className={`absolute left-0 h-[1.5px] w-full rounded bg-ink transition-transform duration-500 ease-apple ${open ? "top-[5px] rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 h-[1.5px] w-full rounded bg-ink transition-transform duration-500 ease-apple ${open ? "top-[5px] -rotate-45" : "top-[10px]"}`} />
          </span>
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            data-lenis-prevent
            className="fixed inset-x-0 top-[52px] bottom-0 bg-canvas md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
          >
            <motion.ul
              className="wrap pt-6"
              initial="hidden"
              animate="shown"
              variants={{ shown: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }}
            >
              {[{ href: "/", label: "Home" }, ...LINKS].map((l) => (
                <motion.li
                  key={l.href}
                  variants={{ hidden: { opacity: 0, y: -12 }, shown: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
                  className="border-b border-hairline"
                >
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-16 items-center text-[28px] font-semibold tracking-[-0.02em]"
                  >
                    {l.label}
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
