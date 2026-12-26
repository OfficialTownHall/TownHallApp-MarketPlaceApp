"use client";
import { useEffect, useState } from "react";
import ProductCard from "@/components/product-card";
import { products as catalogProducts, type Product } from "@/lib/products";
import { clampTopPicksCount, DEFAULT_LISTING_SETTINGS } from "@/lib/listing";

// Top Picks are distributed round-robin across the nine verticals so
// every vertical is represented as the count grows: the default 6 spans
// six different verticals, and a count of 27 gives at least 3 Top Picks
// from each vertical. Within a vertical the original hand-picked product
// stays first, then the next highest-rated products fill in.
const PREFERRED = [
  "donor-crm-recurring-giving",
  "patronage-dividend-calculator",
  "certification-tracker",
  "course-catalog-registration",
  "member-onboarding",
  "permit-portal",
  "appointment-reminders-waitlist",
  "dues-assessments",
];
function topPicksPool(products: Product[]): Product[] {
  const byVertical = new Map<string, Product[]>();
  for (const slug of PREFERRED) {
    const p = products.find((x) => x.slug === slug);
    if (p && !byVertical.has(p.vertical)) byVertical.set(p.vertical, []);
  }
  for (const p of products) if (!byVertical.has(p.vertical)) byVertical.set(p.vertical, []);
  for (const [vertical, list] of byVertical) {
    list.push(
      ...products
        .filter((p) => p.vertical === vertical)
        .sort(
          (a, b) =>
            Number(PREFERRED.includes(b.slug)) - Number(PREFERRED.includes(a.slug)) ||
            b.rating - a.rating ||
            b.reviews - a.reviews ||
            b.sales - a.sales
        )
    );
  }
  const verticalLists = [...byVertical.values()];
  const pool: Product[] = [];
  for (let round = 0; pool.length < products.length; round++) {
    for (const list of verticalLists) if (list[round]) pool.push(list[round]);
  }
  return pool;
}

export default function TopPicks({ products = catalogProducts }: { products?: Product[] }) {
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
        const saved = JSON.parse(localStorage.getItem("mkt-admin-demo-v2") || "null");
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
  const shown = topPicksPool(products).slice(0, count);
  return (
    <section className="py-14">
      <div className="wrap">
        <p className="eyebrow-dark">Customer Favorites</p>
        <h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">Top Picks</h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          {shown.length} top rated premium {products.some((p) => p.type === "Template") ? "templates and plugins" : "plugins"} this month, hand-picked from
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
