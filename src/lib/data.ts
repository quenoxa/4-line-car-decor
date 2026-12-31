import { cacheLife, cacheTag } from "next/cache";
import { dbAll, dbOne } from "@/lib/db";
import type {
  BannerItem,
  BrandItem,
  CategoryItem,
  EnquiryItem,
  GalleryCategory,
  GalleryCategoryItem,
  GalleryItem,
  OpeningHourEntry,
  ProductItem,
  ProductMediaItem,
  SeoMetadataItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from "@/lib/types";

function parseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapSiteSettings(row: Record<string, unknown>): SiteSettings {
  return {
    id: Number(row.id),
    business_name: String(row.business_name),
    tagline: String(row.tagline),
    address: String(row.address),
    primary_phone: String(row.primary_phone),
    whatsapp_number: String(row.whatsapp_number),
    secondary_phones: parseJson<string[]>(row.secondary_phones_json, []),
    instagram_handle: String(row.instagram_handle),
    instagram_url: String(row.instagram_url),
    google_rating_baseline: Number(row.google_rating_baseline ?? 4.7),
    google_review_count_baseline: Number(row.google_review_count_baseline ?? 18),
    google_place_id: String(row.google_place_id ?? ""),
    google_maps_url: String(row.google_maps_url),
    opening_hours: parseJson<OpeningHourEntry[]>(row.opening_hours_json, []),
    opening_hours_verified: Boolean(Number(row.opening_hours_verified)),
    hero_headline: String(row.hero_headline),
    hero_subheadline: String(row.hero_subheadline),
    hero_description: String(row.hero_description),
    hero_image_url: String(row.hero_image_url),
    about_heading: String(row.about_heading),
    about_description: String(row.about_description),
    about_image_url: String(row.about_image_url),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapService(row: Record<string, unknown>): ServiceItem {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    short_description: String(row.short_description),
    full_description: String(row.full_description),
    image_url: String(row.image_url),
    highlights: parseJson<string[]>(row.highlights_json, []),
    sort_order: Number(row.sort_order ?? 0),
    is_published: Boolean(Number(row.is_published)),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapCategory(row: Record<string, unknown>): CategoryItem {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    description: String(row.description ?? ""),
    image_url: String(row.image_url ?? ""),
    sort_order: Number(row.sort_order ?? 0),
    is_active: Boolean(Number(row.is_active)),
  };
}

function mapProduct(row: Record<string, unknown>): ProductItem {
  const primaryUrl = String(row.image_url ?? "");
  const parsedImages = parseJson<ProductMediaItem[]>(row.images_json, []);
  const images =
    parsedImages.length > 0
      ? parsedImages
      : primaryUrl
      ? [{ url: primaryUrl, alt: String(row.name), sort_order: 0 }]
      : [];
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    brand: String(row.brand ?? ""),
    category_id: Number(row.category_id),
    category_name: String(row.category_name ?? ""),
    category_slug: String(row.category_slug ?? ""),
    short_description: String(row.short_description),
    full_description: String(row.full_description ?? ""),
    image_url: primaryUrl || images[0]?.url || "",
    images,
    availability_status: row.availability_status ? String(row.availability_status) : null,
    specs: parseJson<{ label: string; value: string }[]>(row.specs_json, []),
    is_featured: Boolean(Number(row.is_featured)),
    is_published: Boolean(Number(row.is_published)),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapBrand(row: Record<string, unknown>): BrandItem {
  return {
    id: Number(row.id),
    name: String(row.name),
    category_note: String(row.category_note ?? ""),
    verification_status:
      row.verification_status === "confirmed" ? "confirmed" : "pending_shop_verification",
    show_disclaimer: Boolean(Number(row.show_disclaimer)),
    sort_order: Number(row.sort_order ?? 0),
    is_active: Boolean(Number(row.is_active)),
  };
}

function mapGalleryCategory(row: Record<string, unknown>): GalleryCategoryItem {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    sort_order: Number(row.sort_order ?? 0),
    is_active: Boolean(Number(row.is_active)),
  };
}

function mapGalleryItem(row: Record<string, unknown>): GalleryItem {
  return {
    id: Number(row.id),
    title: String(row.title),
    category: String(row.category) as GalleryCategory,
    vehicle_model: String(row.vehicle_model ?? ""),
    caption: String(row.caption ?? ""),
    description: String(row.description ?? ""),
    image_url: String(row.image_url ?? ""),
    before_image_url: String(row.before_image_url ?? ""),
    after_image_url: String(row.after_image_url ?? ""),
    is_before_after: Boolean(Number(row.is_before_after)),
    is_featured: Boolean(Number(row.is_featured)),
    is_published: Boolean(Number(row.is_published)),
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? ""),
  };
}

// ==========================================
// Cached Public Data Accessors (Next 16)
// ==========================================

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-settings", "showroom-all");
  const row = await dbOne("SELECT * FROM site_settings WHERE id = 1");
  if (!row) {
    throw new Error("Site settings not initialized.");
  }
  return mapSiteSettings(row);
}

export async function getPublishedServices(): Promise<ServiceItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-services", "showroom-all");
  const rows = await dbAll(
    "SELECT * FROM services WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
  );
  return rows.map(mapService);
}

