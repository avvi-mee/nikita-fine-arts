"use client";

import { AnimatePresence, motion, Reorder, useDragControls } from "motion/react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { createDrafts, deleteArtworks, reorderArtworks, setFeatured, setStatus } from "@/app/admin/actions";
import { formatPrice } from "@/lib/format";
import { uploadImage } from "@/lib/image-client";
import type { Artwork, ArtworkStatus, Category, UploadedImage } from "@/lib/types";
import Segmented from "../ui/Segmented";
import EditSheet from "./EditSheet";
import { useAction, useToast } from "./Toast";

type StatusFilter = "all" | ArtworkStatus;
type Upload = { key: string; name: string; progress: number; error?: string };

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "available", label: "Available" },
  { value: "sold", label: "Sold" },
  { value: "hidden", label: "Hidden" },
];
const STATUS_BADGE: Record<ArtworkStatus, string> = {
  available: "bg-[#34c759]/15 text-[#30d158]",
  sold: "bg-ink/10 text-muted",
  hidden: "bg-[#ff9f0a]/15 text-[#ffb340]",
};
const STATUS_TEXT: Record<ArtworkStatus, string> = { available: "Available", sold: "Sold", hidden: "Hidden" };

export default function ArtworksManager({ artworks, categories }: { artworks: Artwork[]; categories: Category[] }) {
  const toast = useToast();
  const [run, pending] = useAction();
  const sorted = useMemo(() => [...artworks].sort((a, b) => a.sort_order - b.sort_order), [artworks]);

  // Local copy so drag-to-reorder feels instant; resynced whenever the server sends fresh data.
  const [items, setItems] = useState(sorted);
  const [synced, setSynced] = useState(sorted);
  if (sorted !== synced) {
    setSynced(sorted);
    setItems(sorted);
  }
  const order = useRef(sorted.map((a) => a.id).join());

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatusFilter] = useState<StatusFilter>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);

  const filtering = query.trim() !== "" || category !== "all" || status !== "all";
  const visible = items.filter(
    (a) =>
      (category === "all" || a.category_id === category) &&
      (status === "all" || a.status === status) &&
      a.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const editing = items.find((a) => a.id === editingId);
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "No category";

  const saveOrder = () => {
    const ids = items.map((a) => a.id);
    if (ids.join() === order.current) return;
    order.current = ids.join();
    run(() => reorderArtworks(ids), "Order saved · Live now");
  };

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? []).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return toast("Choose image files: JPEG, PNG or WebP.", "error");
    const batch = files.map((f, i) => ({ key: `${Date.now()}-${i}`, name: f.name, progress: 0 }));
    setUploads((u) => [...u, ...batch]);
    const update = (key: string, patch: Partial<Upload>) =>
      setUploads((u) => u.map((x) => (x.key === key ? { ...x, ...patch } : x)));

    const done: (UploadedImage & { name: string })[] = [];
    let next = 0;
    // Three at a time keeps phones responsive while large batches upload.
    const worker = async () => {
      while (next < files.length) {
        const i = next++;
        try {
          const img = await uploadImage(files[i], (p) => update(batch[i].key, { progress: p }));
          done.push({ ...img, name: files[i].name });
          update(batch[i].key, { progress: 100 });
        } catch (e) {
          update(batch[i].key, { error: (e as Error).message });
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);

    if (done.length) {
      const result = await createDrafts(done);
      if (result.error) toast(result.error, "error");
      else {
        toast(`${done.length} draft${done.length === 1 ? "" : "s"} added. Edit and publish when ready.`);
        if (done.length === 1 && result.ids?.[0]) setEditingId(result.ids[0]);
      }
    }
    // Keep failed rows visible so the reason can be read.
    setUploads((u) => u.filter((x) => !batch.some((b) => b.key === x.key) || x.error));
  }

  const toggleSelected = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const remove = (ids: string[]) => {
    const label = ids.length === 1 ? `"${items.find((a) => a.id === ids[0])?.title}"` : `${ids.length} drawings`;
    if (!window.confirm(`Delete ${label}? This also deletes the image file and cannot be undone.`)) return;
    run(() => deleteArtworks(ids), "Deleted · Live now", () => setSelected(new Set()));
  };

  const rowProps = (art: Artwork) => ({
    art,
    category: categoryName(art.category_id),
    selected: selected.has(art.id),
    onSelect: () => toggleSelected(art.id),
    onEdit: () => setEditingId(art.id),
    onStatus: (s: ArtworkStatus) => run(() => setStatus([art.id], s)),
    onFeature: () => run(() => setFeatured(art.id, !art.is_featured)),
    onDelete: () => remove([art.id]),
    busy: pending,
  });

  return (
    <>
      {/* Upload */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-[24px] border-2 border-dashed p-8 text-center transition-colors duration-300 md:p-10 ${
          dragging ? "border-accent bg-accent/5" : "border-hairline bg-card"
        }`}
      >
        <p className="text-lg font-medium">Drop photos of your drawings here</p>
        <p className="mt-1 text-muted">They are straightened, resized and saved as drafts you can edit.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" className="btn btn-primary" onClick={() => fileInput.current?.click()}>
            Choose photos
          </button>
          <button type="button" className="btn btn-secondary md:hidden" onClick={() => cameraInput.current?.click()}>
            Take photo
          </button>
        </div>
        <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(e) => (handleFiles(e.target.files), (e.target.value = ""))} />
        <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={(e) => (handleFiles(e.target.files), (e.target.value = ""))} />
      </div>

      {uploads.length > 0 && (
        <ul className="mt-4 space-y-2" aria-label="Uploads">
          {uploads.map((u) => (
            <li key={u.key} className="rounded-2xl bg-card px-4 py-3 ring-1 ring-hairline">
              <div className="flex justify-between gap-4 text-sm">
                <span className="truncate">{u.name}</span>
                <span className={u.error ? "text-[#ff6961]" : "text-muted"}>{u.error ? "Failed" : `${Math.round(u.progress)}%`}</span>
              </div>
              {u.error ? (
                <p className="mt-1 text-sm text-muted">
                  {u.error}{" "}
                  <button className="link" onClick={() => setUploads((x) => x.filter((y) => y.key !== u.key))}>
                    Dismiss
                  </button>
                </p>
              ) : (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
                  <div
                    className="h-full origin-left rounded-full bg-accent transition-transform duration-300"
                    style={{ transform: `scaleX(${u.progress / 100})` }}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* Filters */}
      <div className="mt-10 flex flex-col gap-3 lg:flex-row lg:items-center">
        <input
          type="search"
          placeholder="Search by title"
          aria-label="Search by title"
          className="field lg:max-w-60"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select aria-label="Filter by category" className="field lg:max-w-52" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <Segmented label="Filter by status" options={STATUS_FILTERS} value={status} onChange={setStatusFilter} />
      </div>
      <p className="mt-3 text-sm text-muted">
        {filtering ? "Clear the filters to drag drawings into a new order." : "Drag the handle to change the order on your site."}
      </p>

      {/* List */}
      {items.length === 0 ? (
        <div className="mt-6 rounded-[24px] bg-card p-12 text-center ring-1 ring-hairline">
          <p className="text-lg font-medium">No drawings yet. Upload your first one.</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-6 rounded-[24px] bg-card p-12 text-center ring-1 ring-hairline">
          <p className="text-lg font-medium">Nothing matches these filters.</p>
          <button
            className="btn btn-secondary mt-4"
            onClick={() => (setQuery(""), setCategory("all"), setStatusFilter("all"))}
          >
            Clear filters
          </button>
        </div>
      ) : filtering ? (
        <ul className="mt-6 space-y-3">
          {visible.map((art) => (
            <li key={art.id}>
              <ArtworkRow {...rowProps(art)} />
            </li>
          ))}
        </ul>
      ) : (
        <Reorder.Group axis="y" values={items} onReorder={setItems} className="mt-6 space-y-3">
          {items.map((art) => (
            <DraggableRow key={art.id} art={art} onDrop={saveOrder}>
              {(handle) => <ArtworkRow {...rowProps(art)} handle={handle} />}
            </DraggableRow>
          ))}
        </Reorder.Group>
      )}

      {/* Bulk actions */}
      <AnimatePresence>
        {selected.size > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-2 rounded-[22px] bg-glass p-3 pl-5 shadow-soft ring-1 ring-hairline backdrop-blur-xl md:bottom-6"
          >
            <span className="font-medium">{selected.size} selected</span>
            <div className="flex gap-2">
              <button className="btn btn-secondary" disabled={pending} onClick={() => run(() => setStatus([...selected], "sold"), "Marked sold · Live now", () => setSelected(new Set()))}>
                Mark sold
              </button>
              <button className="btn btn-danger" disabled={pending} onClick={() => remove([...selected])}>
                Delete
              </button>
              <button className="btn btn-quiet" onClick={() => setSelected(new Set())}>
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editing && <EditSheet key={editing.id} artwork={editing} categories={categories} onClose={() => setEditingId(null)} />}
      </AnimatePresence>
    </>
  );
}

function DraggableRow({
  art,
  onDrop,
  children,
}: {
  art: Artwork;
  onDrop: () => void;
  children: (handle: React.ReactNode) => React.ReactNode;
}) {
  const controls = useDragControls();
  const handle = (
    <button
      type="button"
      aria-label={`Drag to reorder ${art.title}`}
      onPointerDown={(e) => controls.start(e)}
      className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-xl text-muted active:cursor-grabbing"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
        {[3, 8, 13].flatMap((y) => [5, 11].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.4" />))}
      </svg>
    </button>
  );
  return (
    <Reorder.Item
      value={art}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      transition={{ type: "spring", stiffness: 500, damping: 40 }}
      whileDrag={{ scale: 1.02, boxShadow: "0 24px 60px -20px rgba(0,0,0,0.3)" }}
      className="relative rounded-[20px]"
    >
      {children(handle)}
    </Reorder.Item>
  );
}

function ArtworkRow({
  art,
  category,
  selected,
  onSelect,
  onEdit,
  onStatus,
  onFeature,
  onDelete,
  busy,
  handle,
}: {
  art: Artwork;
  category: string;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onStatus: (s: ArtworkStatus) => void;
  onFeature: () => void;
  onDelete: () => void;
  busy: boolean;
  handle?: React.ReactNode;
}) {
  const pill = "min-h-11 shrink-0 rounded-full px-4 text-sm font-medium transition-colors duration-300";
  return (
    <div className={`rounded-[20px] bg-card ring-1 transition-shadow duration-300 ${selected ? "ring-2 ring-accent" : "ring-hairline"}`}>
      <div className="flex items-center gap-1 p-2 pr-4 sm:gap-2">
        {handle}
        <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
          <input type="checkbox" checked={selected} onChange={onSelect} aria-label={`Select ${art.title}`} className="size-5 accent-[var(--accent)]" />
        </label>
        <button type="button" onClick={onEdit} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <Image
            src={art.image_url}
            alt=""
            width={64}
            height={64}
            className="size-16 shrink-0 rounded-xl object-cover"
            style={{ backgroundColor: art.dominant_color }}
          />
          <span className="min-w-0">
            <span className="block truncate font-medium">
              {art.title}
              {art.is_featured && <span className="ml-2 text-accent-text" aria-label="Featured">★</span>}
            </span>
            <span className="block truncate text-sm text-muted">
              {category} · {art.price ? formatPrice(art.price) : "No price"}
            </span>
          </span>
        </button>
        <span className={`hidden rounded-full px-3 py-1 text-xs font-medium sm:inline ${STATUS_BADGE[art.status]}`}>{STATUS_TEXT[art.status]}</span>
      </div>
      <div className="flex gap-2 overflow-x-auto px-3 pb-3 [scrollbar-width:none] sm:pl-[108px]">
        <span className={`rounded-full px-3 py-1 text-xs font-medium sm:hidden ${STATUS_BADGE[art.status]} self-center`}>{STATUS_TEXT[art.status]}</span>
        {art.status === "hidden" ? (
          <button disabled={busy} className={`${pill} bg-accent text-[var(--on-accent)]`} onClick={() => onStatus("available")}>
            Publish
          </button>
        ) : (
          <>
            <button disabled={busy} className={`${pill} bg-ink/[0.06] hover:bg-ink/10`} onClick={() => onStatus(art.status === "sold" ? "available" : "sold")}>
              {art.status === "sold" ? "Mark available" : "Mark sold"}
            </button>
            <button disabled={busy} className={`${pill} bg-ink/[0.06] hover:bg-ink/10`} onClick={() => onStatus("hidden")}>
              Hide
            </button>
          </>
        )}
        <button disabled={busy} className={`${pill} bg-ink/[0.06] hover:bg-ink/10`} onClick={onFeature}>
          {art.is_featured ? "Unfeature" : "Feature"}
        </button>
        <button className={`${pill} bg-ink/[0.06] hover:bg-ink/10`} onClick={onEdit}>
          Edit
        </button>
        <button disabled={busy} className={`${pill} text-[#ff6961] hover:bg-[#d70015]/10`} onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  );
}
