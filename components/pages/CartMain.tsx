// Page body converted verbatim from the static marketplace (cart.html);
// interactive behavior lives in components/marketplace-client.tsx.
import Breadcrumbs from "@/components/breadcrumbs";
export default function CartMain() {
  return (
<main><section className="subhero"><div className="wrap"><p className="eyebrow">Marketplace</p><h1 className="text-4xl font-extrabold md:text-5xl">Shopping Cart</h1></div></section>
<Breadcrumbs items={[{label:"Marketplace",href:"/"},{label:"Shopping Cart"}]} />
<section className="bg-[#f4f8fc] py-12"><div className="wrap grid gap-10 lg:grid-cols-[1.6fr_1fr]">
<p id="cart-cancel-note" className="hidden mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">Stripe checkout was cancelled. No payment was taken and your cart is unchanged.</p><div id="cart-items" className="space-y-4"></div>
<aside><div className="sticky top-32 rounded-3xl border border-slate-200 bg-white p-7 shadow-lg"><h2 className="text-2xl font-extrabold text-slate-900">Order Summary</h2>
<div id="cart-summary" className="mt-5"></div>
<label className="mt-5 block text-sm font-semibold text-slate-700">Discount code<input id="discount" className="filter-input" placeholder="Try TOWNHALL10" /></label>
<button id="apply-discount" className="btn ghost mt-3 w-full justify-center !py-2.5 text-sm">Apply Code</button>
<a href="/checkout" id="to-checkout" className="btn amber mt-5 w-full justify-center !py-3.5">Proceed to Checkout</a>
<a href="/shop" className="mt-3 block text-center font-semibold text-[#155282] hover:underline">Continue shopping</a>
<p className="mt-4 text-center text-xs text-slate-400">Instant download · 30-day money-back guarantee</p></div></aside>
</div></section></main>
  );
}
