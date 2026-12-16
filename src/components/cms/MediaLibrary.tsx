"use client";

import { useRef, useState } from "react";
import type { MediaAsset } from "@/types/cms";

interface MediaLibraryProps {
  media: MediaAsset[];
  onChanged: (media: MediaAsset[]) => void;
  onNotify: (message: string, type?: "success" | "error") => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaLibrary({
  media,
  onChanged,
  onNotify,
}: MediaLibraryProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<"image" | "cv" | null>(null);

  async function handleUpload(file: File, kind: "image" | "cv") {
    setUploading(kind);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);

      const res = await fetch("/api/cms/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { asset?: MediaAsset; error?: string };

      if (!res.ok || !data.asset) {
        onNotify(data.error || "Upload failed.", "error");
        return;
      }

      onChanged([data.asset, ...media]);
      onNotify(`Uploaded ${data.asset.originalName}.`);
    } catch {
      onNotify("Network error while uploading file.", "error");
    } finally {
      setUploading(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
      if (cvInputRef.current) cvInputRef.current.value = "";
    }
  }

  async function handleDelete(asset: MediaAsset) {
    if (!window.confirm(`Delete "${asset.originalName}" from storage?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/cms/media/${asset.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        onNotify("Failed to delete file.", "error");
        return;
      }
      onChanged(media.filter((item) => item.id !== asset.id));
      onNotify("Media file deleted.");
    } catch {
      onNotify("Network error while deleting file.", "error");
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      onNotify("Asset URL copied to clipboard.");
    } catch {
      onNotify("Could not copy URL.", "error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ed403b]">
            Uploaded Assets
          </p>
          <h2 className="font-serif text-3xl mt-1 text-[#0e0e0e] dark:text-[#f4f3f0]">
            Media Library ({media.length})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={imageInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleUpload(file, "image");
            }}
            className="hidden"
          />
          <input
            ref={cvInputRef}
            type="file"
            accept="application/pdf"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleUpload(file, "cv");
            }}
            className="hidden"
          />

          <button
            type="button"
            disabled={uploading !== null}
            onClick={() => imageInputRef.current?.click()}
            className="px-4 py-2.5 rounded-full bg-[#141414] dark:bg-[#f4f3f0] text-white dark:text-[#0e0e0e] text-xs font-mono uppercase tracking-[0.14em] hover:bg-[#ed403b] dark:hover:bg-[#ed403b] dark:hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
          >
            {uploading === "image" ? "Uploading..." : "+ Upload Image"}
          </button>

          <button
            type="button"
            disabled={uploading !== null}
            onClick={() => cvInputRef.current?.click()}
            className="px-4 py-2.5 rounded-full border border-[#e2dfd9] dark:border-[#2d2d34] text-xs font-mono uppercase tracking-[0.14em] text-[#0e0e0e] dark:text-[#f4f3f0] hover:border-[#ed403b] hover:text-[#ed403b] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {uploading === "cv" ? "Uploading..." : "+ Upload CV PDF"}
          </button>
        </div>
      </div>

      {media.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#dcd8d0] dark:border-[#2a2a30] p-12 text-center space-y-2">
          <p className="text-sm text-[#555555] dark:text-[#b4b1aa]">
            No uploaded files yet.
          </p>
          <p className="text-xs text-[#8a8680]">
            Files uploaded here or from Profile, Projects, and Testimonials will
            appear in this library.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {media.map((asset) => (
            <div
              key={asset.id}
              className="rounded-2xl border border-[#e8e6e3] dark:border-[#232328] bg-white dark:bg-[#121215] overflow-hidden flex flex-col"
            >
              <div className="h-40 bg-[#f6f5f2] dark:bg-[#18181d] border-b border-[#efede9] dark:border-[#232328] flex items-center justify-center overflow-hidden">
                {asset.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.url}
                    alt={asset.originalName}
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <div className="text-center space-y-1">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#ed403b]/12 text-[#ed403b] font-mono text-xs font-semibold">
                      PDF
                    </span>
                    <p className="text-xs text-[#6b6b6b] dark:text-[#9e9b95] px-4 truncate max-w-[220px]">
                      {asset.originalName}
                    </p>
                  </div>
                )}
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-medium text-[#0e0e0e] dark:text-[#f4f3f0] truncate">
                    {asset.originalName}
                  </p>
                  <p className="font-mono text-[11px] text-[#7a7771] mt-0.5">
                    {formatBytes(asset.sizeBytes)} · {asset.kind.toUpperCase()}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#f0eeea] dark:border-[#232328]">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset.url)}
                    className="text-xs font-mono text-[#0e0e0e] dark:text-[#f4f3f0] hover:text-[#ed403b] cursor-pointer"
                  >
                    Copy URL
                  </button>
                  <div className="flex items-center gap-3">
                    <a
                      href={asset.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#6b6b6b] hover:text-[#0e0e0e] dark:hover:text-white"
                    >
                      Open ↗
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(asset)}
                      className="text-xs text-[#7a7771] hover:text-[#ed403b] cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
