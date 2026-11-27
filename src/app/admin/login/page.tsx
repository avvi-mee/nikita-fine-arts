import type { Metadata } from "next";
import Image from "next/image";
import { getSiteData } from "@/lib/store";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default async function LoginPage() {
  const { settings } = await getSiteData();
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-alt px-5">
      {settings.hero_image_url && (
        <Image
          src={settings.hero_image_url}
          alt=""
          fill
          preload
          sizes="100vw"
          className="scale-110 object-cover opacity-70 blur-2xl"
        />
      )}
      <div className="relative w-full max-w-sm rounded-[28px] bg-glass p-8 shadow-soft ring-1 ring-hairline backdrop-blur-2xl sm:p-10">
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">{settings.site_name}</h1>
        <p className="mt-1 text-muted">Sign in to manage your drawings.</p>
        <LoginForm />
      </div>
    </main>
  );
}
