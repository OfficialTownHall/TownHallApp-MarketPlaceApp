import { db, hasDatabase } from "@/lib/db";
import {
  productDetails,
  products as catalogProducts,
  ratingSummary,
  starsFor,
  type Product,
  type ProductDetails,
} from "@/lib/products";

// Storefront data layer. When DATABASE_URL is configured the shop,
// home, product pages, cart/checkout pricing read PUBLISHED products
// from MySQL, so admin edits show on the storefront immediately.
// Without a database (or if the database is unreachable/empty) the
// bundled 90-product sample catalog JSON (45 templates + 45 plugins)
// is used and labelled demo.

export interface CatalogResult {
  products: Product[];
  details: Record<string, ProductDetails>;
  source: "mysql" | "demo-catalog";
}

type Any = any;

function updatedLabel(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function mapDbProduct(row: Any): Product {
  const included = Array.isArray(row.included) ? row.included.map(String) : [];
  // Rating/count are recomputed from APPROVED reviews, so moderation
  // (approve/reject/delete) is reflected even if stored columns lag.
  const approved = (row.reviews || []).filter((r: Any) => r.status === "APPROVED");
  const summary = ratingSummary(approved.map((r: Any) => ({ rating: Number(r.rating) })));
  return {
    slug: row.slug,
    name: row.title,
    type: row.type === "TEMPLATE" ? "Template" : "Plugin",
    price: row.priceCents / 100,
    rating: summary.rating,
    reviews: summary.count,
    tagline: row.description,
    features: included,
    vertical: row.category.slug,
    vertical_name: row.category.name,
    primary: row.primaryColor || row.category.primaryColor,
    accent: row.accentColor || row.category.accentColor,
    author: row.author?.name || "TownHall Studio",
    version: row.version,
    sales: row.sales,
    updated: updatedLabel(row.lastUpdatedAt),
    badge: row.badge || "",
    img: String(row.featuredImage || "").replace(/^\//, ""),
    featuredVideo: row.featuredVideo || "",
    featuredVideoPoster: row.featuredVideoPoster || "",
    sampleReviews: approved.length > 0 && approved.every((r: Any) => r.isSample),
  };
}

function detailsFor(row: Any, product: Product): ProductDetails {
  const fallback = productDetails[product.slug];
  const listPrice = row.listPriceCents ? row.listPriceCents / 100 : product.price;
  const savePct =
    row.discountPercent ||
    (listPrice > product.price
      ? Math.round((1 - product.price / listPrice) * 100)
      : 0);
  const approved = (row.reviews || []).filter((r: Any) => r.status === "APPROVED");
  return {
    listPrice,
    savePct,
    reviews: approved.length
      ? approved.map((r: Any) => ({
          name: r.reviewerName,
          role: r.reviewerRole || "",
          title: r.title || "",
          date: r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "",
          initials: r.reviewerName
            .split(/\s+/)
            .map((part: string) => part[0])
            .slice(0, 2)
            .join("")
            .toUpperCase(),
          rating: Number(r.rating),
          stars: starsFor(Number(r.rating)),
          text: r.body,
          meta: r.isSample
            ? `Temporary sample review · ${r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : ""} · not a customer review`
            : `Customer review · ${r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : ""}`,
          sample: !!r.isSample,
          temporary: !!r.isSample,
        }))
      : [],
    related: fallback?.related || [],
  };
}

export async function getCatalog(): Promise<CatalogResult> {
  if (hasDatabase()) {
    try {
      const rows = await (db as Any).product.findMany({
        where: { status: "PUBLISHED" },
        include: {
          category: true,
          author: true,
          reviews: { orderBy: { createdAt: "desc" } },
        },
        orderBy: [{ category: { sortOrder: "asc" } }, { id: "asc" }],
      });
      if (rows.length) {
        // Keep the bundled catalog order for the seeded 90 so the
        // storefront layout is unchanged; new admin products follow.
        const order = new Map(catalogProducts.map((p, i) => [p.slug, i]));
        rows.sort(
          (a: Any, b: Any) =>
            (order.get(a.slug) ?? 1000 + a.id) - (order.get(b.slug) ?? 1000 + b.id),
        );
        const products = rows.map(mapDbProduct);
        const details: Record<string, ProductDetails> = {};
        rows.forEach((row: Any, i: number) => {
          details[products[i].slug] = detailsFor(row, products[i]);
        });
        return { products, details, source: "mysql" };
      }
    } catch {
      // fall through to the labelled demo catalog
    }
  }
  return { products: catalogProducts, details: productDetails, source: "demo-catalog" };
}

export async function getCatalogProduct(
  slug: string,
): Promise<{ product: Product; details: ProductDetails; all: Product[]; source: string } | null> {
  const catalog = await getCatalog();
  const product = catalog.products.find((p) => p.slug === slug);
  if (!product) return null;
  return {
    product,
    details: catalog.details[slug] || { listPrice: product.price, savePct: 0, reviews: [], related: [] },
    all: catalog.products,
    source: catalog.source,
  };
}
