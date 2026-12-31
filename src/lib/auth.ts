import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const SESSION_COOKIE_NAME = "fourline_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

// In-memory brute-force protection for login attempts (per IP)
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>();

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry) return { allowed: true };
  if (entry.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.lockedUntil - now) / 1000),
    };
  }
  if (entry.lockedUntil !== 0 && entry.lockedUntil <= now) {
    loginAttempts.delete(ip);
  }
  return { allowed: true };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip) ?? { count: 0, lockedUntil: 0 };
  const nextCount = entry.count + 1;
  // Lock for 15 minutes after 5 consecutive failures
  const lockedUntil = nextCount >= 5 ? now + 15 * 60 * 1000 : 0;
  loginAttempts.set(ip, { count: nextCount, lockedUntil });
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}

export function isAdminAuthConfigured(): boolean {
  const hasSecret = Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32);
  const hasPassword = Boolean(process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD);
  const hasEmail = Boolean(process.env.ADMIN_EMAIL);
  return hasSecret && hasPassword && hasEmail;
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or shorter than 32 characters.");
  }
  return secret;
}

export function verifyPassword(plainPassword: string): boolean {
  const storedHash = process.env.ADMIN_PASSWORD_HASH;
  if (storedHash && storedHash.includes(":")) {
    const [salt, expectedHex] = storedHash.split(":");
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(plainPassword, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  const rawEnvPassword = process.env.ADMIN_PASSWORD;
  if (rawEnvPassword && rawEnvPassword.length >= 8) {
    const a = crypto.createHash("sha256").update(plainPassword).digest();
    const b = crypto.createHash("sha256").update(rawEnvPassword).digest();
    return crypto.timingSafeEqual(a, b);
  }

  return false;
}

export function verifyAdminEmail(email: string): boolean {
  const expected = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  if (!expected) return false;
  const given = email.trim().toLowerCase();
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export interface AdminSessionPayload {
  sub: string;
  role: "admin";
  iat: number;
  exp: number;
}

export function createSessionToken(email: string): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    sub: email.toLowerCase(),
    role: "admin",
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): AdminSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  try {
    const secret = getSessionSecret();
    const [payloadB64, sigB64] = token.split(".");
    if (!payloadB64 || !sigB64) return null;
    const expectedSig = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
    const a = Buffer.from(sigB64, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as AdminSessionPayload;
    if (decoded.role !== "admin" || typeof decoded.exp !== "number") return null;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdminSession(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export function verifySameOriginRequest(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin) return true; // non-browser or same-origin tools without Origin
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function isHttpsRequest(req: NextRequest): boolean {
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedProto) return forwardedProto.split(",")[0].trim() === "https";
  return req.nextUrl.protocol === "https:";
}
