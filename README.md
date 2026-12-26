# TownHall Marketplace — Next.js

Repository: https://github.com/OfficialTownHall/TownHallApp-MarketPlaceApp
(the Marketplace administrative panel / Next.js marketplace app).

Premium templates & plugins marketplace for the TownHall app (90 products:
45 built templates + 45 plugins, 5 templates + 5 plugins per vertical),
converted from the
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
  (filters in place), All Products / Premium Templates / Premium Plugins tabs, Top Picks,
  and a section for each of the 9 business verticals
- `/shop` — full catalog with search / vertical / type filters and sorting;
  selecting a vertical puts its name in the page title
  (e.g. `/shop?vertical=healthcare`, `/shop?q=donor`, `/shop?type=Plugin`)
- `/products/<slug>` — 90 product detail pages (45 templates + 45 plugins)
  with white breadcrumbs and 3 Related Products (same type + vertical).
  Each template/plugin page has a play button on its featured image opening
  the explainer video modal (`/assets/videos/{templates,plugins}/<slug>.mp4`
  + `.vtt` captions + `.txt` transcript + `.jpg` poster; TownHall dl-head
  header, Full screen left of Close),
  a rotating temporary-sample-review carousel at the bottom (3 cards
  desktop / 1 phone, 3.5s auto-rotate, arrows/dots, pause on
  hover/focus/touch, reduced-motion respected), and a Write a Review
  modal whose submissions wait PENDING in the admin Reviews queue.
  Template pages also show a 4-image screenshot gallery (featured, home,
  TownHall petitions & voting, mobile) with captions/lightbox. A future
  admin/seller-added product keeps the same reviews carousel, full review
  list, Write a Review modal and plain featured image unless an admin
  uploads a featured video for it. Ratings/counts are recomputed from
  approved reviews on every surface; moderation recomputes stored values.
- `/cart` — shopping cart (browser-local, `localStorage`);
  discount code `TOWNHALL10` takes 10% off
- `/checkout` — checkout. Without `DATABASE_URL` it is a labelled **demo
  checkout** (no payment, no API key). With MySQL it creates a real order:
  Stripe Test / Sandbox mode issues TEST API keys with no real charge,
  live mode goes through Stripe Checkout (card data never touches this
  server). The confirmation shows the API key on screen to copy.
- `/account/downloads` — **My Downloads** client control panel: purchases,
  API key shown/copy, package ZIP download, activation status and install
  instructions. Guest purchases are claimed by signing in with the same
  e-mail used at checkout.
- `/account/documentation` (also `/documentation`) — purchase/install
  documentation with the How It Works / Install Template / Install Plugin
  tutorial videos (narration, captions, poster, transcript). Linked as
  **Documentation** from the client panel and **Documentation**
  (with icon) from the admin left navigation. It mixes the How
  Marketplace Works guide, purchase/install + API tutorial videos, and
  an index of the 90 template/plugin explainer videos.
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
- `lib/products.json` — the 90-product catalog (45 templates + 45 plugins);
  `lib/template-definitions.json` — normalized template definitions
  (about/features/FAQs/install/docs/layout/colors/provenance);
  `packages/templates/<slug>-1.0.0.zip` — the 45 real 18-file template
  packages, served only via authenticated Admin Download / purchase-gated
  My Downloads (never public, no API key inside);
  `lib/product-details.json` —
  per-product list price, 6–8 temporary sample reviews and related products;
  `lib/products.ts` — typed accessors. Product pages are generated from
  this data (`generateStaticParams`), with Open Graph/Twitter metadata on every page
  (meta title + description) using a unique 1200×630 featured image per page (`public/assets/og/`, generated by `scripts/generate-og-images.py`)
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

The marketplace includes a Prisma/MySQL database (`prisma/schema.prisma`) seeded with all demo content: 90 products (45 templates + 45 plugins), 9 vertical categories, authors/developers/designers, gallery images, FAQs, installation/documentation, 626 temporary sample reviews, demo orders, cart/listing/Stripe/tax/seller settings. Migration `0007_remove_vector_template_products` deletes the 27 removed vector-image template products from existing databases while preserving order/license history (order items keep a slug/title/type snapshot; `productId` is set NULL).

```bash
cp .env.example .env   # set DATABASE_URL, ADMIN_PASSWORD, Stripe keys
npm install
npm run db:migrate
npm run db:seed
npm run build && npm start
```

