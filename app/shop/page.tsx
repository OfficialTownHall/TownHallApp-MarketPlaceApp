import type { Metadata } from "next";
import ShopMain from "@/components/pages/ShopMain";
import JsonLd from "@/components/json-ld";
import { products } from "@/lib/products";
import { getCatalog } from "@/lib/catalog";
import { SITE_NAME, SITE_URL, pageMetadata, shopSeo } from "@/lib/seo";
import { ogImage } from "@/lib/og";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ vertical?: string; type?: string }>;
}): Promise<Metadata> {
  const { vertical, type } = await searchParams;
  const match = products.find((p) => p.vertical === vertical);
  const kind = type === "Template" || type === "Plugin" ? type : undefined;
  return pageMetadata(shopSeo(match?.vertical_name, match?.vertical, kind));
}

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ vertical?: string; type?: string }>;
}) {
  const { vertical, type } = await searchParams;
  const catalog = await getCatalog();
  const match = products.find((p) => p.vertical === vertical);
  const kind = type === "Template" || type === "Plugin" ? type : undefined;
  const seo = shopSeo(match?.vertical_name, match?.vertical, kind);
  const listed = catalog.products.filter(
    (p) => (!match || p.vertical === match.vertical) && (!kind || p.type === kind),
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: seo.title,
    description: seo.description,
    url: `${SITE_URL}${seo.path}`,
    image: ogImage(seo.ogSlug, seo.title).url,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}/` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: listed.length,
      itemListElement: listed.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
        url: `${SITE_URL}/products/${p.slug}`,
      })),
    },
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <ShopMain products={catalog.products} />
    </>
  );
}
