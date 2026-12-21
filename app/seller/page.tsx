import type { Metadata } from "next";
import SellerMain from "@/components/pages/SellerMain";

export const metadata: Metadata = {
  title: "Become a Seller | TownHall Marketplace",
  description:
    "Sign up to sell premium TownHall templates and plugins. Designers and developers keep 70% of every sale.",
  openGraph: {
    title: "Become a Seller | TownHall Marketplace",
    description:
      "Sign up to sell premium TownHall templates and plugins. Designers and developers keep 70% of every sale.",
    images: ["/assets/marketplace-hero.jpg"],
  },
};

export default function SellerPage() {
  return <SellerMain />;
}
