/**
 * Tutorial video library data for the Documentation page.
 * Generated from the shipped .txt transcripts + the docs-redesign manifest
 * (~/workspace/proactivity/2026-12-25-marketplace-docs-redesign/) so the
 * on-page transcripts match the caption/transcript files in
 * public/assets/videos/. Regenerate rather than hand-editing transcripts.
 */
export type DocumentationVideo = {
  slug: string;
  group: string;
  title: string;
  blurb: string;
  durationSeconds: number;
  transcript: string[];
  isNew: boolean;
};

export const VIDEO_GROUPS = [
  "Buyers",
  "Installers & TownHall Admins",
  "Sellers, Designers & Developers",
  "Marketplace Admin",
] as const;

export const DOCUMENTATION_VIDEOS: DocumentationVideo[] = [
  {
    "slug": "marketplace-how-it-works",
    "group": "Buyers",
    "title": "Marketplace: How It Works",
    "blurb": "How purchasing works: your API key is shown on screen to copy, the package ZIP downloads on its own, and My Downloads keeps both ready.",
    "durationSeconds": 76,
    "transcript": [
      "The TownHall Marketplace lives at marketplace.townhall.software. Your TownHall stays on your own domain, and the Marketplace is the central store for premium templates and plugins.",
      "Browse by your vertical, then choose Premium Templates or Premium Plugins. Open View Details to see screenshots, what is included, requirements, reviews, and the price before you buy.",
      "When you purchase, your personal API key is shown on screen for you to copy, and you download the template or plugin package ZIP on its own. That key is your official proof of purchase, tied to your order and buyer email.",
      "Your purchases are listed under My Downloads in the Marketplace, where you can copy each API key again and re-download its package ZIP whenever you need it.",
      "Designers and developers can also sell in the Marketplace and keep seventy percent of every sale. Buy once, upload the package in your own TownHall admin panel, paste in your copied key, and choose Activate to turn it on."
    ],
    "isNew": false
  },
  {
    "slug": "marketplace-install-template",
    "group": "Installers & TownHall Admins",
    "title": "Install a Marketplace Template",
    "blurb": "Purchase a template, copy the API key, download the package ZIP, then upload it in your TownHall admin under TEMPLATES, paste the key and Activate.",
    "durationSeconds": 62,
    "transcript": [
      "Start at marketplace.townhall.software and purchase your template. At the end of checkout, copy the API key shown on screen, then download the template package ZIP on its own.",
      "Now sign in to the admin panel of the TownHall installed on your own domain. In the sidebar, open the Templates section and choose Upload Template.",
      "Upload the ZIP file you downloaded from the Marketplace, then paste in the API key you copied at checkout.",
      "TownHall checks the key against the central Marketplace to verify the template was officially purchased. A key only activates the template it was issued for.",
      "Once verified, choose Activate to turn the template on. Need it again later? My Downloads in the Marketplace lets you copy your key and re-download the package."
    ],
    "isNew": false
  },
  {
    "slug": "marketplace-install-plugin",
    "group": "Installers & TownHall Admins",
    "title": "Install a Marketplace Plugin",
    "blurb": "Purchase a plugin, copy the API key, download the package ZIP, then upload it in your TownHall admin under PLUGINS, paste the key and Activate.",
    "durationSeconds": 63,
    "transcript": [
      "Start at marketplace.townhall.software and purchase your plugin. At the end of checkout, copy the API key shown on screen, then download the plugin package ZIP on its own.",
      "Now sign in to the admin panel of the TownHall installed on your own domain. In the sidebar, open the Plugins section and choose Upload Plugin.",
      "Upload the ZIP file you downloaded from the Marketplace, then paste in the API key you copied at checkout.",
      "TownHall checks the key against the central Marketplace to verify the plugin was officially purchased. A key only activates the plugin it was issued for.",
      "Once verified, choose Activate to turn the plugin on. Lost your download? My Downloads in the Marketplace lets you copy your key and re-download the package."
    ],
    "isNew": false
  },
  {
    "slug": "marketplace-build-template-plugin-api",
    "group": "Sellers, Designers & Developers",
    "title": "Build a Template or Plugin (Template & Plugin API)",
    "blurb": "Package layout, the product.json manifest, API-key verification, honest runtime limits, and sample packages to download.",
    "durationSeconds": 88,
    "transcript": [
      "Build a TownHall template or plugin with the Template and Plugin API. Your package is a ZIP file with one product dot json manifest.",
      "The manifest names your slug, whether it is a template or a plugin, your version, and the API version. The slug must match your Marketplace product, because the buyer API key is issued for that exact product and kind.",
      "Never put the API key inside the package. The buyer copies the key shown at checkout or in My Downloads, downloads the package ZIP on its own, uploads it in their TownHall admin, pastes the key, and chooses Activate.",
      "TownHall then verifies the key with the Marketplace. A template key cannot activate a plugin, one key activates one site, and test keys from sandbox purchases verify as test activations.",
      "Today, activation records the verified state and package code is never extracted or executed, so declare entrypoint and hooks for the future, but do not rely on them yet. Download the sample template and plugin packages from this page and test the full flow in sandbox mode."
    ],
    "isNew": false
  },
  {
    "slug": "marketplace-create-plugin",
    "group": "Sellers, Designers & Developers",
    "title": "How to Create a Plugin",
    "blurb": "Plan a declarative plugin, write product.json and plugin.json, zip it with no API key inside, test activation with a TEST key, and submit it to sell.",
    "durationSeconds": 101,
    "transcript": [
      "How to Create a Plugin. Build it, package it, test it, and sell it on the TownHall Marketplace.",
      "Plan your plugin. Decide the one job your plugin does, the records it keeps, and the settings an admin can change. Plugins are declarative: fields, settings and sample records, not uploaded code.",
      "Create the package folder. Make a folder named with your slug, for example my-plugin. Inside it put product.json, plugin.json, README.md, INSTALLATION.md, DOCUMENTATION.md and LICENSE.txt.",
      "Write product.json. Set slug, kind to plugin, name, version 1.0.0, apiVersion 1.0, author, category and a short description. The slug must match your Marketplace product exactly.",
      "Write plugin.json. Define purpose, recordLabel, fields with key, label, type and required, settings with defaults, and sampleData records so buyers see it working immediately.",
      "Zip and test. Zip the folder as my-plugin-1.0.0.zip. Never put an API key inside. Upload it in TownHall admin under PLUGINS, paste a test API key, and choose Activate.",
      "Submit and sell. Submit the package, screenshots, description, price and vertical for Marketplace review. You keep seventy percent of every sale, and buyers activate with their copied API key."
],
    "isNew": true
  },
  {
    "slug": "marketplace-create-template",
    "group": "Sellers, Designers & Developers",
    "title": "How to Create a Template",
    "blurb": "Design a modern six-page template, write product.json and template.json, zip it with no API key inside, test activation, and submit it to sell.",
    "durationSeconds": 105,
    "transcript": [
      "How to Create a Template. Build it, package it, test it, and sell it on the TownHall Marketplace.",
      "Design your template. Choose a distinct layout, palette and typography for your vertical. Keep the primary navigation: Home, TownHall, Blog, Meetings, Forums and Projects. Avoid pink; make every color scheme unique.",
      "Build the six pages. Create index, townhall, blog, meetings, forums and projects pages, with assets for style, script and photos. Make it fully responsive, accessible, and dependency free.",
      "Write product.json. In your slug folder, set slug, kind to template, name, version 1.0.0, apiVersion 1.0, author, category, description, entrypoint index.html, design and palette.",
      "Write template.json. Declare palette, layout, typography, sections, settings and navigation so TownHall can apply your design to the public site while the admin panel stays blue.",
      "Zip and test. Add README, INSTALLATION, DOCUMENTATION, FAQ and LICENSE files, then zip as my-template-1.0.0.zip. Never include an API key. Upload under TEMPLATES, paste a test key, and Activate.",
      "Submit and sell. Submit screenshots, a demo, description, price and vertical for Marketplace review. You keep seventy percent of every sale, and only one template is active at a time."
],
    "isNew": true
  },
  {
    "slug": "marketplace-admin-download",
    "group": "Marketplace Admin",
    "title": "Admin Download: Template & Plugin Packages",
    "blurb": "Download any package ZIP from Marketplace Admin — no purchase, no order and no API key issued or included. Customers still buy through checkout for their key.",
    "durationSeconds": 63,
    "transcript": [
      "Admin Download: Template & Plugin Packages. Download any package from Marketplace Admin — no purchase, no API key.",
      "Where it is. In Marketplace Admin, open Templates or Plugins. Every product row — and every product editor — has an Admin Download button.",
      "What it downloads. Admin Download gives you the template or plugin package ZIP on its own, from the Package Download URL when one is set, or generated from the editor.",
      "No order, no key. No order is created and no API key is issued or included in the ZIP. There is never an API-KEY.txt inside the package.",
      "Customers still buy. Customers buy through checkout to get their API key on screen and in My Downloads, then upload the ZIP in their TownHall admin and Activate.",
      "Admin only. Admin Download is never offered on the storefront or product pages. It is for the signed-in Marketplace admin only."
    ],
    "isNew": false
  },
  {
    "slug": "marketplace-stripe-sandbox",
    "group": "Marketplace Admin",
    "title": "Stripe Test / Sandbox Mode",
    "blurb": "Test purchases end to end with the Stripe test card: TEST orders and TEST API keys, excluded from revenue, with secrets only in server environment variables.",
    "durationSeconds": 71,
    "transcript": [
      "Stripe Test / Sandbox Mode. Test purchases end to end with no real order or charge.",
      "Turn it on. In Marketplace Admin, open Commerce, then Stripe Configuration. Enable Stripe Checkout and turn on Stripe Test / Sandbox mode.",
      "Secrets stay on the server. Secret and webhook keys live only in server environment variables — never in the database, browser, ZIP or admin form. The admin shows configured status only.",
      "Test checkout. Checkout shows a TEST / SANDBOX banner. Pay with the Stripe test card 4242 4242 4242 4242, any future expiry and any CVC.",
      "TEST keys. The confirmation, order, API key and My Downloads entry are all marked TEST. Test orders are excluded from revenue and do not increment sales.",
      "Go live. Turn sandbox off only when live keys are set on the host. Use Test Connection in Stripe Configuration to verify the server key first."
    ],
    "isNew": false
  },
  {
    "slug": "marketplace-featured-video-upload",
    "group": "Marketplace Admin",
    "title": "Upload a Featured Video",
    "blurb": "In a product editor, upload an MP4/WebM featured video (with optional poster) to replace the default explainer, preview it, replace it, or remove it to restore the default.",
    "durationSeconds": 64,
    "transcript": [
      "Upload a Featured Video. Replace a product's default explainer video from the product editor.",
      "Open the editor. In Marketplace Admin, open Templates or Plugins and choose Edit. The Featured Video section sits under the featured image.",
      "Upload or link. Upload an MP4 or WebM up to 100 MB and 10 minutes, or paste a featured video URL. Type, size and duration are checked before saving.",
      "Poster. The featured image is the video poster by default. Upload a separate poster image if you want a different still frame.",
      "Preview, replace, remove. Preview the video in the editor, replace it with a new upload, or remove it to return the product page to the default explainer video.",
      "Save to publish. Save the product and the uploaded video plays behind the play button on the product page. In demo admin it is saved in that browser only."
    ],
    "isNew": false
  },
  {
    "slug": "marketplace-review-moderation",
    "group": "Marketplace Admin",
    "title": "Write a Review & Moderation",
    "blurb": "Plugin-page reviews are submitted for moderation and wait PENDING in the admin Reviews queue — nothing publishes instantly, and sample reviews stay labelled.",
    "durationSeconds": 59,
    "transcript": [
      "Write a Review & Moderation. Customer reviews wait for approval — nothing publishes instantly.",
      "Write a Review. On a plugin page, choose Write a Review. Pick a star rating and add your name, role or organization, a title and your review.",
      "Submitted for moderation. Submitting sends the review to moderation. It does not appear on the product page right away.",
      "Admin Reviews queue. In Marketplace Admin, open Template Reviews or Plugin Reviews. New submissions wait there with PENDING status.",
      "Approve or reject. Approve a genuine review to publish it, reject it to keep it off the page, or delete it. Sample reviews are labelled TEMPORARY SAMPLE.",
      "Sample reviews. Plugin pages show clearly labelled temporary sample reviews until genuine approved customer reviews replace them."
    ],
    "isNew": false
  },
  {
    "slug": "marketplace-my-downloads",
    "group": "Buyers",
    "title": "My Downloads: Keys & Packages",
    "blurb": "Find every purchase in My Downloads, copy your API key again, and re-download the package ZIP on its own.",
    "durationSeconds": 69,
    "transcript": [
      "Where it is. Sign in to the Marketplace and open My Downloads. Every template and plugin you purchased is listed there with its API key and package.",
      "Copy your API key. Choose Copy next to the API key whenever you need it. The key is shown on screen to copy — it is never inside the downloaded ZIP, and there is no key file to lose.",
      "Re-download the package. Choose Download to get the package ZIP on its own, any time — for a reinstall, an update, or a new server. Upload it in your TownHall admin, paste the key, and Activate.",
      "Guest checkout. Checked out as a guest? Register later with the same e-mail address you used at checkout and your purchases appear in My Downloads automatically.",
      "Good to know. Each key activates the one template or plugin it was issued for, on one TownHall site. TEST keys from sandbox purchases are labelled TEST and involve no real charge."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-troubleshooting-activation",
    "group": "Installers & TownHall Admins",
    "title": "Troubleshooting Activation",
    "blurb": "Fix the common Activate errors: wrong product or kind, key already used on another site, revoked or refunded keys, and verification outages.",
    "durationSeconds": 85,
    "transcript": [
      "Read the error first. When activation fails, TownHall shows the Marketplace's reason. Read it before retrying — most errors name the exact problem, such as the wrong product or a refunded purchase.",
      "Wrong product or kind. A key only activates the exact template or plugin it was issued for. A template key cannot activate a plugin. Check you uploaded under TEMPLATES for a template and PLUGINS for a plugin, and pasted that product's key with no extra spaces.",
      "Already activated elsewhere. One API key activates one TownHall site. If it was activated on another site, buy another copy for this site, or deactivate it on the old site first and paste the key here again to re-verify.",
      "Revoked, refunded or TEST. A revoked or refunded purchase no longer verifies — contact the Marketplace about the order. A TEST key only comes from a Stripe Test or Sandbox purchase and activates as a test activation.",
      "Marketplace unreachable. If the Marketplace cannot be reached, activation waits — TownHall never activates without verification. Check your site can reach the internet, wait a few minutes, and choose Activate again."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-updates-deactivate-delete",
    "group": "Installers & TownHall Admins",
    "title": "Updates, Deactivate & Delete",
    "blurb": "Install a newer package version with the same API key, switch a template or plugin off with Deactivate, and remove it cleanly.",
    "durationSeconds": 80,
    "transcript": [
      "Get the update. When a new version is released, open My Downloads in the Marketplace and re-download the package ZIP. Your API key stays the same — updates are included for the license period shown on the product page.",
      "Upload the new version. In your TownHall admin, open TEMPLATES or PLUGINS and upload the newer ZIP. Uploading a newer package replaces the old one; then paste your API key and choose Activate again to verify.",
      "Deactivate. Deactivate switches the template or plugin off on your site. It is local to your TownHall: only a hashed copy of the key is kept, and nothing is deleted from your Marketplace account.",
      "Re-activate. To turn it back on, paste the full API key from My Downloads and choose Activate. TownHall re-verifies the key with the Marketplace every time, so a refunded or revoked key will not re-activate.",
      "Delete. Deleting removes the uploaded package from your TownHall. Your purchase and API key remain in My Downloads, so you can re-download, re-upload and Activate again later — on the same site the key was issued for."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-seller-submission-payouts",
    "group": "Sellers, Designers & Developers",
    "title": "Seller Submission & Payouts",
    "blurb": "Apply as a seller, submit a template or plugin for review, keep 70% of every sale, and understand how payouts are settled.",
    "durationSeconds": 80,
    "transcript": [
      "Apply to sell. Open Sell on the Marketplace and complete the seller sign-up: who you are, whether you build templates, plugins or both, and the vertical you serve. Every application is reviewed.",
      "Submit your product. Submit the package ZIP built with the Template and Plugin API, plus screenshots, a description, your price, and the vertical it serves. Never put an API key inside the package.",
      "Review and listing. TownHall checks quality, compatibility and licensing, then publishes your product page with ratings and reviews in front of member organizations already running TownHall.",
      "Keep seventy percent. You set the price and keep seventy percent of every sale; the Marketplace keeps thirty percent for the storefront, checkout, licensing and delivery. Licenses are single-site with one year of updates for buyers.",
      "Payouts. Seller Payouts in Marketplace Admin is the ledger from paid live orders only — test and demo orders are excluded. Payouts are settled monthly outside the Marketplace; no automated transfer is configured, so keep your payout details current and support your buyers."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-admin-orders-customers-coupons",
    "group": "Marketplace Admin",
    "title": "Admin: Orders, Customers & Coupons",
    "blurb": "Search and filter orders, check customers, and set the cart discount code and percent — with live, test and demo money kept separate.",
    "durationSeconds": 72,
    "transcript": [
      "Orders. In Marketplace Admin, open Commerce, then Orders. Search by order, customer, e-mail or product, and filter by mode, payment status and product type. Results are paged ten at a time.",
      "Money stays separated. Live revenue counts paid and fulfilled LIVE orders only. TEST orders from Stripe sandbox and DEMO orders are totalled separately and never inflate revenue or sales counts.",
      "API keys stay masked. Orders never show a full API key. To reveal one, use Purchases and API Keys — revealing is admin-only and is written to the audit log.",
      "Customers. Customers lists your buyers so you can match a person to their orders and purchases before answering a support question about a key or a download.",
      "Coupons. Coupons sets one discount code and percent for the cart. Save it, then place a test order in Stripe Test or Sandbox mode to confirm the discount applies before announcing the code."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-admin-categories-product-editor",
    "group": "Marketplace Admin",
    "title": "Admin: Categories & the Product Editor",
    "blurb": "Vertical categories, and every field that matters in the template and plugin editor — price split, media, package, status and FAQs.",
    "durationSeconds": 86,
    "transcript": [
      "Vertical categories. Catalog, then Vertical Categories, shows each vertical — cooperatives, non-profits, credit unions and the rest — with how many products it holds. Every product belongs to one vertical.",
      "Add or edit a product. Choose Add Template or Add Plugin, or Edit on a product row. Set the title, slug, type and vertical category first; the slug must match the package manifest, because buyer API keys are issued for that exact product.",
      "Price and the split. Set price, list price and any discount percent. The editor shows the developer's seventy percent and the Marketplace's thirty percent as you type, plus version, upgrade version and last-updated date.",
      "Media and content. Add the featured image — eight hundred by five hundred pixels recommended — gallery images, an optional featured video, what's included, requirements, installation instructions, documentation and FAQs.",
      "Package and status. Set a Package Download URL for the real ZIP, or leave it blank and Admin Download generates a package from the editor. Keep status DRAFT while you work, then PUBLISHED to list it, or ARCHIVED to retire it."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-admin-licenses-security-audit",
    "group": "Marketplace Admin",
    "title": "Admin: Licenses, Security & Audit Logs",
    "blurb": "Single-site license defaults, masked API keys with audited reveal and revoke, the verification endpoint, and the audit trail.",
    "durationSeconds": 90,
    "transcript": [
      "Product licenses. Catalog, then Product Licenses, holds the defaults: single-site license, one year of updates included, and an activation limit of one site per API key.",
      "Purchases and API keys. Commerce, then Purchases and API Keys, lists every purchase with its key masked. Keys are stored only as a hash plus an encrypted copy — never in plain text, and never inside a package ZIP.",
      "Reveal, revoke, restore. Reveal shows a key to a signed-in admin and writes an audit-log entry. Revoking stops the key verifying in TownHall; restoring re-enables it. Buyers copy their own key from My Downloads.",
      "Security and API. System, then Security and API, documents the verification endpoint TownHall calls on Activate. It is rate limited, keys are never logged, and responses are never cached. Admin sign-in is rate limited and admin actions require a same-origin request.",
      "Audit logs. Audit Logs is the trail of license events — issue, reveal, revoke, restore, refund, dispute and activation — with the product and detail, and never the API key itself. Check it first when a buyer reports an activation problem."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-admin-settings-tax",
    "group": "Marketplace Admin",
    "title": "Admin: Settings & Tax Options",
    "blurb": "General and seller settings, listing and cart settings, and tax rates — and why secrets never belong in these forms.",
    "durationSeconds": 83,
    "transcript": [
      "General and seller settings. System, then General Settings, holds the Marketplace's general and seller settings. Change one thing at a time and save, so you know which change caused any difference you see on the storefront.",
      "Listing and cart settings. Product Listing Settings controls how products are listed, and Shopping Cart Settings holds cart behaviour including the coupon code and percent. After changing either, view the storefront as a buyer would.",
      "Tax options. Commerce, then Tax Options, holds the tax settings and the rate table: each rate has a name, a region, a percent and an enabled switch. Add a rate, save the table, and confirm the checkout total.",
      "Test after every change. Place a Stripe Test or Sandbox order after changing settings or tax. TEST orders and TEST API keys are labelled, excluded from revenue, and involve no real charge.",
      "Secrets stay on the host. Stripe secret keys, webhook secrets and other credentials live only in server environment variables — never in these forms, the database, the browser or a ZIP. The admin shows configured status only."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-admin-refunds-disputes",
    "group": "Marketplace Admin",
    "title": "Admin: Refunds & Disputes",
    "blurb": "What happens to orders and API keys when Stripe reports a refund or a dispute, and what to check in Orders and Audit Logs.",
    "durationSeconds": 75,
    "transcript": [
      "Refunds start in Stripe. Issue the refund in Stripe. The signed webhook tells the Marketplace, the order is marked REFUNDED, and the purchase's API key stops verifying — a refunded key can no longer activate or re-activate.",
      "Disputes suspend licenses. When Stripe reports a dispute was created, the order's licenses are suspended while the dispute is open, so the key does not verify until the dispute is resolved.",
      "If you win the dispute. If the dispute closes in your favour and the order was not refunded, the licenses are restored automatically and the buyer's key verifies again on the same site.",
      "If you lose. A lost dispute follows the refund path: the order is treated as refunded and the API key stays invalid. The buyer would need a new purchase to activate again.",
      "Check the record. Confirm the result in Commerce, then Orders, for the order status, and in Audit Logs for the refund or dispute event. Then tell the buyer what changed — their My Downloads entry reflects the new state."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-buyers-purchase-checkout",
    "group": "Buyers",
    "title": "Buyers: Purchase & Checkout",
    "blurb": "Shop by vertical, check out, copy your API key, and download the package ZIP on its own.",
    "durationSeconds": 100,
    "transcript": [
      "Buyers: Purchase & Checkout. Shop by vertical, check out, copy your API key, and download the package ZIP on its own.",
      "Browse by vertical. Open the Marketplace and browse templates and plugins by your vertical: cooperatives, non-profits, credit unions, HOAs, local governments, healthcare, education, technology, or trade associations.",
      "Open the product page. Choose View Details to watch the explainer video, see screenshots and what is included, read the requirements and reviews, and check the price before you buy. Template pages also have a Demo button.",
      "Add to Cart or Buy Now. Choose Add to Cart to keep shopping, or Buy Now to go straight to checkout. Review your cart and any discount code before you pay.",
      "Check out. Check out with the e-mail address for your Marketplace account. Guest checkout works too: register later with the same e-mail and your purchases appear in My Downloads.",
      "Copy your API key. At the end of checkout, your personal API key is shown on screen. Copy it and keep it safe. It is never inside the downloaded package ZIP, and there is no key file to lose.",
      "Download and install. Download the package ZIP on its own, upload it in your own TownHall admin under TEMPLATES or PLUGINS, paste in your copied API key, and choose Activate. My Downloads keeps both ready any time."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-admin-overview",
    "group": "Marketplace Admin",
    "title": "Marketplace Admin: Overview",
    "blurb": "A tour of the Marketplace admin panel: catalog, commerce, people, system, and Documentation.",
    "durationSeconds": 106,
    "transcript": [
      "Marketplace Admin: Overview. A tour of the Marketplace admin panel: catalog, commerce, people, system, and Documentation.",
      "Sign in to Marketplace Admin. Marketplace Admin manages the central store at marketplace.townhall.software. Documentation in the admin sidebar opens the same guides and video tutorials as the public Docs page.",
      "Overview and reports. Overview shows catalog, orders, customers and revenue at a glance. Live revenue counts paid live orders only; test and demo orders are kept separate.",
      "Catalog. Templates and Plugins list every product, with Add, Edit, Admin Download, reviews, vertical categories and product licenses. The editor holds price, the seventy thirty split, media, package, status and FAQs.",
      "Commerce. Commerce holds orders, purchases and API keys, customers, coupons, seller payouts, cart settings, Stripe configuration and tax options. API keys stay masked, and revealing one is audited.",
      "People and permissions. People holds user management plus designers, developers and sellers, each with role, store name, active switch and permissions. Give each person only the permissions their job needs.",
      "System and security. System holds product listing settings, Security and API, audit logs, and general and seller settings. Secrets live only in server environment variables, never in admin forms, the database, or a ZIP."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-product-explainer-videos",
    "group": "Buyers",
    "title": "Product Explainer Videos",
    "blurb": "Every template and plugin page has an explainer video behind the play button on its featured image.",
    "durationSeconds": 93,
    "transcript": [
      "Product Explainer Videos. Every template and plugin page has an explainer video behind the play button on its featured image.",
      "Ninety product videos. Every one of the forty-five premium templates and forty-five premium plugins has its own explainer video on its product page, with captions and a readable transcript.",
      "Press play on the featured image. Open any template or plugin and choose the play button on its featured image. The video opens in a TownHall style modal with Fullscreen beside Close.",
      "Template videos show the design. Template explainer videos show the actual modern website design: its home page, TownHall page, unique architecture, and mobile layout, so you can see exactly what you are buying.",
      "Plugin videos show the workflow. Plugin explainer videos walk through what the plugin does, its records and settings, and how it helps your members and administrators day to day.",
      "Captions and transcripts. Turn captions on in the player, or read the transcript under the video instead of watching. Close the modal and the video pauses.",
      "Watch before you buy. Use the Product Explainer Videos section of the Docs page to jump to any product, watch its video, then check screenshots, reviews, requirements and price before checkout."
    ],
    "isNew": true
  },
  {
    "slug": "marketplace-documentation-faq",
    "group": "Buyers",
    "title": "Documentation FAQ: API Keys & Activation",
    "blurb": "The questions buyers ask most: where the API key is, one key one site, guest checkout, updates, refunds, and TEST keys.",
    "durationSeconds": 102,
    "transcript": [
      "Documentation FAQ: API Keys & Activation. The questions buyers ask most: where the API key is, one key one site, guest checkout, updates, refunds, and TEST keys.",
      "Where is my API key?. Your API key is shown on screen to copy at checkout and again in My Downloads. It is never inside the downloaded package ZIP, and there is no API-KEY.txt to lose.",
      "One key, one product, one site. Each key activates the one template or plugin it was issued for, on one TownHall site. A template key cannot activate a plugin, and vice versa.",
      "Guest checkout. Checked out as a guest? Register with the same e-mail address you used at checkout and your purchases appear in My Downloads, ready to copy and re-download.",
      "Marketplace cannot be reached. TownHall only activates after the Marketplace verifies the purchase. If verification is unreachable, activation waits. Check internet access, wait a few minutes, and choose Activate again.",
      "TEST keys and updates. TEST keys come from Stripe Test or Sandbox purchases, with no real charge. For updates, re-download the newer ZIP from My Downloads, upload it, paste the same key, and Activate again.",
      "Refunds, disputes, and sellers. A refunded purchase key stops verifying, and a disputed license is suspended until the dispute closes. Sellers keep seventy percent of every sale, settled monthly from the payouts ledger."
    ],
    "isNew": true
  },
];
