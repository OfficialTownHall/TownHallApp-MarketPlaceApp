import type { Metadata } from "next";
import AdminApp from "@/components/admin-app";
import JsonLd from "@/components/json-ld";
import { PAGE_SEO, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(PAGE_SEO.admin);

export default function AdminPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd(PAGE_SEO.admin)} />
      <AdminApp />
    </>
  );
}
