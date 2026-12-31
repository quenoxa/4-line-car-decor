"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Trash2, Upload } from "lucide-react";
import type { ProductMediaItem } from "@/lib/types";

interface MultiImageUploadFieldProps {
  label: string;
  images: ProductMediaItem[];
  onChange: (images: ProductMediaItem[]) => void;
}

export function MultiImageUploadField({
  label,
  images,
  onChange,
}: MultiImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const added: ProductMediaItem[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          throw new Error(data.error || "Upload failed.");
        }
        added.push({
          url: data.url,
          alt: file.name.replace(/\.[^.]+$/, ""),
          sort_order: images.length + added.length,
        });
      }
      onChange([...images, ...added].map((x, idx) => ({ ...x, sort_order: idx })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function move(idx: number, dir: -1 | 1) {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= images.length) return;
    const copy = [...images];
    const [picked] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, picked);
    onChange(copy.map((item, i) => ({ ...item, sort_order: i })));
  }

  function remove(idx: number) {
    onChange(
      images
        .filter((_, i) => i !== idx)
        .map((item, i) => ({ ...item, sort_order: i }))
    );
  }

  function updateAlt(idx: number, alt: string) {
    onChange(images.map((item, i) => (i === idx ? { ...item, alt } : item)));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="font-mono-spec text-[11px] uppercase tracking-[0.16em] text-[#C4CCD6]">
          {label} ({images.length})
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-[#1769FF]/60 bg-[#1769FF]/15 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#1769FF]">
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Optimizing...</span>
            </>
          ) : (
            <>
              <Upload className="h-3.5 w-3.5 text-[#8FCBFF]" />
              <span>Upload Multiple</span>
            </>
          )}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleFiles}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {error && <p className="text-xs text-[#8FCBFF]">{error}</p>}

      {images.length > 0 && (
        <div className="space-y-2">
          {images.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              className="flex items-center gap-3 rounded-sm border border-[#C4CCD6]/15 bg-[#030509] p-2.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.alt || "Product media"}
                className="h-14 w-12 shrink-0 rounded-sm object-cover border border-[#C4CCD6]/15"
              />
              <div className="flex-1 min-w-0 space-y-1">
                <span className="block font-mono-spec text-[10px] text-[#8FCBFF]">
                  {idx === 0 ? "Primary Cover Image" : `Gallery Photo #${idx + 1}`}
                </span>
                <input
                  value={img.alt}
                  onChange={(e) => updateAlt(idx, e.target.value)}
                  placeholder="Image description / alt text"
                  className="w-full rounded-sm border border-[#C4CCD6]/15 bg-[#080D17] px-2.5 py-1 text-xs text-white focus:border-[#1769FF] focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move image up"
                  className="rounded-sm border border-[#C4CCD6]/15 p-1.5 text-[#C4CCD6] hover:text-white disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === images.length - 1}
                  aria-label="Move image down"
                  className="rounded-sm border border-[#C4CCD6]/15 p-1.5 text-[#C4CCD6] hover:text-white disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  aria-label="Remove image"
                  className="rounded-sm border border-[#C4CCD6]/15 p-1.5 text-[#8994A5] hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
