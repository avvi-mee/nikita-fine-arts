"use client";

import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useState, useTransition } from "react";
import type { ActionResult } from "@/app/admin/actions";

type Tone = "ok" | "error";
type Toast = { id: number; message: string; tone: Tone };

const ToastContext = createContext<(message: string, tone?: Tone) => void>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((message: string, tone: Tone = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "error" ? 6000 : 3200);
  }, []);

  return (
    <ToastContext value={push}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-8"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              role={t.tone === "error" ? "alert" : "status"}
              className={`rounded-full px-5 py-3 text-[15px] font-medium shadow-soft backdrop-blur-xl ${
                t.tone === "error" ? "bg-[#d70015] text-white" : "bg-ink/90 text-canvas"
              }`}
            >
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}

export const useToast = () => useContext(ToastContext);

/** Runs a server action, shows a toast with the result, and tracks pending state. */
export function useAction() {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const run = useCallback(
    (action: () => Promise<ActionResult>, success = "Saved · Live now", after?: (r: ActionResult) => void) =>
      startTransition(async () => {
        const result = await action().catch(() => ({ error: "Could not reach the server. Check your connection." }));
        if (result.error) toast(result.error, "error");
        else {
          if (success) toast(success);
          after?.(result);
        }
      }),
    [toast],
  );
  return [run, pending] as const;
}
