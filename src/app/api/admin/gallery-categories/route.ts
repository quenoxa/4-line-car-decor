import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest, invalidateShowroomTags, slugify } from "@/lib/admin-api";
import { adminGetAllGalleryCategories } from "@/lib/data";
import { dbOne, dbRun } from "@/lib/db";

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;
  const categories = await adminGetAllGalleryCategories();
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as { name?: string; sort_order?: number };
  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Gallery category name is required." }, { status: 400 });
  }
  const slug = slugify(name);
  const existing = await dbOne("SELECT id FROM gallery_categories WHERE slug = ? OR name = ?", [
    slug,
    name,
  ]);
  if (existing) {
    return NextResponse.json({ error: "Gallery category already exists." }, { status: 409 });
  }

  const res = await dbRun(
    "INSERT INTO gallery_categories (slug, name, sort_order, is_active) VALUES (?, ?, ?, 1)",
    [slug, name, Number(body.sort_order ?? 20)]
  );
  invalidateShowroomTags("showroom-gallery-categories");
  return NextResponse.json({ id: res.lastInsertId, slug }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Gallery category ID is required." }, { status: 400 });
  }
  await dbRun("DELETE FROM gallery_categories WHERE id = ?", [id]);
  invalidateShowroomTags("showroom-gallery-categories");
  return NextResponse.json({ ok: true });
}
