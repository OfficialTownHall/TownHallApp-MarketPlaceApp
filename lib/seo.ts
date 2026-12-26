import type { Metadata } from "next";
import { ogImage } from "@/lib/og";

// One SEO copy set for every TownHall Marketplace surface. The demo
// (client/src/App.tsx PAGE_META + applyPageMeta) and the static build
// (townhall-marketplace-static-build/build-static.py page_specs) carry the
// identical titles/descriptions and the same product/shop formulas, so a
// page reads the same in search results and shares wherever it is opened.
// Canonical/OG URLs always point at the production Marketplace domain.

export const SITE_URL = "https://marketplace.townhall.software";
export const SITE_NAME = "TownHall Marketplace";

export interface PageSeo {
  title: string;
  description: string;
  path: string;
  ogSlug: string;
  noindex?: boolean;
}

export const PAGE_SEO = {
  home: {
    title: "TownHall Marketplace — Premium Templates & Plugins",
    description:
      "Premium templates and plugins for your TownHall — 45 templates and 45 plugins for cooperatives, nonprofits, credit unions, HOAs, cities, schools and associations.",
    path: "/",
    ogSlug: "home",
  },
  shop: {
    title: "Shop Premium Templates & Plugins | TownHall Marketplace",
    description:
      "Shop 90 premium TownHall templates and plugins — 45 templates and 45 plugins across 9 verticals, each ready to install in your own TownHall admin panel.",
    path: "/shop",
    ogSlug: "shop",
  },
  cart: {
    title: "Shopping Cart | TownHall Marketplace",
    description:
      "Review the premium TownHall templates and plugins in your cart, then check out to get your API keys and package downloads.",
    path: "/cart",
    ogSlug: "cart",
    noindex: true,
  },
  checkout: {
    title: "Checkout | TownHall Marketplace",
    description:
      "Complete your TownHall Marketplace order for premium templates and plugins, covered by a 30-day money-back guarantee.",
    path: "/checkout",
    ogSlug: "checkout",
    noindex: true,
  },
  confirmation: {
    title: "Order Confirmation | TownHall Marketplace",
    description:
      "Your Marketplace order is confirmed. Copy your API key and download your package from My Downloads.",
    path: "/checkout/confirmation",
    ogSlug: "checkout-confirmation",
    noindex: true,
  },
  seller: {
    title: "Become a Seller | TownHall Marketplace",
    description:
      "Build and sell TownHall templates and plugins to member organizations everywhere — designers and developers keep 70% of every Marketplace sale.",
    path: "/seller",
    ogSlug: "seller",
  },
  login: {
    title: "Log In | TownHall Marketplace",
    description:
      "Log in to the TownHall Marketplace to buy premium templates and plugins, download your purchases and API keys, and manage your sales.",
    path: "/login",
    ogSlug: "login",
  },
  register: {
    title: "Join Now | TownHall Marketplace",
    description:
      "Join the TownHall Marketplace to buy premium templates and plugins, download your purchases, and sell your own to TownHall organizations everywhere.",
    path: "/register",
    ogSlug: "register",
  },
  forgot: {
    title: "Forgot Password | TownHall Marketplace",
    description:
      "Reset your TownHall Marketplace password — we will e-mail you a secure link to choose a new password; the link expires after 1 hour.",
    path: "/forgot-password",
    ogSlug: "forgot-password",
    noindex: true,
  },
  reset: {
    title: "Reset Password | TownHall Marketplace",
    description:
      "Choose a new password for your TownHall Marketplace account using the secure reset link sent to your e-mail address.",
    path: "/reset-password",
    ogSlug: "reset-password",
    noindex: true,
  },
  account: {
    title: "User Settings — My API Keys | TownHall Marketplace",
    description:
      "Your TownHall Marketplace user settings: purchased templates and plugins, their API keys, and package downloads saved at purchase.",
    path: "/account/downloads",
    ogSlug: "account",
    noindex: true,
  },
  downloads: {
    title: "My Downloads | TownHall Marketplace",
    description:
      "Your Marketplace purchases: copy your API key, download the package ZIP, and install it in your TownHall admin.",
    path: "/account/downloads",
    ogSlug: "my-downloads",
    noindex: true,
  },
  documentation: {
    title: "Documentation | TownHall Marketplace",
    description:
      "How the TownHall Marketplace works: buying, API keys, purchase and installation instructions, video tutorials, and the Template & Plugin API.",
    path: "/documentation",
    ogSlug: "documentation",
  },
  admin: {
    title: "Admin Panel | TownHall Marketplace",
    description:
      "TownHall Marketplace administration: products, reviews, users, orders, purchases, API keys and settings.",
    path: "/admin",
    ogSlug: "admin",
    noindex: true,
  },
  notFound: {
    title: "Page Not Found | TownHall Marketplace",
    description:
      "That TownHall Marketplace page could not be found — browse 90 premium templates and plugins or return to the Marketplace home page.",
    path: "/404",
    ogSlug: "not-found",
    noindex: true,
  },
} as const satisfies Record<string, PageSeo>;

