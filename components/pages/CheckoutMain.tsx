// Page body converted verbatim from the static marketplace (checkout.html);
// interactive behavior lives in components/marketplace-client.tsx.
import Breadcrumbs from "@/components/breadcrumbs";
export default function CheckoutMain() {
  return (
<main><section className="subhero"><div className="wrap"><p className="eyebrow">Marketplace</p><h1 className="text-4xl font-extrabold md:text-5xl">Checkout</h1><p className="mt-3 text-blue-100" id="checkout-mode-note">Demo checkout — no real payment is processed and no card details are stored or sent anywhere.</p></div></section>
<Breadcrumbs items={[{label:"Marketplace",href:"/"},{label:"Shopping Cart",href:"/cart"},{label:"Checkout"}]} />
<section className="bg-[#f4f8fc] py-12"><div className="wrap">
<p id="checkout-error" role="alert" className="mb-6 hidden rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700"></p>
<div id="checkout-wrap" className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
<form id="checkout-form" className="space-y-6" noValidate>
<div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm"><h2 className="text-2xl font-extrabold text-slate-900">1 · Your details</h2>
<div className="mt-5 grid gap-4 sm:grid-cols-2">
<label className="text-sm font-semibold text-slate-700">Full name<input required name="name" className="filter-input" placeholder="Jane Member" autoComplete="name" /></label>
<label className="text-sm font-semibold text-slate-700">Email address<input required type="email" name="email" className="filter-input" placeholder="jane@example.org" autoComplete="email" /></label>
<label className="text-sm font-semibold text-slate-700">Organization<input required name="org" className="filter-input" placeholder="Maple Grove HOA" /></label>
<label className="text-sm font-semibold text-slate-700">TownHall site URL<input name="site" className="filter-input" placeholder="https://members.example.org" /></label></div></div>
<div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm" id="billing-section"><h2 className="text-2xl font-extrabold text-slate-900">2 · Billing address</h2>
<p className="mt-2 text-sm text-slate-500">The address associated with your payment method. Digital templates and plugins are delivered by email — nothing is shipped.</p>
<div className="mt-5 grid gap-4 sm:grid-cols-2">
<label className="text-sm font-semibold text-slate-700 sm:col-span-2">Street address<input required name="address1" className="filter-input" placeholder="123 Main Street" autoComplete="billing street-address" /></label>
<label className="text-sm font-semibold text-slate-700 sm:col-span-2">Apartment, suite, etc. <span className="font-normal text-slate-400">(optional)</span><input name="address2" className="filter-input" placeholder="Suite 200" autoComplete="billing address-line2" /></label>
<label className="text-sm font-semibold text-slate-700">City<input required name="city" className="filter-input" placeholder="Riverton" autoComplete="billing address-level2" /></label>
<label className="text-sm font-semibold text-slate-700">State / Province<input required name="state" className="filter-input" placeholder="FL" autoComplete="billing address-level1" /></label>
<label className="text-sm font-semibold text-slate-700">ZIP / Postal code<input required name="zip" className="filter-input" placeholder="33401" autoComplete="billing postal-code" /></label>
<label className="text-sm font-semibold text-slate-700">Country<select required name="country" className="filter-input" autoComplete="billing country-name">
<option value="United States" selected>United States</option><option value="Canada">Canada</option><option value="United Kingdom">United Kingdom</option><option value="Australia">Australia</option><option value="New Zealand">New Zealand</option><option value="Ireland">Ireland</option><option value="Germany">Germany</option><option value="France">France</option><option value="Spain">Spain</option><option value="Italy">Italy</option><option value="Netherlands">Netherlands</option><option value="Belgium">Belgium</option><option value="Switzerland">Switzerland</option><option value="Austria">Austria</option><option value="Sweden">Sweden</option><option value="Norway">Norway</option><option value="Denmark">Denmark</option><option value="Finland">Finland</option><option value="Poland">Poland</option><option value="Portugal">Portugal</option><option value="Mexico">Mexico</option><option value="Brazil">Brazil</option><option value="India">India</option><option value="Japan">Japan</option><option value="Singapore">Singapore</option><option value="South Africa">South Africa</option><option value="Other">Other</option>
</select></label>
<label className="text-sm font-semibold text-slate-700 sm:col-span-2">Phone <span className="font-normal text-slate-400">(optional)</span><input type="tel" name="phone" className="filter-input" placeholder="(561) 555-0100" autoComplete="billing tel" /></label></div></div>
<div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm" id="payment-section"><h2 className="text-2xl font-extrabold text-slate-900">3 · Payment <span className="ml-2 rounded-full bg-amber-100 px-3 py-1 align-middle text-xs font-bold text-amber-800">DEMO</span></h2>
<div className="mt-5 grid gap-4 sm:grid-cols-2">
<label className="text-sm font-semibold text-slate-700 sm:col-span-2">Card number<input required name="card" inputMode="numeric" className="filter-input" placeholder="4242 4242 4242 4242" maxLength={23} /></label>
<label className="text-sm font-semibold text-slate-700">Expiry<input required name="expiry" className="filter-input" placeholder="12/28" maxLength={5} /></label>
<label className="text-sm font-semibold text-slate-700">CVC<input required name="cvc" inputMode="numeric" className="filter-input" placeholder="123" maxLength={4} /></label>
<label className="text-sm font-semibold text-slate-700 sm:col-span-2">Name on card<input required name="cardname" className="filter-input" placeholder="JANE MEMBER" /></label></div>
<div id="saved-card-note" className="mt-4 hidden rounded-xl bg-[#eef6fd] p-4 text-sm font-semibold text-[#155282]"></div>
<label className="mt-4 flex cursor-pointer items-start gap-3 text-sm font-semibold text-slate-700"><input type="checkbox" name="savecard" className="mt-0.5 h-[18px] w-[18px] flex-none accent-[#2e7cc0]" /><span>Save this card for future purchases<span className="block text-xs font-normal text-slate-400">Saved securely with the payment provider (Stripe) as a token — only the card brand and last 4 digits are kept for display. Your full card number and CVC are never stored.</span></span></label>
<p className="mt-4 text-xs text-slate-400">This is a demonstration checkout. Card details never leave your browser and are never stored.</p></div>
<button className="btn amber w-full justify-center !py-4 text-lg" type="submit" id="place-order">Place Order</button></form>
<aside><div className="sticky top-32 rounded-3xl border border-slate-200 bg-white p-7 shadow-lg"><h2 className="text-2xl font-extrabold text-slate-900">Your Order</h2><div id="checkout-items" className="mt-5"></div><div id="checkout-summary" className="mt-5"></div></div></aside>
</div>
<div id="order-confirmation" className="hidden mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-white p-10 text-center shadow-lg">
<div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-4xl text-emerald-600">✓</div>
<h2 className="mt-5 text-3xl font-extrabold text-slate-900">Thank you for your order!</h2>
<p className="mt-3 text-slate-600" id="order-confirmation-text">Order <strong id="order-number" className="text-slate-900"></strong> is confirmed. Download links and license keys would normally be emailed to <strong id="order-email"></strong> — this demo does not send email or process payment.</p>
<div id="order-licenses" className="mt-6 text-left"></div>
<div id="order-items" className="mt-6 text-left"></div>
<div id="order-address" className="mt-6 rounded-2xl bg-[#f4f8fc] p-5 text-left"></div>
<div className="mt-8 flex flex-wrap justify-center gap-3"><a className="btn" href="/account/downloads">Go to My Downloads</a><a className="btn ghost" href="/account/documentation">Documentation</a><a className="btn ghost" href="/shop">Continue Shopping</a></div></div>
</div></section></main>
  );
}
