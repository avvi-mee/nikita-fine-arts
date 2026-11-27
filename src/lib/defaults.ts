import placeholderArt from "./placeholder-art.json";
import type { Artwork, Category, Settings, SiteData } from "./types";

export const DEFAULT_SETTINGS: Settings = {
  site_name: "Nikita Fine Arts",
  artist_name: "Nikita Hiwale",
  tagline: "Original artwork by Nikita Hiwale",
  logo_url: "",
  favicon_url: "",
  hero_image_url: "/placeholders/quiet-ridge.webp",
  hero_heading: "Original art, made by hand.",
  hero_subheading: "Creative art, still life, pictorial design and printmaking by Nikita Hiwale.",
  story_heading: "Every piece begins with an idea.",
  story_text: [
    "It starts with an idea, a form, a colour.",
    "Then come sketches, studies and experiments.",
    "Layer by layer, the composition takes shape.",
    "Until the work says what it set out to say.",
  ].join("\n"),
  story_image_url: "/placeholders/moon-study.webp",
  accent_color: "#FFFFFF",
  whatsapp_number: "919764095214",
  email: "nikitafineart@gmail.com",
  instagram_handle: "inkspireartstudio",
  google_reviews_url: "https://www.google.com/search?kgmid=/g/11xrzhydff&q=INKspire+Art+Studio",
  about_text: [
    "Hello, I’m Nikita Hiwale, a Bachelor of Visual Arts (BVA) graduate with a passion for exploring creativity through different forms of visual expression.",
    "My artistic practice includes Creative Art, Still Life, Pictorial Design, Composition, and Printmaking. I enjoy experimenting with ideas, forms, colours, and techniques to create artwork that reflects my perspective and creative approach.",
    "Through my work, I aim to continuously learn, explore new possibilities, and express ideas through the language of art.",
  ].join("\n\n"),
  about_photo_url: "/placeholders/sparrow-path.webp",
  commission_text:
    "Tell me what you would like: a portrait, a place, a still life or an idea of your own. I will share a sketch, refine it with you, and create your original artwork.",
  // 0 / empty show as "on request" until the artist sets them in Admin → Pages
  commission_starting_price: 0,
  commission_delivery_time: "",
  seo_description:
    "Original artwork by Nikita Hiwale, BVA: creative art, still life, pictorial design and printmaking. Book a painting directly on WhatsApp.",
  show_intro_animation: true,
};

// The artist's practice areas; placeholder pieces are spread across them.
const CATEGORIES: [string, string][] = [
  ["creative-art", "Creative Art"],
  ["still-life", "Still Life"],
  ["pictorial-design", "Pictorial Design"],
  ["composition", "Composition"],
  ["printmaking", "Printmaking"],
];
const PLACEHOLDER_CATEGORY: Record<string, string> = {
  landscapes: "composition",
  studies: "creative-art",
  "still-life": "still-life",
  botanical: "pictorial-design",
};

export function createDefaultSiteData(): SiteData {
  const now = Date.now();
  const categories: Category[] = CATEGORIES.map(([slug, name], i) => ({ id: `cat-${slug}`, name, slug, sort_order: i }));
  const artworks: Artwork[] = placeholderArt.map((p, i) => ({
    id: `art-${p.slug}`,
    title: p.title,
    slug: p.slug,
    category_id: `cat-${PLACEHOLDER_CATEGORY[p.category]}`,
    medium: p.medium,
    size: p.size,
    year: new Date().getFullYear(),
    price: p.price,
    status: i === 5 ? "sold" : "available",
    is_featured: p.is_featured,
    description: `An original ${p.medium.toLowerCase()} artwork, made by hand.`,
    image_url: p.image_url,
    image_width: p.image_width,
    image_height: p.image_height,
    blur_placeholder: p.blur_placeholder,
    dominant_color: p.dominant_color,
    sort_order: i,
    created_at: new Date(now - i * 86_400_000).toISOString(),
  }));
  return { settings: { ...DEFAULT_SETTINGS }, categories, artworks };
}

// Fills in anything missing so older or imported files never break the site.
export function normalizeSiteData(raw: unknown): SiteData {
  const data = raw as Partial<SiteData> | null;
  if (!data || typeof data !== "object" || !Array.isArray(data.artworks) || !Array.isArray(data.categories)) {
    throw new Error("This file is not a site backup: it needs settings, categories and artworks.");
  }
  return {
    settings: { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) },
    categories: data.categories,
    artworks: data.artworks,
  };
}
