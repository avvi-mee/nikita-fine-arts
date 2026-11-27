import PageHeader from "@/components/admin/PageHeader";
import SettingsEditor from "@/components/admin/SettingsEditor";
import { getSiteData } from "@/lib/store";

export default async function SettingsPage() {
  const { settings } = await getSiteData();
  return (
    <>
      <PageHeader title="Site settings" description="Your name, look and contact details. Changes go live as soon as you save." />
      <SettingsEditor settings={settings} mode="site" />
    </>
  );
}
