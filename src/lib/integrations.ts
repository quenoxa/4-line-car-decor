import { dbOne, dbRun, dbAll, DB_ENGINE } from "@/lib/db";
import { isAdminAuthConfigured } from "@/lib/auth";
import { isSupabaseStorageConfigured, isVercelBlobConfigured } from "@/lib/storage";
import type {
  InstagramIntegrationPayload,
  InstagramMediaItem,
  IntegrationStatusOverview,
  LiveGoogleReview,
  ReviewsIntegrationPayload,
  SiteSettings,
  TestimonialItem,
} from "@/lib/types";

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

async function getCached<T>(key: string): Promise<T | null> {
  const row = await dbOne<{ payload_json: string; expires_at: number }>(
    "SELECT payload_json, expires_at FROM integration_cache WHERE cache_key = ?",
    [key]
  );
  if (!row) return null;
  if (Number(row.expires_at) < Date.now()) return null;
  try {
    return JSON.parse(row.payload_json) as T;
  } catch {
    return null;
  }
}

async function setCached(key: string, value: unknown, ttlMs = CACHE_TTL_MS): Promise<void> {
  const expiresAt = Date.now() + ttlMs;
  const json = JSON.stringify(value);
  const existing = await dbOne<{ cache_key: string }>(
    "SELECT cache_key FROM integration_cache WHERE cache_key = ?",
    [key]
  );
  if (existing) {
    await dbRun(
      "UPDATE integration_cache SET payload_json = ?, expires_at = ? WHERE cache_key = ?",
      [json, expiresAt, key]
    );
  } else {
    await dbRun(
      "INSERT INTO integration_cache (cache_key, payload_json, expires_at) VALUES (?, ?, ?)",
      [key, json, expiresAt]
    );
  }
}

async function getVerifiedDbTestimonials(): Promise<TestimonialItem[]> {
  const rows = await dbAll<Record<string, unknown>>(
    "SELECT * FROM testimonials WHERE is_published = 1 ORDER BY id DESC"
  );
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
    created_at: String(r.created_at),
  }));
}

