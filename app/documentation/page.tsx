import type { Metadata } from "next";
import DocumentationMain from "@/components/documentation";
import JsonLd from "@/components/json-ld";
import { PAGE_SEO, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(PAGE_SEO.documentation);

export default function DocumentationPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd(PAGE_SEO.documentation)} />
      <DocumentationMain />
    </>
  );
}
