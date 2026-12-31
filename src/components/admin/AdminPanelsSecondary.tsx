"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  MessageCircle,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type {
  BannerItem,
  BrandItem,
  EnquiryItem,
  EnquiryStatus,
  GalleryCategory,
  GalleryCategoryItem,
  GalleryItem,
  OpeningHourEntry,
  SeoMetadataItem,
  SiteSettings,
  TestimonialItem,
} from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function GalleryManagerPanel({
  initialItems,
  initialGalleryCategories,
  onToast,
}: {
  initialItems: GalleryItem[];
  initialGalleryCategories: GalleryCategoryItem[];
  onToast: (msg: string) => void;
}) {
  const [items, setItems] = useState<GalleryItem[]>(initialItems);
  const [galleryCats, setGalleryCats] = useState<GalleryCategoryItem[]>(
    initialGalleryCategories
  );
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<GalleryCategory>(
    initialGalleryCategories[0]?.name ?? "Interior Customization"
  );
  const [vehicleModel, setVehicleModel] = useState("");
  const [caption, setCaption] = useState("");
  const [description, setDescription] = useState("");
  const [isBeforeAfter, setIsBeforeAfter] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [imageUrl, setImageUrl] = useState("");
  const [beforeUrl, setBeforeUrl] = useState("");
  const [afterUrl, setAfterUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [batchUploading, setBatchUploading] = useState(false);
  const [newGalleryCat, setNewGalleryCat] = useState("");

  async function refresh() {
    const [gRes, cRes] = await Promise.all([
      fetch("/api/admin/gallery"),
      fetch("/api/admin/gallery-categories"),
    ]);
    const gData = (await gRes.json()) as { items?: GalleryItem[] };
    const cData = (await cRes.json()) as { categories?: GalleryCategoryItem[] };
    if (gData.items) setItems(gData.items);
    if (cData.categories) setGalleryCats(cData.categories);
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setVehicleModel("");
    setCaption("");
    setDescription("");
    setImageUrl("");
    setBeforeUrl("");
    setAfterUrl("");
    setIsBeforeAfter(false);
    setIsFeatured(false);
    setIsPublished(true);
  }

  function startEdit(item: GalleryItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setVehicleModel(item.vehicle_model);
    setCaption(item.caption);
    setDescription(item.description);
    setImageUrl(item.image_url);
    setBeforeUrl(item.before_image_url);
    setAfterUrl(item.after_image_url);
    setIsBeforeAfter(item.is_before_after);
    setIsFeatured(item.is_featured);
    setIsPublished(item.is_published);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        id: editingId ?? undefined,
        title,
        category,
        vehicle_model: vehicleModel,
        caption,
        description,
        is_before_after: isBeforeAfter,
        is_featured: isFeatured,
        is_published: isPublished,
        image_url: isBeforeAfter ? afterUrl : imageUrl,
        before_image_url: beforeUrl,
        after_image_url: afterUrl,
      };
      const res = await fetch("/api/admin/gallery", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save gallery item.");
      resetForm();
      await refresh();
      onToast(editingId ? "Gallery photograph updated." : "Customer project uploaded to gallery.");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Error saving gallery item.");
    } finally {
      setSaving(false);
    }
  }

  async function handleBatchUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setBatchUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const fd = new FormData();
        fd.append("file", f);
        const upRes = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const upData = (await upRes.json()) as { url?: string; error?: string };
        if (!upRes.ok || !upData.url) throw new Error(upData.error || "Upload failed.");

        const cleanTitle = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
        await fetch("/api/admin/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: cleanTitle || `${category} Build`,
            category,
            vehicle_model: vehicleModel,
            caption: caption || cleanTitle,
            description,
            image_url: upData.url,
            is_before_after: false,
            is_featured: false,
            is_published: true,
            sort_order: items.length + i,
          }),
        });
      }
      await refresh();
      onToast(`Uploaded ${files.length} optimized WebP photo(s) to ${category}.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Batch upload failed.");
    } finally {
      setBatchUploading(false);
      e.target.value = "";
    }
  }

  async function patchGalleryItem(item: GalleryItem, patch: Partial<GalleryItem>) {
    const res = await fetch("/api/admin/gallery", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...item, ...patch }),
    });
    if (res.ok) {
      await refresh();
      onToast("Gallery entry updated.");
    }
  }

  async function moveGalleryOrder(idx: number, dir: -1 | 1) {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const current = items[idx];
    const swap = items[targetIdx];
    await Promise.all([
      fetch("/api/admin/gallery", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...current, sort_order: targetIdx }),
      }),
      fetch("/api/admin/gallery", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...swap, sort_order: idx }),
      }),
    ]);
    await refresh();
    onToast("Gallery order updated.");
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/gallery-categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newGalleryCat }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onToast(data.error || "Could not create gallery category.");
      return;
    }
    setNewGalleryCat("");
    await refresh();
    onToast("Gallery category created.");
  }

  async function handleDeleteCategory(id: number) {
    const res = await fetch(`/api/admin/gallery-categories?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refresh();
      onToast("Gallery category removed.");
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/admin/gallery?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      await refresh();
      onToast("Gallery entry deleted.");
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <form onSubmit={handleSave} className="xl:col-span-5 studio-card rounded-sm p-6 space-y-4 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white uppercase">
              {editingId ? "Edit / Replace Gallery Photo" : "Upload Customer Build"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs text-[#8FCBFF]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>
          <p className="text-xs text-[#8994A5]">
            Only upload verified customer photographs taken at 4 LINE CAR DECORS. All uploads are
            automatically WebP-optimized.
          </p>

          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project Title (e.g. Custom Nappa Seat Upgrade)"
            className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2.5 text-sm text-white focus:border-[#1769FF] focus:outline-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2.5 text-sm text-white focus:border-[#1769FF] focus:outline-none"
            >
              {galleryCats.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              value={vehicleModel}
              onChange={(e) => setVehicleModel(e.target.value)}
              placeholder="Vehicle Model (e.g. Hyundai Creta)"
              className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2.5 text-sm text-white focus:border-[#1769FF] focus:outline-none"
            />
          </div>

          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Lightbox Caption (shown below full-screen photo)"
            className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white focus:border-[#1769FF] focus:outline-none"
          />

          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed installation description..."
            className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white focus:border-[#1769FF] focus:outline-none"
          />

          <div className="flex flex-wrap gap-4 text-xs text-[#C4CCD6]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isBeforeAfter}
                onChange={(e) => setIsBeforeAfter(e.target.checked)}
                className="accent-[#1769FF]"
              />
              <span>Before &amp; After Pair</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="accent-[#1769FF]"
              />
              <span>Featured (Wide Frame)</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="accent-[#1769FF]"
              />
              <span>Published</span>
            </label>
          </div>

          {isBeforeAfter ? (
            <div className="space-y-4">
              <ImageUploadField label="Before Photo *" value={beforeUrl} onChange={setBeforeUrl} />
              <ImageUploadField label="After Photo *" value={afterUrl} onChange={setAfterUrl} />
            </div>
          ) : (
            <ImageUploadField label="Project Photo *" value={imageUrl} onChange={setImageUrl} />
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-[#1769FF] py-3 text-xs font-semibold uppercase tracking-widest text-white"
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? "Saving..." : editingId ? "Update Gallery Entry" : "Publish to Gallery"}</span>
          </button>

          {!editingId && (
            <div className="border-t border-[#C4CCD6]/12 pt-4 space-y-2">
              <p className="font-mono-spec text-[10px] uppercase tracking-wider text-[#8FCBFF]">
                Or Batch Upload Multiple Photos Into &ldquo;{category}&rdquo;
              </p>
              <label className="w-full inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#1769FF]/60 bg-[#1769FF]/10 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1769FF]/25">
                {batchUploading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Optimizing &amp; Uploading Batch...</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5 text-[#8FCBFF]" />
                    <span>Select Multiple Photos</span>
                  </>
                )}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleBatchUpload}
                  disabled={batchUploading}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </form>

        <div className="xl:col-span-7 space-y-6">
          {/* Gallery Categories Manager */}
          <div className="studio-card rounded-sm p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white uppercase">
              Gallery Categories ({galleryCats.length})
            </h2>
            <form onSubmit={handleAddCategory} className="flex flex-col sm:flex-row gap-2">
              <input
                required
                value={newGalleryCat}
                onChange={(e) => setNewGalleryCat(e.target.value)}
                placeholder="Create new gallery category..."
                className="flex-1 rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white focus:border-[#1769FF] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#1769FF] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Category</span>
              </button>
            </form>
            <div className="flex flex-wrap gap-2">
              {galleryCats.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-2 rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-1.5 text-xs text-[#C4CCD6]"
                >
                  <span>{c.name}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(c.id)}
                    aria-label={`Remove ${c.name}`}
                    className="text-[#8994A5] hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Gallery Entries List with Reorder, Featured, Publish, Edit & Delete */}
          <div className="studio-card rounded-sm p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white uppercase">
              Gallery Entries ({items.length})
            </h2>
            {items.length === 0 ? (
              <p className="text-sm text-[#8994A5]">
                No customer project photos uploaded yet. Upload verified installation or
                before/after photos using the panel on the left.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-sm border border-[#C4CCD6]/15 bg-[#030509] overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative aspect-[4/3] bg-[#080D17]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.is_before_after ? item.after_image_url : item.image_url}
                        alt={item.caption || item.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute top-2 left-2 flex gap-1.5">
                        {item.is_featured && (
                          <span className="rounded-sm bg-[#1769FF] px-2 py-0.5 font-mono-spec text-[9px] uppercase text-white">
                            Featured
                          </span>
                        )}
                        {!item.is_published && (
                          <span className="rounded-sm bg-[#030509]/90 border border-[#C4CCD6]/30 px-2 py-0.5 font-mono-spec text-[9px] uppercase text-[#C4CCD6]">
                            Unpublished
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      <div>
                        <p className="font-mono-spec text-[10px] uppercase text-[#8FCBFF]">
                          {item.category}
                          {item.is_before_after ? " • Before/After" : ""}
                        </p>
                        <h3 className="text-sm font-medium text-white mt-0.5">{item.title}</h3>
                        {(item.caption || item.vehicle_model) && (
                          <p className="text-xs text-[#8994A5] line-clamp-1">
                            {item.vehicle_model ? `${item.vehicle_model} — ` : ""}
                            {item.caption}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-[#C4CCD6]/10">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveGalleryOrder(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move earlier"
                            className="rounded-sm border border-[#C4CCD6]/15 p-1 text-[#C4CCD6] hover:text-white disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveGalleryOrder(idx, 1)}
                            disabled={idx === items.length - 1}
                            aria-label="Move later"
                            className="rounded-sm border border-[#C4CCD6]/15 p-1 text-[#C4CCD6] hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              patchGalleryItem(item, { is_featured: !item.is_featured })
                            }
                            title="Toggle Featured"
                            className={`rounded-sm border p-1 ${
                              item.is_featured
                                ? "border-[#1769FF] bg-[#1769FF]/20 text-[#8FCBFF]"
                                : "border-[#C4CCD6]/15 text-[#8994A5] hover:text-white"
                            }`}
                          >
                            <Star className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              patchGalleryItem(item, { is_published: !item.is_published })
                            }
                            title={item.is_published ? "Unpublish" : "Publish"}
                            className="rounded-sm border border-[#C4CCD6]/15 p-1 text-[#8994A5] hover:text-white"
                          >
                            {item.is_published ? (
                              <Eye className="h-3.5 w-3.5 text-[#8FCBFF]" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="rounded-sm border border-[#C4CCD6]/15 px-2 py-1 text-[10px] font-mono-spec uppercase text-white hover:border-[#1769FF]"
                          >
                            <Edit3 className="h-3 w-3 inline mr-1" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="rounded-sm border border-[#C4CCD6]/15 p-1 text-[#8994A5] hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EnquiriesManagerPanel({
  initialEnquiries,
  whatsappNumber,
  onToast,
}: {
  initialEnquiries: EnquiryItem[];
  whatsappNumber: string;
  onToast: (msg: string) => void;
}) {
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>(initialEnquiries);
  const [filter, setFilter] = useState<"all" | EnquiryStatus>("all");

  const filtered =
    filter === "all" ? enquiries : enquiries.filter((e) => e.status === filter);

  async function updateEnquiry(id: number, status: EnquiryStatus, notes: string) {
    const res = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, admin_notes: notes }),
    });
    if (res.ok) {
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status, admin_notes: notes } : e))
      );
      onToast("Enquiry status updated.");
    }
  }

  async function deleteEnquiry(id: number) {
    const res = await fetch(`/api/admin/enquiries?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      onToast("Enquiry removed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "new", "contacted", "quoted", "closed"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-sm px-3.5 py-2 font-mono-spec text-xs uppercase tracking-wider border ${
              filter === s
                ? "bg-[#1769FF] border-[#1769FF] text-white"
                : "bg-[#080D17] border-[#C4CCD6]/20 text-[#C4CCD6]"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="studio-card rounded-sm p-10 text-center text-sm text-[#8994A5]">
          No customer enquiries in this queue.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div key={item.id} className="studio-card rounded-sm p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display text-lg font-medium text-white">
                      {item.customer_name}
                    </h3>
                    <span className="font-mono-spec text-xs text-[#8FCBFF]">{item.phone}</span>
                    {item.vehicle_model && (
                      <span className="rounded-sm bg-[#030509] border border-[#C4CCD6]/20 px-2.5 py-0.5 text-xs text-[#C4CCD6]">
                        {item.vehicle_model}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#8994A5] mt-1">
                    {item.service_or_product || "General Enquiry"} • Source: {item.source_page} •{" "}
                    {item.created_at}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={item.status}
                    onChange={(e) =>
                      updateEnquiry(item.id, e.target.value as EnquiryStatus, item.admin_notes)
                    }
                    className="rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-1.5 text-xs uppercase text-white"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="quoted">Quoted</option>
                    <option value="closed">Closed</option>
                  </select>

                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${item.customer_name}, thank you for contacting 4 LINE CAR DECORS regarding ${
                        item.service_or_product || "your vehicle"
                      }.`,
                      item.phone.replace(/[^0-9]/g, "").length >= 10
                        ? item.phone.replace(/[^0-9]/g, "")
                        : whatsappNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-sm bg-[#1769FF] px-3 py-1.5 text-xs font-semibold uppercase text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => deleteEnquiry(item.id)}
                    className="rounded-sm border border-[#C4CCD6]/20 p-1.5 text-[#8994A5] hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {item.message && (
                <p className="rounded-sm bg-[#030509] border border-[#C4CCD6]/12 p-3 text-sm text-[#C4CCD6]">
                  {item.message}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={item.admin_notes}
                  onChange={(e) =>
                    setEnquiries((prev) =>
                      prev.map((x) =>
                        x.id === item.id ? { ...x, admin_notes: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Internal staff notes (quote amount, follow-up date)..."
                  className="flex-1 rounded-sm border border-[#C4CCD6]/15 bg-[#030509] px-3 py-2 text-xs text-white focus:border-[#1769FF] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => updateEnquiry(item.id, item.status, item.admin_notes)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#C4CCD6]/25 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:border-[#1769FF]"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Note</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BrandsAndTestimonialsPanel({
  initialBrands,
  initialTestimonials,
  onToast,
}: {
  initialBrands: BrandItem[];
  initialTestimonials: TestimonialItem[];
  onToast: (msg: string) => void;
}) {
  const [brands, setBrands] = useState<BrandItem[]>(initialBrands);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(initialTestimonials);

  const [bName, setBName] = useState("");
  const [bNote, setBNote] = useState("");
  const [bStatus, setBStatus] = useState<"pending_shop_verification" | "confirmed">("confirmed");

  const [tAuthor, setTAuthor] = useState("");
  const [tRating, setTRating] = useState(5);
  const [tText, setTText] = useState("");
  const [tSource, setTSource] = useState("Google Review");
  const [tSourceUrl, setTSourceUrl] = useState("");
  const [tDate, setTDate] = useState("");

  async function refreshBrands() {
    const r = await fetch("/api/admin/brands");
    const d = (await r.json()) as { brands?: BrandItem[] };
    if (d.brands) setBrands(d.brands);
  }

  async function refreshTestimonials() {
    const r = await fetch("/api/admin/testimonials");
    const d = (await r.json()) as { testimonials?: TestimonialItem[] };
    if (d.testimonials) setTestimonials(d.testimonials);
  }

  async function addBrand(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: bName,
        category_note: bNote,
        verification_status: bStatus,
      }),
    });
    if (res.ok) {
      setBName("");
      setBNote("");
      await refreshBrands();
      onToast("Brand added.");
    }
  }

  async function toggleBrandStatus(b: BrandItem) {
    const next =
      b.verification_status === "confirmed" ? "pending_shop_verification" : "confirmed";
    await fetch("/api/admin/brands", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...b, verification_status: next }),
    });
    await refreshBrands();
    onToast(`Updated ${b.name} status.`);
  }

  async function deleteBrand(id: number) {
    await fetch(`/api/admin/brands?id=${id}`, { method: "DELETE" });
    await refreshBrands();
    onToast("Brand removed.");
  }

  async function addTestimonial(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        author_name: tAuthor,
        rating: tRating,
        review_text: tText,
        source_name: tSource,
        source_url: tSourceUrl,
        review_date: tDate,
        is_published: true,
      }),
    });
    if (res.ok) {
      setTAuthor("");
      setTText("");
      setTSourceUrl("");
      setTDate("");
      await refreshTestimonials();
      onToast("Verified testimonial published.");
    }
  }

  async function deleteTestimonial(id: number) {
    await fetch(`/api/admin/testimonials?id=${id}`, { method: "DELETE" });
    await refreshTestimonials();
    onToast("Testimonial deleted.");
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Brands */}
      <div className="studio-card rounded-sm p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-white uppercase">
          Featured Brands
        </h2>
        <form onSubmit={addBrand} className="space-y-3">
          <input
            required
            value={bName}
            onChange={(e) => setBName(e.target.value)}
            placeholder="Brand Name"
            className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-sm text-white"
          />
          <input
            value={bNote}
            onChange={(e) => setBNote(e.target.value)}
            placeholder="Category note"
            className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white"
          />
          <div className="flex gap-2">
            <select
              value={bStatus}
              onChange={(e) =>
                setBStatus(e.target.value as "pending_shop_verification" | "confirmed")
              }
              className="flex-1 rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white"
            >
              <option value="confirmed">Confirmed with Showroom</option>
              <option value="pending_shop_verification">Pending Shop Verification</option>
            </select>
            <button
              type="submit"
              className="rounded-sm bg-[#1769FF] px-4 py-2 text-xs font-semibold uppercase text-white"
            >
              Add Brand
            </button>
          </div>
        </form>

        <div className="divide-y divide-[#C4CCD6]/10">
          {brands.map((b) => (
            <div key={b.id} className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-sm font-semibold text-white">{b.name}</p>
                <p className="text-xs text-[#8994A5]">{b.category_note}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleBrandStatus(b)}
                  className="rounded-sm border border-[#C4CCD6]/20 px-2.5 py-1 text-[10px] font-mono-spec uppercase text-[#8FCBFF]"
                >
                  {b.verification_status === "confirmed" ? "Confirmed" : "Pending"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteBrand(b.id)}
                  className="text-[#8994A5] hover:text-white p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Testimonials */}
      <div className="studio-card rounded-sm p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-white uppercase">
          Verified Testimonials (Authentic Only)
        </h2>
        <form onSubmit={addTestimonial} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              required
              value={tAuthor}
              onChange={(e) => setTAuthor(e.target.value)}
              placeholder="Customer Name *"
              className="rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white"
            />
            <select
              value={tRating}
              onChange={(e) => setTRating(Number(e.target.value))}
              className="rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} / 5 Stars
                </option>
              ))}
            </select>
          </div>
          <textarea
            required
            rows={2}
            value={tText}
            onChange={(e) => setTText(e.target.value)}
            placeholder="Exact verified review quote *"
            className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              required
              value={tSource}
              onChange={(e) => setTSource(e.target.value)}
              placeholder="Source (e.g. Google Review)"
              className="rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white"
            />
            <input
              value={tSourceUrl}
              onChange={(e) => setTSourceUrl(e.target.value)}
              placeholder="Source URL (optional)"
              className="rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white"
            />
            <input
              value={tDate}
              onChange={(e) => setTDate(e.target.value)}
              placeholder="Review Date"
              className="rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-sm bg-[#1769FF] py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
          >
            Publish Verified Testimonial
          </button>
        </form>

        <div className="divide-y divide-[#C4CCD6]/10">
          {testimonials.map((t) => (
            <div key={t.id} className="py-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-white">
                  {t.author_name} ({t.rating}/5) •{" "}
                  <span className="text-[#8FCBFF]">{t.source_name}</span>
                </p>
                <p className="text-xs text-[#8994A5] mt-1">{t.review_text}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteTestimonial(t.id)}
                className="text-[#8994A5] hover:text-white p-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BannersAndSeoPanel({
  initialBanners,
  initialSeo,
  initialSettings,
  onToast,
}: {
  initialBanners: BannerItem[];
  initialSeo: SeoMetadataItem[];
  initialSettings: SiteSettings;
  onToast: (msg: string) => void;
}) {
  const [banners, setBanners] = useState<BannerItem[]>(initialBanners);
  const [seoList, setSeoList] = useState<SeoMetadataItem[]>(initialSeo);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);

  async function saveHeroSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) onToast("Homepage hero & about copy updated.");
  }

  async function saveBanner(b: BannerItem) {
    const res = await fetch("/api/admin/banners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(b),
    });
    if (res.ok) onToast(`Banner "${b.title}" updated.`);
  }

  async function saveSeo(row: SeoMetadataItem) {
    const res = await fetch("/api/admin/seo", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(row),
    });
    if (res.ok) onToast(`SEO saved for "${row.route_key}".`);
  }

  return (
    <div className="space-y-8">
      {/* Homepage Hero & Banner Copy */}
      <form onSubmit={saveHeroSettings} className="studio-card rounded-sm p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white uppercase">
          Homepage Hero &amp; Editorial Copy
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            value={settings.hero_headline}
            onChange={(e) => setSettings({ ...settings, hero_headline: e.target.value })}
            placeholder="Hero Headline"
            className="rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-sm text-white"
          />
          <input
            value={settings.hero_subheadline}
            onChange={(e) => setSettings({ ...settings, hero_subheadline: e.target.value })}
            placeholder="Hero Subheadline"
            className="rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-sm text-white"
          />
        </div>
        <textarea
          rows={2}
          value={settings.hero_description}
          onChange={(e) => setSettings({ ...settings, hero_description: e.target.value })}
          className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white"
        />
        <ImageUploadField
          label="Homepage Hero Photograph"
          value={settings.hero_image_url}
          onChange={(url) => setSettings({ ...settings, hero_image_url: url })}
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-sm bg-[#1769FF] px-5 py-2.5 text-xs font-semibold uppercase text-white"
        >
          <Save className="h-3.5 w-3.5" />
          <span>Save Homepage Hero</span>
        </button>
      </form>

      {/* Banners Table */}
      <div className="studio-card rounded-sm p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white uppercase">
          Managed Banners
        </h2>
        {banners.map((b) => (
          <div
            key={b.id}
            className="rounded-sm border border-[#C4CCD6]/15 bg-[#030509] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                value={b.title}
                onChange={(e) =>
                  setBanners((prev) =>
                    prev.map((x) => (x.id === b.id ? { ...x, title: e.target.value } : x))
                  )
                }
                className="rounded-sm border border-[#C4CCD6]/20 bg-[#080D17] px-3 py-2 text-xs text-white"
              />
              <input
                value={b.subtitle}
                onChange={(e) =>
                  setBanners((prev) =>
                    prev.map((x) => (x.id === b.id ? { ...x, subtitle: e.target.value } : x))
                  )
                }
                className="rounded-sm border border-[#C4CCD6]/20 bg-[#080D17] px-3 py-2 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => saveBanner(b)}
                className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#1769FF] px-4 py-2 text-xs font-semibold uppercase text-white"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Update Banner</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* SEO Metadata */}
      <div className="studio-card rounded-sm p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white uppercase">
          SEO Metadata By Route
        </h2>
        <div className="space-y-4">
          {seoList.map((row) => (
            <div
              key={row.id}
              className="rounded-sm border border-[#C4CCD6]/15 bg-[#030509] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-spec text-xs uppercase text-[#8FCBFF]">
                  Route: /{row.route_key === "home" ? "" : row.route_key}
                </span>
                <button
                  type="button"
                  onClick={() => saveSeo(row)}
                  className="rounded-sm bg-[#1769FF] px-3.5 py-1.5 text-[11px] font-semibold uppercase text-white"
                >
                  Save SEO
                </button>
              </div>
              <input
                value={row.meta_title}
                onChange={(e) =>
                  setSeoList((prev) =>
                    prev.map((s) => (s.id === row.id ? { ...s, meta_title: e.target.value } : s))
                  )
                }
                placeholder="Meta Title"
                className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#080D17] px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={2}
                value={row.meta_description}
                onChange={(e) =>
                  setSeoList((prev) =>
                    prev.map((s) =>
                      s.id === row.id ? { ...s, meta_description: e.target.value } : s
                    )
                  )
                }
                placeholder="Meta Description"
                className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#080D17] px-3 py-2 text-xs text-[#C4CCD6]"
              />
              <input
                value={row.keywords}
                onChange={(e) =>
                  setSeoList((prev) =>
                    prev.map((s) => (s.id === row.id ? { ...s, keywords: e.target.value } : s))
                  )
                }
                placeholder="Keywords (comma separated)"
                className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#080D17] px-3 py-2 text-xs text-[#8994A5]"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SettingsAndHoursPanel({
  initialSettings,
  onToast,
}: {
  initialSettings: SiteSettings;
  onToast: (msg: string) => void;
}) {
  const defaultHours: OpeningHourEntry[] =
    initialSettings.opening_hours.length === 7
      ? initialSettings.opening_hours
      : WEEKDAYS.map((day) => ({
          day,
          open: "09:30",
          close: "20:30",
          closed: false,
        }));

  const [settings, setSettings] = useState<SiteSettings>({
    ...initialSettings,
    opening_hours: defaultHours,
  });
  const [secondaryText, setSecondaryText] = useState(
    initialSettings.secondary_phones.join(", ")
  );
  const [saving, setSaving] = useState(false);

  function updateHour(idx: number, patch: Partial<OpeningHourEntry>) {
    setSettings((prev) => ({
      ...prev,
      opening_hours: prev.opening_hours.map((h, i) =>
        i === idx ? { ...h, ...patch } : h
      ),
    }));
  }

  async function saveAll(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const secondaryPhones = secondaryText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          secondary_phones: secondaryPhones,
        }),
      });
      if (!res.ok) throw new Error("Failed to save settings.");
      onToast("Contact numbers, verified opening hours & integration settings saved.");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={saveAll} className="space-y-8">
      <div className="studio-card rounded-sm p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white uppercase">
          Business Contacts &amp; Google / Instagram Identifiers
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono-spec text-[10px] uppercase text-[#C4CCD6] mb-1">
              Primary Contact Phone
            </label>
            <input
              value={settings.primary_phone}
              onChange={(e) => setSettings({ ...settings, primary_phone: e.target.value })}
              className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono-spec text-[10px] uppercase text-[#C4CCD6] mb-1">
              WhatsApp Number (digits only, with country code)
            </label>
            <input
              value={settings.whatsapp_number}
              onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
              className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono-spec text-[10px] uppercase text-[#C4CCD6] mb-1">
              Additional Phone Numbers (comma separated)
            </label>
            <input
              value={secondaryText}
              onChange={(e) => setSecondaryText(e.target.value)}
              className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono-spec text-[10px] uppercase text-[#C4CCD6] mb-1">
              Google Place ID (for live Places API sync)
            </label>
            <input
              value={settings.google_place_id}
              onChange={(e) => setSettings({ ...settings, google_place_id: e.target.value })}
              placeholder="ChIJ..."
              className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono-spec text-[10px] uppercase text-[#C4CCD6] mb-1">
            Showroom Address
          </label>
          <input
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-sm text-white"
          />
        </div>
      </div>

      {/* 7-Day Verified Opening Hours */}
      <div className="studio-card rounded-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-white uppercase">
              Verified Showroom Opening Hours
            </h2>
            <p className="text-xs text-[#8994A5]">
              Public hours only appear once you confirm and enable &ldquo;Publish Verified Hours&rdquo;
              below.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 rounded-sm border border-[#1769FF]/50 bg-[#1769FF]/10 px-3.5 py-2 text-xs text-white cursor-pointer">
            <input
              type="checkbox"
              checked={settings.opening_hours_verified}
              onChange={(e) =>
                setSettings({ ...settings, opening_hours_verified: e.target.checked })
              }
              className="accent-[#1769FF]"
            />
            <span>Publish Verified Hours</span>
          </label>
        </div>

        <div className="space-y-2.5">
          {settings.opening_hours.map((row, idx) => (
            <div
              key={row.day}
              className="grid grid-cols-2 sm:grid-cols-4 items-center gap-3 rounded-sm border border-[#C4CCD6]/12 bg-[#030509] px-3.5 py-2.5 text-xs"
            >
              <span className="font-medium text-white">{row.day}</span>
              <input
                type="time"
                disabled={row.closed}
                value={row.open}
                onChange={(e) => updateHour(idx, { open: e.target.value })}
                className="rounded-sm border border-[#C4CCD6]/20 bg-[#080D17] px-2 py-1 text-white disabled:opacity-40"
              />
              <input
                type="time"
                disabled={row.closed}
                value={row.close}
                onChange={(e) => updateHour(idx, { close: e.target.value })}
                className="rounded-sm border border-[#C4CCD6]/20 bg-[#080D17] px-2 py-1 text-white disabled:opacity-40"
              />
              <label className="inline-flex items-center gap-2 text-[#8994A5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={row.closed}
                  onChange={(e) => updateHour(idx, { closed: e.target.checked })}
                  className="accent-[#1769FF]"
                />
                <span>Closed</span>
              </label>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-sm bg-[#1769FF] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Contact & Hours"}</span>
        </button>
      </div>
    </form>
  );
}
