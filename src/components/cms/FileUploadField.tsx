"use client";

import { useRef, useState } from "react";
import type { MediaAsset } from "@/types/cms";

interface FileUploadFieldProps {
  label: string;
  hint?: string;
  kind: "image" | "cv";
  value: string;
  onChange: (url: string, originalFilename?: string) => void;
  onUploaded?: (asset: MediaAsset) => void;
  allowClear?: boolean;
  previewAspect?: "square" | "video" | "portrait";
}

export function FileUploadField({
  label,
  hint,
  kind,
  value,
  onChange,
  onUploaded,
  allowClear = false,
  previewAspect = "video",
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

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
        setError(data.error || "Upload failed.");
        return;
      }

      onChange(data.asset.url, data.asset.originalName);
      onUploaded?.(data.asset);
    } catch {
      setError("Network error while uploading file.");
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  const aspectClass =
    previewAspect === "square"
      ? "w-20 h-20"
      : previewAspect === "portrait"
        ? "w-24 h-28"
        : "w-40 h-24";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-mono uppercase tracking-[0.14em] text-[#555555] dark:text-[#a8a59f]">
          {label}
        </label>
        {hint && (
          <span className="text-[11px] text-[#7a7771] dark:text-[#8c8982]">
            {hint}
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center p-3 rounded-xl border border-[#e6e3dd] dark:border-[#26262b] bg-[#faf9f7] dark:bg-[#131316]">
        {kind === "image" ? (
          <div
            className={`${aspectClass} rounded-lg overflow-hidden border border-[#e6e3dd] dark:border-[#2a2a30] bg-white dark:bg-[#0e0e11] shrink-0 flex items-center justify-center`}
          >
            {value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value}
                alt={label}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#8c8982]">
                No image
              </span>
            )}
          </div>
        ) : (
          <div className="w-12 h-12 rounded-lg border border-[#e6e3dd] dark:border-[#2a2a30] bg-white dark:bg-[#0e0e11] shrink-0 flex items-center justify-center font-mono text-[11px] font-semibold text-[#ed403b]">
            PDF
          </div>
        )}

        <div className="flex-1 min-w-0 w-full space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              kind === "cv" ? "/cv/Resume.pdf" : "/images/example.png"
            }
            className="w-full px-3 py-2 rounded-lg text-xs font-mono bg-white dark:bg-[#0d0d10] border border-[#e2dfd9] dark:border-[#2a2a30] text-[#0e0e0e] dark:text-[#f4f3f0] focus:outline-none focus:border-[#ed403b]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={
                kind === "cv"
                  ? "application/pdf"
                  : "image/png,image/jpeg,image/webp,image/avif,image/gif"
              }
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#141414] dark:bg-[#f4f3f0] text-white dark:text-[#0e0e0e] hover:bg-[#ed403b] dark:hover:bg-[#ed403b] dark:hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
            >
              {uploading
                ? "Uploading..."
                : kind === "cv"
                  ? "Upload PDF"
                  : "Upload Image"}
            </button>

            {kind === "cv" && value && (
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#e2dfd9] dark:border-[#2e2e35] text-[#404040] dark:text-[#c7c4bd] hover:border-[#ed403b] hover:text-[#ed403b] transition-colors"
              >
                Open PDF ↗
              </a>
            )}

            {allowClear && value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="px-3 py-1.5 rounded-full text-xs font-medium text-[#7a7771] hover:text-[#ed403b] transition-colors cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>

          {error && <p className="text-xs text-[#ed403b]">{error}</p>}
        </div>
      </div>
    </div>
  );
}
