"use client";

import { useState } from "react";
import type { SiteProfile } from "@/types/cms";

interface AboutEditorProps {
  profile: SiteProfile;
  onSave: (profile: SiteProfile) => Promise<void>;
}

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#0e0e11] border border-[#e4e1db] dark:border-[#28282e] text-[#0e0e0e] dark:text-[#f4f3f0] focus:outline-none focus:border-[#ed403b] transition-colors";

const LABEL_CLASS =
  "block text-xs font-mono uppercase tracking-[0.14em] text-[#555555] dark:text-[#a8a59f] mb-1.5";

export function AboutEditor({ profile, onSave }: AboutEditorProps) {
  const [draft, setDraft] = useState<SiteProfile>(profile);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(draft);
    } finally {
      setSaving(false);
    }
  }

  function updateParagraph(index: number, value: string) {
    setDraft((prev) => {
      const next = [...prev.aboutParagraphs];
      next[index] = value;
      return { ...prev, aboutParagraphs: next };
    });
  }

  function addParagraph() {
    setDraft((prev) => ({
      ...prev,
      aboutParagraphs: [...prev.aboutParagraphs, ""],
    }));
  }

  function removeParagraph(index: number) {
    setDraft((prev) => ({
      ...prev,
      aboutParagraphs: prev.aboutParagraphs.filter((_, i) => i !== index),
    }));
  }

  function updateSkillGroupName(groupIndex: number, name: string) {
    setDraft((prev) => {
      const skills = prev.skills.map((g, idx) =>
        idx === groupIndex ? { ...g, group: name } : g,
      );
      return { ...prev, skills };
    });
  }

  function updateSkillGroupItems(groupIndex: number, rawLines: string) {
    const items = rawLines.split("\n");
    setDraft((prev) => {
      const skills = prev.skills.map((g, idx) =>
        idx === groupIndex ? { ...g, items } : g,
      );
      return { ...prev, skills };
    });
  }

  function addSkillGroup() {
    setDraft((prev) => ({
      ...prev,
      skills: [...prev.skills, { group: "New Category", items: ["Skill 1"] }],
    }));
  }

  function removeSkillGroup(groupIndex: number) {
    setDraft((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, idx) => idx !== groupIndex),
    }));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Editorial Statement & Narrative */}
      <section className="rounded-2xl border border-[#e8e6e3] dark:border-[#232328] bg-white dark:bg-[#121215] p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#efede9] dark:border-[#222227] pb-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ed403b]">
            02 / About &amp; Craft
          </p>
          <h2 className="font-serif text-2xl mt-1 text-[#0e0e0e] dark:text-[#f4f3f0]">
            Editorial Statement &amp; Biography
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>Quote Prefix</label>
            <input
              type="text"
              value={draft.aboutQuotePrefix}
              onChange={(e) =>
                setDraft({ ...draft, aboutQuotePrefix: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Italic Red Emphasis Word</label>
            <input
              type="text"
              value={draft.aboutQuoteEmphasis}
              onChange={(e) =>
                setDraft({ ...draft, aboutQuoteEmphasis: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Quote Suffix</label>
            <input
              type="text"
              value={draft.aboutQuoteSuffix}
              onChange={(e) =>
                setDraft({ ...draft, aboutQuoteSuffix: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#faf9f7] dark:bg-[#16161b] border border-[#eae7e1] dark:border-[#26262c]">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8a8680] mb-1">
            Live Quote Preview
          </p>
          <p className="font-serif text-2xl leading-snug text-[#0e0e0e] dark:text-[#f4f3f0]">
            {draft.aboutQuotePrefix}{" "}
            <em className="italic text-[#ed403b]">{draft.aboutQuoteEmphasis}</em>{" "}
            {draft.aboutQuoteSuffix}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className={LABEL_CLASS}>About Paragraphs</label>
            <button
              type="button"
              onClick={addParagraph}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium border border-[#e2dfd9] dark:border-[#2d2d34] text-[#0e0e0e] dark:text-[#f4f3f0] hover:border-[#ed403b] hover:text-[#ed403b] transition-colors cursor-pointer"
            >
              + Add Paragraph
            </button>
          </div>

          {draft.aboutParagraphs.map((paragraph, index) => (
            <div key={index} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-[#7a7771]">
                  Paragraph {index + 1}
                </span>
                {draft.aboutParagraphs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeParagraph(index)}
                    className="text-xs text-[#7a7771] hover:text-[#ed403b] cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <textarea
                rows={4}
                value={paragraph}
                onChange={(e) => updateParagraph(index, e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Skills Matrix */}
      <section className="rounded-2xl border border-[#e8e6e3] dark:border-[#232328] bg-white dark:bg-[#121215] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#efede9] dark:border-[#222227] pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ed403b]">
              Technical Stack
            </p>
            <h2 className="font-serif text-2xl mt-1 text-[#0e0e0e] dark:text-[#f4f3f0]">
              Skills Columns
            </h2>
          </div>
          <button
            type="button"
            onClick={addSkillGroup}
            className="px-4 py-2 rounded-full text-xs font-medium bg-[#141414] dark:bg-[#f4f3f0] text-white dark:text-[#0e0e0e] hover:bg-[#ed403b] dark:hover:bg-[#ed403b] dark:hover:text-white transition-colors cursor-pointer"
          >
            + Add Skill Column
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {draft.skills.map((group, index) => (
            <div
              key={index}
              className="p-4 rounded-xl border border-[#e8e6e3] dark:border-[#26262c] bg-[#faf9f7] dark:bg-[#151519] space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={group.group}
                  onChange={(e) => updateSkillGroupName(index, e.target.value)}
                  className="font-mono text-xs uppercase tracking-[0.14em] text-[#ed403b] bg-transparent border-b border-transparent focus:border-[#ed403b] focus:outline-none w-full py-1"
                />
                <button
                  type="button"
                  onClick={() => removeSkillGroup(index)}
                  className="text-xs text-[#8a8680] hover:text-[#ed403b] cursor-pointer shrink-0"
                  aria-label={`Remove ${group.group}`}
                >
                  ✕
                </button>
              </div>
              <div>
                <label className="block text-[11px] text-[#7a7771] mb-1">
                  One skill per line
                </label>
                <textarea
                  rows={6}
                  value={group.items.join("\n")}
                  onChange={(e) => updateSkillGroupItems(index, e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-7 py-3 rounded-full bg-[#ed403b] text-white text-xs font-mono uppercase tracking-[0.16em] font-semibold hover:bg-[#d12f2a] disabled:opacity-60 transition-colors cursor-pointer shadow-sm"
        >
          {saving ? "Saving..." : "Save About & Skills"}
        </button>
      </div>
    </form>
  );
}
