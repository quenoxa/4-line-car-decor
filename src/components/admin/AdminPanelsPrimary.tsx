"use client";

import { useState } from "react";
import { Plus, Trash2, Save, Edit3, Check, X } from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { MultiImageUploadField } from "@/components/admin/MultiImageUploadField";
import type {
  CategoryItem,
  ProductItem,
  ProductMediaItem,
  ServiceItem,
} from "@/lib/types";

export function ProductsManagerPanel({
  initialProducts,
  initialCategories,
  onToast,
}: {
  initialProducts: ProductItem[];
  initialCategories: CategoryItem[];
  onToast: (msg: string) => void;
}) {
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Product Form State
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [categoryId, setCategoryId] = useState<number>(initialCategories[0]?.id ?? 1);
  const [shortDesc, setShortDesc] = useState("");
  const [fullDesc, setFullDesc] = useState("");
  const [images, setImages] = useState<ProductMediaItem[]>([]);
  const [availability, setAvailability] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  // Category Form State
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatImg, setNewCatImg] = useState("");

  async function refreshAll() {
    const [pRes, cRes] = await Promise.all([
      fetch("/api/admin/products"),
      fetch("/api/admin/categories"),
    ]);
    const pData = (await pRes.json()) as { products?: ProductItem[] };
    const cData = (await cRes.json()) as { categories?: CategoryItem[] };
    if (pData.products) setProducts(pData.products);
    if (cData.categories) setCategories(cData.categories);
  }

  function resetProductForm() {
    setEditingId(null);
    setName("");
    setBrand("");
    setCategoryId(categories[0]?.id ?? 1);
    setShortDesc("");
    setFullDesc("");
    setImages([]);
    setAvailability("");
    setIsFeatured(false);
    setIsPublished(true);
  }

  function startEdit(p: ProductItem) {
    setEditingId(p.id);
    setName(p.name);
    setBrand(p.brand);
    setCategoryId(p.category_id);
    setShortDesc(p.short_description);
    setFullDesc(p.full_description);
    setImages(
      p.images.length > 0
        ? p.images
        : p.image_url
        ? [{ url: p.image_url, alt: p.name, sort_order: 0 }]
        : []
    );
    setAvailability(p.availability_status ?? "");
    setIsFeatured(p.is_featured);
    setIsPublished(p.is_published);
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        id: editingId ?? undefined,
        name,
        brand,
        category_id: categoryId,
        short_description: shortDesc,
        full_description: fullDesc,
        image_url: images[0]?.url || "",
        images,
        availability_status: availability.trim() || null,
        is_featured: isFeatured,
        is_published: isPublished,
      };
      const res = await fetch("/api/admin/products", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Save failed.");
      await refreshAll();
      resetProductForm();
      onToast(editingId ? "Product & media updated." : "Product added to catalogue.");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Error saving product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublishProduct(p: ProductItem) {
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...p,
        is_published: !p.is_published,
      }),
    });
    if (res.ok) {
      await refreshAll();
      onToast(p.is_published ? "Product unpublished." : "Product published.");
    }
  }

  async function handleDeleteProduct(id: number) {
    const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      await refreshAll();
      onToast("Product deleted.");
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCatName,
        description: newCatDesc,
        image_url: newCatImg,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onToast(data.error || "Could not add category.");
      return;
    }
    setNewCatName("");
    setNewCatDesc("");
    setNewCatImg("");
    await refreshAll();
    onToast("Category added.");
  }

  async function handleUpdateCategory(cat: CategoryItem) {
    const res = await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cat),
    });
    if (res.ok) {
      await refreshAll();
      onToast(`Updated "${cat.name}" photo & details.`);
    }
  }

  async function handleDeleteCategory(id: number) {
    const res = await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onToast(data.error || "Cannot remove category.");
      return;
    }
    await refreshAll();
    onToast("Category deleted.");
  }

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Product Editor Form */}
        <form
          onSubmit={handleSaveProduct}
          className="xl:col-span-5 studio-card rounded-sm p-6 space-y-4 h-fit"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white uppercase">
              {editingId ? "Edit Product" : "Add Product"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetProductForm}
                className="inline-flex items-center gap-1 text-xs text-[#8FCBFF]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono-spec text-[10px] uppercase tracking-wider text-[#C4CCD6] mb-1">
                Product Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Component Speaker Kit"
                className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2.5 text-sm text-white focus:border-[#1769FF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono-spec text-[10px] uppercase tracking-wider text-[#C4CCD6] mb-1">
                Brand
              </label>
              <input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. JBL / Aozoom"
                className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2.5 text-sm text-white focus:border-[#1769FF] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono-spec text-[10px] uppercase tracking-wider text-[#C4CCD6] mb-1">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2.5 text-sm text-white focus:border-[#1769FF] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono-spec text-[10px] uppercase tracking-wider text-[#C4CCD6] mb-1">
                Confirmed Availability (Optional)
              </label>
              <input
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                placeholder="Leave blank if unconfirmed"
                className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2.5 text-sm text-white focus:border-[#1769FF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono-spec text-[10px] uppercase tracking-wider text-[#C4CCD6] mb-1">
              Short Description *
            </label>
            <input
              required
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              placeholder="Concise summary shown on catalogue card"
              className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2.5 text-sm text-white focus:border-[#1769FF] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono-spec text-[10px] uppercase tracking-wider text-[#C4CCD6] mb-1">
              Detailed Overview
            </label>
            <textarea
              rows={3}
              value={fullDesc}
              onChange={(e) => setFullDesc(e.target.value)}
              placeholder="Detailed vehicle fitment & installation notes"
              className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-sm text-white focus:border-[#1769FF] focus:outline-none"
            />
          </div>

          <MultiImageUploadField
            label="Product Photos (Auto WebP Optimized)"
            images={images}
            onChange={setImages}
          />

          <div className="flex items-center gap-6 pt-1 text-xs text-[#C4CCD6]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="accent-[#1769FF]"
              />
              <span>Featured</span>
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

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-[#1769FF] py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#1769FF]/90 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : editingId ? "Update Product" : "Add Product"}</span>
          </button>
        </form>

        {/* Product List + Category Photo Management */}
        <div className="xl:col-span-7 space-y-8">
          <div className="studio-card rounded-sm p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white uppercase">
              Published &amp; Draft Products ({products.length})
            </h2>
            {products.length === 0 ? (
              <p className="text-sm text-[#8994A5]">
                No individual products added yet. Use the form on the left to add verified
                products with multi-image WebP photography.
              </p>
            ) : (
              <div className="divide-y divide-[#C4CCD6]/10">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {p.image_url && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="h-16 w-14 rounded-sm object-cover shrink-0 border border-[#C4CCD6]/15"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-mono-spec text-[10px] uppercase tracking-wider text-[#8FCBFF]">
                          {p.category_name} {p.brand ? `• ${p.brand}` : ""}
                          {` • ${p.images.length} photo(s)`}
                        </p>
                        <h3 className="font-display text-base font-medium text-white truncate">
                          {p.name}
                        </h3>
                        <p className="text-xs text-[#8994A5] truncate">{p.short_description}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleTogglePublishProduct(p)}
                        className="rounded-sm border border-[#C4CCD6]/20 px-2.5 py-1.5 text-[10px] font-mono-spec uppercase text-[#8FCBFF]"
                      >
                        {p.is_published ? "Published" : "Draft"}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(p)}
                        className="inline-flex items-center gap-1 rounded-sm border border-[#C4CCD6]/20 px-3 py-1.5 text-xs text-white hover:border-[#1769FF]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="inline-flex items-center gap-1 rounded-sm border border-[#C4CCD6]/20 px-3 py-1.5 text-xs text-[#8994A5] hover:text-white hover:border-white/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Categories + Category Cover Photography Replacement */}
          <div className="studio-card rounded-sm p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-white uppercase">
              Product Categories &amp; 4:5 Studio Photos ({categories.length})
            </h2>
            <form onSubmit={handleCreateCategory} className="space-y-3 border-b border-[#C4CCD6]/12 pb-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name"
                  className="rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white focus:border-[#1769FF] focus:outline-none"
                />
                <input
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Short category description"
                  className="rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-white focus:border-[#1769FF] focus:outline-none"
                />
              </div>
              <ImageUploadField
                label="Category Photograph (Optional)"
                value={newCatImg}
                onChange={setNewCatImg}
                placeholder="/images/products/..."
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#1769FF] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Category</span>
              </button>
            </form>

            <div className="space-y-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-sm border border-[#C4CCD6]/15 bg-[#030509] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-spec text-xs text-[#8FCBFF] uppercase">
                      {cat.name} ({cat.slug})
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpdateCategory(cat)}
                        className="rounded-sm bg-[#1769FF] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white"
                      >
                        Save Category
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        aria-label={`Delete ${cat.name}`}
                        className="text-[#8994A5] hover:text-white p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    value={cat.description}
                    onChange={(e) =>
                      setCategories((prev) =>
                        prev.map((c) =>
                          c.id === cat.id ? { ...c, description: e.target.value } : c
                        )
                      )
                    }
                    className="w-full rounded-sm border border-[#C4CCD6]/15 bg-[#080D17] px-3 py-2 text-xs text-[#C4CCD6]"
                  />
                  <ImageUploadField
                    label="Replace Category Photo"
                    value={cat.image_url}
                    onChange={(url) =>
                      setCategories((prev) =>
                        prev.map((c) => (c.id === cat.id ? { ...c, image_url: url } : c))
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ServicesManagerPanel({
  initialServices,
  onToast,
}: {
  initialServices: ServiceItem[];
  onToast: (msg: string) => void;
}) {
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [savingId, setSavingId] = useState<number | null>(null);

  function updateField(id: number, patch: Partial<ServiceItem>) {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  async function saveService(svc: ServiceItem) {
    setSavingId(svc.id);
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(svc),
      });
      if (!res.ok) throw new Error("Failed to update service.");
      onToast(`Saved "${svc.name}".`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Error saving service.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {services.map((svc) => (
        <div key={svc.id} className="studio-card rounded-sm p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-spec text-xs text-[#8FCBFF] uppercase">
              #{svc.sort_order} • {svc.slug}
            </span>
            <label className="inline-flex items-center gap-2 text-xs text-[#C4CCD6]">
              <input
                type="checkbox"
                checked={svc.is_published}
                onChange={(e) => updateField(svc.id, { is_published: e.target.checked })}
                className="accent-[#1769FF]"
              />
              <span>Published</span>
            </label>
          </div>

          <input
            value={svc.name}
            onChange={(e) => updateField(svc.id, { name: e.target.value })}
            className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-sm font-medium text-white focus:border-[#1769FF] focus:outline-none"
          />

          <textarea
            rows={2}
            value={svc.short_description}
            onChange={(e) => updateField(svc.id, { short_description: e.target.value })}
            className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-[#C4CCD6] focus:border-[#1769FF] focus:outline-none"
          />

          <textarea
            rows={3}
            value={svc.full_description}
            onChange={(e) => updateField(svc.id, { full_description: e.target.value })}
            className="w-full rounded-sm border border-[#C4CCD6]/20 bg-[#030509] px-3 py-2 text-xs text-[#8994A5] focus:border-[#1769FF] focus:outline-none"
          />

          <ImageUploadField
            label="Service Category Image"
            value={svc.image_url}
            onChange={(url) => updateField(svc.id, { image_url: url })}
          />

          <button
            type="button"
            disabled={savingId === svc.id}
            onClick={() => saveService(svc)}
            className="inline-flex items-center gap-2 rounded-sm bg-[#1769FF] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1769FF]/90 disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" />
            <span>{savingId === svc.id ? "Saving..." : "Save Service"}</span>
          </button>
        </div>
      ))}
    </div>
  );
}
