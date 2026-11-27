import { cacheLife } from "next/cache";
import { emailLink, instagramLink, whatsappLink } from "@/lib/format";
import type { Settings } from "@/lib/types";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="border-t border-hairline bg-alt">
      <div className="wrap flex flex-col gap-4 py-10 text-[14px] text-muted md:flex-row md:items-center md:justify-between">
        <p className="font-semibold text-ink">{settings.site_name}</p>
        <ul className="flex flex-wrap gap-x-6">
          <li>
            <a className="link text-muted hover:text-ink" href={whatsappLink(settings)} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </li>
          <li>
            <a className="link text-muted hover:text-ink" href={emailLink(settings)}>
              Email
            </a>
          </li>
          <li>
            <a className="link text-muted hover:text-ink" href={instagramLink(settings)} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
          </li>
        </ul>
        <p>
          © {await currentYear()} {settings.site_name}
        </p>
      </div>
    </footer>
  );
}
