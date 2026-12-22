import type { Metadata } from "next";
import { ogImage } from "@/lib/og";

const title = "Page Not Found | TownHall Marketplace";
const description = "The TownHall Marketplace page you requested could not be found.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  alternates: { canonical: "/404" },
  openGraph: { type: "website", siteName: "TownHall Marketplace", url: "https://marketplace.townhall.software/404", title, description, images: [ogImage("not-found", "Page Not Found — TownHall Marketplace")] },
  twitter: { card: "summary_large_image", title, description, images: [ogImage("not-found", "Page Not Found — TownHall Marketplace").url] },
};

export default function NotFound() {
  return (
    <main>
      <section className="subhero">
        <div className="wrap">
          <p className="eyebrow">TownHall Marketplace</p>
          <h1>Page Not Found</h1>
          <p>The page you requested could not be found.</p>
          <p><a href="/">Return to the Marketplace</a></p>
        </div>
      </section>
    </main>
  );
}