export async function getReviewsIntegration(
  settings: SiteSettings
): Promise<ReviewsIntegrationPayload> {
  const verifiedReviews = await getVerifiedDbTestimonials();
  const placesKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = (settings.google_place_id || process.env.GOOGLE_PLACE_ID || "").trim();

  if (placesKey && placeId) {
    const cacheKey = `google_places_${placeId}`;
    const cached = await getCached<{
      rating: number;
      reviewCount: number;
      googleMapsUrl: string;
      liveReviews: LiveGoogleReview[];
      liveHoursText: string[];
      lastSyncedAt: string;
    }>(cacheKey);

    if (cached) {
      return {
        rating: cached.rating,
        reviewCount: cached.reviewCount,
        dataSource: "live_google_places",
        googleMapsUrl: cached.googleMapsUrl || settings.google_maps_url,
        liveReviews: cached.liveReviews,
        verifiedReviews,
        liveHoursText: cached.liveHoursText,
        lastSyncedAt: cached.lastSyncedAt,
        integrationNote: "Live data synced via Google Places API (cached 60 min).",
      };
    }

    try {
      const res = await fetch(
        `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
        {
          headers: {
            "X-Goog-Api-Key": placesKey,
            "X-Goog-FieldMask":
              "displayName,rating,userRatingCount,googleMapsUri,reviews,regularOpeningHours.weekdayDescriptions",
          },
          cache: "no-store",
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          rating?: number;
          userRatingCount?: number;
          googleMapsUri?: string;
          regularOpeningHours?: { weekdayDescriptions?: string[] };
          reviews?: Array<{
            rating?: number;
            relativePublishTimeDescription?: string;
            text?: { text?: string };
            originalText?: { text?: string };
            authorAttribution?: { displayName?: string; uri?: string };
          }>;
        };

        const liveReviews: LiveGoogleReview[] = (data.reviews ?? [])
          .filter((rev) => rev.authorAttribution?.displayName && (rev.text?.text || rev.originalText?.text))
          .map((rev) => ({
            authorName: rev.authorAttribution?.displayName ?? "Google Reviewer",
            rating: Number(rev.rating ?? 5),
            text: rev.text?.text || rev.originalText?.text || "",
            relativeTimeDescription: rev.relativePublishTimeDescription || "",
            authorUri: rev.authorAttribution?.uri,
            source: "google_places" as const,
          }));

        const payload = {
          rating: typeof data.rating === "number" ? data.rating : settings.google_rating_baseline,
          reviewCount:
            typeof data.userRatingCount === "number"
              ? data.userRatingCount
              : settings.google_review_count_baseline,
          googleMapsUrl: data.googleMapsUri || settings.google_maps_url,
          liveReviews,
          liveHoursText: data.regularOpeningHours?.weekdayDescriptions ?? [],
          lastSyncedAt: new Date().toISOString(),
        };

        await setCached(cacheKey, payload);

        return {
          ...payload,
          dataSource: "live_google_places",
          verifiedReviews,
          integrationNote: "Live data synced directly from Google Places API.",
        };
      }
    } catch {
      // Fall through gracefully to verified supplied baseline
    }
  }

  return {
    rating: settings.google_rating_baseline,
    reviewCount: settings.google_review_count_baseline,
    dataSource: "verified_static_baseline",
    googleMapsUrl: settings.google_maps_url,
    liveReviews: [],
    verifiedReviews,
    liveHoursText: [],
    lastSyncedAt: null,
    integrationNote:
      placesKey && placeId
        ? "Google Places API temporarily unavailable — showing verified supplied listing data."
        : "Displaying verified supplied listing rating (4.7/5, 18 reviews). Connect GOOGLE_PLACES_API_KEY and Google Place ID for live review streaming.",
  };
}

export async function getInstagramIntegration(
  settings: SiteSettings
): Promise<InstagramIntegrationPayload> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  if (!token) {
    return {
      connected: false,
      handle: settings.instagram_handle,
      profileUrl: settings.instagram_url,
      media: [],
      statusNote:
        "Instagram Graph API awaits account authorization. Direct profile link active for @fourlinecar_decors.",
    };
  }

  const cacheKey = "instagram_graph_feed";
  const cached = await getCached<InstagramMediaItem[]>(cacheKey);
  if (cached) {
    return {
      connected: true,
      handle: settings.instagram_handle,
      profileUrl: settings.instagram_url,
      media: cached,
      statusNote: "Live feed synced via Instagram Graph API.",
    };
  }

  try {
    const userId = process.env.INSTAGRAM_USER_ID?.trim() || "me";
    const url = `https://graph.instagram.com/${encodeURIComponent(
      userId
    )}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=9&access_token=${encodeURIComponent(
      token
    )}`;
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as {
        data?: Array<{
          id: string;
          caption?: string;
          media_type?: string;
          media_url?: string;
          thumbnail_url?: string;
          permalink?: string;
          timestamp?: string;
        }>;
      };
      const items: InstagramMediaItem[] = (json.data ?? [])
        .filter((item) => item.media_url || item.thumbnail_url)
        .map((item) => ({
          id: item.id,
          caption: item.caption ?? "",
          mediaType: item.media_type ?? "IMAGE",
          mediaUrl: item.media_url ?? item.thumbnail_url ?? "",
          thumbnailUrl: item.thumbnail_url,
          permalink: item.permalink ?? settings.instagram_url,
          timestamp: item.timestamp ?? "",
        }));
      await setCached(cacheKey, items);
      return {
        connected: true,
        handle: settings.instagram_handle,
        profileUrl: settings.instagram_url,
        media: items,
        statusNote: "Live feed synced via Instagram Graph API.",
      };
    }
  } catch {
    // Graceful fallback
  }

  return {
    connected: false,
    handle: settings.instagram_handle,
    profileUrl: settings.instagram_url,
    media: [],
    statusNote: "Unable to reach Instagram Graph API right now — linking directly to @fourlinecar_decors.",
  };
}

export async function getGoogleBusinessProfileStatus(): Promise<{
  connected: boolean;
  locationTitle: string | null;
  statusNote: string;
}> {
  const token = process.env.GOOGLE_BUSINESS_ACCESS_TOKEN?.trim();
  const accountId = process.env.GOOGLE_BUSINESS_ACCOUNT_ID?.trim();
  const locationId = process.env.GOOGLE_BUSINESS_LOCATION_ID?.trim();
  if (!token || !accountId || !locationId) {
    return {
      connected: false,
      locationTitle: null,
      statusNote: "Awaiting OAuth credentials (GOOGLE_BUSINESS_ACCESS_TOKEN, account & location IDs).",
    };
  }
  try {
    const url = `https://mybusinessbusinessinformation.googleapis.com/v1/locations/${encodeURIComponent(
      locationId
    )}?readMask=title,regularHours,websiteUri`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.ok) {
      const data = (await res.json()) as { title?: string };
      return {
        connected: true,
        locationTitle: data.title ?? "4 LINE CAR DECORS",
        statusNote: "Google Business Profile API authorized and reachable.",
      };
    }
    return {
      connected: false,
      locationTitle: null,
      statusNote: `Google Business Profile API returned HTTP ${res.status}.`,
    };
  } catch {
    return {
      connected: false,
      locationTitle: null,
      statusNote: "Google Business Profile request failed.",
    };
  }
}

export function getIntegrationStatusOverview(settings?: SiteSettings): IntegrationStatusOverview {
  return {
    databaseEngine: DB_ENGINE,
    storageEngine: isVercelBlobConfigured()
      ? "vercel_blob"
      : isSupabaseStorageConfigured()
      ? "supabase"
      : "local_disk",
    googleMapsEmbedKeyConfigured: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()),
    googlePlacesConfigured: Boolean(
      process.env.GOOGLE_PLACES_API_KEY?.trim() &&
        (settings?.google_place_id || process.env.GOOGLE_PLACE_ID?.trim())
    ),
    googleBusinessProfileConfigured: Boolean(
      process.env.GOOGLE_BUSINESS_ACCESS_TOKEN?.trim() &&
        process.env.GOOGLE_BUSINESS_ACCOUNT_ID?.trim() &&
        process.env.GOOGLE_BUSINESS_LOCATION_ID?.trim()
    ),
    instagramConfigured: Boolean(process.env.INSTAGRAM_ACCESS_TOKEN?.trim()),
    adminAuthConfigured: isAdminAuthConfigured(),
  };
}
