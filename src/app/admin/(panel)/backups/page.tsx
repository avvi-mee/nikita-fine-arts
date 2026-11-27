import { connection } from "next/server";
import { Suspense } from "react";
import BackupsManager from "@/components/admin/BackupsManager";
import PageHeader from "@/components/admin/PageHeader";
import { listBackups } from "@/lib/store";

export default function BackupsPage() {
  return (
    <>
      <PageHeader
        title="Backups"
        description="A copy of your site is saved before every change. The last 10 are kept here."
      />
      <Suspense fallback={<div className="skeleton h-80" aria-label="Loading backups" />}>
        <BackupList />
      </Suspense>
    </>
  );
}

async function BackupList() {
  await connection(); // always list the latest backups, never a build-time snapshot
  return <BackupsManager backups={await listBackups()} />;
}
