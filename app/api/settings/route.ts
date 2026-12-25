import { NextResponse } from "next/server";
import { db, hasDatabase } from "@/lib/db";
import { clampTopPicksCount, DEFAULT_LISTING_SETTINGS } from "@/lib/listing";
import { effectiveStripeMode, readStripeSettings, stripeSecretKey } from "@/lib/stripe-config";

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
  // Public checkout mode (no secrets): lets the checkout page label
  // demo vs Stripe Test / Sandbox vs live before the buyer pays.
  let checkout: Record<string, unknown> = { mode: "demo", demo: true };
  if (hasDatabase()) {
    const stripe = await readStripeSettings();
    const stripeMode = effectiveStripeMode(stripe);
    checkout = {
      mode: stripeMode,
      demo: false,
      sandbox: stripeMode === "test",
      simulatedSandbox: stripeMode === "test" && !stripeSecretKey("test"),
      stripeEnabled: stripe.enabled,
    };
  }
  return NextResponse.json({ mode, listing, checkout });
}
