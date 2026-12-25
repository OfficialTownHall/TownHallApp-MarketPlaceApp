"use client";
import { useEffect, useState } from "react";

type Any = any;

export default function CheckoutConfirmation() {
  const [data, setData] = useState<Any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get("session_id")
      ? `session_id=${encodeURIComponent(params.get("session_id")!)}`
      : params.get("order")
        ? `order=${encodeURIComponent(params.get("order")!)}`
        : "";
    if (!query) {
      setError("No checkout session was provided. Open My Downloads to see your purchases.");
      return;
    }
    fetch(`/api/checkout/confirmation?${query}`)
      .then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }))
      .then(({ body }) => {
        if (body.confirmation) { setData(body.confirmation); localStorage.removeItem("th-market-cart"); localStorage.removeItem("th-market-discount"); }
        else setError(body.error || "Your order confirmation could not be loaded.");
      })
      .catch(() => setError("Your order confirmation could not be loaded. Please refresh."));
  }, []);

  if (error)
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-amber-50 p-10 text-center">
        <h2 className="text-2xl font-extrabold text-slate-900">Confirmation pending</h2>
        <p className="mt-3 text-slate-600">{error}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a className="btn" href="/account/downloads">Go to My Downloads</a>
          <a className="btn ghost" href="/account/documentation">Documentation</a>
        </div>
      </div>
    );
  if (!data) return <p className="text-center text-slate-500">Confirming your order…</p>;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-white p-10 shadow-lg">
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-4xl text-emerald-600">
          ✓
        </div>
        <h2 className="mt-5 text-3xl font-extrabold text-slate-900">
          Thank you for your order!
        </h2>
        <p className="mt-3 text-slate-600">
          Order <strong className="text-slate-900">{data.orderNumber}</strong> is
          confirmed{data.test ? " (TEST order — Stripe Test / Sandbox mode, no real charge)" : ""}.
          Copy your API key below, then download the package ZIP on its own from{" "}
          <a className="font-bold text-[#155282] underline" href="/account/downloads">
            My Downloads
          </a>
          .
        </p>
      </div>
      <div className="mt-6 space-y-4 text-left">
        {(data.purchases || []).map((p: Any) => (
          <div
            key={p.licenseId}
            className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {p.type} · {p.vertical}
              {p.test ? " · TEST" : ""}
            </p>
            <h3 className="mt-1 font-extrabold text-slate-900">{p.productTitle}</h3>
            <p className="mt-3 text-sm font-semibold text-slate-700">
              Your API key — copy it now:
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <code className="break-all rounded-lg bg-white px-3 py-2 font-mono text-sm font-bold text-slate-900">
                {p.apiKey}
              </code>
              <button
                type="button"
                className="btn !px-4 !py-2 text-sm"
                onClick={() => navigator.clipboard?.writeText(p.apiKey)}
              >
                Copy API key
              </button>
              <a className="btn ghost !px-4 !py-2 text-sm" href={p.downloadUrl}>
                Download package
              </a>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Upload the package ZIP in your TownHall admin (
              {p.kind === "template" ? "TEMPLATES" : "PLUGINS"} → Upload), paste in
              this API key and choose Activate.
            </p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a className="btn" href="/account/downloads">Go to My Downloads</a>
        <a className="btn ghost" href="/account/documentation">Documentation</a>
        <a className="btn ghost" href="/shop">Continue Shopping</a>
      </div>
    </div>
  );
}
