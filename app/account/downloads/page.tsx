import type { Metadata } from "next";
import JsonLd from "@/components/json-ld";
import { PAGE_SEO, pageMetadata, webPageJsonLd } from "@/lib/seo";
import Breadcrumbs from "@/components/breadcrumbs";
import AccountDownloads from "@/components/account-panel";

export const metadata: Metadata = pageMetadata(PAGE_SEO.downloads);

export default function MyDownloadsPage() {
  return (
    <main>
      <JsonLd data={webPageJsonLd(PAGE_SEO.downloads)} />
      <section className="subhero">
        <div className="wrap">
          <p className="eyebrow">Marketplace Control Panel</p>
          <h1 className="text-4xl font-extrabold md:text-5xl">My Downloads</h1>
          <p className="mt-3 max-w-2xl text-blue-100">
            Your purchases, API keys and package downloads. Copy an API key,
            download its package ZIP, then upload the package in your TownHall
            admin, paste the key and choose Activate.
          </p>
        </div>
      </section>
      <Breadcrumbs
        items={[{ label: "Marketplace", href: "/" }, { label: "My Downloads" }]}
      />
      <section className="bg-[#f4f8fc] py-12">
        <div className="wrap">
          <AccountDownloads />
        </div>
      </section>
    </main>
  );
}
