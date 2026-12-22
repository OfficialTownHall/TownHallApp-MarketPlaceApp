import type { Metadata } from "next";
import AuthPage from "@/components/auth-pages";
import { ogImage } from "@/lib/og";

export const metadata: Metadata = {
  title: "Set a New Password | TownHall Marketplace",
  description: "Choose a new password for your TownHall Marketplace account.",
  alternates: { canonical: "/reset-password" },
  openGraph: { type: "website", siteName: "TownHall Marketplace", url: "https://marketplace.townhall.software/reset-password", title: "Set a New Password | TownHall Marketplace", description: "Choose a new password for your TownHall Marketplace account.", images: [ogImage("reset-password", "Set a New Password — TownHall Marketplace")] },
  twitter: { card: "summary_large_image", title: "Set a New Password | TownHall Marketplace", description: "Choose a new password for your TownHall Marketplace account.", images: [ogImage("reset-password", "Set a New Password — TownHall Marketplace").url] },
};

export default function Page() {
  return <AuthPage mode="reset" />;
}
