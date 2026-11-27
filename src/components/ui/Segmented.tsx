"use client";

import { motion } from "motion/react";
import { useId } from "react";

type Option<T extends string> = { value: T; label: string };

/** Apple-style segmented control; the white thumb glides to the selected option. */
export default function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  const id = useId();
  return (
    <div className="-mx-1 max-w-full overflow-x-auto px-1 py-1 [scrollbar-width:none]">
      <div role="radiogroup" aria-label={label} className="inline-flex gap-0.5 rounded-full bg-ink/[0.06] p-1">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className={`relative min-h-11 whitespace-nowrap rounded-full px-4 text-[15px] font-medium transition-colors duration-300 sm:px-5 ${
                active ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`seg-${id}`}
                  className="absolute inset-0 rounded-full bg-card shadow-[0_2px_8px_rgba(0,0,0,0.08)] ring-1 ring-hairline"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              <span className="relative">{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
