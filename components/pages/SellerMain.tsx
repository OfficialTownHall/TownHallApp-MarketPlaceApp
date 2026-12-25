// Page body converted verbatim from the static marketplace (seller.html);
// interactive behavior lives in components/marketplace-client.tsx.
import Breadcrumbs from "@/components/breadcrumbs";
export default function SellerMain() {
  return (
<main>
<section className="subhero seller-hero"><div className="wrap seller-hero-grid">
<div><p className="eyebrow">Sell on the Marketplace</p><h1 className="text-4xl font-extrabold md:text-5xl">Become a template &amp; plugin seller</h1>
<p className="mt-4 text-lg text-blue-100">Designers and developers: turn your TownHall work into income. Publish premium templates and plugins for member organizations — and keep <strong className="text-white">70% of every sale</strong>.</p>
<div className="seller-hero-actions"><a className="btn amber" href="#seller-signup">Sign Up as a Seller</a><a className="btn ghost" href="/shop">Browse Products</a></div>
<div className="seller-stats"><div><strong>70%</strong><span>revenue share</span></div><div><strong>9</strong><span>verticals</span></div><div><strong>Monthly</strong><span>payouts</span></div></div></div>
<div className="seller-collage"><img className="seller-collage-main" src="/assets/hero-bg-4.jpg" alt="TownHall members collaborating" />
<img className="seller-collage-small" src="/assets/hero-bg-2.jpg" alt="Members using TownHall" />
<span className="seller-badge">💰 Keep 70% of every sale</span></div>
</div></section>
<Breadcrumbs items={[{label:"Marketplace",href:"/"},{label:"Become a Seller"}]} />
<section className="py-14"><div className="wrap">
<div className="seller-boxes">
<article className="seller-box"><img loading="lazy" src="/assets/hero-bg-3.jpg" alt="TownHall meeting in progress" /><div><p className="seller-box-icon">💰</p><h2>Keep 70% of every sale</h2><p>You set the price. TownHall handles the storefront, checkout, licensing and delivery, and pays out monthly.</p></div></article>
<article className="seller-box"><img loading="lazy" src="/assets/products/member-owned-cooperative-pro.jpg" alt="Premium TownHall template preview" /><div><p className="seller-box-icon">🎨</p><h2>Templates &amp; plugins</h2><p>Sell complete vertical templates, design packs, or functional plugins that extend TownHall for a specific kind of organization.</p></div></article>
<article className="seller-box"><img loading="lazy" src="/assets/hero-bg-1.jpg" alt="Member organization audience" /><div><p className="seller-box-icon">🌎</p><h2>Reach member organizations</h2><p>Your products are listed by vertical with ratings and reviews, in front of communities already running TownHall.</p></div></article>
</div>



<div className="seller-how">
<div className="seller-how-media"><img loading="lazy" src="/assets/products/harbor-federal-member-portal.jpg" alt="Premium TownHall template listing" /><img loading="lazy" src="/assets/products/donor-crm-recurring-giving.jpg" alt="Premium TownHall plugin listing" /></div>
<div><p className="eyebrow-dark">How selling works</p><h2 className="text-3xl font-extrabold text-slate-900">From signup to first sale</h2>
<ol className="seller-steps">
<li><strong>1. Sign up</strong><span>Complete the form below and tell us what you build.</span></li>
<li><strong>2. Submit your product</strong><span>Template or plugin files, screenshots, description, price and the vertical it serves.</span></li>
<li><strong>3. Review &amp; listing</strong><span>We check quality, compatibility and licensing, then publish your product page with ratings and reviews.</span></li>
<li><strong>4. Earn income</strong><span>Customers buy and install from their TownHall admin panel; you keep 70% of every sale, paid monthly.</span></li>
</ol>
<div className="seller-basics"><h3>Seller basics</h3><ul><li>Products must work with the current TownHall app.</li><li>Single-site license, with 1 year of updates included for buyers.</li><li>You keep ownership of your work; you grant TownHall the right to sell and deliver it.</li><li>Support your buyers and keep products updated for new TownHall releases.</li></ul></div>
</div></div>

<div id="seller-signup" className="seller-signup">
<div className="seller-signup-media"><img loading="lazy" src="/assets/hero-bg-2.jpg" alt="Designers and developers building for TownHall" /><div className="seller-signup-quote"><p>“Publish once, sell to every TownHall community in your vertical — and keep 70% of every sale.”</p><span>TownHall Marketplace</span></div></div>
<div id="seller-form-wrap" className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm md:p-9">
<h2 className="text-2xl font-extrabold text-slate-900">Seller sign-up</h2><p className="mt-2 text-slate-500">Tell us about you and what you want to sell. We review every application.</p>
<p id="seller-error" className="mt-5 hidden rounded-xl bg-red-50 p-4 font-semibold text-red-700" role="alert"></p>
<form id="seller-form" className="seller-form mt-6 grid gap-5" noValidate>
<div className="grid gap-5 sm:grid-cols-2"><label>Full name<input name="name" type="text" autoComplete="name" required placeholder="Your name" /></label><label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label></div>
<label>Seller / store name<input name="store" type="text" required placeholder="e.g. OpenBoard Studio" /></label>
<div className="grid gap-5 sm:grid-cols-2"><label>I will sell<select name="type" required><option value="">Choose…</option><option>Premium Templates</option><option>Premium Plugins</option><option>Templates &amp; Plugins</option></select></label>
<label>Primary vertical<select name="vertical" required><option value="">Choose…</option><option>Cooperatives</option><option>Non-Profits</option><option>Credit Unions</option><option>Home Owner Associations</option><option>Local Governments</option><option>Healthcare</option><option>Education</option><option>Technology</option><option>Trade Associations</option><option>Multiple verticals</option></select></label></div>
<label>Portfolio / website (optional)<input name="website" type="url" placeholder="https://your-studio.example" /></label>
<label>What do you plan to sell?<textarea name="about" rows={4} placeholder="Describe your first template or plugin, who it is for, and what it does."></textarea></label>
<label className="seller-agree"><input name="agree" type="checkbox" required /><span> I agree to the seller terms: I own the work I submit, it works with the current TownHall app, and I will support buyers and keep it updated.</span></label>
<button className="btn amber justify-center" type="submit">Sign Up as a Seller</button>
<p className="text-sm text-slate-400">Demo sign-up: this static page validates and saves your application in your browser only — no account is created and nothing is sent until seller accounts are wired to a server.</p>
</form></div>
<div id="seller-success" className="hidden rounded-3xl border border-emerald-200 bg-emerald-50 p-9 text-center"><p className="text-5xl">✅</p><h2 className="mt-4 text-2xl font-extrabold text-slate-900">Application received</h2><p className="mt-3 text-slate-600">Thanks — <strong id="seller-store-name"></strong> is on the list. We will review your application and follow up at <strong id="seller-email-confirm"></strong> with next steps for submitting your first product.</p><a className="btn mt-7" href="/shop">Browse the Marketplace</a></div>

</div>
</div></section>
</main>
  );
}
