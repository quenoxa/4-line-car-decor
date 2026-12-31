import { NextRequest, NextResponse } from "next/server";
import {
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionToken,
  isAdminAuthConfigured,
  isHttpsRequest,
  recordFailedLogin,
  SESSION_COOKIE_NAME,
  verifyAdminEmail,
  verifyPassword,
  verifySameOriginRequest,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!verifySameOriginRequest(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      { error: "Admin authentication environment variables are not configured." },
      { status: 503 }
    );
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  const rate = checkLoginRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed login attempts. Try again in ${rate.retryAfterSec} seconds.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = String(body.email ?? "").trim();
    const password = String(body.password ?? "");

    const emailOk = verifyAdminEmail(email);
    const passwordOk = verifyPassword(password);

    if (!emailOk || !passwordOk) {
      recordFailedLogin(clientIp);
      return NextResponse.json(
        { error: "Invalid administrator email or password." },
        { status: 401 }
      );
    }

    clearFailedLogins(clientIp);
    const token = createSessionToken(email);
    const response = NextResponse.json({ ok: true, email });

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(req),
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
