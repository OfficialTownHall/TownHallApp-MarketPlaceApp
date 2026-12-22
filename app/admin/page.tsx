import type { Metadata } from "next";
import AdminApp from "@/components/admin-app";
import { ogImage } from "@/lib/og";

const title = "Marketplace Admin | TownHall";
const description = "TownHall Marketplace administration panel.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  alternates: { canonical: "/admin" },
  openGraph: { type: "website", siteName: "TownHall Marketplace", url: "https://marketplace.townhall.software/admin", title, description, images: [ogImage("admin", "Marketplace Admin — TownHall")] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage("admin", "Marketplace Admin — TownHall").url] },
};

export default function AdminPage() {
  return <AdminApp />;
}
