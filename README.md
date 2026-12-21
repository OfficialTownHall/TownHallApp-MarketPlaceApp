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


## MySQL database & admin panel

The marketplace includes a Prisma/MySQL database (`prisma/schema.prisma`) seeded with all demo content: 54 templates/plugins, 9 vertical categories, authors/designers/developers, gallery images, FAQs, installation/documentation, 432 reviews, demo orders, cart/listing/Stripe/tax/seller settings.

```bash
cp .env.example .env   # set DATABASE_URL, ADMIN_PASSWORD, Stripe keys
npm install
npm run db:migrate
npm run db:seed
npm run build && npm start
```

Admin panel: `/admin` (TownHall-blue sidebar; Overview/Reports with Total Money graph (Statistic/Timeframe/Graph dropdowns), print + XLS, Templates, Plugins, Vertical Categories, Licenses, Orders, Cart Settings, Stripe, Tax, Users/Designers/Developers/Sellers, Listing settings (including Top Picks Count — how many products the client-side Top Picks section lists, in rows of 3)/General settings). Product editor covers title/description/about, featured image upload/URL, vertical, author, price/discount, version/upgrade/last-updated, 30-day guarantee, staff pick, what's-included checkboxes, requirements, gallery, FAQ, installation and documentation, plus a Download Template/Plugin button in each individual editor (downloads the optional Package Download URL file, or a generated ZIP package with manifest/README/installation/documentation/FAQ/license when no package URL is set; `downloadUrl` is stored in MySQL via migration `0003_product_download_url`). Reviews support approval/rejection.

Without `DATABASE_URL`/`ADMIN_PASSWORD`, `/admin` runs in clearly-labelled browser demo mode with the same seeded demo data (changes saved in localStorage). With MySQL configured, admin changes persist via Prisma. Stripe secrets stay in server env vars; checkout sessions are created at `/api/checkout/stripe` when `STRIPE_SECRET_KEY` is set, otherwise demo checkout remains.

## Customer login, register & forgot password

`/login`, `/register`, `/forgot-password` and `/reset-password` copy the TownHall app auth pages (standalone dashed-rule header/footer, form left, login hero right; the login hero play button opens the Marketplace explainer). Log In is in the primary nav and footer.

With MySQL configured (`npm run db:migrate` applies `0004_marketplace_auth`): registration creates a CUSTOMER account with an auto-generated username and signs the customer in; login accepts e-mail or username with remember-me (30 days, otherwise 1 day); passwords are scrypt-hashed; sessions and password-reset tokens are stored hashed, reset links are single-use and expire after 1 hour, and resetting revokes all sessions. Forgot-password always returns the same generic message. Reset e-mail is sent through the host `sendmail` binary from `MAIL_FROM` (default `support@townhall.software`); set `MARKETPLACE_URL` to the public origin used in reset links. The `/admin` panel keeps its separate `ADMIN_PASSWORD` sign-in.

Without `DATABASE_URL`, the auth pages run in clearly labelled browser demo mode: demo accounts are saved only in localStorage (PBKDF2-hashed passwords) and the forgot-password demo shows its reset link on screen because no e-mail can be sent from the browser.
