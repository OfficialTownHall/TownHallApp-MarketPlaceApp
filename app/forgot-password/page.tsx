import type { Metadata } from "next";
import AuthPage from "@/components/auth-pages";
import { ogImage } from "@/lib/og";

export const metadata: Metadata = {
  title: "Forgot Password | TownHall Marketplace",
  description: "Reset your TownHall Marketplace password. We will e-mail you a link to choose a new password; the link expires after 1 hour.",
  alternates: { canonical: "/forgot-password" },
  openGraph: { type: "website", siteName: "TownHall Marketplace", url: "https://marketplace.townhall.software/forgot-password", title: "Forgot Password | TownHall Marketplace", description: "Reset your TownHall Marketplace password. We will e-mail you a link to choose a new password; the link expires after 1 hour.", images: [ogImage("forgot-password", "Forgot Password — TownHall Marketplace")] },
  twitter: { card: "summary_large_image", title: "Forgot Password | TownHall Marketplace", description: "Reset your TownHall Marketplace password. We will e-mail you a link to choose a new password; the link expires after 1 hour.", images: [ogImage("forgot-password", "Forgot Password — TownHall Marketplace").url] },
};

export default function Page() {
  return <AuthPage mode="forgot" />;
}
