import type { Metadata } from "next";
import SellerMain from "@/components/pages/SellerMain";
import JsonLd from "@/components/json-ld";
import { PAGE_SEO, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(PAGE_SEO.seller);

export default function SellerPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd(PAGE_SEO.seller)} />
      <SellerMain />
    </>
  );
}
