import type { Artwork, Category, Settings } from "./types";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const formatPrice = (amount: number) => inr.format(amount);


export const siteUrl = () => "https://www.nikitafinearts.in";

/** CSS variables for the accent colour plus black or white text, whichever reads better on it. */
export function accentVars(hex: string) {
  const n = parseInt(hex.slice(1), 16) || 0;
  const light = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6;
  return { "--accent": hex, "--on-accent": light ? "#000000" : "#ffffff" } as React.CSSProperties;
}

const digits = (phone: string) => phone.replace(/\D/g, "");

export const whatsappLink = (s: Settings, text?: string) =>
  `https://wa.me/${digits(s.whatsapp_number)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const emailLink = (s: Settings, subject?: string) =>
  `mailto:${s.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

export const instagramLink = (s: Settings) => `https://instagram.com/${s.instagram_handle.replace(/^@/, "")}`;

// Sitemaps and structured data need full URLs; uploads already are, placeholders are site-relative.
export const absoluteUrl = (url: string) => new URL(url, siteUrl()).href;

// Escapes "<" so text typed in the admin can't close the <script> tag (per the Next.js JSON-LD guide).
export const jsonLd = (data: object) =>
  JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");

export const publicArtworks =(artworks: Artwork[]) =>
  artworks.filter((a) => a.status !== "hidden").sort((a, b) => a.sort_order - b.sort_order);

export const sortedCategories = (categories: Category[]) => [...categories].sort((a, b) => a.sort_order - b.sort_order);

// Story text is written one line per beat; blank lines are ignored.
export const storyLines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
