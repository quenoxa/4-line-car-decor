"use client";

import { useState } from "react";
import { Loader2, Upload, Image as ImageIcon } from "lucide-react";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  placeholder = "/images/...",
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Image upload failed.");
      }
      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block font-mono-spec text-[11px] uppercase tracking-[0.16em] text-[#C4CCD6]">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2.5 text-xs text-white placeholder-[#8994A5]/60 focus:border-[#1769FF] focus:outline-none"
        />
        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#1769FF]/60 bg-[#1769FF]/15 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1769FF] transition-colors shrink-0">
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Upload className="h-3.5 w-3.5 text-[#8FCBFF]" />
              <span>Upload</span>
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>
      {error && <p className="text-xs text-[#8FCBFF]">{error}</p>}
      {value ? (
        <div className="relative h-24 w-36 overflow-hidden rounded-sm border border-[#C4CCD6]/20 bg-[#030509]">
          <img src={value} alt="Preview" className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className="flex h-16 w-32 items-center justify-center rounded-sm border border-dashed border-[#C4CCD6]/20 bg-[#030509] text-[#8994A5]">
          <ImageIcon className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
