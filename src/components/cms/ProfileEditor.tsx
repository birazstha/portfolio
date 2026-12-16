"use client";

import { useState } from "react";
import type { MediaAsset, SiteProfile } from "@/types/cms";
import { FileUploadField } from "./FileUploadField";

interface ProfileEditorProps {
  profile: SiteProfile;
  onSave: (profile: SiteProfile) => Promise<void>;
  onMediaUploaded: (asset: MediaAsset) => void;
}

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#0e0e11] border border-[#e4e1db] dark:border-[#28282e] text-[#0e0e0e] dark:text-[#f4f3f0] focus:outline-none focus:border-[#ed403b] transition-colors";

const LABEL_CLASS =
  "block text-xs font-mono uppercase tracking-[0.14em] text-[#555555] dark:text-[#a8a59f] mb-1.5";

export function ProfileEditor({
  profile,
  onSave,
  onMediaUploaded,
}: ProfileEditorProps) {
  const [draft, setDraft] = useState<SiteProfile>(profile);
  const [newRole, setNewRole] = useState("");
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

  function addRole() {
    const trimmed = newRole.trim();
    if (!trimmed) return;
    setDraft((prev) => ({
      ...prev,
      heroRoles: [...prev.heroRoles, trimmed],
    }));
    setNewRole("");
  }

  function removeRole(index: number) {
    setDraft((prev) => ({
      ...prev,
      heroRoles: prev.heroRoles.filter((_, i) => i !== index),
    }));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Identity & Contact */}
      <section className="rounded-2xl border border-[#e8e6e3] dark:border-[#232328] bg-white dark:bg-[#121215] p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#efede9] dark:border-[#222227] pb-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ed403b]">
            Identity &amp; Contact
          </p>
          <h2 className="font-serif text-2xl mt-1 text-[#0e0e0e] dark:text-[#f4f3f0]">
            Personal Profile
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={LABEL_CLASS}>Full Name</label>
            <input
              type="text"
              required
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Short Name (Navbar &amp; Hero)</label>
            <input
              type="text"
              required
              value={draft.shortName}
              onChange={(e) => setDraft({ ...draft, shortName: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Primary Title / Role</label>
            <input
              type="text"
              value={draft.role}
              onChange={(e) => setDraft({ ...draft, role: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Domain</label>
            <input
              type="text"
              value={draft.domain}
              onChange={(e) => setDraft({ ...draft, domain: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Email Address</label>
            <input
              type="email"
              required
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Phone Number</label>
            <input
              type="text"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Full Location</label>
            <input
              type="text"
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Short Location</label>
            <input
              type="text"
              value={draft.shortLocation}
              onChange={(e) =>
                setDraft({ ...draft, shortLocation: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>GitHub URL</label>
            <input
              type="url"
              value={draft.socials.github}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  socials: { ...draft.socials, github: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>LinkedIn URL</label>
            <input
              type="url"
              value={draft.socials.linkedin}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  socials: { ...draft.socials, linkedin: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </section>

      {/* Portrait & Resume Uploads */}
      <section className="rounded-2xl border border-[#e8e6e3] dark:border-[#232328] bg-white dark:bg-[#121215] p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#efede9] dark:border-[#222227] pb-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ed403b]">
            Portrait &amp; Resume
          </p>
          <h2 className="font-serif text-2xl mt-1 text-[#0e0e0e] dark:text-[#f4f3f0]">
            Hero Portrait &amp; CV PDF
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FileUploadField
            label="Hero Portrait Image"
            hint="PNG cutout recommended"
            kind="image"
            previewAspect="portrait"
            value={draft.portraitUrl}
            onChange={(url) => setDraft({ ...draft, portraitUrl: url })}
            onUploaded={onMediaUploaded}
          />

          <div className="space-y-4">
            <FileUploadField
              label="Resume / CV (PDF)"
              hint="Served on Resume ↓ buttons"
              kind="cv"
              value={draft.cvUrl}
              onChange={(url, originalName) =>
                setDraft({
                  ...draft,
                  cvUrl: url,
                  cvFilename: originalName || draft.cvFilename,
                })
              }
              onUploaded={onMediaUploaded}
            />
            <div>
              <label className={LABEL_CLASS}>Download Filename</label>
              <input
                type="text"
                value={draft.cvFilename}
                onChange={(e) =>
                  setDraft({ ...draft, cvFilename: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Hero Section Content */}
      <section className="rounded-2xl border border-[#e8e6e3] dark:border-[#232328] bg-white dark:bg-[#121215] p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#efede9] dark:border-[#222227] pb-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ed403b]">
            Hero Section
          </p>
          <h2 className="font-serif text-2xl mt-1 text-[#0e0e0e] dark:text-[#f4f3f0]">
            Headline Roles, Availability &amp; Bio
          </h2>
        </div>

        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-[#faf9f7] dark:bg-[#16161b] border border-[#eae7e1] dark:border-[#26262c]">
            <label className="inline-flex items-center gap-2.5 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={draft.isAvailable}
                onChange={(e) =>
                  setDraft({ ...draft, isAvailable: e.target.checked })
                }
                className="w-4 h-4 accent-[#ed403b]"
              />
              <span className="text-sm font-medium text-[#0e0e0e] dark:text-[#f4f3f0]">
                Show Availability Pill
              </span>
            </label>
            <input
              type="text"
              value={draft.availabilityText}
              onChange={(e) =>
                setDraft({ ...draft, availabilityText: e.target.value })
              }
              placeholder="Available for new opportunities"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Rotating Hero Roles</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {draft.heroRoles.map((role, index) => (
                <span
                  key={`${role}-${index}`}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#f5f3ef] dark:bg-[#1b1b20] border border-[#e6e3dd] dark:border-[#2b2b33] text-[#141414] dark:text-[#eceae6]"
                >
                  {role}
                  <button
                    type="button"
                    onClick={() => removeRole(index)}
                    aria-label={`Remove ${role}`}
                    className="text-[#8a8680] hover:text-[#ed403b] cursor-pointer"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addRole();
                  }
                }}
                placeholder="Add rotating title (e.g. Systems Architect)"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={addRole}
                className="px-5 py-2.5 rounded-xl text-xs font-mono uppercase tracking-[0.14em] bg-[#141414] dark:bg-[#f4f3f0] text-white dark:text-[#0e0e0e] hover:bg-[#ed403b] dark:hover:bg-[#ed403b] dark:hover:text-white transition-colors shrink-0 cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Hero Bio Blurb (Right Floating Text)</label>
            <textarea
              rows={2}
              value={draft.heroBio}
              onChange={(e) => setDraft({ ...draft, heroBio: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={LABEL_CLASS}>Trust Badge Highlight</label>
              <input
                type="text"
                value={draft.heroTrustHighlight}
                onChange={(e) =>
                  setDraft({ ...draft, heroTrustHighlight: e.target.value })
                }
                placeholder="13+ shipped products"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Trust Badge Suffix</label>
              <input
                type="text"
                value={draft.heroTrustSuffix}
                onChange={(e) =>
                  setDraft({ ...draft, heroTrustSuffix: e.target.value })
                }
                placeholder="for UK & international clients."
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-7 py-3 rounded-full bg-[#ed403b] text-white text-xs font-mono uppercase tracking-[0.16em] font-semibold hover:bg-[#d12f2a] disabled:opacity-60 transition-colors cursor-pointer shadow-sm"
        >
          {saving ? "Saving..." : "Save Profile & Hero"}
        </button>
      </div>
    </form>
  );
}
