# TownHall Marketplace — Next.js

Premium templates & plugins marketplace for the TownHall app, converted from the
static Tailwind CSS marketplace (OfficialTownHall/MarketplaceHTML) to
**Next.js (App Router) + React + TypeScript + Tailwind CSS v4**, preserving the
promotional TownHall website header/footer, design, copy and behavior exactly.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build (all pages statically generated)
npm start
```

Requires Node.js 18.18+.

## Routes

- `/` — hero with faded transitioning photos and the narrated Marketplace
  explainer video modal, top-bar search, Browse by Vertical dropdown
  (filters in place), Premium Templates / Premium Plugins tabs, Top Picks
  (8), and a section for each of the 9 business verticals
- `/shop` — full catalog with search / vertical / type filters and sorting;
  selecting a vertical puts its name in the page title
  (e.g. `/shop?vertical=healthcare`, `/shop?q=donor`, `/shop?type=Plugin`)
- `/products/<slug>` — 54 statically generated product detail pages
  (3 templates + 3 plugins per vertical) with white breadcrumbs, reviews
  slider (arrows, dots, auto-scroll), and Related Products
- `/cart` — shopping cart (browser-local, `localStorage`);
  discount code `TOWNHALL10` takes 10% off
- `/checkout` — **demo checkout**: customer details, billing address
  (street, apartment/suite, city, state/province, ZIP/postal code, country,
  optional phone), and payment; validates the form and shows an order
  confirmation with the billing address. No real payment is processed and
  card/address details never leave the browser.
- `/seller` — template & plugin seller sign-up (70% revenue share, how
  selling works, application form; demo — saves in the browser only)

Verticals: Cooperatives · Non-Profits · Credit Unions · Home Owner
Associations · Local Governments · Healthcare · Education · Technology ·
Trade Associations.

Product names, prices, ratings, reviews and sales counts are sample catalog
data to replace with real listings.

## Structure

- `app/` — App Router routes, root layout (header/footer, metadata/Open
  Graph), `globals.css` (Tailwind v4 + the marketplace design system)
- `components/chrome.tsx` — top bar, primary navigation, footer, and the
  promo-style Demo / Download / explainer-video modals
- `components/pages/` — page bodies converted verbatim from the static
  marketplace so the design is unchanged
- `components/product-card.tsx` — product card used by Related Products
- `components/marketplace-client.tsx` — all interactive behavior (cart,
  checkout validation, shop filters, dropdown/tabs, modals, review slider,
  lazy-image fade-in), re-initialized on every route change
- `lib/products.json` — the 54-product catalog; `lib/product-details.json` —
  per-product list price, 8 reviews and related products;
  `lib/products.ts` — typed accessors. Product pages are generated from
  this data (`generateStaticParams`), with Open Graph/Twitter metadata on every page
  (meta title + description) using the shared featured image
  `public/assets/marketplace-featured.jpg` (1200×630).
- `public/assets/` — images, product previews, explainer video
  (MP4 + captions + transcript), logos

Promo links in the header/footer point to https://townhall.software.
Demo/Download links open the promo-style modals in place.

## Deploy

Any Node host: `npm run build && npm start`, or deploy to Vercel/Netlify.
For marketplace.townhall.software, point the subdomain at the running
Next.js app (reverse proxy to the Node process).
