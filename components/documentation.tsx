import Breadcrumbs from "@/components/breadcrumbs";
import { INSTALL_STEPS } from "@/lib/licensing";
import CopyBlock from "@/components/copy-block";
import productsData from "@/lib/products.json";

const PLUGIN_VIDEO_INDEX = (productsData as { slug: string; name: string; type: string; vertical_name: string }[]).filter(
  (product) => product.type === "Plugin",
);

const VIDEOS = [
  {
    slug: "marketplace-how-it-works",
    title: "Marketplace: How It Works",
    blurb:
      "How purchasing works: your API key is shown on screen to copy, the package ZIP downloads on its own, and My Downloads keeps both ready.",
  },
  {
    slug: "marketplace-install-template",
    title: "Install a Marketplace Template",
    blurb:
      "Purchase a template, copy the API key, download the package ZIP, then upload it in your TownHall admin under TEMPLATES, paste the key and Activate.",
  },
  {
    slug: "marketplace-admin-download",
    title: "Admin Download: Template & Plugin Packages",
    blurb:
      "Download any package ZIP from Marketplace Admin — no purchase, no order and no API key issued or included. Customers still buy through checkout for their key.",
  },
  {
    slug: "marketplace-stripe-sandbox",
    title: "Stripe Test / Sandbox Mode",
    blurb:
      "Test purchases end to end with the Stripe test card: TEST orders and TEST API keys, excluded from revenue, with secrets only in server environment variables.",
  },
  {
    slug: "marketplace-featured-video-upload",
    title: "Upload a Featured Video",
    blurb:
      "In a product editor, upload an MP4/WebM featured video (with optional poster) to replace the default explainer, preview it, replace it, or remove it to restore the default.",
  },
  {
    slug: "marketplace-review-moderation",
    title: "Write a Review & Moderation",
    blurb:
      "Plugin-page reviews are submitted for moderation and wait PENDING in the admin Reviews queue — nothing publishes instantly, and sample reviews stay labelled.",
  },
  {
    slug: "marketplace-install-plugin",
    title: "Install a Marketplace Plugin",
    blurb:
      "Purchase a plugin, copy the API key, download the package ZIP, then upload it in your TownHall admin under PLUGINS, paste the key and Activate.",
  },
];

