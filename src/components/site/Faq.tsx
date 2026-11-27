"use client";

import { useId, useState } from "react";

/** Accordion that animates height smoothly with the grid-rows technique (no JS measuring). */
export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  return (
    <ul className="divide-y divide-hairline border-y border-hairline">
      {items.map((item, i) => {
        const expanded = open === i;
        return (
          <li key={item.q}>
            <h3>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={expanded}
                aria-controls={`${id}-a${i}`}
                onClick={() => setOpen(expanded ? null : i)}
                className="flex min-h-16 w-full items-center justify-between gap-6 py-4 text-left text-[19px] font-semibold tracking-[-0.01em]"
              >
                {item.q}
                <span
                  aria-hidden
                  className={`relative size-4 shrink-0 transition-transform duration-500 ease-apple ${expanded ? "rotate-45" : ""}`}
                >
                  <span className="absolute top-1/2 left-0 h-[1.5px] w-full -translate-y-1/2 bg-ink" />
                  <span className="absolute top-0 left-1/2 h-full w-[1.5px] -translate-x-1/2 bg-ink" />
                </span>
              </button>
            </h3>
            <div
              id={`${id}-a${i}`}
              role="region"
              aria-labelledby={`${id}-q${i}`}
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-apple ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
              <div className="overflow-hidden">
                <p className="max-w-[60ch] pb-6 text-muted">{item.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
