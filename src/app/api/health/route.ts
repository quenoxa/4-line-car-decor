import { NextResponse } from "next/server";
import { ensureDbInitialized, DB_ENGINE } from "@/lib/db";

export async function GET() {
  try {
    await ensureDbInitialized();
    return NextResponse.json({ ok: true, database: DB_ENGINE });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Database error" },
      { status: 500 }
    );
  }
}
