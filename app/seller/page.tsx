import type { Metadata } from "next";
import SellerMain from "@/components/pages/SellerMain";
import { ogImage } from "@/lib/og";

export const metadata: Metadata = {
  title: "Become a Seller | TownHall Marketplace",
  description:
    "Sign up to sell premium TownHall templates and plugins. Designers and developers keep 70% of every sale.",
  alternates: { canonical: "/seller" },
  openGraph: {
    type: "website",
    siteName: "TownHall Marketplace",
    url: "https://marketplace.townhall.software/seller",
    title: "Become a Seller | TownHall Marketplace",
    description:
      "Sign up to sell premium TownHall templates and plugins. Designers and developers keep 70% of every sale.",
    images: [ogImage("seller", "Become a Seller — TownHall Marketplace")],
  },
  twitter: {
    card: "summary_large_image",
    title: "Become a Seller | TownHall Marketplace",
    description:
      "Sign up to sell premium TownHall templates and plugins. Designers and developers keep 70% of every sale.",
    images: [ogImage("seller", "Become a Seller — TownHall Marketplace").url],
  },
};

export default function SellerPage() {
  return <SellerMain />;
}
