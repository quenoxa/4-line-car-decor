import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { put } from "@vercel/blob";
import sharp from "sharp";

const MAX_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB raw input before WebP optimization

const ALLOWED_MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function matchesImageMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  if (ext === "jpg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === "png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (ext === "webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (ext === "avif") {
    return buf.subarray(4, 8).toString("ascii") === "ftyp";
  }
  return false;
}

export function isVercelBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function getLocalUploadsDir(): string {
  return process.env.VERCEL
    ? path.join(os.tmpdir(), "fourline-uploads")
    : path.join(process.cwd(), "data", "uploads");
}

export async function saveUploadedImage(file: File): Promise<{
  url: string;
  filename: string;
  storage: "vercel_blob" | "supabase" | "local_disk";
  optimizedFormat: "webp";
  bytes: number;
  width?: number;
  height?: number;
}> {
  const ext = ALLOWED_MIME_EXT[file.type];
  if (!ext) {
    throw new Error("Unsupported file type. Only JPEG, PNG, WebP, and AVIF images are allowed.");
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image must be between 1 byte and 12 MB.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const rawBuffer = Buffer.from(arrayBuffer);

  if (!matchesImageMagicBytes(rawBuffer, ext)) {
    throw new Error("File signature does not match declared image format.");
  }

  // Automatically optimize and strip EXIF metadata into responsive WebP
  const { data: optimizedBuffer, info } = await sharp(rawBuffer)
    .rotate()
    .resize({
      width: 1800,
      height: 1800,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 86, effort: 4 })
    .toBuffer({ resolveWithObject: true });

  const filename = `${crypto.randomUUID()}.webp`;

  // Upload to Vercel Blob when configured
  if (isVercelBlobConfigured()) {
    const blob = await put(`showroom/${filename}`, optimizedBuffer, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: false,
    });
    return {
      url: blob.url,
      filename,
      storage: "vercel_blob",
      optimizedFormat: "webp",
      bytes: optimizedBuffer.length,
      width: info.width,
      height: info.height,
    };
  }

  // Upload to Supabase Storage when configured
  if (isSupabaseStorageConfigured()) {
    const supabaseUrl = process.env.SUPABASE_URL!.replace(/\/$/, "");
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "showroom-media";

    const uploadRes = await fetch(
      `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${filename}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
          "Content-Type": "image/webp",
          "x-upsert": "false",
        },
        body: new Uint8Array(optimizedBuffer),
      }
    );

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      throw new Error(`Supabase Storage upload failed (${uploadRes.status}): ${errText}`);
    }

    return {
      url: `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${filename}`,
      filename,
      storage: "supabase",
      optimizedFormat: "webp",
      bytes: optimizedBuffer.length,
      width: info.width,
      height: info.height,
    };
  }

  // Persist locally in uploads directory and serve via /api/media/[filename]
  const uploadsDir = getLocalUploadsDir();
  fs.mkdirSync(uploadsDir, { recursive: true });
  const targetPath = path.join(uploadsDir, filename);
  fs.writeFileSync(targetPath, optimizedBuffer);

  return {
    url: `/api/media/${filename}`,
    filename,
    storage: "local_disk",
    optimizedFormat: "webp",
    bytes: optimizedBuffer.length,
    width: info.width,
    height: info.height,
  };
}

export function resolveLocalUploadedFile(
  filename: string
): { filePath: string; contentType: string } | null {
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|avif)$/i.test(filename)) {
    return null;
  }
  const uploadsDir = getLocalUploadsDir();
  const targetPath = path.join(uploadsDir, filename);
  if (!fs.existsSync(targetPath)) return null;

  const ext = filename.split(".").pop()?.toLowerCase();
  const contentType =
    ext === "png"
      ? "image/png"
      : ext === "webp"
      ? "image/webp"
      : ext === "avif"
      ? "image/avif"
      : "image/jpeg";

  return { filePath: targetPath, contentType };
}