export async function getServiceBySlug(slug: string): Promise<ServiceItem | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-services", "showroom-all");
  const row = await dbOne(
    "SELECT * FROM services WHERE slug = ? AND is_published = 1",
    [slug]
  );
  return row ? mapService(row) : null;
}

export async function getActiveCategories(): Promise<CategoryItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-categories", "showroom-all");
  const rows = await dbAll(
    "SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
  );
  return rows.map(mapCategory);
}

export async function getPublishedProducts(): Promise<ProductItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-products", "showroom-all");
  const rows = await dbAll(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     JOIN categories c ON p.category_id = c.id
     WHERE p.is_published = 1 AND c.is_active = 1
     ORDER BY p.is_featured DESC, p.id DESC`
  );
  return rows.map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<ProductItem | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-products", "showroom-all");
  const row = await dbOne(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     JOIN categories c ON p.category_id = c.id
     WHERE p.slug = ? AND p.is_published = 1`,
    [slug]
  );
  return row ? mapProduct(row) : null;
}

export async function getRelatedProducts(
  categoryId: number,
  excludeId: number
): Promise<ProductItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-products", "showroom-all");
  const rows = await dbAll(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     JOIN categories c ON p.category_id = c.id
     WHERE p.is_published = 1 AND p.category_id = ? AND p.id != ?
     ORDER BY p.is_featured DESC, p.id DESC
     LIMIT 4`,
    [categoryId, excludeId]
  );
  return rows.map(mapProduct);
}

export async function getActiveBrands(): Promise<BrandItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-brands", "showroom-all");
  const rows = await dbAll(
    "SELECT * FROM brands WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
  );
  return rows.map(mapBrand);
}

export async function getActiveGalleryCategories(): Promise<GalleryCategoryItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-gallery-categories", "showroom-all");
  const rows = await dbAll(
    "SELECT * FROM gallery_categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
  );
  return rows.map(mapGalleryCategory);
}

export async function getPublishedGalleryItems(): Promise<GalleryItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-gallery", "showroom-all");
  const rows = await dbAll(
    "SELECT * FROM gallery_items WHERE is_published = 1 ORDER BY is_featured DESC, sort_order ASC, id DESC"
  );
  return rows.map(mapGalleryItem);
}

export async function getActiveBanners(): Promise<BannerItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-banners", "showroom-all");
  const rows = await dbAll(
    "SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
  );
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    subtitle: String(r.subtitle ?? ""),
    cta_label: String(r.cta_label ?? ""),
    cta_href: String(r.cta_href ?? ""),
    image_url: String(r.image_url ?? ""),
    placement: String(r.placement ?? "hero"),
    is_active: Boolean(Number(r.is_active)),
    sort_order: Number(r.sort_order ?? 0),
  }));
}

export async function getSeoForRoute(routeKey: string): Promise<SeoMetadataItem | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("showroom-seo", "showroom-all");
  const row = await dbOne("SELECT * FROM seo_metadata WHERE route_key = ?", [routeKey]);
  if (!row) return null;
  return {
    id: Number(row.id),
    route_key: String(row.route_key),
    meta_title: String(row.meta_title),
    meta_description: String(row.meta_description),
    keywords: String(row.keywords ?? ""),
    og_title: String(row.og_title ?? ""),
    og_description: String(row.og_description ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

// ==========================================
// Uncached Admin Accessors (Fresh live DB)
// ==========================================

export async function adminGetOverviewStats() {
  const [
    productsRow,
    servicesRow,
    galleryRow,
    enquiriesRow,
    newEnquiriesRow,
    brandsRow,
    testimonialsRow,
  ] = await Promise.all([
    dbOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM products"),
    dbOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM services"),
    dbOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM gallery_items"),
    dbOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM enquiries"),
    dbOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM enquiries WHERE status = 'new'"),
    dbOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM brands"),
    dbOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM testimonials"),
  ]);

  return {
    productsCount: Number(productsRow?.cnt ?? 0),
    servicesCount: Number(servicesRow?.cnt ?? 0),
    galleryCount: Number(galleryRow?.cnt ?? 0),
    enquiriesCount: Number(enquiriesRow?.cnt ?? 0),
    newEnquiriesCount: Number(newEnquiriesRow?.cnt ?? 0),
    brandsCount: Number(brandsRow?.cnt ?? 0),
    testimonialsCount: Number(testimonialsRow?.cnt ?? 0),
  };
}

export async function adminGetAllProducts(): Promise<ProductItem[]> {
  const rows = await dbAll(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     JOIN categories c ON p.category_id = c.id
     ORDER BY p.id DESC`
  );
  return rows.map(mapProduct);
}

