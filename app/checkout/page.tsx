import type { Metadata } from "next";
import CheckoutMain from "@/components/pages/CheckoutMain";

export const metadata: Metadata = {
  title: "Checkout | TownHall Marketplace",
  description: "Complete your TownHall Marketplace purchase.",
};

export default function CheckoutPage() {
  return <CheckoutMain />;
}
