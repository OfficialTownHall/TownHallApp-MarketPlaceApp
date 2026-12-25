import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

// Public storefront catalog for cart/checkout display pricing.
// MySQL published products when DATABASE_URL is configured; otherwise
// the labelled demo catalog. Checkout re-validates prices server-side.
export async function GET() {
  const catalog = await getCatalog();
  return NextResponse.json({
    source: catalog.source,
    products: catalog.products.map((p) => ({
      slug: p.slug,
      name: p.name,
      type: p.type,
      price: p.price,
      vertical: p.vertical,
      vertical_name: p.vertical_name,
      primary: p.primary,
      img: p.img,
    })),
  });
}
