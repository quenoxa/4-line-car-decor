import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest, invalidateShowroomTags } from "@/lib/admin-api";
import { adminGetAllServices } from "@/lib/data";
import { dbRun } from "@/lib/db";

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;
  const services = await adminGetAllServices();
  return NextResponse.json({ services });
}

export async function PATCH(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    id?: number;
    name?: string;
    short_description?: string;
    full_description?: string;
    image_url?: string;
    highlights?: string[];
    sort_order?: number;
    is_published?: boolean;
  };
  const id = Number(body.id);
  if (!id) {
    return NextResponse.json({ error: "Service ID is required." }, { status: 400 });
  }
  await dbRun(
    `UPDATE services SET
      name = ?, short_description = ?, full_description = ?, image_url = ?,
      highlights_json = ?, sort_order = ?, is_published = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      String(body.name ?? "").trim(),
      String(body.short_description ?? "").trim(),
      String(body.full_description ?? "").trim(),
      String(body.image_url ?? "").trim(),
      JSON.stringify(Array.isArray(body.highlights) ? body.highlights : []),
      Number(body.sort_order ?? 0),
      body.is_published === false ? 0 : 1,
      id,
    ]
  );
  invalidateShowroomTags("showroom-services");
  return NextResponse.json({ ok: true });
}
