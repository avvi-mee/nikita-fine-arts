import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { siteUrl } from "@/lib/format";
import { getSiteData } from "@/lib/store";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${settings.site_name} · ${settings.tagline}`, template: `%s · ${settings.site_name}` },
    description: settings.seo_description,
    icons: { icon: settings.favicon_url || "/icon.png" },
    openGraph: {
      siteName: settings.site_name,
      type: "website",
      images: settings.hero_image_url ? [settings.hero_image_url] : undefined,
    },
    twitter: { card: "summary_large_image" },
    // The code Google Search Console gives you for the "HTML tag" verification method.
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  };
}

export const viewport: Viewport = {
  themeColor: "#000000",
};

// Before first paint on the home page: play the intro once per session (never with reduced motion),
// so the hero never flashes before the intro covers it. Intro.tsx reads data-intro.
const INTRO_SCRIPT = `try{var d=document.documentElement;if(location.pathname==="/"&&!sessionStorage.getItem("introSeen")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="play";sessionStorage.setItem("introSeen","1")}}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { settings } = await getSiteData();
  return (
    <html lang="en" className={inter.variable}>
      <head>{settings.show_intro_animation && <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />}</head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
