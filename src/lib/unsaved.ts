"use client";

import { useEffect } from "react";

let dirty = false;

/** Asks before leaving when a form has unsaved changes. Returns true when it is fine to leave. */
export const confirmLeave = () => !dirty || window.confirm("You have unsaved changes. Leave without saving?");

/** Warns on reload/close and on admin navigation while `isDirty` is true. */
export function useUnsavedGuard(isDirty: boolean) {
  useEffect(() => {
    dirty = isDirty;
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      dirty = false;
    };
  }, [isDirty]);
}
