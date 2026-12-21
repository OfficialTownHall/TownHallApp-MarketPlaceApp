import { NextResponse } from "next/server";
import { db, hasDatabase } from "@/lib/db";
import { clampTopPicksCount, DEFAULT_LISTING_SETTINGS } from "@/lib/listing";

export const dynamic = "force-dynamic";

// Public, read-only product-listing settings for the storefront
// (Top Picks count etc.). Admin-only settings are never exposed here.
export async function GET() {
  let listing: Record<string, unknown> = { ...DEFAULT_LISTING_SETTINGS };
  let mode = "demo";
  if (hasDatabase()) {
    try {
      const row = await db.setting.findUnique({ where: { key: "listing" } });
      if (row && typeof row.value === "object" && row.value !== null)
        listing = { ...listing, ...(row.value as Record<string, unknown>) };
      mode = "mysql";
    } catch {
      mode = "demo-fallback";
    }
  }
  listing.topPicksCount = clampTopPicksCount(listing.topPicksCount);
  return NextResponse.json({ mode, listing });
}
