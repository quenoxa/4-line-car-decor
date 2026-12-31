import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAdminSession, verifySameOriginRequest } from "@/lib/auth";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function assertAdminRequest(
  req: NextRequest,
  checkOrigin = true
): Promise<NextResponse | null> {
  if (checkOrigin && req.method !== "GET" && req.method !== "HEAD") {
    if (!verifySameOriginRequest(req)) {
      return NextResponse.json(
        { error: "Forbidden — cross-origin mutation rejected." },
        { status: 403 }
      );
    }
  }
  try {
    await requireAdminSession();
    return null;
  } catch {
    return NextResponse.json(
      { error: "Unauthorized — valid admin session required." },
      { status: 401 }
    );
  }
}

export function invalidateShowroomTags(...tags: string[]): void {
  revalidateTag("showroom-all", "max");
  for (const tag of tags) {
    revalidateTag(tag, "max");
  }
}
