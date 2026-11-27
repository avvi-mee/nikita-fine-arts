import { upload } from "@vercel/blob/client";
import { slugify } from "./slug";
import type { UploadedImage } from "./types";

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode the image."))), type, quality),
  );

/** Most common colour, using 4-bit buckets per channel so near-identical shades count together. */
function dominantColor(pixels: Uint8ClampedArray) {
  const counts = new Map<number, number>();
  let best = 0;
  let bestCount = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue;
    const key = ((pixels[i] >> 4) << 8) | ((pixels[i + 1] >> 4) << 4) | (pixels[i + 2] >> 4);
    const c = (counts.get(key) ?? 0) + 1;
    counts.set(key, c);
    if (c > bestCount) [best, bestCount] = [key, c];
  }
  const channel = (shift: number) => (((best >> shift) & 15) * 17).toString(16).padStart(2, "0");
  return `#${channel(8)}${channel(4)}${channel(0)}`;
}

/** Fixes rotation, resizes, converts to WebP and computes the blur placeholder and dominant colour. */
export async function prepareImage(file: File, maxSize = 2400) {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`Couldn't read "${file.name}". Try a JPEG, PNG or WebP photo.`);
  }
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let blob = await toBlob(canvas, "image/webp", 0.8);
  // Older Safari can't encode WebP and silently returns PNG; JPEG is far smaller then.
  if (blob.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg", 0.85);

  const tiny = document.createElement("canvas");
  tiny.width = 16;
  tiny.height = Math.max(1, Math.round((16 * height) / width));
  const tctx = tiny.getContext("2d")!;
  tctx.drawImage(canvas, 0, 0, tiny.width, tiny.height);

  return {
    blob,
    width,
    height,
    blur: tiny.toDataURL("image/webp", 0.5),
    color: dominantColor(tctx.getImageData(0, 0, tiny.width, tiny.height).data),
  };
}

/** Prepares and uploads one image straight from the browser to Vercel Blob. */
export async function uploadImage(
  file: File,
  onProgress?: (percent: number) => void,
  maxSize?: number,
): Promise<UploadedImage> {
  const img = await prepareImage(file, maxSize);
  const ext = img.blob.type === "image/webp" ? "webp" : "jpg";
  const name = slugify(file.name.replace(/\.[^.]+$/, ""));
  const result = await upload(`art/${name}.${ext}`, img.blob, {
    access: "public",
    handleUploadUrl: "/api/admin/upload",
    contentType: img.blob.type,
    onUploadProgress: ({ percentage }) => onProgress?.(percentage),
  });
  return { url: result.url, width: img.width, height: img.height, blur: img.blur, color: img.color };
}
