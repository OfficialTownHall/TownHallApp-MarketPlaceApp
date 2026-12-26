import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteFooter, SiteHeader } from "@/components/chrome";
import MarketplaceClient from "@/components/marketplace-client";
import { homeOgImage } from "@/lib/og";

export const metadata: Metadata = {
  metadataBase: new URL("https://marketplace.townhall.software"),
  title: "TownHall Marketplace | Premium Templates & Plugins",
  description:
    "Premium templates and plugins for the TownHall app — cooperatives, non-profits, credit unions, HOAs, local governments, healthcare, education, technology and trade associations.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://marketplace.townhall.software/",
    siteName: "TownHall Marketplace",
    title: "TownHall Marketplace | Premium Templates & Plugins",
    description:
      "Premium templates and plugins for the TownHall app — cooperatives, non-profits, credit unions, HOAs, local governments, healthcare, education, technology and trade associations.",
    images: [homeOgImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "TownHall Marketplace | Premium Templates & Plugins",
    description:
      "Premium templates and plugins for the TownHall app — cooperatives, non-profits, credit unions, HOAs, local governments, healthcare, education, technology and trade associations.",
    images: [homeOgImage.url],
  },
  icons: { icon: "/assets/logo.svg" },
};

export const viewport: Viewport = { themeColor: "#0d1b2e" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Critical first-paint images, as in the static marketplace. */}
        <link rel="preload" as="image" href="/assets/hero-grid-background.png" fetchPriority="high" />
        <link rel="preload" as="image" href="/assets/hero-bg-2.jpg" fetchPriority="high" />
        <link rel="preload" as="image" href="/assets/app-logo.svg" fetchPriority="high" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
        <MarketplaceClient />
      </body>
    </html>
  );
}
