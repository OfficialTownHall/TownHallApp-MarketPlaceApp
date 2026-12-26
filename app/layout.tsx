import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteFooter, SiteHeader } from "@/components/chrome";
import MarketplaceClient from "@/components/marketplace-client";
import JsonLd from "@/components/json-ld";
import { PAGE_SEO, pageMetadata, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL("https://marketplace.townhall.software"),
  ...pageMetadata(PAGE_SEO.home),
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
        <JsonLd data={websiteJsonLd} />
        <SiteHeader />
        {children}
        <SiteFooter />
        <MarketplaceClient />
      </body>
    </html>
  );
}
