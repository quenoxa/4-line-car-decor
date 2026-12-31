export interface OpeningHourEntry {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface SiteSettings {
  id: number;
  business_name: string;
  tagline: string;
  address: string;
  primary_phone: string;
  whatsapp_number: string;
  secondary_phones: string[];
  instagram_handle: string;
  instagram_url: string;
  google_rating_baseline: number;
  google_review_count_baseline: number;
  google_place_id: string;
  google_maps_url: string;
  opening_hours: OpeningHourEntry[];
  opening_hours_verified: boolean;
  hero_headline: string;
  hero_subheadline: string;
  hero_description: string;
  hero_image_url: string;
  about_heading: string;
  about_description: string;
  about_image_url: string;
  updated_at: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  name: string;
  short_description: string;
  full_description: string;
  image_url: string;
  highlights: string[];
  sort_order: number;
  is_published: boolean;
  updated_at: string;
}

export interface CategoryItem {
  id: number;
  slug: string;
  name: string;
  description: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface ProductMediaItem {
  url: string;
  alt: string;
  sort_order: number;
}

export interface ProductItem {
  id: number;
  slug: string;
  name: string;
  brand: string;
  category_id: number;
  category_name: string;
  category_slug: string;
  short_description: string;
  full_description: string;
  image_url: string;
  images: ProductMediaItem[];
  availability_status: string | null;
  specs: { label: string; value: string }[];
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface BrandItem {
  id: number;
  name: string;
  category_note: string;
  verification_status: "pending_shop_verification" | "confirmed";
  show_disclaimer: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface GalleryCategoryItem {
  id: number;
  slug: string;
  name: string;
  sort_order: number;
  is_active: boolean;
}

export type GalleryCategory = string;

export interface GalleryItem {
  id: number;
  title: string;
  category: GalleryCategory;
  vehicle_model: string;
  caption: string;
  description: string;
  image_url: string;
  before_image_url: string;
  after_image_url: string;
  is_before_after: boolean;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export interface TestimonialItem {
  id: number;
  author_name: string;
  rating: number;
  review_text: string;
  source_name: string;
  source_url: string;
  review_date: string;
  is_verified: boolean;
  is_published: boolean;
  created_at: string;
}

export type EnquiryStatus = "new" | "contacted" | "quoted" | "closed";

export interface EnquiryItem {
  id: number;
  customer_name: string;
  phone: string;
  vehicle_model: string;
  service_or_product: string;
  message: string;
  source_page: string;
  status: EnquiryStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface BannerItem {
  id: number;
  title: string;
  subtitle: string;
  cta_label: string;
  cta_href: string;
  image_url: string;
  placement: string;
  is_active: boolean;
  sort_order: number;
}

export interface SeoMetadataItem {
  id: number;
  route_key: string;
  meta_title: string;
  meta_description: string;
  keywords: string;
  og_title: string;
  og_description: string;
  updated_at: string;
}

export interface LiveGoogleReview {
  authorName: string;
  rating: number;
  text: string;
  relativeTimeDescription: string;
  authorUri?: string;
  source: "google_places";
}

export interface ReviewsIntegrationPayload {
  rating: number;
  reviewCount: number;
  dataSource: "live_google_places" | "verified_static_baseline";
  googleMapsUrl: string;
  liveReviews: LiveGoogleReview[];
  verifiedReviews: TestimonialItem[];
  liveHoursText: string[];
  lastSyncedAt: string | null;
  integrationNote: string;
}

export interface InstagramMediaItem {
  id: string;
  caption: string;
  mediaType: string;
  mediaUrl: string;
  thumbnailUrl?: string;
  permalink: string;
  timestamp: string;
}

export interface InstagramIntegrationPayload {
  connected: boolean;
  handle: string;
  profileUrl: string;
  media: InstagramMediaItem[];
  statusNote: string;
}

export interface IntegrationStatusOverview {
  databaseEngine: "postgresql" | "sqlite";
  storageEngine: "vercel_blob" | "supabase" | "local_disk";
  googleMapsEmbedKeyConfigured: boolean;
  googlePlacesConfigured: boolean;
  googleBusinessProfileConfigured: boolean;
  instagramConfigured: boolean;
  adminAuthConfigured: boolean;
}
