import Image from "next/image";
import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import { formatPrice } from "@/lib/format";
import { getSiteData } from "@/lib/store";
import { logout } from "../actions";

const STATUS_LABEL = { available: "Available", sold: "Sold", hidden: "Draft" };

export default async function Overview() {
  const { artworks } = await getSiteData();
  const stats = [
    { label: "Total drawings", value: artworks.length },
    { label: "Available", value: artworks.filter((a) => a.status === "available").length },
    { label: "Sold", value: artworks.filter((a) => a.status === "sold").length },
    { label: "Featured", value: artworks.filter((a) => a.is_featured).length },
  ];
  const recent = [...artworks].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5);

  return (
    <>
      <PageHeader title="Overview" description="Your studio at a glance.">
        <a href="/" target="_blank" className="btn btn-primary">
          View live site
        </a>
        <form action={logout} className="md:hidden">
          <button className="btn btn-quiet">Log out</button>
        </form>
      </PageHeader>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-[20px] bg-card p-5 shadow-soft ring-1 ring-hairline md:p-6">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="mt-2 text-[40px] font-semibold leading-none tracking-[-0.02em]">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-12" aria-labelledby="recent">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="recent" className="text-[22px] font-semibold tracking-[-0.01em]">
            Recent uploads
          </h2>
          <Link href="/admin/artworks" className="link">
            Manage artworks
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="rounded-[20px] bg-card p-10 text-center ring-1 ring-hairline">
            <p className="text-lg font-medium">No drawings yet. Upload your first one.</p>
            <Link href="/admin/artworks" className="btn btn-primary mt-5">
              Upload drawings
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-hairline overflow-hidden rounded-[20px] bg-card ring-1 ring-hairline">
            {recent.map((a) => (
              <li key={a.id} className="flex items-center gap-4 p-3 pr-5">
                <Image
                  src={a.image_url}
                  alt=""
                  width={56}
                  height={56}
                  className="size-14 rounded-xl object-cover"
                  style={{ backgroundColor: a.dominant_color }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{a.title}</p>
                  <p className="text-sm text-muted">
                    {STATUS_LABEL[a.status]} · {a.price ? formatPrice(a.price) : "No price yet"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
