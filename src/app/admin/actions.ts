"use server";

import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/auth";
import { normalizeSiteData } from "@/lib/defaults";
import { requireAdmin } from "@/lib/require-admin";
import { uniqueSlug } from "@/lib/slug";
import { deleteImage, readBackup, readSiteDataFresh, saveSiteData } from "@/lib/store";
import type { Artwork, ArtworkStatus, Settings, SiteData, UploadedImage } from "@/lib/types";

export type ActionResult = { error?: string; ids?: string[]; json?: string };

const STATUSES: ArtworkStatus[] = ["available", "sold", "hidden"];
const SETTINGS_IMAGES = ["logo_url", "favicon_url", "hero_image_url", "story_image_url", "about_photo_url"] as const;

/** Loads the latest data, applies `change`, saves (with backup) and refreshes the live site. */
async function mutate(change: (data: SiteData) => string[] | void): Promise<ActionResult> {
  try {
    await requireAdmin();
    const data = await readSiteDataFresh();
    const removedImages = change(data) ?? [];
    await saveSiteData(data);
    updateTag("site");
    revalidatePath("/", "layout");
    // Only delete images once the new data is safely saved.
    await Promise.all(removedImages.map(deleteImage));
    return {};
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong. Try again." };
  }
}

const text = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: unknown) => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : 0);

function findArtwork(data: SiteData, id: string) {
  const art = data.artworks.find((a) => a.id === id);
  if (!art) throw new Error("That drawing no longer exists. Refresh the page.");
  return art;
}

const titleFromFile = (name: string) => {
  const base = name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  return base ? base[0].toUpperCase() + base.slice(1) : "Untitled";
};

// ---------- Artworks ----------

export async function createDrafts(images: (UploadedImage & { name: string })[]) {
  const ids: string[] = [];
  const result = await mutate((data) => {
    let top = Math.min(0, ...data.artworks.map((a) => a.sort_order));
    for (const img of images) {
      const title = titleFromFile(text(img.name, 120));
      const art: Artwork = {
        id: crypto.randomUUID(),
        title,
        slug: uniqueSlug(title, data.artworks.map((a) => a.slug)),
        category_id: data.categories[0]?.id ?? "",
        medium: "",
        size: "",
        year: new Date().getFullYear(),
        price: 0,
        status: "hidden",
        is_featured: false,
        description: "",
        image_url: text(img.url, 1000),
        image_width: num(img.width),
        image_height: num(img.height),
        blur_placeholder: text(img.blur, 4000),
        dominant_color: text(img.color, 9),
        sort_order: --top,
        created_at: new Date().toISOString(),
      };
      data.artworks.push(art);
      ids.push(art.id);
    }
  });
  return { ...result, ids };
}

export async function updateArtwork(id: string, patch: Partial<Artwork>) {
  return mutate((data) => {
    const art = findArtwork(data, id);
    const removed: string[] = [];
    const title = text(patch.title, 120) || "Untitled";
    if (title !== art.title) {
      art.title = title;
      art.slug = uniqueSlug(title, data.artworks.filter((a) => a.id !== id).map((a) => a.slug));
    }
    art.category_id = text(patch.category_id, 80);
    art.medium = text(patch.medium, 120);
    art.size = text(patch.size, 80);
    art.year = num(patch.year) || art.year;
    art.price = num(patch.price);
    art.description = text(patch.description, 4000);
    art.is_featured = Boolean(patch.is_featured);
    if (STATUSES.includes(patch.status as ArtworkStatus)) art.status = patch.status as ArtworkStatus;
    if (patch.image_url && patch.image_url !== art.image_url) {
      removed.push(art.image_url);
      art.image_url = text(patch.image_url, 1000);
      art.image_width = num(patch.image_width);
      art.image_height = num(patch.image_height);
      art.blur_placeholder = text(patch.blur_placeholder, 4000);
      art.dominant_color = text(patch.dominant_color, 9);
    }
    return removed;
  });
}

export async function setStatus(ids: string[], status: ArtworkStatus) {
  if (!STATUSES.includes(status)) return { error: "Unknown status." };
  return mutate((data) => {
    for (const id of ids) findArtwork(data, id).status = status;
  });
}

export async function setFeatured(id: string, featured: boolean) {
  return mutate((data) => {
    findArtwork(data, id).is_featured = featured;
  });
}

export async function deleteArtworks(ids: string[]) {
  return mutate((data) => {
    const gone = data.artworks.filter((a) => ids.includes(a.id));
    data.artworks = data.artworks.filter((a) => !ids.includes(a.id));
    return gone.map((a) => a.image_url);
  });
}

export async function reorderArtworks(ids: string[]) {
  return mutate((data) => {
    ids.forEach((id, i) => {
      const art = data.artworks.find((a) => a.id === id);
      if (art) art.sort_order = i;
    });
  });
}

// ---------- Categories ----------

export async function addCategory(name: string) {
  const clean = text(name, 60);
  if (!clean) return { error: "Give the category a name." };
  return mutate((data) => {
    data.categories.push({
      id: crypto.randomUUID(),
      name: clean,
      slug: uniqueSlug(clean, data.categories.map((c) => c.slug)),
      sort_order: Math.max(-1, ...data.categories.map((c) => c.sort_order)) + 1,
    });
  });
}

export async function renameCategory(id: string, name: string) {
  const clean = text(name, 60);
  if (!clean) return { error: "A category needs a name." };
  return mutate((data) => {
    const cat = data.categories.find((c) => c.id === id);
    if (!cat) throw new Error("That category no longer exists.");
    cat.name = clean;
    cat.slug = uniqueSlug(clean, data.categories.filter((c) => c.id !== id).map((c) => c.slug));
  });
}

export async function reorderCategories(ids: string[]) {
  return mutate((data) => {
    for (const c of data.categories) c.sort_order = ids.indexOf(c.id);
  });
}

export async function deleteCategory(id: string) {
  return mutate((data) => {
    data.categories = data.categories.filter((c) => c.id !== id);
    for (const a of data.artworks) if (a.category_id === id) a.category_id = "";
  });
}

// ---------- Settings & pages ----------

export async function saveSettings(patch: Partial<Settings>) {
  return mutate((data) => {
    const before = data.settings;
    const next = { ...before };
    for (const key of Object.keys(before) as (keyof Settings)[]) {
      if (!(key in patch)) continue;
      const value = patch[key];
      if (typeof before[key] === "boolean") (next[key] as boolean) = Boolean(value);
      else if (typeof before[key] === "number") (next[key] as number) = num(value);
      else (next[key] as string) = text(value, 5000);
    }
    if (!/^#[0-9a-f]{6}$/i.test(next.accent_color)) next.accent_color = before.accent_color;
    data.settings = next;
    return SETTINGS_IMAGES.filter((k) => before[k] && before[k] !== next[k]).map((k) => before[k]);
  });
}

// ---------- Backups ----------

export async function restoreBackup(pathname: string) {
  try {
    await requireAdmin();
    const backup = await readBackup(pathname);
    return mutate((data) => void Object.assign(data, backup));
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function importBackup(json: string) {
  let incoming: SiteData;
  try {
    incoming = normalizeSiteData(JSON.parse(json));
  } catch (e) {
    return { error: e instanceof SyntaxError ? "That file is not valid JSON." : (e as Error).message };
  }
  return mutate((data) => void Object.assign(data, incoming));
}

export async function exportBackup(): Promise<ActionResult> {
  try {
    await requireAdmin();
    return { json: JSON.stringify(await readSiteDataFresh(), null, 2) };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}