Admin panel: `/admin` (TownHall-blue sidebar; Overview/Reports with Total Money graph (Statistic/Timeframe/Graph dropdowns), print + XLS, Templates, Plugins, Vertical Categories, Licenses, Orders, Cart Settings, Stripe, Tax, Users/Designers/Developers/Sellers, Listing settings (including Top Picks Count — how many products the client-side Top Picks section lists, in rows of 3)/General settings). Product editor covers title/description/about, featured image upload/URL, featured video upload/URL with optional poster (MP4/WebM, ≤100 MB, ≤10 minutes; preview, replace, remove — an uploaded video overrides the default plugin explainer on the product page, removing it restores the default; files are stored in `MARKETPLACE_UPLOAD_DIR` or `public/uploads/videos` and served with Range support at `/api/uploads/videos/<file>`, URL saved in MySQL via migration `0006_featured_video_sample_reviews`; in demo/static admin the video is saved in that browser only, ≤4 MB), vertical, author, price/discount, version/upgrade/last-updated, 30-day guarantee, staff pick, what's-included checkboxes, requirements, gallery, FAQ, installation and documentation, plus an **Admin Download — no purchase / API key** button on every template/plugin row and in each editor (admin-authenticated `/api/admin/download/<slug>`; redirects to the optional Package Download URL, or generates a ZIP package with manifest/README/installation/documentation/license when no package URL is set; never linked from the storefront; `downloadUrl` is stored in MySQL via migration `0003_product_download_url`). Reviews support approval/rejection; the 45 templates and 45 plugins each carry 6–8 product-specific temporary sample reviews (626 total, mixed 4/5 stars, product rating/count recomputed from the approved reviews, `isSample` in MySQL, flagged sample/temporary in catalog/admin data and labelled "temporary sample reviews" on cards, product pages and admin — never presented as customer reviews) until genuine reviews replace them, and Write-a-Review submissions arrive PENDING in the same queue.

Without `DATABASE_URL`/`ADMIN_PASSWORD`, `/admin` runs in clearly-labelled browser demo mode with the same seeded demo data (changes saved in localStorage). With MySQL configured, admin changes persist via Prisma. Stripe: Admin → Commerce → Stripe Configuration has Enable Stripe Checkout, Test/Live mode, publishable key, server secret/webhook status (values hidden), and a Test Connection button that verifies `STRIPE_SECRET_KEY` against the Stripe Balance API. Secrets stay in server env vars only; checkout sessions are created at `/api/checkout/stripe` when the key is set and Stripe is enabled (mode must match the key), otherwise demo checkout remains.

## Customer login, register & forgot password

`/login`, `/register`, `/forgot-password` and `/reset-password` copy the TownHall app auth pages (standalone dashed-rule header/footer, form left, login hero right; the login hero play button opens the Marketplace explainer). Log In is in the primary nav and footer.

With MySQL configured (`npm run db:migrate` applies `0004_marketplace_auth`): registration creates a CUSTOMER account with an auto-generated username and signs the customer in; login accepts e-mail or username with remember-me (30 days, otherwise 1 day); passwords are scrypt-hashed; sessions and password-reset tokens are stored hashed, reset links are single-use and expire after 1 hour, and resetting revokes all sessions. Forgot-password always returns the same generic message. Reset e-mail is sent through the host `sendmail` binary from `MAIL_FROM` (default `support@townhall.software`); set `MARKETPLACE_URL` to the public origin used in reset links. The `/admin` panel keeps its separate `ADMIN_PASSWORD` sign-in.

Without `DATABASE_URL`, the auth pages run in clearly labelled browser demo mode: demo accounts are saved only in localStorage (PBKDF2-hashed passwords) and the forgot-password demo shows its reset link on screen because no e-mail can be sent from the browser.

## Licensing, API keys & Stripe Test / Sandbox mode

Traditional licensing only. Buying a premium template/plugin issues an
**API key** (`TH-TPL-…` / `TH-PLG-…`; sandbox purchases get
`TH-TPL-TEST-…` / `TH-PLG-TEST-…`), shown on screen at checkout and in
**My Downloads** (`/account/downloads`) for the buyer to copy. The
package ZIP downloads on its own — the API key is never inside a
downloaded file. In the TownHall installed on their own domain the
buyer opens **TEMPLATES** or **PLUGINS → Upload**, uploads the package
ZIP, pastes the API key and chooses **Activate**; TownHall verifies
with `POST {MARKETPLACE_API_URL}/api/licenses/verify`
`{apiKey, productSlug, kind, version, siteUrl}` →
`{valid:true, productSlug, kind, test}` or `{valid:false, error}`
(unreachable = do not activate). One API key per purchased unit, one
site per key (same-site re-verification is idempotent); TEST keys
verify with `test: true`.

