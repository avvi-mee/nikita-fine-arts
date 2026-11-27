import PageHeader from "@/components/admin/PageHeader";
import SettingsEditor from "@/components/admin/SettingsEditor";
import { getSiteData } from "@/lib/store";

export default async function PagesPage() {
  const { settings } = await getSiteData();
  return (
    <>
      <PageHeader title="Pages" description="The words and photos on your story, About and Commissions sections." />
      <SettingsEditor settings={settings} mode="pages" />
    </>
  );
}
