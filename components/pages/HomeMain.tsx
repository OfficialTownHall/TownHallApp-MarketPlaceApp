// Page body converted from the static marketplace (index.html);
// product cards render from the server catalog (MySQL published
// products when DATABASE_URL is configured, otherwise the labelled
// demo catalog) so admin edits show on the storefront.
// Interactive behavior lives in components/marketplace-client.tsx.
import TopPicks from "@/components/top-picks";
import ProductCard from "@/components/product-card";
import type { Product } from "@/lib/products";

export default function HomeMain({ products }: { products: Product[] }) {
  const hasTemplates = products.some((p) => p.type === "Template");
  const hasPlugins = products.some((p) => p.type === "Plugin");
  return (
<main>
<section className="hero"><div className="hero-bg" aria-hidden="true"><span></span><span></span><span></span><span></span></div><div className="wrap hero-grid">
<div><p className="eyebrow">TownHall Marketplace</p><h1 className="text-4xl font-extrabold leading-tight md:text-6xl">{hasTemplates ? "Premium templates & plugins for your TownHall." : "Premium plugins for your TownHall."}</h1>
<p className="mt-5 max-w-xl text-lg text-blue-100">Give your cooperative, nonprofit, credit union, HOA, city, school or association a head start — powerful premium {hasTemplates ? "templates and plugins" : "plugins"}, ready to install on your TownHall.</p>
<form className="mt-7 flex max-w-xl overflow-hidden rounded-full bg-white p-1.5 shadow-xl" action="/shop" method="get"><input name="q" type="search" placeholder={hasTemplates ? "Search premium templates & plugins…" : "Search premium plugins…"} className="min-w-0 flex-1 px-4 text-slate-800 outline-none" aria-label="Search the marketplace" /><button className="btn amber !py-2.5" type="submit">Search</button></form>
<div className="hero-stats mt-7 flex flex-wrap gap-6 text-sm text-blue-100"><span><strong className="text-white text-xl">{products.length}</strong> {hasTemplates ? "products" : "plugins"}</span><span><strong className="text-white text-xl">9</strong> verticals</span><span><strong className="text-white text-xl">4.8★</strong> average rating</span><span><strong className="text-white text-xl">12k+</strong> downloads</span></div></div>
<div className="hero-video"><img src="/assets/marketplace-explainer-poster.jpg" alt="Council meeting in a town hall council chamber" /><button className="hero-play" type="button" aria-label="Play Marketplace explainer video"><span aria-hidden="true">▶</span><b>Watch: Buy &amp; Sell on the Marketplace</b></button></div>
</div></section>
<section className="border-b border-slate-200 bg-white py-8" id="verticals"><div className="wrap"><div className="market-tools">
<div className="vertical-dropdown"><button className="vertical-toggle" id="vertical-toggle" type="button" aria-haspopup="true" aria-expanded="false">Browse by Vertical <span aria-hidden="true">▾</span></button><div className="vertical-menu" id="vertical-menu" role="menu" hidden><a role="menuitem" href="#" data-vertical-filter="all"><span className="vertical-dot" style={{background: "#0d1b2e"}}></span>All Verticals</a><a role="menuitem" href="#" data-vertical-filter="cooperatives"><span className="vertical-dot" style={{background: "#2e7cc0"}}></span>Cooperatives</a><a role="menuitem" href="#" data-vertical-filter="non-profits"><span className="vertical-dot" style={{background: "#665c99"}}></span>Non-Profits</a><a role="menuitem" href="#" data-vertical-filter="credit-unions"><span className="vertical-dot" style={{background: "#114a73"}}></span>Credit Unions</a><a role="menuitem" href="#" data-vertical-filter="home-owner-associations"><span className="vertical-dot" style={{background: "#5c7a3f"}}></span>Home Owner Associations</a><a role="menuitem" href="#" data-vertical-filter="local-governments"><span className="vertical-dot" style={{background: "#1b5e43"}}></span>Local Governments</a><a role="menuitem" href="#" data-vertical-filter="healthcare"><span className="vertical-dot" style={{background: "#0f7a94"}}></span>Healthcare</a><a role="menuitem" href="#" data-vertical-filter="education"><span className="vertical-dot" style={{background: "#2f4da1"}}></span>Education</a><a role="menuitem" href="#" data-vertical-filter="technology"><span className="vertical-dot" style={{background: "#5b5bd6"}}></span>Technology</a><a role="menuitem" href="#" data-vertical-filter="trade-associations"><span className="vertical-dot" style={{background: "#8a3b2e"}}></span>Trade Associations</a></div></div>
<div className="product-tabs" role="tablist" aria-label="Product category"><button role="tab" aria-selected="true" className="product-tab active" data-product-tab="all" type="button">All Products</button>{hasTemplates && <button role="tab" aria-selected="false" className="product-tab" data-product-tab="Template" type="button">Premium Templates</button>}{hasPlugins && <button role="tab" aria-selected="false" className="product-tab" data-product-tab="Plugin" type="button">Premium Plugins</button>}</div>
</div>
<p className="tab-status" id="tab-status" role="status">Showing all {hasTemplates ? "premium templates and plugins" : "premium plugins"}.</p></div></section>
<TopPicks products={products} />
<div id="verticals">
<section id="cooperatives" className="scroll-mt-32 py-12 bg-white">
<div className="wrap"><div className="mb-7 flex flex-wrap items-end justify-between gap-4">
<div><p className="eyebrow-dark" style={{color: "#2e7cc0"}}>Business Vertical</p><h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">Cooperatives</h2><p className="mt-2 max-w-2xl text-slate-600">Member-owned organizations, electric co-ops, food co-ops and cooperative boards.</p></div>
<a href="/shop?vertical=cooperatives" className="font-bold hover:underline" style={{color: "#2e7cc0"}}>View all Cooperatives →</a></div>
<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{products.filter((p) => p.vertical === "cooperatives").map((p) => <ProductCard key={p.slug} product={p} />)}</div></div></section>
<section id="non-profits" className="scroll-mt-32 py-12 bg-[#f4f8fc]">
<div className="wrap"><div className="mb-7 flex flex-wrap items-end justify-between gap-4">
<div><p className="eyebrow-dark" style={{color: "#665c99"}}>Business Vertical</p><h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">Non-Profits</h2><p className="mt-2 max-w-2xl text-slate-600">Charities, foundations and mission-driven teams that live on member engagement.</p></div>
<a href="/shop?vertical=non-profits" className="font-bold hover:underline" style={{color: "#665c99"}}>View all Non-Profits →</a></div>
<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{products.filter((p) => p.vertical === "non-profits").map((p) => <ProductCard key={p.slug} product={p} />)}</div></div></section>
<section id="credit-unions" className="scroll-mt-32 py-12 bg-white">
<div className="wrap"><div className="mb-7 flex flex-wrap items-end justify-between gap-4">
<div><p className="eyebrow-dark" style={{color: "#114a73"}}>Business Vertical</p><h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">Credit Unions</h2><p className="mt-2 max-w-2xl text-slate-600">Member-owned financial institutions, boards, committees and member services.</p></div>
<a href="/shop?vertical=credit-unions" className="font-bold hover:underline" style={{color: "#114a73"}}>View all Credit Unions →</a></div>
<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{products.filter((p) => p.vertical === "credit-unions").map((p) => <ProductCard key={p.slug} product={p} />)}</div></div></section>
<section id="home-owner-associations" className="scroll-mt-32 py-12 bg-[#f4f8fc]">
<div className="wrap"><div className="mb-7 flex flex-wrap items-end justify-between gap-4">
<div><p className="eyebrow-dark" style={{color: "#5c7a3f"}}>Business Vertical</p><h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">Home Owner Associations</h2><p className="mt-2 max-w-2xl text-slate-600">HOAs, condo associations and planned communities of every size.</p></div>
<a href="/shop?vertical=home-owner-associations" className="font-bold hover:underline" style={{color: "#5c7a3f"}}>View all Home Owner Associations →</a></div>
<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{products.filter((p) => p.vertical === "home-owner-associations").map((p) => <ProductCard key={p.slug} product={p} />)}</div></div></section>
<section id="local-governments" className="scroll-mt-32 py-12 bg-white">
<div className="wrap"><div className="mb-7 flex flex-wrap items-end justify-between gap-4">
<div><p className="eyebrow-dark" style={{color: "#1b5e43"}}>Business Vertical</p><h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">Local Governments</h2><p className="mt-2 max-w-2xl text-slate-600">Cities, towns, counties and civic boards serving the public in the open.</p></div>
<a href="/shop?vertical=local-governments" className="font-bold hover:underline" style={{color: "#1b5e43"}}>View all Local Governments →</a></div>
<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{products.filter((p) => p.vertical === "local-governments").map((p) => <ProductCard key={p.slug} product={p} />)}</div></div></section>
<section id="healthcare" className="scroll-mt-32 py-12 bg-[#f4f8fc]">
<div className="wrap"><div className="mb-7 flex flex-wrap items-end justify-between gap-4">
<div><p className="eyebrow-dark" style={{color: "#0f7a94"}}>Business Vertical</p><h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">Healthcare</h2><p className="mt-2 max-w-2xl text-slate-600">Health alliances, clinics and patient communities with governance at the core.</p></div>
<a href="/shop?vertical=healthcare" className="font-bold hover:underline" style={{color: "#0f7a94"}}>View all Healthcare →</a></div>
<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{products.filter((p) => p.vertical === "healthcare").map((p) => <ProductCard key={p.slug} product={p} />)}</div></div></section>
<section id="education" className="scroll-mt-32 py-12 bg-white">
<div className="wrap"><div className="mb-7 flex flex-wrap items-end justify-between gap-4">
<div><p className="eyebrow-dark" style={{color: "#2f4da1"}}>Business Vertical</p><h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">Education</h2><p className="mt-2 max-w-2xl text-slate-600">School districts, PTAs, alumni associations and education foundations.</p></div>
<a href="/shop?vertical=education" className="font-bold hover:underline" style={{color: "#2f4da1"}}>View all Education →</a></div>
<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{products.filter((p) => p.vertical === "education").map((p) => <ProductCard key={p.slug} product={p} />)}</div></div></section>
<section id="technology" className="scroll-mt-32 py-12 bg-[#f4f8fc]">
<div className="wrap"><div className="mb-7 flex flex-wrap items-end justify-between gap-4">
<div><p className="eyebrow-dark" style={{color: "#5b5bd6"}}>Business Vertical</p><h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">Technology</h2><p className="mt-2 max-w-2xl text-slate-600">Tech collectives, open-source projects and developer communities.</p></div>
<a href="/shop?vertical=technology" className="font-bold hover:underline" style={{color: "#5b5bd6"}}>View all Technology →</a></div>
<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{products.filter((p) => p.vertical === "technology").map((p) => <ProductCard key={p.slug} product={p} />)}</div></div></section>
<section id="trade-associations" className="scroll-mt-32 py-12 bg-white">
<div className="wrap"><div className="mb-7 flex flex-wrap items-end justify-between gap-4">
<div><p className="eyebrow-dark" style={{color: "#8a3b2e"}}>Business Vertical</p><h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">Trade Associations</h2><p className="mt-2 max-w-2xl text-slate-600">Professional and trade associations, chambers and industry groups.</p></div>
<a href="/shop?vertical=trade-associations" className="font-bold hover:underline" style={{color: "#8a3b2e"}}>View all Trade Associations →</a></div>
<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{products.filter((p) => p.vertical === "trade-associations").map((p) => <ProductCard key={p.slug} product={p} />)}</div></div></section>
</div>
<section className="border-t border-[#d5e3f0] bg-[#eef6fd] py-16"><div className="wrap">
<div className="mx-auto max-w-3xl rounded-3xl border border-[#d5e3f0] border-t-4 border-t-[#2e7cc0] bg-white px-6 py-12 text-center shadow-sm md:px-12">
<p className="eyebrow-dark">For Designers &amp; Developers</p>
<h2 className="mt-2 text-3xl font-extrabold text-slate-900 md:text-4xl">Build It. Upload It. Sell It.</h2>
<p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-600">Designers and developers can build TownHall templates and plugins, upload them to the Marketplace, and sell them to TownHall communities. Keep 70% of every sale, with payouts monthly.</p>
<ul className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm font-bold text-slate-800">
<li>Build</li><li aria-hidden="true" className="text-[#2e7cc0]">·</li>
<li>Upload</li><li aria-hidden="true" className="text-[#2e7cc0]">·</li>
<li>Sell</li>
</ul>
<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
<a className="btn amber" href="/seller">Become a Seller</a>
<a className="btn ghost" href="/shop">Browse Products</a>
</div>
</div>
</div></section></main>
  );
}
