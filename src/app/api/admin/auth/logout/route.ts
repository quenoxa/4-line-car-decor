import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySameOriginRequest } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!verifySameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
