"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { exportBackup, importBackup, restoreBackup } from "@/app/admin/actions";
import type { BackupInfo } from "@/lib/store";
import { useAction } from "./Toast";

const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function BackupsManager({ backups }: { backups: BackupInfo[] }) {
  const [run, pending] = useAction();
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const done = () => router.refresh();

  const download = () =>
    run(
      exportBackup,
      "",
      ({ json }) => {
        const url = URL.createObjectURL(new Blob([json!], { type: "application/json" }));
        const a = Object.assign(document.createElement("a"), { href: url, download: `site-${new Date().toISOString().slice(0, 10)}.json` });
        a.click();
        URL.revokeObjectURL(url);
      },
    );

  const upload = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    if (fileInput.current) fileInput.current.value = "";
    if (window.confirm(`Replace everything on your site with "${file.name}"? Your current site is backed up first.`)) {
      run(() => importBackup(text), "Backup imported · Live now", done);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={download} disabled={pending}>
          Export backup
        </button>
        <button className="btn btn-secondary" onClick={() => fileInput.current?.click()} disabled={pending}>
          Import backup
        </button>
        <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => upload(e.target.files?.[0])} />
      </div>

      {backups.length === 0 ? (
        <div className="mt-6 rounded-[24px] bg-card p-12 text-center ring-1 ring-hairline">
          <p className="text-lg font-medium">No backups yet.</p>
          <p className="mt-1 text-muted">One is made automatically the next time you save a change.</p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-hairline overflow-hidden rounded-[24px] bg-card ring-1 ring-hairline">
          {backups.map((b) => (
            <li key={b.pathname} className="flex items-center justify-between gap-4 px-5 py-3">
              <div>
                <p className="font-medium">{when.format(new Date(b.uploadedAt))}</p>
                <p className="text-sm text-muted">{(b.size / 1024).toFixed(1)} KB</p>
              </div>
              <button
                className="btn btn-quiet"
                disabled={pending}
                onClick={() =>
                  window.confirm("Restore this backup? Your current site is backed up first, so you can undo this.") &&
                  run(() => restoreBackup(b.pathname), "Restored · Live now", done)
                }
              >
                Restore
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
