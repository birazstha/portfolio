"use client";

import { useState } from "react";
import type { MediaAsset, ProjectItem } from "@/types/cms";
import { FileUploadField } from "./FileUploadField";

interface ProjectsEditorProps {
  projects: ProjectItem[];
  onChanged: (projects: ProjectItem[]) => void;
  onMediaUploaded: (asset: MediaAsset) => void;
  onNotify: (message: string, type?: "success" | "error") => void;
}

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#0e0e11] border border-[#e4e1db] dark:border-[#28282e] text-[#0e0e0e] dark:text-[#f4f3f0] focus:outline-none focus:border-[#ed403b] transition-colors";

const LABEL_CLASS =
  "block text-xs font-mono uppercase tracking-[0.14em] text-[#555555] dark:text-[#a8a59f] mb-1.5";

function createBlankProject(nextIndex: number): ProjectItem {
  return {
    sortOrder: nextIndex,
    num: String(nextIndex).padStart(2, "0"),
    slug: "",
    title: "",
    categoryLabel: "",
    year: String(new Date().getFullYear()),
    highlight: "",
    liveUrl: "",
    displayUrl: "",
    role: "Full-Stack Developer",
    stack: [],
    summary: "",
    challenge: "",
    solution: "",
    impact: "",
    image: "",
    imageAlt: "",
    logoPadding: "px-2.5 py-1.5",
    previewImage: "",
    previewAlt: "",
    published: true,
  };
}

