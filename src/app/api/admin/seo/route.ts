import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest, invalidateShowroomTags } from "@/lib/admin-api";
import { adminGetAllSeo } from "@/lib/data";
import { dbRun } from "@/lib/db";

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;
  const seo = await adminGetAllSeo();
  return NextResponse.json({ seo });
}

export async function PATCH(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    id?: number;
    meta_title?: string;
    meta_description?: string;
    keywords?: string;
    og_title?: string;
    og_description?: string;
  };
  const id = Number(body.id);
  if (!id) {
    return NextResponse.json({ error: "SEO record ID is required." }, { status: 400 });
  }

  await dbRun(
    `UPDATE seo_metadata SET meta_title = ?, meta_description = ?, keywords = ?, og_title = ?, og_description = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      String(body.meta_title ?? "").trim(),
      String(body.meta_description ?? "").trim(),
      String(body.keywords ?? "").trim(),
      String(body.og_title ?? "").trim(),
      String(body.og_description ?? "").trim(),
      id,
    ]
  );

  invalidateShowroomTags("showroom-seo");
  return NextResponse.json({ ok: true });
}