// Unique, relevant product description: the product's own tagline plus its
// type, vertical and price. Suffix shrinks (then the tagline trims at a word
// boundary) so every description lands at or under 160 characters.
export function productDescription(p: {
  tagline: string;
  type: string;
  vertical_name: string;
  price: number;
}): string {
  const tagline = p.tagline.trim();
  const type = p.type.toLowerCase();
  const suffixes = [
    ` Premium TownHall ${type} for ${p.vertical_name} — $${p.price}, installs in your admin with your API key.`,
    ` TownHall ${type} for ${p.vertical_name} — $${p.price}, installs in your admin.`,
    ` $${p.price} · TownHall ${type} for ${p.vertical_name}.`,
  ];
  for (const suffix of suffixes) {
    if (tagline.length + suffix.length <= 160) return tagline + suffix;
  }
  const suffix = suffixes[1];
  const room = 160 - suffix.length;
  const trimmed = tagline.slice(0, room).replace(/\s+\S*$/, "").replace(/[,;:]+$/, "");
  return `${trimmed}…${suffix}`;
}

export function productTitle(name: string): string {
  return `${name} | TownHall Marketplace`;
}

// Shop metadata follows the vertical/type filter (30 variants), matching the
// static shop-<vertical>-<type>.html pages and the demo shop view.
export function shopSeo(
  verticalName?: string,
  verticalSlug?: string,
  kind?: "Template" | "Plugin",
): PageSeo {
  const label = kind ? `${kind}s` : "Templates & Plugins";
  const params = new URLSearchParams();
  if (verticalSlug) params.set("vertical", verticalSlug);
  if (kind) params.set("type", kind);
  const query = params.toString();
  const ogSlug = `shop${verticalSlug ? `-${verticalSlug}` : ""}${kind ? `-${kind.toLowerCase()}s` : ""}`;
  if (verticalName && kind) {
    return {
      title: `${verticalName} ${label} | TownHall Marketplace`,
      description: `Shop 5 premium TownHall ${label.toLowerCase()} for ${verticalName} — buy in the Marketplace, download the package, and install it in your own TownHall admin panel.`,
      path: `/shop?${query}`,
      ogSlug,
    };
  }
  if (verticalName) {
    return {
      title: `${verticalName} ${label} | TownHall Marketplace`,
      description: `Shop 10 premium TownHall templates and plugins for ${verticalName} — 5 templates and 5 plugins, ready to install in your own TownHall admin panel.`,
      path: `/shop?${query}`,
      ogSlug,
    };
  }
  if (kind) {
    return {
      title: `Premium ${label} | TownHall Marketplace`,
      description: `Shop 45 premium TownHall ${label.toLowerCase()} across 9 verticals — cooperatives, nonprofits, credit unions, HOAs, local governments, healthcare, education and more.`,
      path: `/shop?${query}`,
      ogSlug,
    };
  }
  return { ...PAGE_SEO.shop };
}

// Full metadata for a page: title/description, canonical, Open Graph and
// Twitter/X all carry the same values and the page's own 1200x630 image.
export function pageMetadata(seo: PageSeo, _ogType: "website" | "product" = "website"): Metadata {
  const image = ogImage(seo.ogSlug, seo.title);
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.path },
    ...(seo.noindex ? { robots: { index: false, follow: false } } : {}),
    // Next rejects og:type "product" at runtime ("Invalid OpenGraph
    // type", which broke product-page rendering/meta entirely), so the
    // server-rendered type stays "website"; demo/static product pages
    // still emit og:type product in their own markup.
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: `${SITE_URL}${seo.path === "/" ? "/" : seo.path}`,
      title: seo.title,
      description: seo.description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [image.url],
    },
  };
}

export function webPageJsonLd(seo: PageSeo) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: seo.title,
    description: seo.description,
    url: `${SITE_URL}${seo.path === "/" ? "/" : seo.path}`,
    image: ogImage(seo.ogSlug, seo.title).url,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}/` },
  };
}

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  description: PAGE_SEO.home.description,
  url: `${SITE_URL}/`,
  image: ogImage("home", PAGE_SEO.home.title).url,
  publisher: {
    "@type": "Organization",
    name: "TownHall",
    url: "https://townhall.software",
    logo: `${SITE_URL}/assets/logo.svg`,
  },
};