const TRANSCRIPTS: Record<string, string[]> = {
  "marketplace-admin-download": [
  "In Marketplace Admin, open Templates or Plugins. Every product row \u2014 and every product editor \u2014 has an Admin Download button.",
  "Admin Download gives you the template or plugin package ZIP on its own, from the Package Download URL when one is set, or generated from the editor.",
  "No order is created and no API key is issued or included in the ZIP. There is never an API-KEY.txt inside the package.",
  "Customers buy through checkout to get their API key on screen and in My Downloads, then upload the ZIP in their TownHall admin and Activate.",
  "Admin Download is never offered on the storefront or product pages. It is for the signed-in Marketplace admin only."
],
  "marketplace-stripe-sandbox": [
  "In Marketplace Admin, open Commerce, then Stripe Configuration. Enable Stripe Checkout and turn on Stripe Test / Sandbox mode.",
  "Secret and webhook keys live only in server environment variables \u2014 never in the database, browser, ZIP or admin form. The admin shows configured status only.",
  "Checkout shows a TEST / SANDBOX banner. Pay with the Stripe test card 4242 4242 4242 4242, any future expiry and any CVC.",
  "The confirmation, order, API key and My Downloads entry are all marked TEST. Test orders are excluded from revenue and do not increment sales.",
  "Turn sandbox off only when live keys are set on the host. Use Test Connection in Stripe Configuration to verify the server key first."
],
  "marketplace-featured-video-upload": [
  "In Marketplace Admin, open Templates or Plugins and choose Edit. The Featured Video section sits under the featured image.",
  "Upload an MP4 or WebM up to 100 MB and 10 minutes, or paste a featured video URL. Type, size and duration are checked before saving.",
  "The featured image is the video poster by default. Upload a separate poster image if you want a different still frame.",
  "Preview the video in the editor, replace it with a new upload, or remove it to return the product page to the default explainer video.",
  "Save the product and the uploaded video plays behind the play button on the product page. In demo admin it is saved in that browser only."
],
  "marketplace-review-moderation": [
  "On a plugin page, choose Write a Review. Pick a star rating and add your name, role or organization, a title and your review.",
  "Submitting sends the review to moderation. It does not appear on the product page right away.",
  "In Marketplace Admin, open Template Reviews or Plugin Reviews. New submissions wait there with PENDING status.",
  "Approve a genuine review to publish it, reject it to keep it off the page, or delete it. Sample reviews are labelled TEMPORARY SAMPLE.",
  "Plugin pages show clearly labelled temporary sample reviews until genuine approved customer reviews replace them."
],
  "marketplace-how-it-works": [
    "The TownHall Marketplace lives at marketplace.townhall.software. Your TownHall stays on your own domain, and the Marketplace is the central store for premium templates and plugins.",
    "Browse by your vertical, then choose Premium Templates or Premium Plugins. Open View Details to see screenshots, what is included, requirements, reviews, and the price before you buy.",
    "When you purchase, your personal API key is shown on screen for you to copy, and you download the template or plugin package ZIP on its own. That key is your official proof of purchase, tied to your order and buyer email.",
    "Your purchases are listed under My Downloads in the Marketplace, where you can copy each API key again and re-download its package ZIP whenever you need it.",
    "Designers and developers can also sell in the Marketplace and keep seventy percent of every sale. Buy once, upload the package in your own TownHall admin panel, paste in your copied key, and choose Activate to turn it on.",
  ],
  "marketplace-install-template": [
    "Start at marketplace.townhall.software and purchase your template. At the end of checkout, copy the API key shown on screen, then download the template package ZIP on its own.",
    "Now sign in to the admin panel of the TownHall installed on your own domain. In the sidebar, open the Templates section and choose Upload Template.",
    "Upload the ZIP file you downloaded from the Marketplace, then paste in the API key you copied at checkout.",
    "TownHall checks the key against the central Marketplace to verify the template was officially purchased. A key only activates the template it was issued for.",
    "Once verified, choose Activate to turn the template on. Need it again later? My Downloads in the Marketplace lets you copy your key and re-download the package.",
  ],
  "marketplace-install-plugin": [
    "Start at marketplace.townhall.software and purchase your plugin. At the end of checkout, copy the API key shown on screen, then download the plugin package ZIP on its own.",
    "Now sign in to the admin panel of the TownHall installed on your own domain. In the sidebar, open the Plugins section and choose Upload Plugin.",
    "Upload the ZIP file you downloaded from the Marketplace, then paste in the API key you copied at checkout.",
    "TownHall checks the key against the central Marketplace to verify the plugin was officially purchased. A key only activates the plugin it was issued for.",
    "Once verified, choose Activate to turn the plugin on. Lost your download? My Downloads in the Marketplace lets you copy your key and re-download the package.",
  ],
};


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

const API_VIDEO_TRANSCRIPT = [
  "Build a TownHall template or plugin with the Template and Plugin API. Your package is a ZIP file with one product dot json manifest.",
  "The manifest names your slug, whether it is a template or a plugin, your version, and the API version. The slug must match your Marketplace product, because the buyer API key is issued for that exact product and kind.",
  "Never put the API key inside the package. The buyer copies the key shown at checkout or in My Downloads, downloads the package ZIP on its own, uploads it in their TownHall admin, pastes the key, and chooses Activate.",
  "TownHall then verifies the key with the Marketplace. A template key cannot activate a plugin, one key activates one site, and test keys from sandbox purchases verify as test activations.",
  "Today, activation records the verified state and package code is never extracted or executed, so declare entrypoint and hooks for the future, but do not rely on them yet. Download the sample template and plugin packages from this page and test the full flow in sandbox mode.",
];

