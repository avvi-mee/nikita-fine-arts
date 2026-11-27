import { del, get, list, put } from "@vercel/blob";
import { cacheLife, cacheTag } from "next/cache";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { createDefaultSiteData, normalizeSiteData } from "./defaults";
import type { SiteData } from "./types";

const DATA_PATH = "data/site.json";
const BACKUP_PREFIX = "data/backups/";
const KEEP_BACKUPS = 10;

export type BackupInfo = { pathname: string; uploadedAt: string; size: number };

const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

// shortcut: without BLOB_READ_WRITE_TOKEN the JSON lives in ./.data on local disk so the site runs
// before Vercel is set up; image uploads still need the token. Set it to use Vercel Blob everywhere.
const LOCAL_ROOT = path.join(process.cwd(), ".data");
const local = (p: string) => path.join(LOCAL_ROOT, p);

async function readText(pathname: string): Promise<string | null> {
  if (!blobEnabled()) return readFile(local(pathname), "utf8").catch(() => null);
  const res = await get(pathname, { access: "public", useCache: false });
  if (!res || res.statusCode !== 200) return null;
  return new Response(res.stream).text();
}

async function writeText(pathname: string, text: string) {
  if (!blobEnabled()) {
    await mkdir(path.dirname(local(pathname)), { recursive: true });
    return writeFile(local(pathname), text);
  }
  await put(pathname, text, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export async function listBackups(): Promise<BackupInfo[]> {
  let items: BackupInfo[];
  if (blobEnabled()) {
    const { blobs } = await list({ prefix: BACKUP_PREFIX, limit: 1000 });
    items = blobs.map((b) => ({ pathname: b.pathname, uploadedAt: b.uploadedAt.toISOString(), size: b.size }));
  } else {
    const names = await readdir(local(BACKUP_PREFIX)).catch(() => [] as string[]);
    items = await Promise.all(
      names.map(async (n) => {
        const s = await stat(local(BACKUP_PREFIX + n));
        return { pathname: BACKUP_PREFIX + n, uploadedAt: s.mtime.toISOString(), size: s.size };
      }),
    );
  }
  // Names carry an ISO timestamp, so sorting by name is sorting by time.
  return items.sort((a, b) => b.pathname.localeCompare(a.pathname));
}

async function removeBackup(pathname: string) {
  if (blobEnabled()) await del(pathname);
  else await rm(local(pathname), { force: true });
}

export async function readBackup(pathname: string): Promise<SiteData> {
  if (!pathname.startsWith(BACKUP_PREFIX) || pathname.includes("..")) throw new Error("Unknown backup.");
  const text = await readText(pathname);
  if (!text) throw new Error("That backup no longer exists.");
  return normalizeSiteData(JSON.parse(text));
}

/** Always reads the latest file. Use for admin writes; public pages use getSiteData. */
export async function readSiteDataFresh(): Promise<SiteData> {
  const text = await readText(DATA_PATH);
  if (text) return normalizeSiteData(JSON.parse(text));
  const fresh = createDefaultSiteData();
  // First run: create the file so the admin has something to edit. Read-only hosts just serve defaults.
  await writeText(DATA_PATH, JSON.stringify(fresh, null, 2)).catch((e) =>
    console.warn("Could not create site.json:", (e as Error).message),
  );
  return fresh;
}

export async function getSiteData(): Promise<SiteData> {
  "use cache";
  cacheTag("site");
  cacheLife("max");
  return readSiteDataFresh();
}

export async function saveSiteData(data: SiteData) {
  const current = await readText(DATA_PATH);
  if (current) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    await writeText(`${BACKUP_PREFIX}site-${stamp}.json`, current);
    const old = (await listBackups()).slice(KEEP_BACKUPS);
    await Promise.all(old.map((b) => removeBackup(b.pathname)));
  }
  await writeText(DATA_PATH, JSON.stringify(data, null, 2));
}

/** Deletes an uploaded image. Bundled placeholders and empty values are left alone. */
export async function deleteImage(url: string | undefined) {
  if (!url || !blobEnabled() || !/\.blob\.vercel-storage\.com\//.test(url)) return;
  await del(url).catch((e) => console.warn("Could not delete old image:", (e as Error).message));
}
