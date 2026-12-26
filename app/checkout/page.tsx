import type { Metadata } from "next";
import CheckoutMain from "@/components/pages/CheckoutMain";
import JsonLd from "@/components/json-ld";
import { PAGE_SEO, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(PAGE_SEO.checkout);

export default function CheckoutPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd(PAGE_SEO.checkout)} />
      <CheckoutMain />
    </>
  );
}
