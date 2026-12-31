import fs from "node:fs";
import { NextRequest, NextResponse } from "next/server";
import { resolveLocalUploadedFile } from "@/lib/storage";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;
  const resolved = resolveLocalUploadedFile(filename);
  if (!resolved) {
    return NextResponse.json({ error: "Media not found." }, { status: 404 });
  }
  const bytes = fs.readFileSync(resolved.filePath);
  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": resolved.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