export default function DocumentationMain() {
  return (
    <main>
      <section className="subhero">
        <div className="wrap">
          <p className="eyebrow">Marketplace</p>
          <h1 className="text-4xl font-extrabold md:text-5xl">Documentation</h1>
          <p className="mt-3 max-w-2xl text-blue-100">
            How to purchase a premium plugin, copy your API key,
            download the package ZIP, and install and activate it in the TownHall
            admin panel on your own domain.
          </p>
        </div>
      </section>
      <Breadcrumbs
        items={[
          { label: "Marketplace", href: "/" },
          { label: "My Downloads", href: "/account/downloads" },
          { label: "Documentation" },
        ]}
      />
      <section className="bg-[#f4f8fc] py-12">
        <div className="wrap space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
            <h2 className="text-2xl font-extrabold text-slate-900">
              Purchase and install, step by step
            </h2>
            <ol className="mt-4 list-decimal space-y-3 pl-6 leading-relaxed text-slate-600">
              <li>
                Browse the Marketplace by vertical, open a plugin, and
                choose <strong>Add to Cart</strong> or <strong>Buy Now</strong>.
              </li>
              <li>
                Check out with the e-mail address for your Marketplace account
                (guest checkout works too — register later with the same e-mail and
                your purchases appear in My Downloads).
              </li>
              {INSTALL_STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div className="mt-5 rounded-2xl bg-[#f4f8fc] p-5 text-slate-600">
              <h3 className="font-extrabold text-slate-900">Good to know</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed">
                <li>
                  Your API key is shown on screen to copy at checkout and again in{" "}
                  <a className="font-bold text-[#155282] underline" href="/account/downloads">
                    My Downloads
                  </a>
                  . It is never inside the downloaded package ZIP.
                </li>
                <li>
                  Each API key activates the one template or plugin it was issued
                  for, on one TownHall site. Buy another copy for another site.
                </li>
                <li>
                  TownHall verifies the key with the Marketplace when you choose
                  Activate; if the Marketplace cannot be reached, activation waits
                  until it can verify.
                </li>
                <li>
                  TEST API keys come from Stripe Test / Sandbox purchases and are
                  labelled TEST — they activate as test activations, with no real
                  charge.
                </li>
                <li>
                  Each plugin product page includes an explainer video: choose the
                  play button on the plugin&apos;s featured image to watch it with
                  captions or read its transcript before you buy. In Marketplace
                  Admin, a product editor can upload a featured video (with an
                  optional poster; the featured image is the poster by default)
                  to replace that default explainer, or remove it to restore the
                  default. Plugin pages also show clearly labelled temporary
                  sample reviews until genuine customer reviews replace them;
                  reviews submitted with Write a Review wait in the admin
                  Reviews queue for moderation.
                </li>
              </ul>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="btn" href="/account/downloads">Go to My Downloads</a>
              <a className="btn ghost" href="/shop">Browse Premium Plugins</a>
            </div>
          </div>


          <article
            id="how-marketplace-works"
            className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm"
          >
            <p className="eyebrow-dark">How Marketplace Works</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              Your TownHall stays on your domain — the Marketplace is the store
            </h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              The TownHall Marketplace at marketplace.townhall.software is the
              central store for premium plugins. Your TownHall
              itself stays installed on your own domain, with your members,
              petitions, votes, meetings and content exactly where they are.
            </p>
            <ol className="mt-4 list-decimal space-y-3 pl-6 leading-relaxed text-slate-600">
              <li>
                <strong>Browse by vertical</strong> — cooperatives, non-profits,
                credit unions, HOAs, local governments, healthcare, education,
                technology and trade associations — then open a plugin to
                watch its explainer video, see screenshots, what is
                included, requirements and the price.
              </li>
              <li>
                <strong>Buy once.</strong> At checkout your personal API key is
                shown on screen to copy, and you download the package ZIP on
                its own. The key is never inside the ZIP; My Downloads keeps
                both ready to copy and re-download.
              </li>
              <li>
                <strong>Install in your own TownHall admin</strong> under
                TEMPLATES or PLUGINS → Upload: upload the package ZIP, paste
                in your copied API key and choose Activate. TownHall verifies
                the key with the Marketplace to confirm the official purchase
                before turning the package on.
              </li>
              <li>
                <strong>Sell your own work.</strong> Designers and developers
                can submit templates and plugins and keep 70% of every sale.
              </li>
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="btn" href="/how-it-works.html">
                How It Works (public page)
              </a>
              <a className="btn ghost" href="/shop">
                Browse Premium Plugins
              </a>
              <a className="btn ghost" href="#plugin-explainer-videos">
                Plugin explainer videos
              </a>
            </div>
          </article>

          <article id="template-plugin-api" className="min-w-0 max-w-full overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
            <p className="eyebrow-dark">For Designers &amp; Developers</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              Build a template or plugin (Template &amp; Plugin API)
            </h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              A Marketplace package is a ZIP with a <code>product.json</code> manifest.
              The buyer copies their API key from checkout / My Downloads, downloads
              the package ZIP on its own, uploads it in their TownHall admin
              (TEMPLATES or PLUGINS → Upload), pastes the API key and chooses
              Activate. TownHall verifies the key with the Marketplace before
              turning the package on. Watch the build tutorial, then copy the
              examples below.
            </p>
            <video
              className="mt-5 w-full rounded-2xl bg-slate-900"
              controls
              preload="metadata"
              poster="/assets/videos/marketplace-build-template-plugin-api.jpg?v=intro-v7"
              aria-label="Build a TownHall Template or Plugin with the API"
            >
              <source src="/assets/videos/marketplace-build-template-plugin-api.mp4?v=intro-v7" type="video/mp4" />
              <track kind="captions" src="/assets/videos/marketplace-build-template-plugin-api.vtt?v=intro-v7" srcLang="en" label="English captions" default />
              Your browser does not support the video tag.{" "}
              <a href="/assets/videos/marketplace-build-template-plugin-api.mp4?v=intro-v7">Download the tutorial video</a>.
            </video>
            <details className="mt-4">
              <summary className="cursor-pointer font-bold text-[#155282]">Read the transcript</summary>
              <div className="mt-3 space-y-3 leading-relaxed text-slate-600">
                {API_VIDEO_TRANSCRIPT.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
                <p>
                  <a className="font-bold text-[#155282] underline" href="/assets/videos/marketplace-build-template-plugin-api.txt">
                    Transcript as a text file
                  </a>
                </p>
              </div>
            </details>

            <h3 className="mt-8 text-xl font-bold text-slate-900">1. Package structure</h3>
            <CopyBlock title="Package ZIP layout" code={PACKAGE_LAYOUT} />
            <ul className="mt-4 list-disc space-y-1.5 pl-5 leading-relaxed text-slate-600">
              <li>Exactly one <code>product.json</code>, at the ZIP top level or inside one top folder named for the slug.</li>
              <li>Max package 50 MB, max 2,000 files, max 200 MB uncompressed, manifest max 64 KB. Stored or deflated ZIP entries; no ZIP64, encryption, symlinks, absolute paths or <code>..</code> paths.</li>
              <li>Never put the API key in the package (no API-KEY.txt — TownHall rejects it). The key is copied from the Marketplace and pasted in TownHall admin.</li>
            </ul>

            <h3 className="mt-8 text-xl font-bold text-slate-900">2. Manifest schema (product.json)</h3>
            <CopyBlock title="product.json — template example" code={MANIFEST_EXAMPLE} />
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead><tr className="border-b border-slate-200"><th className="py-2 pr-4">Field</th><th className="py-2 pr-4">Required</th><th className="py-2">Rules</th></tr></thead>
                <tbody className="text-slate-600">
                  <tr className="border-b border-slate-100"><td className="py-2 pr-4"><code>slug</code></td><td className="py-2 pr-4">Yes</td><td className="py-2">2–81 chars, lowercase letters/numbers/hyphens. Must match the Marketplace product slug the API key was issued for.</td></tr>
                  <tr className="border-b border-slate-100"><td className="py-2 pr-4"><code>kind</code></td><td className="py-2 pr-4">Yes</td><td className="py-2"><code>"template"</code> or <code>"plugin"</code>. A template API key cannot activate a plugin and vice versa.</td></tr>
                  <tr className="border-b border-slate-100"><td className="py-2 pr-4"><code>version</code></td><td className="py-2 pr-4">Yes</td><td className="py-2">Semantic version like <code>1.0.0</code> (optional -beta/+build suffix). Uploading a newer ZIP replaces the old package; activate again with the API key.</td></tr>
                  <tr className="border-b border-slate-100"><td className="py-2 pr-4"><code>name</code></td><td className="py-2 pr-4">Recommended</td><td className="py-2">Display name (max 120 chars). Falls back to <code>title</code>, then the slug.</td></tr>
                  <tr className="border-b border-slate-100"><td className="py-2 pr-4"><code>apiVersion</code></td><td className="py-2 pr-4">Recommended</td><td className="py-2"><code>"1.0"</code> for this API.</td></tr>
                  <tr className="border-b border-slate-100"><td className="py-2 pr-4"><code>description</code>, <code>author</code></td><td className="py-2 pr-4">Optional</td><td className="py-2">Short text shown in TownHall admin (500 / 120 chars).</td></tr>
                  <tr className="border-b border-slate-100"><td className="py-2 pr-4"><code>entrypoint</code>, <code>hooks</code></td><td className="py-2 pr-4">Optional</td><td className="py-2">Reserved declarations (safe relative paths or null), validated today. See honest limits below — package code is not executed yet.</td></tr>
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
          </article>

          {VIDEOS.map((video) => (
            <article
              key={video.slug}
              className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm"
            >
              <h2 className="text-2xl font-extrabold text-slate-900">{video.title}</h2>
              <p className="mt-2 leading-relaxed text-slate-600">{video.blurb}</p>
              <video
                className="mt-5 w-full rounded-2xl bg-slate-900"
                controls
                preload="metadata"
                poster={`/assets/videos/${video.slug}.jpg?v=intro-v7`}
                aria-label={video.title}
              >
                <source src={`/assets/videos/${video.slug}.mp4?v=intro-v7`} type="video/mp4" />
                <track
                  kind="captions"
                  src={`/assets/videos/${video.slug}.vtt?v=intro-v7`}
                  srcLang="en"
                  label="English captions"
                  default
                />
                Your browser does not support the video tag.{" "}
                <a href={`/assets/videos/${video.slug}.mp4?v=intro-v7`}>Download the tutorial video</a>.
              </video>
              <details className="mt-4">
                <summary className="cursor-pointer font-bold text-[#155282]">
                  Read the transcript
                </summary>
                <div className="mt-3 space-y-3 leading-relaxed text-slate-600">
                  {TRANSCRIPTS[video.slug].map((paragraph) => (
                    <p key={paragraph.slice(0, 32)}>{paragraph}</p>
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
          ))}

          <article
            id="plugin-explainer-videos"
            className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm"
          >
            <p className="eyebrow-dark">Plugin Explainer Videos</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              All {PLUGIN_VIDEO_INDEX.length} plugin explainer videos
            </h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              Every plugin product page includes an explainer video behind the
              play button on its featured image, with captions and a
              transcript. Choose a plugin to open its page and watch.
            </p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PLUGIN_VIDEO_INDEX.map((plugin) => (
                <li key={plugin.slug}>
                  <a
                    className="block rounded-2xl border border-slate-200 bg-[#f4f8fc] p-4 font-bold text-[#155282] hover:border-[#80b0dc]"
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
          </article>
        </div>
      </section>
    </main>
  );
}
