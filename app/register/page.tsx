import type { Metadata } from "next";
import AuthPage from "@/components/auth-pages";
import { ogImage } from "@/lib/og";

export const metadata: Metadata = {
  title: "Join Now | TownHall Marketplace",
  description: "Create your TownHall Marketplace account to buy premium templates and plugins and sell your own templates and plugins to TownHall organizations.",
  alternates: { canonical: "/register" },
  openGraph: { type: "website", siteName: "TownHall Marketplace", url: "https://marketplace.townhall.software/register", title: "Join Now | TownHall Marketplace", description: "Create your TownHall Marketplace account to buy premium templates and plugins and sell your own templates and plugins to TownHall organizations.", images: [ogImage("register", "Join Now — TownHall Marketplace")] },
  twitter: { card: "summary_large_image", title: "Join Now | TownHall Marketplace", description: "Create your TownHall Marketplace account to buy premium templates and plugins and sell your own templates and plugins to TownHall organizations.", images: [ogImage("register", "Join Now — TownHall Marketplace").url] },
};

export default function Page() {
  return <AuthPage mode="register" />;
}
