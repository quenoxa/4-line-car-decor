import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getSiteSettings } from "@/lib/data";
import { getReviewsIntegration } from "@/lib/integrations";

export async function GET() {
  await connection();
  try {
    const settings = await getSiteSettings();
    const reviews = await getReviewsIntegration(settings);
    return NextResponse.json(reviews);
  } catch {
    return NextResponse.json({ error: "Unable to load reviews integration." }, { status: 500 });
  }
}
