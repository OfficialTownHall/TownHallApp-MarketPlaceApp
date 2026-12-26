// Page body converted from the static marketplace (shop.html);
// product cards render from the server catalog (MySQL published
// products when DATABASE_URL is configured, otherwise the labelled
// demo catalog). Filters live in components/marketplace-client.tsx.
import Breadcrumbs from "@/components/breadcrumbs";
import ProductCard from "@/components/product-card";
import type { Product } from "@/lib/products";

export default function ShopMain({ products }: { products: Product[] }) {
  const hasTemplates = products.some((p) => p.type === "Template");
  const hasPlugins = products.some((p) => p.type === "Plugin");
  return (
<main><section className="subhero"><div className="wrap"><p className="eyebrow" id="shop-eyebrow">Marketplace</p><h1 id="shop-title" className="text-4xl font-extrabold md:text-5xl">{hasTemplates ? "Shop templates & plugins" : "Shop premium plugins"}</h1><p className="mt-3 max-w-2xl text-blue-100">Filter by business vertical{hasTemplates && hasPlugins ? ", product type" : ""}, price and rating. Every product installs from your TownHall admin panel.</p></div></section>
<Breadcrumbs items={[{label:"Marketplace",href:"/"},{label:"Shop"}]} />
<section className="bg-[#f4f8fc] py-10"><div className="wrap">
<div className={`mb-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${hasTemplates && hasPlugins ? "md:grid-cols-5" : "md:grid-cols-4"}`}>
<label className="text-sm font-semibold text-slate-700 md:col-span-2">Search<input id="f-q" type="search" placeholder="Search products…" className="filter-input" /></label>
<label className="text-sm font-semibold text-slate-700">Vertical<select id="f-vertical" className="filter-input"><option value="">All verticals</option><option value="cooperatives">Cooperatives</option><option value="non-profits">Non-Profits</option><option value="credit-unions">Credit Unions</option><option value="home-owner-associations">Home Owner Associations</option><option value="local-governments">Local Governments</option><option value="healthcare">Healthcare</option><option value="education">Education</option><option value="technology">Technology</option><option value="trade-associations">Trade Associations</option></select></label>
{hasTemplates && hasPlugins && <label className="text-sm font-semibold text-slate-700">Type<select id="f-type" className="filter-input"><option value="">Templates &amp; plugins</option><option>Template</option><option>Plugin</option></select></label>}{!(hasTemplates && hasPlugins) && <select id="f-type" className="hidden" aria-hidden="true" tabIndex={-1}><option value="">{hasTemplates ? "Templates" : "Plugins"}</option></select>}
<label className="text-sm font-semibold text-slate-700">Sort by<select id="f-sort" className="filter-input"><option value="featured">Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="rating">Highest rated</option><option value="name">Name A–Z</option></select></label>
</div>
<p id="shop-count" className="mb-5 font-semibold text-slate-600"></p>
<div id="shop-grid" className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{products.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
<p id="shop-empty" className="hidden rounded-2xl bg-white p-10 text-center text-slate-500">No products match those filters. <button className="font-bold text-[#155282] underline" id="f-clear">Clear filters</button></p>
</div></section></main>
  );
}
