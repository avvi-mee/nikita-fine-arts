import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Artwork } from "@/lib/types";
import ArtImage from "./ArtImage";

export default function ArtCard({
  art,
  siteName,
  sizes,
  priority,
  large,
  heading: Heading = "h3",
}: {
  art: Artwork;
  siteName: string;
  sizes: string;
  priority?: boolean;
  large?: boolean;
  heading?: "h2" | "h3";
}) {
  return (
    <Link href={`/art/${art.slug}`} data-cursor="view" className="group block rounded-[24px]">
      <div className="relative">
        <ArtImage
          art={art}
          sizes={sizes}
          priority={priority}
          watermark={siteName}
          className="rounded-[20px] shadow-soft transition-transform duration-700 ease-apple group-hover:-translate-y-1 md:rounded-[24px]"
        />
        {art.status === "sold" && (
          <span className="absolute top-3 left-3 rounded-full bg-[#6e6e73]/80 px-3 py-1 text-[13px] font-medium text-white backdrop-blur-md">
            Sold
          </span>
        )}
      </div>
      <div className={large ? "mt-5" : "mt-3"}>
        <Heading className={`font-semibold tracking-[-0.01em] ${large ? "text-[21px] md:text-[24px]" : "text-[15px] md:text-[17px]"}`}>
          {art.title}
        </Heading>
        <p className={`text-muted ${large ? "text-[17px]" : "text-[14px] md:text-[15px]"}`}>
          {art.status === "sold" ? "Sold" : art.price ? formatPrice(art.price) : "Price on request"}
        </p>
      </div>
    </Link>
  );
}
