import { NextRequest, NextResponse } from "next/server";
import { db, hasDatabase } from "@/lib/db";
import { getProduct } from "@/lib/products";
import { rateLimited } from "@/lib/auth";

export const dynamic = "force-dynamic";

function clean(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

/**
 * Write-a-Review submission. Reviews are never published instantly:
 * with MySQL they are stored PENDING for the admin Reviews queue; in
 * demo mode the client keeps them in the browser admin queue instead.
 */
export async function POST(r: NextRequest) {
  const origin = r.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== r.headers.get("host"))
        return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
    } catch {
      return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
    }
  }
  if (rateLimited(r, "write-review", 5, 15 * 60_000))
    return NextResponse.json(
      { error: "Too many review submissions. Please try again later." },
      { status: 429 },
    );
  const body = await r.json().catch(() => ({}));
  const slug = clean(body.slug, 120);
  const name = clean(body.name, 80);
  const role = clean(body.role, 120);
  const title = clean(body.title, 140);
  const text = String(body.body ?? "").trim().slice(0, 4000);
  const rating = Number(body.rating);
  const errors: Record<string, string> = {};
  if (!slug) errors.slug = "Missing product.";
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    errors.rating = "Choose a star rating.";
  if (name.length < 2) errors.name = "Enter your name.";
  if (title.length < 3) errors.title = "Enter a review title.";
  if (text.length < 10) errors.body = "Write a little more (at least 10 characters).";
  if (Object.keys(errors).length)
    return NextResponse.json({ error: "Please fix the highlighted fields.", errors }, { status: 400 });

  if (!hasDatabase()) {
    return NextResponse.json({
      ok: true,
      mode: "demo",
      status: "PENDING",
      note: "Demo mode: your review is saved in this browser's admin Reviews queue for moderation.",
    });
  }
  try {
    const product =
      (await (db as any).product.findUnique({ where: { slug } })) ||
      (getProduct(slug) ? null : undefined);
    if (product === undefined)
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    if (!product)
      return NextResponse.json({
        ok: true,
        mode: "demo",
        status: "PENDING",
        note: "This product is not in the database yet, so your review is saved in this browser's admin Reviews queue for moderation.",
      });
    const review = await (db as any).review.create({
      data: {
        productId: product.id,
        reviewerName: name,
        reviewerRole: role,
        title,
        rating,
        body: text,
        isSample: false,
        status: "PENDING",
      },
    });
    return NextResponse.json({ ok: true, mode: "mysql", status: "PENDING", id: review.id });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
