import { NextResponse } from "next/server";
import { getPublishedServices } from "@/lib/data";

export async function GET() {
  try {
    const services = await getPublishedServices();
    return NextResponse.json({ services });
  } catch {
    return NextResponse.json({ error: "Unable to load services." }, { status: 500 });
  }
}
