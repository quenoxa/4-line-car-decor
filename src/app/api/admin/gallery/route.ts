import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest, invalidateShowroomTags } from "@/lib/admin-api";
import { adminGetAllGalleryItems } from "@/lib/data";
import { dbRun } from "@/lib/db";

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;
  const items = await adminGetAllGalleryItems();
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    title?: string;
    category?: string;
    vehicle_model?: string;
    caption?: string;
    description?: string;
    image_url?: string;
    before_image_url?: string;
    after_image_url?: string;
    is_before_after?: boolean;
    is_featured?: boolean;
    is_published?: boolean;
    sort_order?: number;
  };

  const title = String(body.title ?? "").trim();
  const category = String(body.category ?? "").trim();
  const isBeforeAfter = Boolean(body.is_before_after);

  if (!title || !category) {
    return NextResponse.json(
      { error: "Title and category are required." },
      { status: 400 }
    );
  }
  if (isBeforeAfter && (!body.before_image_url || !body.after_image_url)) {
    return NextResponse.json(
      { error: "Both Before and After photographs are required for comparison entries." },
      { status: 400 }
    );
  }
  if (!isBeforeAfter && !body.image_url) {
    return NextResponse.json(
      { error: "An approved photograph is required." },
      { status: 400 }
    );
  }

  const res = await dbRun(
    `INSERT INTO gallery_items (title, category, vehicle_model, caption, description, image_url, before_image_url, after_image_url, is_before_after, is_featured, is_published, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      category,
      String(body.vehicle_model ?? "").trim(),
      String(body.caption ?? "").trim(),
      String(body.description ?? "").trim(),
      String(body.image_url || body.after_image_url || "").trim(),
      String(body.before_image_url ?? "").trim(),
      String(body.after_image_url ?? "").trim(),
      isBeforeAfter ? 1 : 0,
      body.is_featured ? 1 : 0,
      body.is_published === false ? 0 : 1,
      Number(body.sort_order ?? 0),
    ]
  );

  invalidateShowroomTags("showroom-gallery");
  return NextResponse.json({ id: res.lastInsertId }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    id?: number;
    title?: string;
    category?: string;
    vehicle_model?: string;
    caption?: string;
    description?: string;
    image_url?: string;
    before_image_url?: string;
    after_image_url?: string;
    is_before_after?: boolean;
    is_featured?: boolean;
    is_published?: boolean;
    sort_order?: number;
  };
  const id = Number(body.id);
  if (!id) {
    return NextResponse.json({ error: "Gallery item ID is required." }, { status: 400 });
  }

  await dbRun(
    `UPDATE gallery_items SET
      title = ?, category = ?, vehicle_model = ?, caption = ?, description = ?,
      image_url = ?, before_image_url = ?, after_image_url = ?,
      is_before_after = ?, is_featured = ?, is_published = ?, sort_order = ?
     WHERE id = ?`,
    [
      String(body.title ?? "").trim(),
      String(body.category ?? "").trim(),
      String(body.vehicle_model ?? "").trim(),
      String(body.caption ?? "").trim(),
      String(body.description ?? "").trim(),
      String(body.image_url || body.after_image_url || "").trim(),
      String(body.before_image_url ?? "").trim(),
      String(body.after_image_url ?? "").trim(),
      body.is_before_after ? 1 : 0,
      body.is_featured ? 1 : 0,
      body.is_published === false ? 0 : 1,
      Number(body.sort_order ?? 0),
      id,
    ]
  );

  invalidateShowroomTags("showroom-gallery");
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Gallery item ID is required." }, { status: 400 });
  }
  await dbRun("DELETE FROM gallery_items WHERE id = ?", [id]);
  invalidateShowroomTags("showroom-gallery");
  return NextResponse.json({ ok: true });
}
