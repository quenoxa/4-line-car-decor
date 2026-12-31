import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest, invalidateShowroomTags } from "@/lib/admin-api";
import { adminGetAllBrands } from "@/lib/data";
import { dbRun } from "@/lib/db";

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;
  const brands = await adminGetAllBrands();
  return NextResponse.json({ brands });
}

export async function POST(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    name?: string;
    category_note?: string;
    verification_status?: string;
    show_disclaimer?: boolean;
    sort_order?: number;
  };
  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Brand name is required." }, { status: 400 });
  }
  const status =
    body.verification_status === "confirmed" ? "confirmed" : "pending_shop_verification";

  const res = await dbRun(
    `INSERT INTO brands (name, category_note, verification_status, show_disclaimer, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, 1)`,
    [
      name,
      String(body.category_note ?? "").trim(),
      status,
      body.show_disclaimer === false ? 0 : 1,
      Number(body.sort_order ?? 10),
    ]
  );

  invalidateShowroomTags("showroom-brands");
  return NextResponse.json({ id: res.lastInsertId }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    id?: number;
    name?: string;
    category_note?: string;
    verification_status?: string;
    show_disclaimer?: boolean;
    sort_order?: number;
    is_active?: boolean;
  };
  const id = Number(body.id);
  if (!id) {
    return NextResponse.json({ error: "Brand ID is required." }, { status: 400 });
  }
  const status =
    body.verification_status === "confirmed" ? "confirmed" : "pending_shop_verification";

  await dbRun(
    `UPDATE brands SET
      name = ?, category_note = ?, verification_status = ?, show_disclaimer = ?, sort_order = ?, is_active = ?
     WHERE id = ?`,
    [
      String(body.name ?? "").trim(),
      String(body.category_note ?? "").trim(),
      status,
      body.show_disclaimer === false ? 0 : 1,
      Number(body.sort_order ?? 0),
      body.is_active === false ? 0 : 1,
      id,
    ]
  );
  invalidateShowroomTags("showroom-brands");
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Brand ID is required." }, { status: 400 });
  }
  await dbRun("DELETE FROM brands WHERE id = ?", [id]);
  invalidateShowroomTags("showroom-brands");
  return NextResponse.json({ ok: true });
}