Keys are stored only as a SHA-256 hash + last 4 + an AES-256-GCM
encrypted panel copy (`LICENSE_ENCRYPTION_KEY`, server env only,
required in production). Admin → **Purchases & API Keys** lists masked
keys with mode/status/activations, revoke/restore, and an admin-only
Reveal/Copy that writes an audit-log entry. Migration
`0005_licensing` adds `License`/`LicenseActivation`/audit tables, order
mode/Stripe ids and item quantity, and drops the old plaintext
`order_items.licenseKey` demo keys; seeded sample orders are labelled
`DEMO` mode with no licenses.

Stripe: admin **Stripe Test / Sandbox mode** toggle
(`settings.stripe.sandboxEnabled`) forces test mode — TEST orders and
TEST API keys, no real charge, through Stripe test Checkout when
`STRIPE_TEST_SECRET_KEY` is set or simulated locally with zero
payment-network requests when it is not. Live mode requires Stripe
enabled, `STRIPE_LIVE_SECRET_KEY` and `STRIPE_LIVE_WEBHOOK_SECRET`
(single-key `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` still work);
point the Stripe webhook at `/api/stripe/webhook`
(`checkout.session.completed`, `checkout.session.async_payment_succeeded`,
`charge.refunded`). Secrets are server-env only, never in the database
or browser; publishable keys must match `pk_test_`/`pk_live_`.
Fulfillment is idempotent (webhook + success-page retrieval).

Storefront sync: with `DATABASE_URL` configured, home/shop/product
pages and cart/checkout pricing read **published** products from MySQL
(admin edits show immediately); without it the bundled 90-product
sample catalog is used and labelled demo. Tests:
`npx tsx scripts/test-licensing.ts` (DB integration when
`TEST_DATABASE_URL` points at a migrated+seeded MySQL).

### Stripe go-live checklist (exact host entries)

No Stripe credential is stored in this repo, database, browser, ZIP or
admin form. Brian/host operator enters values only in the Marketplace
host environment, then restarts/redeploys:

```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DATABASE"
ADMIN_PASSWORD="choose-a-strong-admin-password"
ADMIN_SESSION_SECRET="generate-a-long-random-secret"
LICENSE_ENCRYPTION_KEY="64-hex-characters-from-openssl-rand-hex-32"
MARKETPLACE_URL="https://marketplace.townhall.software"
STRIPE_TEST_SECRET_KEY="sk_test_... (Stripe Dashboard test mode)"
STRIPE_TEST_PUBLISHABLE_KEY="pk_test_..."
STRIPE_TEST_WEBHOOK_SECRET="whsec_... (test webhook endpoint)"
STRIPE_LIVE_SECRET_KEY="sk_live_... (only when ready for live)"
STRIPE_LIVE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_LIVE_WEBHOOK_SECRET="whsec_... (live webhook endpoint)"
```

1. Run migrations and seed on the host MySQL database.
2. In Stripe Dashboard test mode, create webhook endpoint
   `https://marketplace.townhall.software/api/stripe/webhook` with
   `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`, `charge.refunded`,
   `charge.dispute.created`, `charge.dispute.closed`; copy its signing
   secret to `STRIPE_TEST_WEBHOOK_SECRET`.
3. Marketplace Admin → Commerce → Stripe Configuration: Enable Stripe
   Checkout ON, Stripe Test / Sandbox mode ON, publishable key
   `pk_test_…` (or leave blank if env publishable is set), Save, then
   Test Connection.
4. Sandbox purchase: cart → checkout → Continue to Stripe Test
   Checkout → Stripe test card `4242 4242 4242 4242`, any future
   expiry/CVC → success confirmation shows TEST API key; package ZIP
   and key are also in My Downloads. Cancel returns to cart unchanged.
   With no test secret key, Sandbox mode instead simulates locally and
   makes zero payment-network requests.
5. Live: add live secret/publishable/webhook env values above, create
   the same webhook in Stripe live mode, Admin Mode=Live, Sandbox OFF,
   Enable ON, Save, Test Connection. Live checkout is gated: it refuses
   to create a session unless enabled + live secret + live webhook
   secret are present. Webhook fulfillment is signed/idempotent and
   issues order/API keys; success-page retrieval is only a fallback.
