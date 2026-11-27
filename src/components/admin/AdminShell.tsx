"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/actions";
import { confirmLeave } from "@/lib/unsaved";
import { ToastProvider } from "./Toast";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <path d={d} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const NAV = [
  { href: "/admin", label: "Overview", icon: icon("M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z") },
  { href: "/admin/artworks", label: "Artworks", icon: icon("M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M15 9h.01") },
  { href: "/admin/categories", label: "Categories", icon: icon("M4 6h16M4 12h16M4 18h10") },
  { href: "/admin/settings", label: "Settings", icon: icon("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-2-4-2 .5-1.5-1L15 4h-4l-.5 2.5-1.5 1L7 7 5 11l2 1v0l-2 1 2 4 2-.5 1.5 1 .5 2.5h4l.5-2.5 1.5-1 2 .5 2-4z") },
  { href: "/admin/pages", label: "Pages", icon: icon("M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6") },
  { href: "/admin/backups", label: "Backups", icon: icon("M4 12a8 8 0 1 0 2.3-5.6L4 8.7M4 4v4.7h4.7M12 8v4l3 2") },
];

export default function AdminShell({ siteName, children }: { siteName: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));
  const guard = (e: React.MouseEvent) => {
    if (!confirmLeave()) e.preventDefault();
  };

  return (
    <ToastProvider>
      <div className="min-h-dvh bg-alt md:flex">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-hairline bg-canvas/70 px-4 py-6 backdrop-blur-xl md:flex">
          <p className="px-3 text-[19px] font-semibold tracking-[-0.01em]">{siteName}</p>
          <p className="px-3 text-sm text-muted">Studio admin</p>
          <nav className="mt-8 flex flex-col gap-1" aria-label="Admin">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={guard}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors duration-300 ${
                  isActive(item.href) ? "bg-ink/[0.07] font-medium text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-2">
            <a href="/" target="_blank" className="btn btn-secondary">
              View live site
            </a>
            <form action={logout}>
              <button className="btn btn-quiet w-full">Log out</button>
            </form>
          </div>
        </aside>

        <main className="min-w-0 flex-1 pb-32 md:pb-16">
          <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:px-10 md:py-12">{children}</div>
        </main>

        <nav
          aria-label="Admin"
          className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-6 border-t border-hairline bg-glass pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={guard}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                isActive(item.href) ? "text-accent-text" : "text-muted"
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </ToastProvider>
  );
}
