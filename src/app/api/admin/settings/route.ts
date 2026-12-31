import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest, invalidateShowroomTags } from "@/lib/admin-api";
import { adminGetSiteSettings } from "@/lib/data";
import { dbRun } from "@/lib/db";
import type { OpeningHourEntry } from "@/lib/types";

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;
  const settings = await adminGetSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    business_name?: string;
    tagline?: string;
    address?: string;
    primary_phone?: string;
    whatsapp_number?: string;
    secondary_phones?: string[];
    instagram_handle?: string;
    instagram_url?: string;
    google_place_id?: string;
    google_maps_url?: string;
    opening_hours?: OpeningHourEntry[];
    opening_hours_verified?: boolean;
    hero_headline?: string;
    hero_subheadline?: string;
    hero_description?: string;
    hero_image_url?: string;
    about_heading?: string;
    about_description?: string;
    about_image_url?: string;
  };

  await dbRun(
    `UPDATE site_settings SET
      business_name = ?,
      tagline = ?,
      address = ?,
      primary_phone = ?,
      whatsapp_number = ?,
      secondary_phones_json = ?,
      instagram_handle = ?,
      instagram_url = ?,
      google_place_id = ?,
      google_maps_url = ?,
      opening_hours_json = ?,
      opening_hours_verified = ?,
      hero_headline = ?,
      hero_subheadline = ?,
      hero_description = ?,
      hero_image_url = ?,
      about_heading = ?,
      about_description = ?,
      about_image_url = ?,
      updated_at = CURRENT_TIMESTAMP
     WHERE id = 1`,
    [
      String(body.business_name ?? "4 LINE CAR DECORS").trim(),
      String(body.tagline ?? "4 LINE CAR DECORS — ELEVATE YOUR DRIVE.").trim(),
      String(body.address ?? "").trim(),
      String(body.primary_phone ?? "").trim(),
      String(body.whatsapp_number ?? "918667750732").replace(/[^0-9]/g, ""),
      JSON.stringify(Array.isArray(body.secondary_phones) ? body.secondary_phones : []),
      String(body.instagram_handle ?? "@fourlinecar_decors").trim(),
      String(body.instagram_url ?? "").trim(),
      String(body.google_place_id ?? "").trim(),
      String(body.google_maps_url ?? "").trim(),
      JSON.stringify(Array.isArray(body.opening_hours) ? body.opening_hours : []),
      body.opening_hours_verified ? 1 : 0,
      String(body.hero_headline ?? "").trim(),
      String(body.hero_subheadline ?? "").trim(),
      String(body.hero_description ?? "").trim(),
      String(body.hero_image_url ?? "/images/hero-porsche-911.jpg").trim(),
      String(body.about_heading ?? "").trim(),
      String(body.about_description ?? "").trim(),
      String(body.about_image_url ?? "/images/about-showroom.jpg").trim(),
    ]
  );

  invalidateShowroomTags("showroom-settings");
  return NextResponse.json({ ok: true });
}
