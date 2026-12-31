import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest, invalidateShowroomTags, slugify } from "@/lib/admin-api";
import { adminGetAllCategories } from "@/lib/data";
import { dbOne, dbRun } from "@/lib/db";

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;
  const categories = await adminGetAllCategories();
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    name?: string;
    description?: string;
    image_url?: string;
    sort_order?: number;
  };
  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Category name is required." }, { status: 400 });
  }
  const slug = slugify(name);
  const existing = await dbOne("SELECT id FROM categories WHERE slug = ?", [slug]);
  if (existing) {
    return NextResponse.json({ error: "Category already exists." }, { status: 409 });
  }
  const res = await dbRun(
    "INSERT INTO categories (slug, name, description, image_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, 1)",
    [
      slug,
      name,
      String(body.description ?? "").trim(),
      String(body.image_url ?? "").trim(),
      Number(body.sort_order ?? 10),
    ]
  );
  invalidateShowroomTags("showroom-categories");
  return NextResponse.json({ id: res.lastInsertId, slug }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    id?: number;
    name?: string;
    description?: string;
    image_url?: string;
    sort_order?: number;
    is_active?: boolean;
  };
  const id = Number(body.id);
  if (!id) {
    return NextResponse.json({ error: "Category ID is required." }, { status: 400 });
  }
  await dbRun(
    "UPDATE categories SET name = ?, description = ?, image_url = ?, sort_order = ?, is_active = ? WHERE id = ?",
    [
      String(body.name ?? "").trim(),
      String(body.description ?? "").trim(),
      String(body.image_url ?? "").trim(),
      Number(body.sort_order ?? 0),
      body.is_active === false ? 0 : 1,
      id,
    ]
  );
  invalidateShowroomTags("showroom-categories", "showroom-products");
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Category ID is required." }, { status: 400 });
  }
  const linked = await dbOne<{ cnt: number }>(
    "SELECT COUNT(*) AS cnt FROM products WHERE category_id = ?",
    [id]
  );
  if (linked && Number(linked.cnt) > 0) {
    return NextResponse.json(
      { error: "Reassign or delete products in this category before removing it." },
      { status: 409 }
    );
  }
  await dbRun("DELETE FROM categories WHERE id = ?", [id]);
  invalidateShowroomTags("showroom-categories");
  return NextResponse.json({ ok: true });
}
