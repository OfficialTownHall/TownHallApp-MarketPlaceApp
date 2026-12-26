import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductCard from "@/components/product-card";
import { getCatalogProduct } from "@/lib/catalog";
import { productOgImage } from "@/lib/og";
import ProductGallery from "@/components/product-gallery";
import PluginVideo from "@/components/plugin-video";
import PluginReviewsCarousel from "@/components/plugin-reviews-carousel";
import WriteReview from "@/components/write-review";
import pluginDefinitions from "@/lib/plugin-definitions.json";
import templateDefinitions from "@/lib/template-definitions.json";

// Exact 45 plugin + 45 template slugs that ship an explainer video at
// /assets/videos/{plugins,templates}/<slug>.mp4 (+ .vtt captions,
// .txt transcript, .jpg poster). Later admin-added products keep the
// plain featured image unless an admin uploads a featured video.
const PLUGIN_VIDEO_SLUGS = new Set(
  (pluginDefinitions as { slug: string }[]).map((plugin) => plugin.slug),
);
const TEMPLATE_VIDEO_SLUGS = new Set(
  (templateDefinitions as { slug: string }[]).map((template) => template.slug),
);
import Breadcrumbs from "@/components/breadcrumbs";
import { galleryFor, faqsFor, installFor, docsFor, relatedFor, aboutFor, templateDefFor } from "@/lib/product-extras";

