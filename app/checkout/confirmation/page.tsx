import type { Metadata } from "next";
import Breadcrumbs from "@/components/breadcrumbs";
import CheckoutConfirmation from "@/components/checkout-confirmation";

export const metadata: Metadata = {
  title: "Order Confirmation | TownHall Marketplace",
  description: "Your Marketplace order is confirmed. Copy your API key and download your package from My Downloads.",
  alternates: { canonical: "/checkout/confirmation" },
  robots: { index: false, follow: false },
};

export default function ConfirmationPage() {
  return (
    <main>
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
