import { NextRequest, NextResponse } from "next/server";
import { getPublishedGalleryItems } from "@/lib/data";

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category")?.trim() ?? "";
    const items = await getPublishedGalleryItems();
    const filtered =
      category && category !== "All"
        ? items.filter((item) => item.category === category)
        : items;
    return NextResponse.json({ items: filtered });
  } catch {
    return NextResponse.json({ error: "Unable to load gallery items." }, { status: 500 });
  }
}
