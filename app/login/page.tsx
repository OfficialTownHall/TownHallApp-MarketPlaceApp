import type { Metadata } from "next";
import AuthPage from "@/components/auth-pages";
import JsonLd from "@/components/json-ld";
import { PAGE_SEO, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(PAGE_SEO.login);

export default function Page() {
  return (
    <>
      <JsonLd data={webPageJsonLd(PAGE_SEO.login)} />
      <AuthPage mode="login" />
    </>
  );
}
