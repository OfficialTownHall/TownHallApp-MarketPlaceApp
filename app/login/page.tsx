import type { Metadata } from "next";
import AuthPage from "@/components/auth-pages";
import { featuredOgImage } from "@/lib/og";

export const metadata: Metadata = {
  title: "Log In | TownHall Marketplace",
  description: "Log in to your TownHall Marketplace account to buy premium templates and plugins, download your purchases, and manage your sales.",
  openGraph: { title: "Log In | TownHall Marketplace", description: "Log in to your TownHall Marketplace account to buy premium templates and plugins, download your purchases, and manage your sales.", images: [featuredOgImage] },
  twitter: { card: "summary_large_image", title: "Log In | TownHall Marketplace", description: "Log in to your TownHall Marketplace account to buy premium templates and plugins, download your purchases, and manage your sales.", images: [featuredOgImage.url] },
};

export default function Page() {
  return <AuthPage mode="login" />;
}
