import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import { accentVars } from "@/lib/format";
import { getSiteData } from "@/lib/store";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { settings } = await getSiteData();
  return (
    <div style={accentVars(settings.accent_color)}>
      <AdminShell siteName={settings.site_name}>{children}</AdminShell>
    </div>
  );
}
