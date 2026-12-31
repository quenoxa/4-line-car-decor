import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest, invalidateShowroomTags } from "@/lib/admin-api";
import { adminGetAllBanners } from "@/lib/data";
import { dbRun } from "@/lib/db";

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;
  const banners = await adminGetAllBanners();
  return NextResponse.json({ banners });
}

export async function POST(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    title?: string;
    subtitle?: string;
    cta_label?: string;
    cta_href?: string;
    image_url?: string;
    placement?: string;
    is_active?: boolean;
    sort_order?: number;
  };
  const title = String(body.title ?? "").trim();
  if (!title) {
    return NextResponse.json({ error: "Banner title is required." }, { status: 400 });
  }

  const res = await dbRun(
    `INSERT INTO banners (title, subtitle, cta_label, cta_href, image_url, placement, is_active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      String(body.subtitle ?? "").trim(),
      String(body.cta_label ?? "").trim(),
      String(body.cta_href ?? "#services").trim(),
      String(body.image_url ?? "/images/hero-porsche-911.jpg").trim(),
      String(body.placement ?? "announcement").trim(),
      body.is_active === false ? 0 : 1,
      Number(body.sort_order ?? 1),
    ]
  );

  invalidateShowroomTags("showroom-banners");
  return NextResponse.json({ id: res.lastInsertId }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    id?: number;
    title?: string;
    subtitle?: string;
    cta_label?: string;
    cta_href?: string;
    image_url?: string;
    placement?: string;
    is_active?: boolean;
    sort_order?: number;
  };
  const id = Number(body.id);
  if (!id) {
    return NextResponse.json({ error: "Banner ID is required." }, { status: 400 });
  }

  await dbRun(
    `UPDATE banners SET title = ?, subtitle = ?, cta_label = ?, cta_href = ?, image_url = ?, placement = ?, is_active = ?, sort_order = ?
     WHERE id = ?`,
    [
      String(body.title ?? "").trim(),
      String(body.subtitle ?? "").trim(),
      String(body.cta_label ?? "").trim(),
      String(body.cta_href ?? "").trim(),
      String(body.image_url ?? "").trim(),
      String(body.placement ?? "hero").trim(),
      body.is_active === false ? 0 : 1,
      Number(body.sort_order ?? 0),
      id,
    ]
  );

  invalidateShowroomTags("showroom-banners");
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Banner ID is required." }, { status: 400 });
  }
  await dbRun("DELETE FROM banners WHERE id = ?", [id]);
  invalidateShowroomTags("showroom-banners");
  return NextResponse.json({ ok: true });
}
