import type { Metadata } from "next";
import AdminApp from "@/components/admin-app";
import { featuredOgImage } from "@/lib/og";

const title = "Marketplace Admin | TownHall";
const description = "TownHall Marketplace administration panel.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { title, description, images: [featuredOgImage] },
  twitter: { card: "summary_large_image", title, description, images: [featuredOgImage.url] },
};

export default function AdminPage() {
  return <AdminApp />;
}
