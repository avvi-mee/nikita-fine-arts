"use client";

import { Reorder, useDragControls } from "motion/react";
import { useState } from "react";
import { addCategory, deleteCategory, renameCategory, reorderCategories } from "@/app/admin/actions";
import type { Artwork, Category } from "@/lib/types";
import { useAction } from "./Toast";

export default function CategoriesManager({ categories, artworks }: { categories: Category[]; artworks: Artwork[] }) {
  const [run, pending] = useAction();
  const [items, setItems] = useState(categories);
  const [synced, setSynced] = useState(categories);
  if (categories !== synced) {
    setSynced(categories);
    setItems(categories);
  }
  const [name, setName] = useState("");

  const usage = (id: string) => artworks.filter((a) => a.category_id === id).length;
  const saveOrder = () => {
    if (items.map((c) => c.id).join() !== categories.map((c) => c.id).join()) {
      run(() => reorderCategories(items.map((c) => c.id)), "Order saved · Live now");
    }
  };
  const remove = (cat: Category) => {
    const n = usage(cat.id);
    const warning = n
      ? `${n} drawing${n === 1 ? " uses" : "s use"} "${cat.name}". They will be left without a category. Delete it anyway?`
      : `Delete "${cat.name}"?`;
    if (window.confirm(warning)) run(() => deleteCategory(cat.id), "Deleted · Live now");
  };

  return (
    <>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => addCategory(name), "Category added · Live now", () => setName(""));
        }}
      >
        <label htmlFor="new-cat" className="sr-only">
          New category name
        </label>
        <input id="new-cat" className="field" placeholder="New category, e.g. Portraits" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn btn-primary" disabled={pending || !name.trim()}>
          Add
        </button>
      </form>

      {items.length === 0 ? (
        <div className="mt-6 rounded-[24px] bg-card p-12 text-center ring-1 ring-hairline">
          <p className="text-lg font-medium">No categories yet. Add one above to group your drawings.</p>
        </div>
      ) : (
        <Reorder.Group axis="y" values={items} onReorder={setItems} className="mt-6 space-y-3">
          {items.map((cat) => (
            <CategoryRow
              key={cat.id}
              category={cat}
              count={usage(cat.id)}
              busy={pending}
              onDrop={saveOrder}
              onRename={(n) => n !== cat.name && run(() => renameCategory(cat.id, n), "Renamed · Live now")}
              onDelete={() => remove(cat)}
            />
          ))}
        </Reorder.Group>
      )}
    </>
  );
}

function CategoryRow({
  category,
  count,
  busy,
  onDrop,
  onRename,
  onDelete,
}: {
  category: Category;
  count: number;
  busy: boolean;
  onDrop: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={category}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      transition={{ type: "spring", stiffness: 500, damping: 40 }}
      whileDrag={{ scale: 1.02 }}
      className="flex items-center gap-2 rounded-[20px] bg-card p-2 pr-3 ring-1 ring-hairline"
    >
      <button
        type="button"
        aria-label={`Drag to reorder ${category.name}`}
        onPointerDown={(e) => controls.start(e)}
        className="grid size-11 shrink-0 cursor-grab touch-none place-items-center text-muted"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
          {[3, 8, 13].flatMap((y) => [5, 11].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.4" />))}
        </svg>
      </button>
      <input
        aria-label="Category name"
        defaultValue={category.name}
        onBlur={(e) => onRename(e.target.value.trim())}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="field min-w-0 flex-1 shadow-none focus:shadow-[inset_0_0_0_2px_var(--accent-text)]"
      />
      <span className="hidden shrink-0 text-sm text-muted sm:inline">
        {count} drawing{count === 1 ? "" : "s"}
      </span>
      <button disabled={busy} onClick={onDelete} className="min-h-11 shrink-0 rounded-full px-4 text-sm font-medium text-[#ff6961] hover:bg-[#d70015]/10">
        Delete
      </button>
    </Reorder.Item>
  );
}