// Dynamic so MySQL product edits (price/title/status) show immediately;
// without a database the labelled demo catalog is used.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const found = await getCatalogProduct(slug);
  const p = found?.product;
  if (!p) return {};
  const title = `${p.name} | TownHall Marketplace`;
  return {
    title,
    description: p.tagline,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: {
      type: "website",
      siteName: "TownHall Marketplace",
      title,
      description: p.tagline,
      url: `https://marketplace.townhall.software/products/${p.slug}`,
      images: [productOgImage(p.slug, p.name)],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: p.tagline,
      images: [productOgImage(p.slug, p.name).url],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = await getCatalogProduct(slug);
  if (!found) notFound();
  const p = found.product;
  const details = found.details;
  const related = relatedFor(p, found.all);
  const typeLower = p.type.toLowerCase();
  const isPlugin45 = PLUGIN_VIDEO_SLUGS.has(p.slug);
  const isTemplate45 = TEMPLATE_VIDEO_SLUGS.has(p.slug);
  const hasExplainer = isPlugin45 || isTemplate45;
  const videoDir = isTemplate45 ? "templates" : "plugins";
  const defaultVideo = hasExplainer ? `/assets/videos/${videoDir}/${p.slug}.mp4` : null;
  const defaultPoster = hasExplainer ? `/assets/videos/${videoDir}/${p.slug}.jpg` : "";

  return (
    <main>
      <section className="subhero">
        <div className="wrap">
          <p className="eyebrow">{p.type} · {p.vertical_name}</p>
          <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">{p.name}</h1>
          <p className="mt-3 max-w-3xl text-lg text-blue-100">{p.tagline}</p>
        </div>
      </section>
      <Breadcrumbs items={[{label:"Marketplace",href:"/"},{label:"Shop",href:"/shop"},{label:p.vertical_name,href:`/shop?vertical=${p.vertical}`},{label:p.name}]} />
      <section className="bg-[#f4f8fc] py-12">
        <div className="wrap grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <div className="overflow-hidden rounded-3xl shadow-lg">
              <PluginVideo
                slug={p.slug}
                name={p.name}
                tagline={p.tagline}
                verticalName={p.vertical_name}
                imageSrc={p.img.startsWith("http") || p.img.startsWith("data:") ? p.img : `/${p.img.replace(/^\//, "")}`}
                videoSrc={defaultVideo}
                captionsSrc={hasExplainer ? `/assets/videos/${videoDir}/${p.slug}.vtt` : null}
                transcriptSrc={hasExplainer ? `/assets/videos/${videoDir}/${p.slug}.txt` : null}
                posterSrc={defaultPoster}
                explainerLabel={isTemplate45 ? "Template Explainer Video" : "Plugin Explainer Video"}
                uploadedVideoSrc={p.featuredVideo && p.featuredVideo !== defaultVideo ? p.featuredVideo : ""}
                uploadedPosterSrc={p.featuredVideoPoster && p.featuredVideoPoster !== defaultPoster ? p.featuredVideoPoster : ""}
              />
            </div>
            <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <h2 className="text-2xl font-extrabold text-slate-900">About this {typeLower}</h2>
              <p className="mt-3 leading-relaxed text-slate-600">{aboutFor(p)}</p>
              <p className="mt-3 leading-relaxed text-slate-600">
                Every purchase includes free updates for one year, installation documentation, and
                support from {p.author} through the TownHall ticket system.
              </p>
              <h3 className="mt-7 text-xl font-bold text-slate-900">What&apos;s included</h3>
              <ul className="mt-4 grid gap-3 text-slate-700 sm:grid-cols-2">
                {p.features.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <span
                      className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ background: p.primary }}
                    >
                      ✓
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <ProductGallery
                images={galleryFor(p)}
                title={p.name}
                captions={
                  isTemplate45
                    ? [
                        `${p.name} featured image`,
                        `${p.name} home page screenshot`,
                        `${p.name} TownHall petitions & voting screenshot`,
                        `${p.name} mobile screenshot`,
                      ]
                    : isPlugin45
                    ? (() => {
                        const def = (pluginDefinitions as any[]).find((d) => d.slug === p.slug);
                        const settings = (def?.settings || []).map((x: any) => x.label).join(", ");
                        const fields = (def?.fields || []).slice(0, 4).map((x: any) => x.label).join(", ");
                        return [
                          `${p.name} featured image`,
                          `${p.name} activated in TownHall Admin — settings: ${settings}`,
                          `${p.name} member view — ${def?.recordLabel || "records"}: ${fields}`,
                        ];
                      })()
                    : []
                }
              />
              <h3 className="mt-7 text-xl font-bold text-slate-900">Frequently Asked Questions</h3>
              <div>{faqsFor(p).map(f=><details className="faq-item" key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
              <h3 className="mt-7 text-xl font-bold text-slate-900">Installation Instructions</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-6 text-slate-600">{installFor(p).map(step=><li key={step}>{step}</li>)}</ol>
              <h3 className="mt-7 text-xl font-bold text-slate-900">Documentation</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{docsFor(p)}</p>
              <h3 className="mt-7 text-xl font-bold text-slate-900">Requirements</h3>
              <p className="mt-2 text-slate-600">
                TownHall app (current release) on your own domain. Installs from Admin → {p.type === "Template" ? "TEMPLATES" : "PLUGINS"} → Upload, paste your API key and
                choose Activate. No code changes required.
              </p>
            </div>
          </div>
          <aside>
            <div className="sticky top-32 rounded-3xl border border-slate-200 bg-white p-7 shadow-lg">
              <span
                className="rounded-full px-3 py-1 text-xs font-bold text-white"
                style={{ background: p.primary }}
              >
                {p.type} · {p.vertical_name}
              </span>
              <div className="mt-4 flex items-end gap-2">
                <span className="text-4xl font-extrabold text-slate-900">${Number.isInteger(p.price) ? p.price : p.price.toFixed(2)}</span>
                <span className="pb-1 text-slate-400 line-through">${details.listPrice}</span>
                <span className="pb-1 font-bold text-emerald-600">Save {details.savePct}%</span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-amber-500 tracking-tight" aria-label={`Rated ${p.rating} out of 5`}>
                  {p.rating >= 5 ? "★★★★★" : "★★★★⯨"}
                </span>
                {p.sampleReviews ? (<><strong>{p.rating.toFixed(1)}</strong>
                <span className="text-slate-400">({p.reviews} temporary sample reviews)</span></>) : p.reviews > 0 ? (<><strong>{p.rating}</strong>
                <span className="text-slate-400">({p.reviews} reviews)</span></>) : (
                <><span className="font-bold text-slate-800">{p.rating.toFixed(1)}</span><span className="text-slate-400">no reviews yet</span></>)}
              </div>
              <button className="btn mt-6 w-full justify-center !py-3.5" data-add-to-cart={p.slug}>
                Add to Cart
              </button>
              <button className="btn buy-now-orange mt-3 w-full justify-center !py-3.5" data-buy-now={p.slug}>
                Buy Now
              </button>
              <dl
                className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-sm"
                style={{ marginTop: "24px", paddingTop: "20px" }}
              >
                <div className="flex justify-between">
                  <dt className="text-slate-400">Author</dt>
                  <dd className="font-semibold">{p.author}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Version</dt>
                  <dd className="font-semibold">{p.version}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Updated</dt>
                  <dd className="font-semibold">{p.updated}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Sales</dt>
                  <dd className="font-semibold">{p.sales}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">License</dt>
                  <dd className="font-semibold">Single site</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Updates</dt>
                  <dd className="font-semibold">1 year included</dd>
                </div>
              </dl>
              <p className="mt-5 rounded-xl bg-[#f4f8fc] p-3 text-center text-xs text-slate-500">
                Instant download after checkout · 30-day money-back guarantee
              </p>
            </div>
          </aside>
        </div>
        {!hasExplainer && (
        <div
          className="wrap"
          id="product-reviews"
          style={{ marginTop: "72px", paddingTop: "48px", borderTop: "1px solid #dbe7f3" }}
        >
          <p className="eyebrow-dark">Customer Reviews</p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: "18px",
              alignItems: "end",
            }}
          >
            <h2 className="text-3xl font-extrabold text-slate-900">Reviews for {p.name}</h2>
            <p style={{ margin: "0", color: "#475569" }}>
              <strong style={{ color: "#0f172a", fontSize: "24px" }}>{p.rating}</strong>{" "}
              <span style={{ color: "#f59e0b" }}>★★★★★</span> {p.reviews > 0 ? `from ${p.reviews} reviews` : "no reviews yet"} · {p.sales} sales
            </p>
          </div>
          <div className="review-slider" data-review-slider>
            <button
              className="review-arrow review-arrow-prev"
              type="button"
              data-review-prev
              aria-label="Previous reviews"
            >
              <svg
                width={22}
                height={22}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <div className="review-track" data-review-track tabIndex={0} aria-label="Customer reviews slider">
              {details.reviews.map((review, i) => (
                <article
                  key={`${review.name}-${i}`}
                  className="review-card"
                  style={{
                    background: "#fff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "24px",
                    padding: "26px",
                    boxShadow: "0 10px 28px rgba(13,27,46,.07)",
                  }}
                >
                  <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                    <span
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "50%",
                        background: p.primary,
                        color: "#fff",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: "800",
                      }}
                    >
                      {review.initials}
                    </span>
                    <div>
                      <strong style={{ color: "#0f172a" }}>{review.name}</strong>
                      <div style={{ color: "#64748b", fontSize: "14px" }}>{review.role}</div>
                    </div>
                  </div>
                  <p
                    style={{ margin: "16px 0 0", color: "#f59e0b", letterSpacing: "1px" }}
                    aria-label={`Rated ${review.rating.toFixed(1)} out of 5`}
                  >
                    {review.stars} <strong style={{ color: "#0f172a" }}>{review.rating.toFixed(1)}</strong>
                  </p>
                  <p style={{ margin: "12px 0 0", color: "#475569", lineHeight: "1.7" }}>{review.text}</p>
                  <p style={{ margin: "16px 0 0", color: "#94a3b8", fontSize: "13px" }}>{review.meta}</p>
                </article>
              ))}
            </div>
            <button
              className="review-arrow review-arrow-next"
              type="button"
              data-review-next
              aria-label="Next reviews"
            >
              <svg
                width={22}
                height={22}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <div className="review-dots" data-review-dots aria-label="Review slider position"></div>
          </div>
        </div>
        )}
        <div className="wrap mt-20 pt-12">
          <h2 className="text-3xl font-extrabold text-slate-900">Related Products</h2>
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((rel) => (
              <ProductCard key={rel.slug} product={rel} detailsLabel="View Details" />
            ))}
          </div>
        </div>
        {hasExplainer && (
          <div
            className="wrap"
            id="product-reviews"
            style={{ marginTop: "72px", paddingTop: "48px", borderTop: "1px solid #dbe7f3" }}
          >
            <p className="eyebrow-dark">Temporary Sample Reviews</p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                gap: "18px",
                alignItems: "end",
              }}
            >
              <div>
                <h2 className="text-3xl font-extrabold text-slate-900">
                  Sample reviews for {p.name}
                </h2>
                <p className="sample-reviews-note">
                  <strong style={{ color: "#0f172a", fontSize: "24px" }}>{p.rating.toFixed(1)}</strong>{" "}
                  <span style={{ color: "#f59e0b" }}>★★★★★</span> from {p.reviews} temporary
                  sample reviews · {p.sales} sales. These sample reviews are shown
                  for layout until genuine customer reviews replace them — they are
                  not customer reviews.
                </p>
              </div>
              <WriteReview slug={p.slug} productName={p.name} verticalName={p.vertical_name} />
            </div>
            <PluginReviewsCarousel
              reviews={details.reviews}
              productName={p.name}
              primary={p.primary}
            />
            <details className="sample-reviews-full-list">
              <summary>
                Read all {details.reviews.length} temporary sample reviews
              </summary>
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {details.reviews.map((review, i) => (
                  <article
                    key={`${review.name}-full-${i}`}
                    className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <strong className="text-slate-900">{review.name}</strong>
                      <span className="sample-pill">Temporary sample</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {review.role}
                      {review.date ? ` · ${review.date}` : ""}
                    </p>
                    <p
                      className="mt-3 text-amber-500"
                      aria-label={`Rated ${review.rating.toFixed(1)} out of 5`}
                    >
                      {review.stars}{" "}
                      <strong className="text-slate-900">{review.rating.toFixed(1)}</strong>
                    </p>
                    {review.title ? (
                      <h3 className="mt-2 font-bold text-slate-900">{review.title}</h3>
                    ) : null}
                    <p className="mt-2 leading-relaxed text-slate-600">{review.text}</p>
                    <p className="mt-3 text-sm text-slate-400">{review.meta}</p>
                  </article>
                ))}
              </div>
            </details>
          </div>
        )}
      </section>
    </main>
  );
}
