import type { Metadata } from "next";
import { ogImage } from "@/lib/og";
import CheckoutMain from "@/components/pages/CheckoutMain";

export const metadata: Metadata = {
  title: "Checkout | TownHall Marketplace",
  description: "Complete your TownHall Marketplace purchase.",
  alternates: { canonical: "/checkout" },
  openGraph: { type: "website", siteName: "TownHall Marketplace", url: "https://marketplace.townhall.software/checkout", title: "Checkout | TownHall Marketplace", description: "Complete your TownHall Marketplace purchase.", images: [ogImage("checkout", "Checkout — TownHall Marketplace")] },
  twitter: { card: "summary_large_image", title: "Checkout | TownHall Marketplace", description: "Complete your TownHall Marketplace purchase.", images: [ogImage("checkout", "Checkout — TownHall Marketplace").url] },
};

export default function CheckoutPage() {
  return <CheckoutMain />;
}
