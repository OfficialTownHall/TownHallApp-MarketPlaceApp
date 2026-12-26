import Breadcrumbs from "@/components/breadcrumbs";
import CopyBlock from "@/components/copy-block";
import DocumentationSearch from "@/components/documentation-search";
import {
  DOCUMENTATION_VIDEOS,
  VIDEO_GROUPS,
  type DocumentationVideo,
} from "@/components/documentation-videos";
import { INSTALL_STEPS } from "@/lib/licensing";
import productsData from "@/lib/products.json";

/**
 * Marketplace Documentation — redesigned 2026-12-25 (Next.js staging first;
 * demo/static/TownHall sync after the template catalog integration).
 *
 * Information architecture: four audience paths (Buyers, Installers &
 * TownHall Admins, Sellers/Designers/Developers, Marketplace Admin), a
 * sticky contents + search bar, step flows, FAQ/troubleshooting, and a
 * grouped video library. Catalog counts are derived from products.json so
 * templates joining plugins never leave stale numbers in the copy.
 * The traditional licensing flow is unchanged everywhere: the API key is
 * shown on screen to copy (checkout + My Downloads), the package ZIP
 * downloads on its own, and the buyer uploads it in their own TownHall
 * admin, pastes the key and chooses Activate.
 */

type CatalogProduct = {
  slug: string;
  name: string;
  type: string;
  vertical_name: string;
};

const CATALOG = productsData as CatalogProduct[];
const PLUGINS = CATALOG.filter((product) => product.type === "Plugin");
const TEMPLATES = CATALOG.filter((product) => product.type === "Template");

const FEATURED_SLUGS = [
  "marketplace-install-template",
  "marketplace-install-plugin",
  "marketplace-build-template-plugin-api",
];

const AUDIENCES = [
  {
    id: "buyers",
    title: "Buyers",
    blurb: "Shop by vertical, check out, and keep your API keys and packages in My Downloads.",
    links: [
      ["Purchase, step by step", "#buyers"],
      ["My Downloads", "#video-marketplace-my-downloads"],
      ["How Marketplace Works", "#how-marketplace-works"],
    ],
  },
  {
    id: "installers",
    title: "Installers & TownHall Admins",
    blurb: "Upload the package ZIP in your own TownHall admin, paste your copied API key, and Activate.",
    links: [
      ["Install a template", "#featured-marketplace-install-template"],
      ["Install a plugin", "#featured-marketplace-install-plugin"],
      ["Troubleshooting activation", "#troubleshooting"],
    ],
  },
  {
    id: "sellers",
    title: "Sellers, Designers & Developers",
    blurb: "Build with the Template & Plugin API, submit for review, and keep 70% of every sale.",
    links: [
      ["How to create a plugin", "#create-plugin"],
      ["How to create a template", "#create-template"],
      ["Template & Plugin API", "#template-plugin-api"],
      ["Seller submission & payouts", "#video-marketplace-seller-submission-payouts"],
      ["Sell on the Marketplace", "/seller"],
    ],
  },
  {
    id: "marketplace-admin",
    title: "Marketplace Admin",
    blurb: "Catalog, commerce, people and system — orders, coupons, licenses, security, tax and audit logs.",
    links: [
      ["Admin guide map", "#marketplace-admin"],
      ["Refunds & disputes", "#video-marketplace-admin-refunds-disputes"],
      ["Stripe Test / Sandbox", "#video-marketplace-stripe-sandbox"],
    ],
  },
] as const;

const CONTENTS = [
  ["Start here", "#how-marketplace-works"],
  ["Featured tutorials", "#featured-tutorials"],
  ["Buyers", "#buyers"],
  ["Installers", "#installers"],
  ["Sellers & developers", "#sellers"],
  ["How to create a plugin", "#create-plugin"],
  ["How to create a template", "#create-template"],
  ["Template & Plugin API", "#template-plugin-api"],
  ["Marketplace Admin", "#marketplace-admin"],
  ["Video Tutorials", "#video-tutorials"],
  ["Product explainer videos", "#product-explainer-videos"],
  ["FAQ", "#faq"],
] as const;

const PACKAGE_LAYOUT = `my-template.zip
└── my-template/
    ├── product.json        (required manifest)
    ├── README.md
    ├── INSTALLATION.md
    ├── DOCUMENTATION.md
    ├── LICENSE.txt
    └── index.html          (your template/plugin files)`;

const MANIFEST_EXAMPLE = `{
  "slug": "my-template",
  "kind": "template",
  "name": "My Template",
  "apiVersion": "1.0",
  "version": "1.0.0",
  "author": "Your Studio",
  "description": "A premium template for TownHall communities.",
  "entrypoint": null,
  "hooks": { "onActivate": null, "onDeactivate": null }
}`;

const VERIFY_REQUEST = `POST https://marketplace.townhall.software/api/licenses/verify
Content-Type: application/json

{
  "apiKey": "TH-TPL-TEST-XXXX-XXXX-XXXX",
  "productSlug": "my-template",
  "kind": "template",
  "version": "1.0.0",
  "siteUrl": "https://members.example.org"
}`;

const VERIFY_RESPONSES = `200 OK — activated
{ "valid": true, "productSlug": "my-template", "kind": "template", "test": true }

200 OK — not activated (show the error to the buyer)
{ "valid": false, "error": "This API key is for a plugin, not a template. ..." }

429 — too many attempts; 503 — verification unavailable (do not activate)`;

