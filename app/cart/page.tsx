import type { Metadata } from "next";
import CartMain from "@/components/pages/CartMain";
import JsonLd from "@/components/json-ld";
import { PAGE_SEO, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(PAGE_SEO.cart);

export default function CartPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd(PAGE_SEO.cart)} />
      <CartMain />
    </>
  );
}
