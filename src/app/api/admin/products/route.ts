import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest, invalidateShowroomTags, slugify } from "@/lib/admin-api";
import { adminGetAllProducts } from "@/lib/data";
import { dbOne, dbRun } from "@/lib/db";
import type { ProductMediaItem } from "@/lib/types";

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;
  const products = await adminGetAllProducts();
  return NextResponse.json({ products });
}

function normalizeImages(
  images: unknown,
  fallbackUrl: string,
  productName: string
): { primaryUrl: string; normalized: ProductMediaItem[] } {
  const list = Array.isArray(images)
    ? images
        .map((item, idx) => {
          if (typeof item === "string") {
            return { url: item.trim(), alt: productName, sort_order: idx };
          }
          if (item && typeof item === "object") {
            const obj = item as { url?: string; alt?: string; sort_order?: number };
            return {
              url: String(obj.url ?? "").trim(),
              alt: String(obj.alt ?? productName).trim(),
              sort_order: typeof obj.sort_order === "number" ? obj.sort_order : idx,
            };
          }
          return null;
        })
        .filter((x): x is ProductMediaItem => Boolean(x && x.url))
    : [];

  if (list.length === 0 && fallbackUrl.trim()) {
    list.push({ url: fallbackUrl.trim(), alt: productName, sort_order: 0 });
  }
  const sorted = [...list].sort((a, b) => a.sort_order - b.sort_order);
  return {
    primaryUrl: sorted[0]?.url || fallbackUrl.trim(),
    normalized: sorted.map((item, i) => ({ ...item, sort_order: i })),
  };
}

export async function POST(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  try {
    const body = (await req.json()) as {
      name?: string;
      brand?: string;
      category_id?: number;
      short_description?: string;
      full_description?: string;
      image_url?: string;
      images?: unknown;
      availability_status?: string | null;
      specs?: { label: string; value: string }[];
      is_featured?: boolean;
      is_published?: boolean;
    };

    const name = String(body.name ?? "").trim();
    const brand = String(body.brand ?? "").trim();
    const categoryId = Number(body.category_id);
    const shortDesc = String(body.short_description ?? "").trim();

    if (!name || !categoryId || !shortDesc) {
      return NextResponse.json(
        { error: "Product name, category, and short description are required." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(`${brand ? brand + "-" : ""}${name}`) || `product-${Date.now()}`;
    const existingSlug = await dbOne<{ id: number }>("SELECT id FROM products WHERE slug = ?", [
      baseSlug,
    ]);
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const availability =
      typeof body.availability_status === "string" && body.availability_status.trim()
        ? body.availability_status.trim()
        : null;

    const { primaryUrl, normalized } = normalizeImages(
      body.images,
      String(body.image_url ?? ""),
      name
    );

    const res = await dbRun(
      `INSERT INTO products (slug, name, brand, category_id, short_description, full_description, image_url, images_json, availability_status, specs_json, is_featured, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        finalSlug,
        name,
        brand,
        categoryId,
        shortDesc,
        String(body.full_description ?? "").trim(),
        primaryUrl,
        JSON.stringify(normalized),
        availability,
        JSON.stringify(Array.isArray(body.specs) ? body.specs : []),
        body.is_featured ? 1 : 0,
        body.is_published === false ? 0 : 1,
      ]
    );

    invalidateShowroomTags("showroom-products");
    return NextResponse.json({ id: res.lastInsertId, slug: finalSlug }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create product." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  try {
    const body = (await req.json()) as {
      id?: number;
      name?: string;
      brand?: string;
      category_id?: number;
      short_description?: string;
      full_description?: string;
      image_url?: string;
      images?: unknown;
      availability_status?: string | null;
      specs?: { label: string; value: string }[];
      is_featured?: boolean;
      is_published?: boolean;
    };

    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    }

    const name = String(body.name ?? "").trim();
    const availability =
      typeof body.availability_status === "string" && body.availability_status.trim()
        ? body.availability_status.trim()
        : null;

    const { primaryUrl, normalized } = normalizeImages(
      body.images,
      String(body.image_url ?? ""),
      name
    );

    await dbRun(
      `UPDATE products SET
        name = ?, brand = ?, category_id = ?, short_description = ?, full_description = ?,
        image_url = ?, images_json = ?, availability_status = ?, specs_json = ?, is_featured = ?, is_published = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        name,
        String(body.brand ?? "").trim(),
        Number(body.category_id),
        String(body.short_description ?? "").trim(),
        String(body.full_description ?? "").trim(),
        primaryUrl,
        JSON.stringify(normalized),
        availability,
        JSON.stringify(Array.isArray(body.specs) ? body.specs : []),
        body.is_featured ? 1 : 0,
        body.is_published === false ? 0 : 1,
        id,
      ]
    );

    invalidateShowroomTags("showroom-products");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update product." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
  }
  await dbRun("DELETE FROM products WHERE id = ?", [id]);
  invalidateShowroomTags("showroom-products");
  return NextResponse.json({ ok: true });
}