export async function adminGetAllCategories(): Promise<CategoryItem[]> {
  const rows = await dbAll("SELECT * FROM categories ORDER BY sort_order ASC, id ASC");
  return rows.map(mapCategory);
}

export async function adminGetAllServices(): Promise<ServiceItem[]> {
  const rows = await dbAll("SELECT * FROM services ORDER BY sort_order ASC, id ASC");
  return rows.map(mapService);
}

export async function adminGetAllGalleryCategories(): Promise<GalleryCategoryItem[]> {
  const rows = await dbAll("SELECT * FROM gallery_categories ORDER BY sort_order ASC, id ASC");
  return rows.map(mapGalleryCategory);
}

export async function adminGetAllGalleryItems(): Promise<GalleryItem[]> {
  const rows = await dbAll("SELECT * FROM gallery_items ORDER BY sort_order ASC, id DESC");
  return rows.map(mapGalleryItem);
}

export async function adminGetAllEnquiries(): Promise<EnquiryItem[]> {
  const rows = await dbAll("SELECT * FROM enquiries ORDER BY id DESC");
  return rows.map((r) => ({
    id: Number(r.id),
    customer_name: String(r.customer_name),
    phone: String(r.phone),
    vehicle_model: String(r.vehicle_model ?? ""),
    service_or_product: String(r.service_or_product ?? ""),
    message: String(r.message ?? ""),
    source_page: String(r.source_page ?? "home"),
    status: String(r.status ?? "new") as EnquiryItem["status"],
    admin_notes: String(r.admin_notes ?? ""),
    created_at: String(r.created_at ?? ""),
    updated_at: String(r.updated_at ?? ""),
  }));
}

export async function adminGetAllBrands(): Promise<BrandItem[]> {
  const rows = await dbAll("SELECT * FROM brands ORDER BY sort_order ASC, id ASC");
  return rows.map(mapBrand);
}

export async function adminGetAllTestimonials(): Promise<TestimonialItem[]> {
  const rows = await dbAll("SELECT * FROM testimonials ORDER BY id DESC");
  return rows.map((r) => ({
    id: Number(r.id),
    author_name: String(r.author_name),
    rating: Number(r.rating),
    review_text: String(r.review_text),
    source_name: String(r.source_name),
    source_url: String(r.source_url ?? ""),
    review_date: String(r.review_date ?? ""),
    is_verified: Boolean(Number(r.is_verified)),
    is_published: Boolean(Number(r.is_published)),
    created_at: String(r.created_at ?? ""),
  }));
}

export async function adminGetAllBanners(): Promise<BannerItem[]> {
  const rows = await dbAll("SELECT * FROM banners ORDER BY sort_order ASC, id ASC");
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    subtitle: String(r.subtitle ?? ""),
    cta_label: String(r.cta_label ?? ""),
    cta_href: String(r.cta_href ?? ""),
    image_url: String(r.image_url ?? ""),
    placement: String(r.placement ?? "hero"),
    is_active: Boolean(Number(r.is_active)),
    sort_order: Number(r.sort_order ?? 0),
  }));
}

export async function adminGetAllSeo(): Promise<SeoMetadataItem[]> {
  const rows = await dbAll("SELECT * FROM seo_metadata ORDER BY id ASC");
  return rows.map((row) => ({
    id: Number(row.id),
    route_key: String(row.route_key),
    meta_title: String(row.meta_title),
    meta_description: String(row.meta_description),
    keywords: String(row.keywords ?? ""),
    og_title: String(row.og_title ?? ""),
    og_description: String(row.og_description ?? ""),
    updated_at: String(row.updated_at ?? ""),
  }));
}

export async function adminGetSiteSettings(): Promise<SiteSettings> {
  const row = await dbOne("SELECT * FROM site_settings WHERE id = 1");
  if (!row) throw new Error("Site settings missing.");
  return mapSiteSettings(row);
}
