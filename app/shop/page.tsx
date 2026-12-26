import type { Metadata } from "next";
import ShopMain from "@/components/pages/ShopMain";
import { products } from "@/lib/products";
import { getCatalog } from "@/lib/catalog";
import { shopOgImage } from "@/lib/og";

const description =
  "Browse all 90 premium TownHall templates and plugins — 45 templates and 45 plugins — by vertical, price and rating.";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ vertical?: string }>;
}): Promise<Metadata> {
  const { vertical } = await searchParams;
  const match = products.find((p) => p.vertical === vertical);
  const title = match
    ? `${match.vertical_name} | Shop | TownHall Marketplace`
    : "Shop | TownHall Marketplace";
  return {
    title,
    description,
    alternates: { canonical: match ? `/shop?vertical=${match.vertical}` : "/shop" },
    openGraph: { type: "website", siteName: "TownHall Marketplace", url: match ? `https://marketplace.townhall.software/shop?vertical=${match.vertical}` : "https://marketplace.townhall.software/shop", title, description, images: [shopOgImage(match?.vertical)] },
    twitter: { card: "summary_large_image", title, description, images: [shopOgImage(match?.vertical).url] },
  };
}

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const catalog = await getCatalog();
  return <ShopMain products={catalog.products} />;
}
