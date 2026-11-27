export type ArtworkStatus = "available" | "sold" | "hidden";

export type Settings = {
  site_name: string;
  artist_name: string;
  tagline: string;
  logo_url: string;
  favicon_url: string;
  hero_image_url: string;
  hero_heading: string;
  hero_subheading: string;
  story_heading: string;
  story_text: string;
  story_image_url: string;
  accent_color: string;
  whatsapp_number: string;
  email: string;
  instagram_handle: string;
  google_reviews_url: string;
  about_text: string;
  about_photo_url: string;
  commission_text: string;
  commission_starting_price: number;
  commission_delivery_time: string;
  seo_description: string;
  show_intro_animation: boolean;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
};

export type Artwork = {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  medium: string;
  size: string;
  year: number;
  price: number;
  status: ArtworkStatus;
  is_featured: boolean;
  description: string;
  image_url: string;
  image_width: number;
  image_height: number;
  blur_placeholder: string;
  dominant_color: string;
  sort_order: number;
  created_at: string;
};

export type SiteData = {
  settings: Settings;
  categories: Category[];
  artworks: Artwork[];
};

// What the browser hands back after it has processed and uploaded one image.
export type UploadedImage = {
  url: string;
  width: number;
  height: number;
  blur: string;
  color: string;
};
