import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest } from "@/lib/admin-api";
import { saveUploadedImage } from "@/lib/storage";

export async function POST(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }
    const saved = await saveUploadedImage(file);
    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed." },
      { status: 400 }
    );
  }
}
