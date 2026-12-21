import type { Metadata } from "next";
import AuthPage from "@/components/auth-pages";
import { featuredOgImage } from "@/lib/og";

export const metadata: Metadata = {
  title: "Join Now | TownHall Marketplace",
  description: "Create your TownHall Marketplace account to buy premium templates and plugins and sell your own work to TownHall organizations.",
  openGraph: { title: "Join Now | TownHall Marketplace", description: "Create your TownHall Marketplace account to buy premium templates and plugins and sell your own work to TownHall organizations.", images: [featuredOgImage] },
  twitter: { card: "summary_large_image", title: "Join Now | TownHall Marketplace", description: "Create your TownHall Marketplace account to buy premium templates and plugins and sell your own work to TownHall organizations.", images: [featuredOgImage.url] },
};

export default function Page() {
  return <AuthPage mode="register" />;
}
