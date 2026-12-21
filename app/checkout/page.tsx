import type { Metadata } from "next";
import { featuredOgImage } from "@/lib/og";
import CheckoutMain from "@/components/pages/CheckoutMain";

export const metadata: Metadata = {
  title: "Checkout | TownHall Marketplace",
  description: "Complete your TownHall Marketplace purchase.",
  openGraph: { title: "Checkout | TownHall Marketplace", description: "Complete your TownHall Marketplace purchase.", images: [featuredOgImage] },
  twitter: { card: "summary_large_image", title: "Checkout | TownHall Marketplace", description: "Complete your TownHall Marketplace purchase.", images: [featuredOgImage.url] },
};

export default function CheckoutPage() {
  return <CheckoutMain />;
}
