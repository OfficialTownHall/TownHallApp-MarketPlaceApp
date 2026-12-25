"use client";
import { useEffect, useState } from "react";

type Any = any;

function CopyKeyButton({ apiKey }: { apiKey: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn !px-4 !py-2 text-sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(apiKey);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? "Copied!" : "Copy API key"}
    </button>
  );
}

export function InstallInstructions({ steps }: { steps: string[] }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
      <h2 className="text-2xl font-extrabold text-slate-900">
        How to install your purchase
      </h2>
      <ol className="mt-4 list-decimal space-y-2 pl-6 leading-relaxed text-slate-600">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-slate-500">
        Your API key is shown on screen for you to copy — it is never inside the
        downloaded package. Full guide with tutorial videos:{" "}
        <a className="font-bold text-[#155282] underline" href="/account/documentation">
          Documentation
        </a>
        .
      </p>
    </div>
  );
}

export default function AccountDownloads() {
  const [data, setData] = useState<Any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/account/downloads")
      .then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }))
      .then(({ body }) => setData(body))
      .catch(() => setError("My Downloads could not be loaded. Please refresh."));
  }, []);

  if (error)
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
        {error}
      </p>
    );
  if (!data) return <p className="text-slate-500">Loading your purchases…</p>;

  if (data.mode === "demo")
    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-7">
          <h2 className="text-2xl font-extrabold text-slate-900">Demo mode</h2>
          <p className="mt-2 leading-relaxed text-slate-600">{data.message}</p>
          <p className="mt-3 leading-relaxed text-slate-600">
            When the Marketplace database is configured, sign in here to see every
            purchase, copy its API key, and download its package ZIP.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a className="btn" href="/login">Log In</a>
            <a className="btn ghost" href="/account/documentation">Documentation</a>
          </div>
        </div>
        <InstallInstructions steps={data.instructions || []} />
      </div>
    );

  if (!data.user)
    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
          <h2 className="text-2xl font-extrabold text-slate-900">Sign in to see My Downloads</h2>
          <p className="mt-2 leading-relaxed text-slate-600">
            Your purchases, API keys and package downloads are tied to your
            Marketplace account. Bought as a guest? Register or sign in with the
            same e-mail address you used at checkout and your purchases will
            appear here.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a className="btn" href="/login">Log In</a>
            <a className="btn ghost" href="/register">Register</a>
            <a className="btn ghost" href="/account/documentation">Documentation</a>
          </div>
        </div>
        <InstallInstructions steps={data.instructions || []} />
      </div>
    );

  const purchases: Any[] = data.purchases || [];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-600">
          Signed in as <strong className="text-slate-900">{data.user.name}</strong> (
          {data.user.email}) · {purchases.length} purchase
          {purchases.length === 1 ? "" : "s"}
        </p>
        <a className="btn ghost !px-4 !py-2 text-sm" href="/account/documentation">
          Documentation
        </a>
      </div>

      {purchases.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <h2 className="text-2xl font-extrabold text-slate-900">No purchases yet</h2>
          <p className="mt-2 text-slate-500">
            Premium templates and plugins you buy will appear here with their API
            key and package download.
          </p>
          <a className="btn mt-6" href="/shop">Browse the Marketplace</a>
        </div>
      ) : (
        purchases.map((p) => (
          <article
            key={p.licenseId}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap gap-5">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.image}
                  alt=""
                  className="h-28 w-44 flex-none rounded-2xl object-cover"
                />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#155282]">
                  {p.type} · {p.vertical}
                  {p.test ? " · TEST (Stripe Test / Sandbox)" : ""}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                  {p.productTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Order {p.orderNumber} ·{" "}
                  {p.orderDate ? new Date(p.orderDate).toLocaleDateString() : ""} ·{" "}
                  {p.mode} · Status {p.status} · Version {p.version}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {p.activations.length
                    ? `Activated on ${p.activations.map((a: Any) => a.siteHost).join(", ")}`
                    : "Not activated yet — upload the package in your TownHall admin, paste the API key and choose Activate."}
                </p>
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-[#f4f8fc] p-5">
              <p className="text-sm font-semibold text-slate-700">
                Your API key — copy it, then paste it in your TownHall admin when you
                upload the package:
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <code className="break-all rounded-lg bg-white px-3 py-2 font-mono text-sm font-bold text-slate-900">
                  {p.apiKey || p.maskedApiKey}
                </code>
                {p.apiKey ? <CopyKeyButton apiKey={p.apiKey} /> : null}
                <a className="btn ghost !px-4 !py-2 text-sm" href={p.downloadUrl}>
                  Download package
                </a>
              </div>
              <p className="mt-3 text-sm text-slate-500">
                Download the package ZIP on its own, then in your TownHall admin open{" "}
                {p.kind === "template" ? "TEMPLATES" : "PLUGINS"} → Upload, upload the
                ZIP, paste in the API key and choose Activate.
              </p>
            </div>
          </article>
        ))
      )}

      <InstallInstructions steps={data.instructions || []} />
    </div>
  );
}
