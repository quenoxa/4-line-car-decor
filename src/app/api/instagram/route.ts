import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getSiteSettings } from "@/lib/data";
import { getInstagramIntegration } from "@/lib/integrations";

export async function GET() {
  await connection();
  try {
    const settings = await getSiteSettings();
    const payload = await getInstagramIntegration(settings);
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json({ error: "Unable to load Instagram feed." }, { status: 500 });
  }
}
