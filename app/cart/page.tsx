import type { Metadata } from "next";
import { featuredOgImage } from "@/lib/og";
import CartMain from "@/components/pages/CartMain";

export const metadata: Metadata = {
  title: "Shopping Cart | TownHall Marketplace",
  description: "Review your TownHall Marketplace cart.",
  openGraph: { title: "Shopping Cart | TownHall Marketplace", description: "Review your TownHall Marketplace cart.", images: [featuredOgImage] },
  twitter: { card: "summary_large_image", title: "Shopping Cart | TownHall Marketplace", description: "Review your TownHall Marketplace cart.", images: [featuredOgImage.url] },
};

export default function CartPage() {
  return <CartMain />;
}
