import { NextRequest, NextResponse } from "next/server";
import { assertAdminRequest } from "@/lib/admin-api";
import { adminGetAllTestimonials } from "@/lib/data";
import { dbRun } from "@/lib/db";

export async function GET(req: NextRequest) {
  const denied = await assertAdminRequest(req, false);
  if (denied) return denied;
  const testimonials = await adminGetAllTestimonials();
  return NextResponse.json({ testimonials });
}

export async function POST(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    author_name?: string;
    rating?: number;
    review_text?: string;
    source_name?: string;
    source_url?: string;
    review_date?: string;
    is_published?: boolean;
  };

  const authorName = String(body.author_name ?? "").trim();
  const reviewText = String(body.review_text ?? "").trim();
  const sourceName = String(body.source_name ?? "").trim();
  const rating = Math.min(5, Math.max(1, Number(body.rating ?? 5)));

  if (!authorName || !reviewText || !sourceName) {
    return NextResponse.json(
      {
        error:
          "Author name, authentic review text, and verified source attribution (e.g., Google Review / Direct Customer Record) are required.",
      },
      { status: 400 }
    );
  }

  const res = await dbRun(
    `INSERT INTO testimonials (author_name, rating, review_text, source_name, source_url, review_date, is_verified, is_published)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
    [
      authorName,
      rating,
      reviewText,
      sourceName,
      String(body.source_url ?? "").trim(),
      String(body.review_date ?? "").trim(),
      body.is_published === false ? 0 : 1,
    ]
  );

  return NextResponse.json({ id: res.lastInsertId }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;

  const body = (await req.json()) as {
    id?: number;
    author_name?: string;
    rating?: number;
    review_text?: string;
    source_name?: string;
    source_url?: string;
    review_date?: string;
    is_published?: boolean;
  };
  const id = Number(body.id);
  if (!id) {
    return NextResponse.json({ error: "Testimonial ID is required." }, { status: 400 });
  }

  await dbRun(
    `UPDATE testimonials SET
      author_name = ?, rating = ?, review_text = ?, source_name = ?, source_url = ?, review_date = ?, is_published = ?
     WHERE id = ?`,
    [
      String(body.author_name ?? "").trim(),
      Math.min(5, Math.max(1, Number(body.rating ?? 5))),
      String(body.review_text ?? "").trim(),
      String(body.source_name ?? "").trim(),
      String(body.source_url ?? "").trim(),
      String(body.review_date ?? "").trim(),
      body.is_published === false ? 0 : 1,
      id,
    ]
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const denied = await assertAdminRequest(req);
  if (denied) return denied;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Testimonial ID is required." }, { status: 400 });
  }
  await dbRun("DELETE FROM testimonials WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
