import type { Metadata } from "next";
import AuthPage from "@/components/auth-pages";
import { ogImage } from "@/lib/og";

export const metadata: Metadata = {
  title: "Log In | TownHall Marketplace",
  description: "Log in to your TownHall Marketplace account to buy premium templates and plugins, download your purchases, and manage your sales.",
  alternates: { canonical: "/login" },
  openGraph: { type: "website", siteName: "TownHall Marketplace", url: "https://marketplace.townhall.software/login", title: "Log In | TownHall Marketplace", description: "Log in to your TownHall Marketplace account to buy premium templates and plugins, download your purchases, and manage your sales.", images: [ogImage("login", "Log In — TownHall Marketplace")] },
  twitter: { card: "summary_large_image", title: "Log In | TownHall Marketplace", description: "Log in to your TownHall Marketplace account to buy premium templates and plugins, download your purchases, and manage your sales.", images: [ogImage("login", "Log In — TownHall Marketplace").url] },
};

export default function Page() {
  return <AuthPage mode="login" />;
}
