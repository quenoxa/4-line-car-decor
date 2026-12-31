import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest } from "@/lib/admin-api";
import { adminGetAllEnquiries } from "@/lib/data";
import { dbRun } from "@/lib/db";

const ALLOWED_STATUS = new Set(["new", "contacted", "quoted", "closed"]);

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;
  const enquiries = await adminGetAllEnquiries();
  return NextResponse.json({ enquiries });
}

export async function PATCH(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    id?: number;
    status?: string;
    admin_notes?: string;
  };
  const id = Number(body.id);
  const status = String(body.status ?? "new");
  if (!id || !ALLOWED_STATUS.has(status)) {
    return NextResponse.json({ error: "Valid enquiry ID and status are required." }, { status: 400 });
  }

  await dbRun(
    "UPDATE enquiries SET status = ?, admin_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    [status, String(body.admin_notes ?? "").trim(), id]
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Enquiry ID is required." }, { status: 400 });
  }
  await dbRun("DELETE FROM enquiries WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
