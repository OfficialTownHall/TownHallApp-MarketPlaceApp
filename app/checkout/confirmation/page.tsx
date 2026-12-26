import type { Metadata } from "next";
import JsonLd from "@/components/json-ld";
import { PAGE_SEO, pageMetadata, webPageJsonLd } from "@/lib/seo";
import Breadcrumbs from "@/components/breadcrumbs";
import CheckoutConfirmation from "@/components/checkout-confirmation";

export const metadata: Metadata = pageMetadata(PAGE_SEO.confirmation);

export default function ConfirmationPage() {
  return (
    <main>
      <JsonLd data={webPageJsonLd(PAGE_SEO.confirmation)} />
      <section className="subhero">
        <div className="wrap">
          <p className="eyebrow">Marketplace</p>
          <h1 className="text-4xl font-extrabold md:text-5xl">Order Confirmation</h1>
        </div>
      </section>
      <Breadcrumbs
        items={[
          { label: "Marketplace", href: "/" },
          { label: "Checkout", href: "/checkout" },
          { label: "Confirmation" },
        ]}
      />
      <section className="bg-[#f4f8fc] py-12">
        <div className="wrap">
          <CheckoutConfirmation />
        </div>
      </section>
    </main>
  );
}
