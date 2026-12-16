"use client";

import { useState } from "react";
import type { MediaAsset, TestimonialItem } from "@/types/cms";
import { FileUploadField } from "./FileUploadField";

interface TestimonialsEditorProps {
  testimonials: TestimonialItem[];
  onChanged: (testimonials: TestimonialItem[]) => void;
  onMediaUploaded: (asset: MediaAsset) => void;
  onNotify: (message: string, type?: "success" | "error") => void;
}

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#0e0e11] border border-[#e4e1db] dark:border-[#28282e] text-[#0e0e0e] dark:text-[#f4f3f0] focus:outline-none focus:border-[#ed403b] transition-colors";

const LABEL_CLASS =
  "block text-xs font-mono uppercase tracking-[0.14em] text-[#555555] dark:text-[#a8a59f] mb-1.5";

function createBlankTestimonial(nextOrder: number): TestimonialItem {
  return {
    id: "",
    sortOrder: nextOrder,
    project: "",
    author: "",
    role: "",
    quote: "",
    initials: "",
    avatar: "",
    avatarBg: "#171717",
    avatarAccent: "#ed403b",
    published: true,
  };
}

export function TestimonialsEditor({
  testimonials,
  onChanged,
  onMediaUploaded,
  onNotify,
}: TestimonialsEditorProps) {
  const [editing, setEditing] = useState<TestimonialItem | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;

    setSaving(true);
    try {
      const isUpdate = typeof editing.dbId === "number";
      const url = isUpdate
        ? `/api/cms/testimonials/${editing.dbId}`
        : "/api/cms/testimonials";

      const res = await fetch(url, {
        method: isUpdate ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });

      const data = (await res.json()) as {
        testimonial?: TestimonialItem;
        error?: string;
      };

      if (!res.ok || !data.testimonial) {
        onNotify(data.error || "Failed to save testimonial.", "error");
        return;
      }

      const nextList = isUpdate
        ? testimonials.map((item) =>
            item.dbId === data.testimonial!.dbId ? data.testimonial! : item,
          )
        : [...testimonials, data.testimonial];

      onChanged(nextList);
      setEditing(null);
      onNotify(isUpdate ? "Testimonial updated." : "Testimonial created.");
    } catch {
      onNotify("Network error while saving testimonial.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: TestimonialItem) {
    if (!item.dbId) return;
    if (
      !window.confirm(
        `Delete testimonial from "${item.author}"? This cannot be undone.`,
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/cms/testimonials/${item.dbId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        onNotify("Failed to delete testimonial.", "error");
        return;
      }
      onChanged(testimonials.filter((t) => t.dbId !== item.dbId));
      onNotify("Testimonial deleted.");
    } catch {
      onNotify("Network error while deleting testimonial.", "error");
    }
  }

  async function handleMove(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= testimonials.length) return;

    const reordered = [...testimonials];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);

    const orderedIds = reordered
      .map((t) => t.dbId)
      .filter((id): id is number => typeof id === "number");

    try {
      const res = await fetch("/api/cms/testimonials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds }),
      });
      const data = (await res.json()) as {
        testimonials?: TestimonialItem[];
        error?: string;
      };
      if (!res.ok || !data.testimonials) {
        onNotify(data.error || "Failed to reorder testimonials.", "error");
        return;
      }
      onChanged(data.testimonials);
      onNotify("Testimonial order updated.");
    } catch {
      onNotify("Network error while reordering testimonials.", "error");
    }
  }

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#e8e6e3] dark:border-[#232328] bg-white dark:bg-[#121215] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#efede9] dark:border-[#222227] pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ed403b]">
              {editing.dbId ? "Edit Testimonial" : "New Testimonial"}
            </p>
            <h2 className="font-serif text-2xl mt-1 text-[#0e0e0e] dark:text-[#f4f3f0]">
              {editing.author || "Client Endorsement"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="px-4 py-2 rounded-full text-xs font-mono uppercase tracking-[0.14em] border border-[#e2dfd9] dark:border-[#2d2d34] text-[#555555] dark:text-[#b4b1aa] cursor-pointer"
          >
            ← Back to List
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={LABEL_CLASS}>Client Name *</label>
            <input
              type="text"
              required
              value={editing.author}
              onChange={(e) =>
                setEditing({ ...editing, author: e.target.value })
              }
              placeholder="e.g. Siddhanta Gurung"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Client Role &amp; Company</label>
            <input
              type="text"
              value={editing.role}
              onChange={(e) => setEditing({ ...editing, role: e.target.value })}
              placeholder="Co-Founder, Fabulash"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Project Name</label>
            <input
              type="text"
              value={editing.project}
              onChange={(e) =>
                setEditing({ ...editing, project: e.target.value })
              }
              placeholder="Glamlab Nepal (Fabulash)"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Initials (Fallback if no photo)</label>
            <input
              type="text"
              maxLength={4}
              value={editing.initials}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  initials: e.target.value.toUpperCase(),
                })
              }
              placeholder="Auto-generated if blank"
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Quote *</label>
          <textarea
            rows={4}
            required
            value={editing.quote}
            onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <FileUploadField
          label="Client Avatar Photo"
          hint="Square portrait works best"
          kind="image"
          allowClear
          previewAspect="square"
          value={editing.avatar}
          onChange={(url) => setEditing({ ...editing, avatar: url })}
          onUploaded={onMediaUploaded}
        />

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#efede9] dark:border-[#222227]">
          <label className="inline-flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={editing.published}
              onChange={(e) =>
                setEditing({ ...editing, published: e.target.checked })
              }
              className="w-4 h-4 accent-[#ed403b]"
            />
            <span className="text-sm font-medium text-[#0e0e0e] dark:text-[#f4f3f0]">
              Published (visible on live portfolio)
            </span>
          </label>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-5 py-2.5 rounded-full text-xs font-mono uppercase tracking-[0.14em] border border-[#e2dfd9] dark:border-[#2d2d34] text-[#555555] dark:text-[#b4b1aa] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-2.5 rounded-full bg-[#ed403b] text-white text-xs font-mono uppercase tracking-[0.16em] font-semibold hover:bg-[#d12f2a] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {saving
                ? "Saving..."
                : editing.dbId
                  ? "Update Testimonial"
                  : "Create Testimonial"}
            </button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ed403b]">
            03 / Social Proof
          </p>
          <h2 className="font-serif text-3xl mt-1 text-[#0e0e0e] dark:text-[#f4f3f0]">
            Testimonials ({testimonials.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setEditing(createBlankTestimonial(testimonials.length + 1))}
          className="px-5 py-2.5 rounded-full bg-[#ed403b] text-white text-xs font-mono uppercase tracking-[0.16em] font-semibold hover:bg-[#d12f2a] transition-colors cursor-pointer"
        >
          + New Testimonial
        </button>
      </div>

      <div className="space-y-3">
        {testimonials.map((item, index) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[#e8e6e3] dark:border-[#232328] bg-white dark:bg-[#121215] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
          >
            <div
              className="w-14 h-14 rounded-full overflow-hidden border border-[#e5e2dc] dark:border-[#2a2a30] shrink-0 flex items-center justify-center"
              style={{
                backgroundColor: item.avatar ? undefined : item.avatarBg,
              }}
            >
              {item.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.avatar}
                  alt={item.author}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <span className="font-mono text-sm font-semibold text-white">
                  {item.initials}
                </span>
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#ed403b]">
                  {item.project}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-mono text-[10px] uppercase tracking-wider ${
                    item.published
                      ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                      : "bg-amber-500/12 text-amber-700 dark:text-amber-400"
                  }`}
                >
                  {item.published ? "Published" : "Draft"}
                </span>
              </div>
              <h3 className="font-serif text-lg text-[#0e0e0e] dark:text-[#f4f3f0]">
                {item.author}{" "}
                <span className="font-sans text-xs text-[#6b6b6b] dark:text-[#9e9b95] font-normal">
                  — {item.role}
                </span>
              </h3>
              <p className="text-xs text-[#555555] dark:text-[#b4b1aa] line-clamp-2">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => handleMove(index, -1)}
                title="Move up"
                className="w-8 h-8 rounded-full border border-[#e5e2dc] dark:border-[#2a2a30] text-xs text-[#555555] dark:text-[#b4b1aa] hover:border-[#ed403b] hover:text-[#ed403b] disabled:opacity-35 cursor-pointer"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={index === testimonials.length - 1}
                onClick={() => handleMove(index, 1)}
                title="Move down"
                className="w-8 h-8 rounded-full border border-[#e5e2dc] dark:border-[#2a2a30] text-xs text-[#555555] dark:text-[#b4b1aa] hover:border-[#ed403b] hover:text-[#ed403b] disabled:opacity-35 cursor-pointer"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => setEditing({ ...item })}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#141414] dark:bg-[#f4f3f0] text-white dark:text-[#0e0e0e] hover:bg-[#ed403b] dark:hover:bg-[#ed403b] dark:hover:text-white transition-colors cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="px-3 py-1.5 rounded-full text-xs font-medium text-[#7a7771] hover:text-[#ed403b] transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
