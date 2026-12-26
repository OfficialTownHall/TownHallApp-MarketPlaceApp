import type { Metadata } from "next";
import JsonLd from "@/components/json-ld";
import { PAGE_SEO, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(PAGE_SEO.notFound);

export default function NotFound() {
  return (
    <main>
      <JsonLd data={webPageJsonLd(PAGE_SEO.notFound)} />
      <section className="subhero">
        <div className="wrap">
          <p className="eyebrow">TownHall Marketplace</p>
          <h1>Page Not Found</h1>
          <p>The page you requested could not be found.</p>
          <p><a href="/">Return to the Marketplace</a></p>
        </div>
      </section>
    </main>
  );
}
