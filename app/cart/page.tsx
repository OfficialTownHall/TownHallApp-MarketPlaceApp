import type { Metadata } from "next";
import CartMain from "@/components/pages/CartMain";

export const metadata: Metadata = {
  title: "Shopping Cart | TownHall Marketplace",
  description: "Review your TownHall Marketplace cart.",
};

export default function CartPage() {
  return <CartMain />;
}
