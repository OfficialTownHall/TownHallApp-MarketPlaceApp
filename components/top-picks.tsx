"use client";
import { useEffect, useState } from "react";
import ProductCard from "@/components/product-card";
import { products } from "@/lib/products";
import { clampTopPicksCount, DEFAULT_LISTING_SETTINGS } from "@/lib/listing";

// The original hand-picked Top Picks stay first, in their original order;
// raising the count in Admin → Product Listing Settings fills the extra
// slots with the next highest-rated products.
const PREFERRED = [
  "donor-giving-suite",
  "patronage-dividend-calculator",
  "certification-ce-credits",
  "riverbend-school-district",
  "harbor-federal-member-portal",
  "city-of-riverton-civic",
  "appointment-reminders",
  "maple-grove-community",
];
const pool = [
  ...PREFERRED.map((slug) => products.find((p) => p.slug === slug)).filter(Boolean),
  ...products
    .filter((p) => !PREFERRED.includes(p.slug))
    .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews || b.sales - a.sales),
] as typeof products;

export default function TopPicks() {
  const [count, setCount] = useState(DEFAULT_LISTING_SETTINGS.topPicksCount);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/settings");
        const d = await r.json();
        if (cancelled) return;
        if (d.mode === "mysql") {
          setCount(clampTopPicksCount(d.listing?.topPicksCount));
          return;
        }
      } catch {
        /* fall through to the browser demo setting */
      }
      // Demo mode (no MySQL): the admin panel saves settings in this browser.
      try {
        const saved = JSON.parse(localStorage.getItem("mkt-admin-demo") || "null");
        if (!cancelled && saved?.settings?.listing?.topPicksCount != null)
          setCount(clampTopPicksCount(saved.settings.listing.topPicksCount));
      } catch {
        /* keep the default */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  const shown = pool.slice(0, count);
  return (
    <section className="py-14">
      <div className="wrap">
        <p className="eyebrow-dark">Customer Favorites</p>
        <h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">Top Picks</h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          {shown.length} top rated premium templates and plugins this month, hand-picked from
          TownHall verticals.
        </p>
        <div
          className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3"
          data-top-picks-grid="rows-of-3"
          data-top-picks-count={shown.length}
        >
          {shown.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