export function ProjectsEditor({
  projects,
  onChanged,
  onMediaUploaded,
  onNotify,
}: ProjectsEditorProps) {
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [stackInput, setStackInput] = useState("");
  const [saving, setSaving] = useState(false);

  function openNew() {
    const blank = createBlankProject(projects.length + 1);
    setEditing(blank);
    setStackInput("");
  }

  function openEdit(project: ProjectItem) {
    setEditing({ ...project });
    setStackInput(project.stack.join(", "));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;

    setSaving(true);
    try {
      const payload: ProjectItem = {
        ...editing,
        stack: stackInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const isUpdate = typeof editing.id === "number";
      const url = isUpdate
        ? `/api/cms/projects/${editing.id}`
        : "/api/cms/projects";

      const res = await fetch(url, {
        method: isUpdate ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        project?: ProjectItem;
        error?: string;
      };

      if (!res.ok || !data.project) {
        onNotify(data.error || "Failed to save project.", "error");
        return;
      }

      const nextProjects = isUpdate
        ? projects.map((p) => (p.id === data.project!.id ? data.project! : p))
        : [...projects, data.project];

      onChanged(nextProjects);
      setEditing(null);
      onNotify(isUpdate ? "Project updated." : "Project created.");
    } catch {
      onNotify("Network error while saving project.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project: ProjectItem) {
    if (!project.id) return;
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/cms/projects/${project.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        onNotify("Failed to delete project.", "error");
        return;
      }
      onChanged(projects.filter((p) => p.id !== project.id));
      onNotify("Project deleted.");
    } catch {
      onNotify("Network error while deleting project.", "error");
    }
  }

  async function handleMove(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= projects.length) return;

    const reordered = [...projects];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);

    const orderedIds = reordered
      .map((p) => p.id)
      .filter((id): id is number => typeof id === "number");

    try {
      const res = await fetch("/api/cms/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds }),
      });
      const data = (await res.json()) as {
        projects?: ProjectItem[];
        error?: string;
      };
      if (!res.ok || !data.projects) {
        onNotify(data.error || "Failed to reorder projects.", "error");
        return;
      }
      onChanged(data.projects);
      onNotify("Project order updated.");
    } catch {
      onNotify("Network error while reordering projects.", "error");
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
              {editing.id ? "Edit Project" : "New Project"}
            </p>
            <h2 className="font-serif text-2xl mt-1 text-[#0e0e0e] dark:text-[#f4f3f0]">
              {editing.title || "Untitled Case Study"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="px-4 py-2 rounded-full text-xs font-mono uppercase tracking-[0.14em] border border-[#e2dfd9] dark:border-[#2d2d34] text-[#555555] dark:text-[#b4b1aa] hover:border-[#0e0e0e] dark:hover:border-white cursor-pointer"
          >
            ← Back to List
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={LABEL_CLASS}>Project Title *</label>
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) =>
                setEditing({ ...editing, title: e.target.value })
              }
              placeholder="e.g. Kothakhali Rental Solutions"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Slug (URL identifier)</label>
            <input
              type="text"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              placeholder="auto-generated-from-title"
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Display Number</label>
            <input
              type="text"
              value={editing.num}
              onChange={(e) => setEditing({ ...editing, num: e.target.value })}
              placeholder="01"
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Category Label</label>
            <input
              type="text"
              value={editing.categoryLabel}
              onChange={(e) =>
                setEditing({ ...editing, categoryLabel: e.target.value })
              }
              placeholder="eCommerce & Custom CMS"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Year / Tag</label>
            <input
              type="text"
              value={editing.year}
              onChange={(e) => setEditing({ ...editing, year: e.target.value })}
              placeholder="2025 — Present / Freelance"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Highlight Badge</label>
            <input
              type="text"
              value={editing.highlight}
              onChange={(e) =>
                setEditing({ ...editing, highlight: e.target.value })
              }
              placeholder="Booking · CMS · Payments"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Live URL</label>
            <input
              type="url"
              value={editing.liveUrl ?? ""}
              onChange={(e) =>
                setEditing({ ...editing, liveUrl: e.target.value })
              }
              placeholder="https://example.com"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Display URL (Browser Bar)</label>
            <input
              type="text"
              value={editing.displayUrl}
              onChange={(e) =>
                setEditing({ ...editing, displayUrl: e.target.value })
              }
              placeholder="example.com"
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Role</label>
            <input
              type="text"
              value={editing.role}
              onChange={(e) => setEditing({ ...editing, role: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Tech Stack (comma separated)</label>
            <input
              type="text"
              value={stackInput}
              onChange={(e) => setStackInput(e.target.value)}
              placeholder="Next.js, PostgreSQL, Tailwind CSS"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Summary (Card &amp; Drawer Intro)</label>
            <textarea
              rows={3}
              value={editing.summary}
              onChange={(e) =>
                setEditing({ ...editing, summary: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>The Challenge</label>
            <textarea
              rows={3}
              value={editing.challenge}
              onChange={(e) =>
                setEditing({ ...editing, challenge: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Engineering Solution</label>
            <textarea
              rows={3}
              value={editing.solution}
              onChange={(e) =>
                setEditing({ ...editing, solution: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Impact</label>
            <textarea
              rows={3}
              value={editing.impact}
              onChange={(e) =>
                setEditing({ ...editing, impact: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          <div className="space-y-3">
            <FileUploadField
              label="Live Website Preview Screenshot"
              hint="16:10 screenshot"
              kind="image"
              allowClear
              value={editing.previewImage ?? ""}
              onChange={(url) => setEditing({ ...editing, previewImage: url })}
              onUploaded={onMediaUploaded}
            />
            <div>
              <label className={LABEL_CLASS}>Preview Image Alt Text</label>
              <input
                type="text"
                value={editing.previewAlt ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, previewAlt: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="space-y-3">
            <FileUploadField
              label="Client Logo Badge"
              hint="Bottom-right badge"
              kind="image"
              allowClear
              previewAspect="square"
              value={editing.image ?? ""}
              onChange={(url) => setEditing({ ...editing, image: url })}
              onUploaded={onMediaUploaded}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Logo Alt Text</label>
                <input
                  type="text"
                  value={editing.imageAlt ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, imageAlt: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Logo Padding</label>
                <select
                  value={editing.logoPadding ?? "px-2.5 py-1.5"}
                  onChange={(e) =>
                    setEditing({ ...editing, logoPadding: e.target.value })
                  }
                  className={INPUT_CLASS}
                >
                  <option value="px-2 py-0.5">Tight (px-2 py-0.5)</option>
                  <option value="px-2 py-1">Compact (px-2 py-1)</option>
                  <option value="px-2.5 py-1.5">Standard (px-2.5 py-1.5)</option>
                  <option value="px-2.5 py-2">Roomy (px-2.5 py-2)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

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
                : editing.id
                  ? "Update Project"
                  : "Create Project"}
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
            01 / Selected Work
          </p>
          <h2 className="font-serif text-3xl mt-1 text-[#0e0e0e] dark:text-[#f4f3f0]">
            Projects ({projects.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-5 py-2.5 rounded-full bg-[#ed403b] text-white text-xs font-mono uppercase tracking-[0.16em] font-semibold hover:bg-[#d12f2a] transition-colors cursor-pointer"
        >
          + New Project
        </button>
      </div>

      <div className="space-y-3">
        {projects.map((project, index) => (
          <div
            key={project.id ?? project.slug}
            className="rounded-2xl border border-[#e8e6e3] dark:border-[#232328] bg-white dark:bg-[#121215] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
          >
            <div className="w-full sm:w-32 h-20 rounded-xl overflow-hidden border border-[#e8e6e3] dark:border-[#27272e] bg-[#f5f3ef] dark:bg-[#18181d] shrink-0 flex items-center justify-center">
              {project.previewImage || project.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={project.previewImage || project.image}
                  alt={project.title}
                  className={`w-full h-full ${
                    project.previewImage
                      ? "object-cover object-top"
                      : "object-contain p-3"
                  }`}
                />
              ) : (
                <span className="font-mono text-[10px] uppercase text-[#8c8982]">
                  {project.num}
                </span>
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#ed403b]">
                  {project.num} · {project.categoryLabel}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-mono text-[10px] uppercase tracking-wider ${
                    project.published
                      ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                      : "bg-amber-500/12 text-amber-700 dark:text-amber-400"
                  }`}
                >
                  {project.published ? "Published" : "Draft"}
                </span>
              </div>
              <h3 className="font-serif text-xl text-[#0e0e0e] dark:text-[#f4f3f0] truncate">
                {project.title}
              </h3>
              <p className="text-xs text-[#6b6b6b] dark:text-[#9e9b95] line-clamp-1">
                {project.summary}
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
                disabled={index === projects.length - 1}
                onClick={() => handleMove(index, 1)}
                title="Move down"
                className="w-8 h-8 rounded-full border border-[#e5e2dc] dark:border-[#2a2a30] text-xs text-[#555555] dark:text-[#b4b1aa] hover:border-[#ed403b] hover:text-[#ed403b] disabled:opacity-35 cursor-pointer"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => openEdit(project)}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#141414] dark:bg-[#f4f3f0] text-white dark:text-[#0e0e0e] hover:bg-[#ed403b] dark:hover:bg-[#ed403b] dark:hover:text-white transition-colors cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(project)}
                className="px-3 py-1.5 rounded-full text-xs font-medium text-[#7a7771] hover:text-[#ed403b] transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {projects.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#dcd8d0] dark:border-[#2a2a30] p-12 text-center">
            <p className="text-sm text-[#6b6b6b] dark:text-[#9e9b95]">
              No projects yet. Click &ldquo;+ New Project&rdquo; to add your first
              case study.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
