import { NextRequest, NextResponse } from "next/server";
import { rateLimited } from "@/lib/auth";
import { verifyLicense } from "@/lib/licensing";

export const dynamic = "force-dynamic";

// Called by a TownHall install when a buyer pastes their API key and
// chooses Activate:
//   POST /api/licenses/verify
//   { apiKey, productSlug, kind: "template"|"plugin", version, siteUrl }
//   -> 200 { valid: true, productSlug, kind, test }
//   -> 200 { valid: false, error }
// If this endpoint is unreachable TownHall must not activate.
export async function POST(r: NextRequest) {
  if (rateLimited(r, "license-verify", 60, 15 * 60_000))
    return NextResponse.json(
      { valid: false, error: "Too many verification attempts. Please try again later." },
      { status: 429 },
    );
  const body = await r.json().catch(() => ({}));
  try {
    const result = await verifyLicense(body);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { valid: false, error: "License verification is unavailable right now. Please try again." },
      { status: 503 },
    );
  }
}
