import { NextRequest, NextResponse } from "next/server";
import { getActiveCategories, getPublishedProducts } from "@/lib/data";

export async function GET(req: NextRequest) {
  try {
    const search = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";
    const categorySlug = req.nextUrl.searchParams.get("category")?.trim().toLowerCase() ?? "";
    const [products, categories] = await Promise.all([
      getPublishedProducts(),
      getActiveCategories(),
    ]);

    const filtered = products.filter((p) => {
      const matchesCat =
        !categorySlug || categorySlug === "all" || p.category_slug === categorySlug;
      const matchesQuery =
        !search ||
        p.name.toLowerCase().includes(search) ||
        p.brand.toLowerCase().includes(search) ||
        p.short_description.toLowerCase().includes(search) ||
        p.category_name.toLowerCase().includes(search);
      return matchesCat && matchesQuery;
    });

    return NextResponse.json({ products: filtered, categories });
  } catch {
    return NextResponse.json({ error: "Unable to load product catalogue." }, { status: 500 });
  }
}
