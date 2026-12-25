import type { Product } from "@/lib/products";

// Card markup matches the static marketplace product cards exactly.
export default function ProductCard({
  product: p,
  detailsLabel = "View Details",
}: {
  product: Product;
  detailsLabel?: string;
}) {
  return (
    <article
      className="product-card group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
      data-vertical={p.vertical}
      data-type={p.type}
      data-name={p.name.toLowerCase()}
      data-price={p.price}
      data-rating={p.rating}
    >
      <a href={`/products/${p.slug}`} className="relative block overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.img.startsWith("http") ? p.img : `/${p.img.replace(/^\//, "")}`}
          alt={`${p.name} ${p.type.toLowerCase()} preview`}
          className="aspect-[8/5] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
        {p.badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-[#231600] shadow">
            {p.badge}
          </span>
        ) : null}
        <span
          className="absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold text-white shadow"
          style={{ background: p.primary }}
        >
          {p.type}
        </span>
      </a>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-wider" style={{ color: p.primary }}>
          {p.vertical_name}
        </p>
        <h3 className="mt-1 text-lg font-bold leading-snug text-slate-900">
          <a className="hover:text-[#155282]" href={`/products/${p.slug}`}>
            {p.name}
          </a>
        </h3>
        <p className="mt-1 text-sm text-slate-500">by {p.author}</p>
        <div className="mt-2 flex items-center gap-2 text-sm">
          <span className="text-amber-500 tracking-tight" aria-label={`Rated ${p.rating} out of 5`}>
            {p.rating >= 5 ? "★★★★★" : "★★★★⯨"}
          </span>
          {p.sampleReviews ? (<>
          <span className="font-bold text-slate-800">{p.rating.toFixed(1)}</span>
          <span className="text-slate-400">({p.reviews} temporary sample reviews)</span></>) : p.reviews > 0 ? (<>
          <span className="font-bold text-slate-800">{p.rating}</span>
          <span className="text-slate-400">({p.reviews} reviews)</span></>) : (
          <><span className="font-bold text-slate-800">{p.rating.toFixed(1)}</span><span className="text-slate-400">no reviews yet</span></>)}
        </div>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{p.tagline}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-2xl font-extrabold text-slate-900">${Number.isInteger(p.price) ? p.price : p.price.toFixed(2)}</span>
          {p.sales > 0 ? <span className="text-xs text-slate-400">{p.sales} sales</span> : <span className="text-xs text-slate-400">New listing</span>}
        </div>
        <div className="mt-3 flex gap-2">
          <a
            className="btn view-details justify-center !px-4 !py-2.5 text-sm"
            href={`/products/${p.slug}`}
            aria-label={`View details for ${p.name}`}
          >
            {detailsLabel}
          </a>
          <button
            className="btn flex-1 justify-center !px-4 !py-2.5 text-sm"
            data-add-to-cart={p.slug}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