function durationLabel(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes > 0 ? `${minutes}:${String(rest).padStart(2, "0")}` : `0:${String(rest).padStart(2, "0")}`;
}

function videoSrc(video: DocumentationVideo, ext: string) {
  const version = video.isNew ? "docs-20261225" : "intro-v7";
  return `/assets/videos/${video.slug}.${ext}?v=${version}`;
}

function VideoPlayer({ video, headingLevel = 3, id }: { video: DocumentationVideo; headingLevel?: 3 | 4; id?: string }) {
  const Heading = headingLevel === 3 ? "h3" : "h4";
  return (
    <article
      id={id ?? `video-${video.slug}`}
      className="flex min-w-0 scroll-mt-56 flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#eef6fd] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#155282]">
          {video.group}
        </span>
        <span className="rounded-full bg-[#0d1b2e] px-3 py-1 text-xs font-extrabold text-white">
          {durationLabel(video.durationSeconds)}
        </span>
        {video.isNew ? (
          <span className="rounded-full bg-[#f59e0b] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#231600]">
            New
          </span>
        ) : null}
      </div>
      <Heading className="mt-3 text-xl font-extrabold text-slate-900">{video.title}</Heading>
      <p className="mt-2 leading-relaxed text-slate-600">{video.blurb}</p>
      <video
        className="mt-4 aspect-video w-full rounded-2xl bg-slate-900"
        controls
        preload="metadata"
        poster={videoSrc(video, "jpg")}
        aria-label={`${video.title} tutorial video`}
      >
        <source src={videoSrc(video, "mp4")} type="video/mp4" />
        <track
          kind="captions"
          src={videoSrc(video, "vtt")}
          srcLang="en"
          label="English captions"
          default
        />
        Your browser does not support the video tag.{" "}
        <a href={videoSrc(video, "mp4")}>Download the tutorial video</a>.
      </video>
      <details className="mt-4">
        <summary className="cursor-pointer font-bold text-[#155282] focus:outline-none focus:ring-4 focus:ring-[#2e7cc0]/25">
          Read the transcript
        </summary>
        <div className="mt-3 space-y-3 leading-relaxed text-slate-600">
          {video.transcript.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
          <p>
            <a
              className="font-bold text-[#155282] underline"
              href={`/assets/videos/${video.slug}.txt`}
            >
              Transcript as a text file
            </a>
          </p>
        </div>
      </details>
    </article>
  );
}


function SectionVideos({ slugs }: { slugs: string[] }) {
  const videos = slugs
    .map((slug) => DOCUMENTATION_VIDEOS.find((video) => video.slug === slug))
    .filter((video): video is DocumentationVideo => Boolean(video));
  if (videos.length === 0) return null;
  return (
    <div className="mt-8">
      <h3 className="text-xl font-extrabold text-slate-900">
        {videos.length === 1 ? "Video tutorial for this section" : "Video tutorials for this section"}
      </h3>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        {videos.map((video) => (
          <VideoPlayer key={video.slug} video={video} headingLevel={4} id={`section-player-${video.slug}`} />
        ))}
      </div>
    </div>
  );
}

function SectionShell({
  id,
  eyebrow,
  title,
  intro,
  search,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
  search: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      data-doc-section
      data-doc-search={search}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-56 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <p className="eyebrow-dark">{eyebrow}</p>
      <h2 id={`${id}-heading`} className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        {title}
      </h2>
      {intro ? <p className="mt-3 max-w-3xl leading-relaxed text-slate-600">{intro}</p> : null}
      {children}
      <p className="mt-8 border-t border-slate-100 pt-4">
        <a
          href="#documentation-contents"
          className="font-bold text-[#155282] underline-offset-2 hover:underline focus:outline-none focus:ring-4 focus:ring-[#2e7cc0]/25"
        >
          ↑ Back to contents &amp; search
        </a>
      </p>
    </section>
  );
}

function StepFlow({ steps }: { steps: readonly string[] }) {
  return (
    <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {steps.map((step, index) => (
        <li
          key={step}
          className="rounded-2xl border border-[#d5e3f0] bg-[#f4f8fc] p-4 leading-relaxed text-slate-700"
        >
          <span
            aria-hidden="true"
            className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#2e7cc0] font-extrabold text-white"
          >
            {index + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );
}

const FAQS: [string, string][] = [
  [
    "Where is my API key? It wasn't in the ZIP.",
    "By design. Your API key is shown on screen to copy at checkout and again in My Downloads — it is never inside the downloaded package ZIP, and there is no API-KEY.txt to lose. Copy it from My Downloads, then paste it in your TownHall admin when you Activate.",
  ],
  [
    "Can one API key activate a template and a plugin, or two sites?",
    "No. Each key activates the one template or plugin it was issued for, on one TownHall site. A template key cannot activate a plugin and vice versa. Buy another copy for another site or product.",
  ],
  [
    "I checked out as a guest. Where are my purchases?",
    "Register with the same e-mail address you used at checkout and your purchases appear in My Downloads, where you can copy each API key and re-download its package ZIP.",
  ],
  [
    "Activation says the Marketplace can't be reached. Is my key broken?",
    "Probably not. TownHall only activates after the Marketplace verifies the purchase, so if verification is unreachable, activation waits. Check your site can reach the internet, wait a few minutes, and choose Activate again.",
  ],
  [
    "What is a TEST API key?",
    "TEST keys come from Stripe Test / Sandbox purchases. They are labelled TEST, activate as test activations, are excluded from revenue, and involve no real charge — they exist so you can rehearse the whole purchase and install flow.",
  ],
  [
    "How do updates work? Do I need a new key?",
    "No new key. Re-download the newer package ZIP from My Downloads, upload it in your TownHall admin (uploading a newer package replaces the old one), paste the same API key and Activate again. Updates are included for the license period shown on the product page.",
  ],
  [
    "What happens to my key if my purchase is refunded or disputed?",
    "A refunded purchase's API key stops verifying. While a payment dispute is open the license is suspended; if the dispute closes in the Marketplace's favour and the order was not refunded, the license is restored automatically.",
  ],
  [
    "I sell templates or plugins. How much do I keep?",
    "70% of every sale; the Marketplace keeps 30% for the storefront, checkout, licensing and delivery. Payouts are settled monthly outside the Marketplace from the Seller Payouts ledger of paid live orders.",
  ],
];

export default function DocumentationMain() {
  const featured = FEATURED_SLUGS.map((slug) =>
    DOCUMENTATION_VIDEOS.find((video) => video.slug === slug),
  ).filter((video): video is DocumentationVideo => Boolean(video));
  const catalogSummary =
    TEMPLATES.length > 0
      ? `${CATALOG.length} products in the catalog right now — ${TEMPLATES.length} premium templates and ${PLUGINS.length} premium plugins`
      : `${PLUGINS.length} premium plugins in the catalog right now, with premium templates joining the same catalog`;

  return (
    <main>
      <section className="subhero">
        <div className="wrap">
          <p className="eyebrow">Marketplace</p>
          <h1 className="text-4xl font-extrabold md:text-5xl">Documentation</h1>
          <p className="mt-3 max-w-3xl text-blue-100">
            Buy premium templates and plugins for the TownHall on your own
            domain: copy the API key shown at checkout, download the package
            ZIP on its own, upload it in your TownHall admin, paste the key
            and Activate. Guides and captioned tutorial videos for buyers,
            installers, sellers and Marketplace admins — {catalogSummary}.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a className="btn amber" href="#featured-tutorials">
              Watch the install tutorials
            </a>
            <a className="btn ghost" href="#template-plugin-api">
              Template &amp; Plugin API
            </a>
          </div>
        </div>
      </section>
      <Breadcrumbs
        items={[
          { label: "Marketplace", href: "/" },
          { label: "Documentation" },
        ]}
      />

      <section className="bg-[#f4f8fc] py-10">
        <div className="wrap">
          <div className="grid items-start gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
          <aside aria-label="Documentation navigation" className="min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1">
          {/* Contents + search (left rail) */}
          <div id="documentation-contents" className="scroll-mt-24 rounded-3xl border border-[#bcd6ec] bg-white p-4 shadow-md sm:p-5">
            <div className="flex flex-col gap-4">
              <DocumentationSearch />
              <nav aria-label="Contents" className="min-w-0">
                <p className="text-sm font-extrabold text-[#0d1b2e]">Contents</p>
                <ul className="mt-2 grid grid-cols-2 gap-1.5 lg:grid-cols-1">
                  {CONTENTS.map(([label, href]) => (
                    <li key={href}>
                      <a
                        href={href}
                        className="block w-full rounded-xl bg-[#eef6fd] px-3 py-2 text-left text-sm font-bold text-[#155282] hover:bg-[#d9ecfa] focus:outline-none focus:ring-4 focus:ring-[#2e7cc0]/25"
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>

          {/* Audience paths */}
          <nav aria-label="Documentation by audience" className="mt-4">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {AUDIENCES.map((audience) => (
                <li
                  key={audience.id}
                  className="flex flex-col rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <h2 className="text-lg font-extrabold text-slate-900">{audience.title}</h2>
                  <p className="mt-2 flex-1 leading-relaxed text-slate-600">{audience.blurb}</p>
                  <ul className="mt-4 space-y-1.5">
                    {audience.links.map(([label, href]) => (
                      <li key={href + label}>
                        <a
                          className="font-bold text-[#155282] underline-offset-2 hover:underline focus:outline-none focus:ring-4 focus:ring-[#2e7cc0]/25"
                          href={href}
                        >
                          {label} →
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </nav>

          </aside>

          <div className="min-w-0 space-y-6">
            {/* How Marketplace Works (preserved) */}
            <SectionShell
              id="how-marketplace-works"
              eyebrow="Start Here · How Marketplace Works"
              title="Your TownHall stays on your domain — the Marketplace is the store"
              search="how marketplace works overview domain store vertical buy sell 70%"
              intro="The TownHall Marketplace at marketplace.townhall.software is the central store for premium templates and plugins. Your TownHall itself stays installed on your own domain, with your members, petitions, votes, meetings and content exactly where they are."
            >
              <StepFlow
                steps={[
                  "Browse by vertical — cooperatives, non-profits, credit unions, HOAs, local governments, healthcare, education, technology and trade associations — then open a template or plugin to watch its explainer video and see screenshots, what is included, requirements and the price.",
                  "Buy once. At checkout your personal API key is shown on screen to copy, and you download the package ZIP on its own. The key is never inside the ZIP; My Downloads keeps both ready to copy and re-download.",
                  "Install in your own TownHall admin under TEMPLATES or PLUGINS → Upload: upload the package ZIP, paste in your copied API key and choose Activate. TownHall verifies the key with the Marketplace to confirm the official purchase before turning the package on.",
                  "Sell your own work. Designers and developers can submit templates and plugins and keep 70% of every sale.",
                ]}
              />
              <div className="mt-6 flex flex-wrap gap-3">
                <a className="btn" href="/how-it-works.html">
                  How It Works (public page)
                </a>
                <a className="btn ghost" href="/shop">
                  Browse the Marketplace
                </a>
                <a className="btn ghost" href="#video-marketplace-how-it-works">
                  Watch: How It Works
                </a>
              </div>
            
              <SectionVideos slugs={["marketplace-how-it-works"]} />
            </SectionShell>

            {/* Featured tutorials: install theme/template, install plugin, API */}
            <SectionShell
              id="featured-tutorials"
              eyebrow="Featured Tutorials"
              title="Install a template, install a plugin, build with the API"
              search="featured tutorial video install template theme plugin api build"
              intro="The three tutorials most people need first. Every video has English captions and a transcript you can read instead of watching."
            >
              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                {featured.map((video) => (
                  <div key={video.slug} id={`featured-${video.slug}`} className="scroll-mt-56">
                    <VideoPlayer video={video} id={`featured-player-${video.slug}`} />
                  </div>
                ))}
              </div>
            </SectionShell>

            {/* Buyers */}
            <SectionShell
              id="buyers"
              eyebrow="For Buyers"
              title="Purchase and install, step by step"
              search="buyers purchase checkout cart buy now guest my downloads copy api key download zip reviews"
              intro="The same flow for a premium template and a premium plugin. Keep the e-mail address you check out with — it is how My Downloads finds your purchases."
            >
              <StepFlow
                steps={[
                  "Browse the Marketplace by vertical, open a template or plugin, and choose Add to Cart or Buy Now.",
                  "Check out with the e-mail address for your Marketplace account. Guest checkout works too — register later with the same e-mail and your purchases appear in My Downloads.",
                  ...INSTALL_STEPS,
                ]}
              />
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-[#f4f8fc] p-5">
                  <h3 className="font-extrabold text-slate-900">My Downloads keeps everything</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed text-slate-600">
                    <li>
                      Copy each API key again and re-download its package ZIP
                      any time from{" "}
                      <a className="font-bold text-[#155282] underline" href="/account/downloads">
                        My Downloads
                      </a>
                      . The key is never inside the ZIP.
                    </li>
                    <li>Each key activates the one template or plugin it was issued for, on one TownHall site.</li>
                    <li>TEST keys from Stripe Test / Sandbox purchases are labelled TEST, with no real charge.</li>
                  </ul>
                  <p className="mt-3">
                    <a className="font-bold text-[#155282] underline" href="#video-marketplace-my-downloads">
                      Watch the My Downloads tutorial →
                    </a>
                  </p>
                </div>
                <div className="rounded-2xl bg-[#f4f8fc] p-5">
                  <h3 className="font-extrabold text-slate-900">Reviews and explainer videos</h3>
                  <p className="mt-2 leading-relaxed text-slate-600">
                    Every product page includes an explainer video behind the
                    play button on its featured image, with captions and a
                    transcript. Product pages show clearly labelled temporary
                    sample reviews until genuine customer reviews replace
                    them; reviews submitted with Write a Review wait in the
                    admin Reviews queue for moderation — nothing publishes
                    instantly.
                  </p>
                  <p className="mt-3">
                    <a className="font-bold text-[#155282] underline" href="#product-explainer-videos">
                      Browse product explainer videos →
                    </a>
                  </p>
                </div>
              </div>
            
              <SectionVideos slugs={["marketplace-buyers-purchase-checkout", "marketplace-my-downloads"]} />
            </SectionShell>

            {/* Installers */}
            <SectionShell
              id="installers"
              eyebrow="For Installers & TownHall Admins"
              title="Activate, update, deactivate and delete in your TownHall admin"
              search="installers townhall admin upload templates plugins activate update deactivate delete remove troubleshooting error verify"
              intro="Installation happens in the admin panel of the TownHall on your own domain — never in the Marketplace. The Marketplace only verifies your copied API key when you choose Activate."
            >
              <StepFlow
                steps={[
                  "Copy your API key from checkout or My Downloads, and download the package ZIP on its own.",
                  "Sign in to your TownHall admin and open TEMPLATES (for a template) or PLUGINS (for a plugin), then choose Upload.",
                  "Upload the package ZIP, paste in your API key, and choose Activate. TownHall verifies the key with the Marketplace before turning it on.",
                  "Updating: re-download the newer ZIP from My Downloads, upload it (it replaces the old package), paste the same key and Activate again.",
                  "Deactivate switches the package off locally and keeps only a hashed copy of the key; paste the full key to re-activate, which re-verifies.",
                  "Delete removes the uploaded package from your TownHall. Your purchase and key remain in My Downloads for a later reinstall on the same site.",
                ]}
              />
              <div id="troubleshooting" className="mt-8 scroll-mt-56">
                <h3 className="text-xl font-extrabold text-slate-900">Troubleshooting activation</h3>
                <p className="mt-2 max-w-3xl leading-relaxed text-slate-600">
                  Read the error TownHall shows first — it names the problem.
                  The{" "}
                  <a className="font-bold text-[#155282] underline" href="#video-marketplace-troubleshooting-activation">
                    troubleshooting tutorial
                  </a>{" "}
                  walks through each case:
                </p>
                <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="bg-[#f4f8fc]">
                        <th scope="col" className="px-4 py-3 font-extrabold text-slate-900">What you see</th>
                        <th scope="col" className="px-4 py-3 font-extrabold text-slate-900">What to do</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-600">
                      {[
                        ["Key is for a different product, or for a template instead of a plugin", "Upload under the matching section (TEMPLATES or PLUGINS) and paste that exact product's key, with no extra spaces."],
                        ["Already activated on another site", "One key activates one site. Deactivate it on the old site first, or buy another copy for this site."],
                        ["Revoked or refunded purchase", "The key no longer verifies. Check the order in My Downloads and contact the Marketplace about the purchase."],
                        ["Marketplace cannot be reached / verification unavailable", "Activation waits — TownHall never activates without verification. Check internet access, wait a few minutes, Activate again."],
                        ["Package rejected on upload", "The ZIP must contain one product.json manifest whose slug and kind match the product, and must never contain an API key file."],
                        ["TEST key", "It came from a Stripe Test / Sandbox purchase and activates as a test activation, with no real charge."],
                      ].map(([problem, fix]) => (
                        <tr key={problem} className="border-t border-slate-100">
                          <th scope="row" className="px-4 py-3 font-bold text-slate-800">{problem}</th>
                          <td className="px-4 py-3 leading-relaxed">{fix}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-4">
                  <a className="font-bold text-[#155282] underline" href="#video-marketplace-updates-deactivate-delete">
                    Watch: Updates, Deactivate &amp; Delete →
                  </a>
                </p>
              </div>
            
              <SectionVideos slugs={["marketplace-troubleshooting-activation", "marketplace-updates-deactivate-delete"]} />
            </SectionShell>

            {/* Sellers */}
            <SectionShell
              id="sellers"
              eyebrow="For Sellers, Designers & Developers"
              title="Sell templates and plugins, keep 70% of every sale"
              search="sellers designers developers submit submission review payout 70% monthly price vertical support updates"
              intro="You set the price. TownHall handles the storefront, checkout, licensing and delivery, and pays out monthly. Licenses are single-site with one year of updates included for buyers, and you keep ownership of your work."
            >
              <StepFlow
                steps={[
                  "Apply on the Sell page: who you are, whether you build templates, plugins or both, and the vertical you serve. Every application is reviewed.",
                  "Build your package with the Template & Plugin API below — one product.json manifest, and never an API key inside the ZIP.",
                  "Submit the package with screenshots, a description, your price and its vertical. TownHall checks quality, compatibility and licensing.",
                  "Your product page is published with ratings and reviews, listed by vertical in front of communities already running TownHall.",
                  "Support your buyers and keep the product updated for new TownHall releases; buyers re-download updates from My Downloads.",
                  "Payouts: the Seller Payouts ledger counts paid live orders only (test/demo excluded) at your 70% share, settled monthly outside the Marketplace.",
                ]}
              />
              <div className="mt-6 flex flex-wrap gap-3">
                <a className="btn" href="/seller">
                  Sign up as a seller
                </a>
                <a className="btn ghost" href="#video-marketplace-seller-submission-payouts">
                  Watch: Seller Submission &amp; Payouts
                </a>
                <a className="btn ghost" href="#template-plugin-api">
                  Build with the API
                </a>
              </div>
            
              <SectionVideos slugs={["marketplace-seller-submission-payouts"]} />
            </SectionShell>

            {/* How to create a plugin */}
            <SectionShell
              id="create-plugin"
              eyebrow="For Designers & Developers"
              title="How to create a plugin"
              search="create plugin build plugin.json fields settings sampleData declarative package submit sell"
              intro="A TownHall plugin is a declarative package: you describe its records, fields, settings and sample data in JSON, and TownHall renders the admin settings/records screens and the member-facing page, which inherits the active theme. Package code is never extracted or executed."
            >
              <StepFlow
                steps={[
                  "Plan it: decide the one job the plugin does, the records it keeps, the fields on each record, and the settings an admin can change.",
                  "Create the package folder named with your slug, containing product.json, plugin.json, README.md, INSTALLATION.md, DOCUMENTATION.md and LICENSE.txt.",
                  "Write product.json: slug (matching your Marketplace product exactly), kind \"plugin\", name, version 1.0.0, apiVersion \"1.0\", author, category and a short description.",
                  "Write plugin.json: purpose, recordLabel, fields (key, label, type, required, options), settings with defaults, and sampleData records so buyers see it working immediately.",
                  "Zip as my-plugin-1.0.0.zip — never put an API key inside (no API-KEY.txt). Test with a Stripe Test / Sandbox TEST key: upload under PLUGINS → Upload Plugin in TownHall admin, paste the key, Activate, then check View Settings, Deactivate and Delete.",
                  "Submit package, screenshots, description, price and vertical for review. You keep 70% of every sale; buyers copy their API key, download the ZIP alone, upload it in their own TownHall admin, paste the key and Activate.",
                ]}
              />
              <p className="mt-6">
                <a className="btn" href="#video-marketplace-create-plugin">Watch: How to Create a Plugin</a>
              </p>
            
              <SectionVideos slugs={["marketplace-create-plugin"]} />
            </SectionShell>

            {/* How to create a template */}
            <SectionShell
              id="create-template"
              eyebrow="For Designers & Developers"
              title="How to create a template"
              search="create template design six pages template.json palette layout typography package submit sell"
              intro="A TownHall template is a complete modern front-end design for a vertical: its palette, layout, typography and content settings apply to the public site when activated. The admin panel always keeps its original blue, and only one template can be Active at a time."
            >
              <StepFlow
                steps={[
                  "Design it: a distinct architecture, layout, palette and typography — no shared color schemes, no pink. Keep the primary navigation exactly: Home, TownHall, Blog, Meetings, Forums, Projects.",
                  "Build the six pages — index.html, townhall.html, blog.html, meetings.html, forums.html, projects.html — plus assets/ for CSS, JavaScript and photos you have rights to sell. Fully responsive and accessible.",
                  "Write product.json in your slug folder: slug, kind \"template\", name, version, apiVersion \"1.0\", author, category, description, entrypoint \"index.html\", design and palette.",
                  "Write template.json declaring palette, layout, typography, sections, settings and nav, so buyers can adjust it under View Settings.",
                  "Add README, INSTALLATION, DOCUMENTATION, FAQ and LICENSE files; zip as my-template-1.0.0.zip with no API key inside. Test with a TEST key under TEMPLATES → Upload Template, Activate, and check every page on desktop and phone.",
                  "Submit screenshots, a demo, description, price and vertical for review. You keep 70% of every sale; buyers copy their API key, download the ZIP alone, upload it in their own TownHall admin, paste the key and Activate.",
                ]}
              />
              <p className="mt-6">
                <a className="btn" href="#video-marketplace-create-template">Watch: How to Create a Template</a>
              </p>
            
              <SectionVideos slugs={["marketplace-create-template"]} />
            </SectionShell>

            {/* Template & Plugin API (preserved, prominent) */}
            <SectionShell
              id="template-plugin-api"
              eyebrow="For Designers & Developers · API"
              title="Build a template or plugin (Template & Plugin API)"
              search="api template plugin build product.json manifest slug kind version verify endpoint licensing hooks entrypoint sample package developer"
              intro="A Marketplace package is a ZIP with a product.json manifest. The buyer copies their API key from checkout / My Downloads, downloads the package ZIP on its own, uploads it in their TownHall admin (TEMPLATES or PLUGINS → Upload), pastes the API key and chooses Activate. TownHall verifies the key with the Marketplace before turning the package on."
            >
              <p className="mt-4">
                <a className="btn" href="#featured-marketplace-build-template-plugin-api">
                  Watch the API build tutorial
                </a>
              </p>
              <h3 className="mt-8 text-xl font-bold text-slate-900">1. Package structure</h3>
              <CopyBlock title="Package ZIP layout" code={PACKAGE_LAYOUT} />
              <ul className="mt-4 list-disc space-y-1.5 pl-5 leading-relaxed text-slate-600">
                <li>Exactly one <code>product.json</code>, at the ZIP top level or inside one top folder named for the slug.</li>
                <li>Max package 50 MB, max 2,000 files, max 200 MB uncompressed, manifest max 64 KB. Stored or deflated ZIP entries; no ZIP64, encryption, symlinks, absolute paths or <code>..</code> paths.</li>
                <li>Never put the API key in the package (no API-KEY.txt — TownHall rejects it). The key is copied from the Marketplace and pasted in TownHall admin.</li>
              </ul>

              <h3 className="mt-8 text-xl font-bold text-slate-900">2. Manifest schema (product.json)</h3>
              <CopyBlock title="product.json — template example" code={MANIFEST_EXAMPLE} />
              <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="bg-[#f4f8fc]">
                      <th scope="col" className="px-4 py-3 font-extrabold text-slate-900">Field</th>
                      <th scope="col" className="px-4 py-3 font-extrabold text-slate-900">Required</th>
                      <th scope="col" className="px-4 py-3 font-extrabold text-slate-900">Rules</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-600">
                    {[
                      ["slug", "Yes", "2–81 chars, lowercase letters/numbers/hyphens. Must match the Marketplace product slug the API key was issued for."],
                      ["kind", "Yes", '"template" or "plugin". A template API key cannot activate a plugin and vice versa.'],
                      ["version", "Yes", "Semantic version like 1.0.0 (optional -beta/+build suffix). Uploading a newer ZIP replaces the old package; activate again with the API key."],
                      ["name", "Recommended", "Display name (max 120 chars). Falls back to title, then the slug."],
                      ["apiVersion", "Recommended", '"1.0" for this API.'],
                      ["description, author", "Optional", "Short text shown in TownHall admin (500 / 120 chars)."],
                      ["entrypoint, hooks", "Optional", "Reserved declarations (safe relative paths or null), validated today. See honest limits below — package code is not executed yet."],
                    ].map(([field, required, rules]) => (
                      <tr key={field} className="border-t border-slate-100">
                        <th scope="row" className="px-4 py-3"><code>{field}</code></th>
                        <td className="px-4 py-3">{required}</td>
                        <td className="px-4 py-3 leading-relaxed">{rules}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="mt-8 text-xl font-bold text-slate-900">3. Licensing &amp; API-key verification endpoint</h3>
              <p className="mt-2 leading-relaxed text-slate-600">
                TownHall calls this when the buyer pastes the API key and chooses
                Activate. If the Marketplace is unreachable, TownHall does not
                activate. One API key activates one site; re-verifying from the same
                site is idempotent. TEST keys (Stripe Test / Sandbox) verify with{" "}
                <code>test: true</code>.
              </p>
              <CopyBlock title="POST /api/licenses/verify — request" code={VERIFY_REQUEST} />
              <CopyBlock title="Responses" code={VERIFY_RESPONSES} />
              <ul className="mt-4 list-disc space-y-1.5 pl-5 leading-relaxed text-slate-600">
                <li>Auth: the API key itself is the credential. No account session. Rate limited per IP; keys are never logged.</li>
                <li>Errors are <code>{"{ valid: false, error }"}</code> with a buyer-readable message (unknown key, wrong product, wrong kind, revoked, refunded, already activated on another site).</li>
                <li>Deactivate is local to TownHall: it switches the package off and keeps only a hashed copy of the key; paste the key again to re-activate (which re-verifies).</li>
              </ul>

              <h3 className="mt-8 text-xl font-bold text-slate-900">4. Activation / deactivation hooks &amp; honest limits</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed text-slate-600">
                <li><strong>Today:</strong> upload validates the ZIP + manifest and stores the package outside the public web root. Activate verifies the API key and records the verified, active state. Deactivate records the off state. <strong>Package code is never extracted or executed by the licensing layer</strong> — there is no arbitrary code execution, no server-side plugin runtime, and no template rendering from package files yet.</li>
                <li><code>entrypoint</code> and <code>hooks.onActivate</code> / <code>hooks.onDeactivate</code> are reserved, validated declarations for a future runtime. Declaring them today has no effect and must not be relied on.</li>
                <li>Sandbox limits: 50 MB package, 2,000 entries, 200 MB uncompressed, 64 KB manifest, safe paths only, no symlinks/encryption/ZIP64.</li>
              </ul>

              <h3 className="mt-8 text-xl font-bold text-slate-900">5. Sample packages</h3>
              <p className="mt-2 leading-relaxed text-slate-600">
                Download a sample to see the exact package layout. To test
                activation end to end, create a matching product in Marketplace
                Admin with the same slug as the sample manifest (for example a
                template with slug <code>sample-template</code>), buy it in Stripe
                Test / Sandbox mode to get a TEST API key, then upload the sample
                in your TownHall admin, paste the TEST API key and Activate /
                Deactivate.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a className="btn" href="/assets/samples/sample-template.zip">Download sample template package</a>
                <a className="btn ghost" href="/assets/samples/sample-plugin.zip">Download sample plugin package</a>
              </div>
            
              <SectionVideos slugs={["marketplace-build-template-plugin-api"]} />
            </SectionShell>

            {/* Marketplace Admin map */}
            <SectionShell
              id="marketplace-admin"
              eyebrow="For Marketplace Admin"
              title="Marketplace Admin guide"
              search="marketplace admin overview reports templates plugins reviews categories licenses orders purchases customers coupons payouts cart stripe tax users designers developers sellers listing security audit logs general settings documentation"
              intro="The admin sidebar groups everything under Overview, Templates, Plugins, Catalog, Commerce, People and System. Documentation in the admin sidebar opens this page. Each area below links to its tutorial video."
            >
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {[
                  {
                    title: "Catalog: templates, plugins, categories, editor",
                    body: "All Templates / All Plugins, Add Template / Add Plugin, Template & Plugin Reviews, Vertical Categories and Product Licenses. The product editor holds price and the 70/30 split, media and featured video, package URL, status, what's included, requirements, installation, documentation and FAQs. Admin Download on every row and editor gives the package ZIP alone — no order, no API key.",
                    links: [
                      ["Categories & product editor video", "#video-marketplace-admin-categories-product-editor"],
                      ["Admin Download video", "#video-marketplace-admin-download"],
                      ["Featured video upload", "#video-marketplace-featured-video-upload"],
                      ["Review moderation", "#video-marketplace-review-moderation"],
                    ],
                  },
                  {
                    title: "Commerce: orders, customers, coupons, payouts",
                    body: "Orders (search and filter by mode, status and type; live revenue counts paid/fulfilled LIVE orders only), Purchases & API Keys (masked keys, audited reveal, revoke/restore), Customers, Coupons (one discount code and percent), Seller Payouts (70% ledger from paid live orders, settled outside the Marketplace), Shopping Cart Settings, Stripe Configuration and Tax Options.",
                    links: [
                      ["Orders, customers & coupons video", "#video-marketplace-admin-orders-customers-coupons"],
                      ["Refunds & disputes video", "#video-marketplace-admin-refunds-disputes"],
                      ["Stripe Test / Sandbox video", "#video-marketplace-stripe-sandbox"],
                      ["Settings & tax video", "#video-marketplace-admin-settings-tax"],
                    ],
                  },
                  {
                    title: "People: users, designers, developers, sellers",
                    body: "User Management plus Designers, Developers and Sellers lists, each with role, store name, active switch and permissions (products, reviews, orders, users, settings, Stripe & tax). Give each person only the permissions their job needs.",
                    links: [["Seller submission & payouts video", "#video-marketplace-seller-submission-payouts"]],
                  },
                  {
                    title: "System: listing, security, audit, general settings",
                    body: "Product Listing Settings, Security & API (the verification endpoint: rate limited, keys never logged, no-store responses; rate-limited admin sign-in and same-origin admin actions), Audit Logs (issue, reveal, revoke, restore, refund, dispute and activation events — never the key itself) and General / Seller Settings. Secrets live only in server environment variables, never in admin forms.",
                    links: [
                      ["Licenses, security & audit video", "#video-marketplace-admin-licenses-security-audit"],
                      ["Template & Plugin API", "#template-plugin-api"],
                    ],
                  },
                ].map((card) => (
                  <article key={card.title} className="rounded-2xl border border-[#d5e3f0] bg-[#f4f8fc] p-5">
                    <h3 className="font-extrabold text-slate-900">{card.title}</h3>
                    <p className="mt-2 leading-relaxed text-slate-600">{card.body}</p>
                    <ul className="mt-3 space-y-1.5">
                      {card.links.map(([label, href]) => (
                        <li key={href}>
                          <a className="font-bold text-[#155282] underline-offset-2 hover:underline" href={href}>
                            {label} →
                          </a>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            
              <SectionVideos slugs={["marketplace-admin-overview"]} />
            </SectionShell>

            {/* Video library, grouped by audience */}
            <SectionShell
              id="video-tutorials"
              eyebrow="Video Tutorials"
              title={`All ${DOCUMENTATION_VIDEOS.length} video tutorials, by audience`}
              search="video tutorials library watch captions transcripts buyers installers sellers admin every section"
              intro="Every video tutorial in one place, grouped by who it is for — including a tutorial for every section of this page, also embedded in its own section above. All videos have English captions and a readable transcript."
            >
              {VIDEO_GROUPS.map((group) => {
                const videos = DOCUMENTATION_VIDEOS.filter((video) => video.group === group);
                if (videos.length === 0) return null;
                return (
                  <div key={group} className="mt-8">
                    <h3 className="text-xl font-extrabold text-slate-900">
                      {group} <span className="text-base font-bold text-slate-500">({videos.length})</span>
                    </h3>
                    <div className="mt-4 grid gap-5 lg:grid-cols-2">
                      {videos.map((video) =>
                        FEATURED_SLUGS.includes(video.slug) ? (
                          <article
                            key={video.slug}
                            id={`video-${video.slug}`}
                            className="flex scroll-mt-56 flex-col rounded-3xl border border-[#bcd6ec] bg-[#eef6fd] p-5 sm:p-6"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-[#f59e0b] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#231600]">
                                Featured above
                              </span>
                              <span className="rounded-full bg-[#0d1b2e] px-3 py-1 text-xs font-extrabold text-white">
                                {durationLabel(video.durationSeconds)}
                              </span>
                            </div>
                            <h4 className="mt-3 text-xl font-extrabold text-slate-900">{video.title}</h4>
                            <p className="mt-2 flex-1 leading-relaxed text-slate-600">{video.blurb}</p>
                            <p className="mt-4">
                              <a className="btn" href={`#featured-${video.slug}`}>
                                Watch in Featured Tutorials
                              </a>
                            </p>
                          </article>
                        ) : (
                          <VideoPlayer key={video.slug} video={video} headingLevel={4} />
                        ),
                      )}
                    </div>
                  </div>
                );
              })}
            </SectionShell>

            {/* Product explainer index (derived counts) */}
            <SectionShell
              id="product-explainer-videos"
              eyebrow="Product Explainer Videos"
              title="Explainer video on every product page"
              search="plugin template explainer videos product pages watch play button"
              intro="Each product page includes an explainer video behind the play button on its featured image, with captions and a transcript. Choose a product to open its page and watch before you buy."
            >
              {TEMPLATES.length > 0 ? (
                <details className="mt-6" open>
                  <summary className="cursor-pointer text-lg font-extrabold text-slate-900 focus:outline-none focus:ring-4 focus:ring-[#2e7cc0]/25">
                    All {TEMPLATES.length} template explainer videos
                  </summary>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {TEMPLATES.map((template) => (
                      <li key={template.slug}>
                        <a
                          className="block rounded-2xl border border-slate-200 bg-[#f4f8fc] p-4 font-bold text-[#155282] hover:border-[#80b0dc] focus:outline-none focus:ring-4 focus:ring-[#2e7cc0]/25"
                          href={`/products/${template.slug}`}
                        >
                          ▶ {template.name}
                          <span className="mt-1 block text-sm font-semibold text-slate-500">
                            {template.vertical_name} · explainer video
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
              <details className="mt-6">
                <summary className="cursor-pointer text-lg font-extrabold text-slate-900 focus:outline-none focus:ring-4 focus:ring-[#2e7cc0]/25">
                  All {PLUGINS.length} plugin explainer videos
                </summary>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {PLUGINS.map((plugin) => (
                    <li key={plugin.slug}>
                      <a
                        className="block rounded-2xl border border-slate-200 bg-[#f4f8fc] p-4 font-bold text-[#155282] hover:border-[#80b0dc] focus:outline-none focus:ring-4 focus:ring-[#2e7cc0]/25"
                        href={`/products/${plugin.slug}`}
                      >
                        ▶ {plugin.name}
                        <span className="mt-1 block text-sm font-semibold text-slate-500">
                          {plugin.vertical_name} · explainer video
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            
              <SectionVideos slugs={["marketplace-product-explainer-videos"]} />
            </SectionShell>

            {/* FAQ */}
            <SectionShell
              id="faq"
              eyebrow="FAQ"
              title="Frequently asked questions"
              search="faq questions api key zip guest test update refund dispute seller 70"
            >
              <div className="mt-6 space-y-3">
                {FAQS.map(([question, answer]) => (
                  <details key={question} className="rounded-2xl border border-slate-200 bg-[#f4f8fc] p-5">
                    <summary className="cursor-pointer font-extrabold text-slate-900 focus:outline-none focus:ring-4 focus:ring-[#2e7cc0]/25">
                      {question}
                    </summary>
                    <p className="mt-3 leading-relaxed text-slate-600">{answer}</p>
                  </details>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a className="btn ghost" href="/shop">
                  Browse the Marketplace
                </a>
                <a className="btn ghost" href="#troubleshooting">
                  Troubleshooting activation
                </a>
              </div>
            
              <SectionVideos slugs={["marketplace-documentation-faq"]} />
            </SectionShell>
          </div>
          </div>
        </div>
      </section>
    </main>
  );
}
