import type { Metadata } from "next";
import DocumentationMain from "@/components/documentation";
import JsonLd from "@/components/json-ld";
import { PAGE_SEO, pageMetadata, webPageJsonLd } from "@/lib/seo";

// Same documentation as /documentation (shown inside the account area):
// canonical points at the public page so the two never compete in search.
export const metadata: Metadata = {
  ...pageMetadata(PAGE_SEO.documentation),
  robots: { index: false, follow: false },
};

export default function AccountDocumentationPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd(PAGE_SEO.documentation)} />
      <DocumentationMain />
    </>
  );
}
