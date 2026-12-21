import type { Metadata } from "next";
import { ogImage } from "@/lib/og";
import CartMain from "@/components/pages/CartMain";

export const metadata: Metadata = {
  title: "Shopping Cart | TownHall Marketplace",
  description: "Review your TownHall Marketplace cart.",
  openGraph: { title: "Shopping Cart | TownHall Marketplace", description: "Review your TownHall Marketplace cart.", images: [ogImage("cart", "Shopping Cart — TownHall Marketplace")] },
  twitter: { card: "summary_large_image", title: "Shopping Cart | TownHall Marketplace", description: "Review your TownHall Marketplace cart.", images: [ogImage("cart", "Shopping Cart — TownHall Marketplace").url] },
};

export default function CartPage() {
  return <CartMain />;
}
