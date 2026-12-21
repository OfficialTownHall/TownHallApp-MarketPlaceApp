import type { Metadata } from "next";
import AuthPage from "@/components/auth-pages";
import { featuredOgImage } from "@/lib/og";

export const metadata: Metadata = {
  title: "Set a New Password | TownHall Marketplace",
  description: "Choose a new password for your TownHall Marketplace account.",
  openGraph: { title: "Set a New Password | TownHall Marketplace", description: "Choose a new password for your TownHall Marketplace account.", images: [featuredOgImage] },
  twitter: { card: "summary_large_image", title: "Set a New Password | TownHall Marketplace", description: "Choose a new password for your TownHall Marketplace account.", images: [featuredOgImage.url] },
};

export default function Page() {
  return <AuthPage mode="reset" />;
}
