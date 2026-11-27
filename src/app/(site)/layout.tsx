import { ViewTransition } from "react";
import Footer from "@/components/site/Footer";
import { SiteMotion } from "@/components/site/Motion";
import Nav from "@/components/site/Nav";
import ViewCursor from "@/components/site/ViewCursor";
import { accentVars } from "@/lib/format";
import { getSiteData } from "@/lib/store";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { settings } = await getSiteData();
  return (
    <div style={accentVars(settings.accent_color)} className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] focus:rounded-full focus:bg-canvas focus:px-4 focus:py-2">
        Skip to content
      </a>
      <SiteMotion>
        <Nav name={settings.site_name} logo={settings.logo_url} />
        <ViewTransition>
          <main id="main" className="flex-1">
            {children}
          </main>
        </ViewTransition>
        <Footer settings={settings} />
        <ViewCursor />
      </SiteMotion>
    </div>
  );
}
