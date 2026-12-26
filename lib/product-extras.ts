import { products, type Product } from "./products";
import pluginDefinitions from "./plugin-definitions.json";
import templateDefinitions from "./template-definitions.json";

type Def = {
  slug: string; purpose: string; recordLabel: string;
  fields: { label: string }[]; settings: { label: string }[];
  publicSubmit: boolean; cta: string;
};
export type TemplateDef = {
  slug: string; name: string; vertical: string; verticalName: string;
  price: number; tagline: string; about: string; features: string[];
  faqs: { q: string; a: string }[]; installation: string;
  installSteps: string[]; documentation: string;
  layout: { name: string; description: string };
  colors: Record<string, string>; primary: string; accent: string;
  author: string; badge: string; version: string; license: string;
};
const defFor = (p: Product): Def | undefined =>
  (pluginDefinitions as Def[]).find((d) => d.slug === p.slug);
export const templateDefFor = (p: Product): TemplateDef | undefined =>
  p.type === "Template"
    ? (templateDefinitions as TemplateDef[]).find((d) => d.slug === p.slug)
    : undefined;

export function aboutFor(p: Product) {
  const t = templateDefFor(p);
  if (t) return t.about;
  return `${p.tagline} Built specifically for ${p.vertical_name.toLowerCase()} running TownHall, it drops into your existing site from the admin panel — your members, petitions, votes, meetings and content stay exactly where they are.`;
}

export function galleryFor(p: Product) {
  if (p.type === "Plugin") {
    return [
      p.img,
      `assets/products/${p.slug}-admin.jpg`,
      `assets/products/${p.slug}-front.jpg`,
    ];
  }
  if (templateDefFor(p)) {
    return [
      p.img,
      `assets/products/${p.slug}-home.jpg`,
      `assets/products/${p.slug}-townhall.jpg`,
      `assets/products/${p.slug}-mobile.jpg`,
    ];
  }
  return [p.img, ...products.filter((x) => x.vertical === p.vertical && x.slug !== p.slug).slice(0, 3).map((x) => x.img), "assets/marketplace-hero.jpg"];
}
export function faqsFor(p: Product) {
  const t = templateDefFor(p);
  if (t) {
    return [
      ...t.faqs,
      { q: "How do I receive updates?", a: `Updates are included for one year. Version ${p.version} is current; download the newer package from My Downloads and upload it in your TownHall admin under TEMPLATES, then activate again with your API key.` },
      { q: "Can I get a refund?", a: "Yes — eligible purchases are covered by the 30-day money-back guarantee shown on this page. A refunded API key stops verifying." },
      { q: "Who provides support?", a: `Support is provided by ${p.author} through the TownHall ticket system.` },
    ];
  }
  const def = defFor(p);
  const base = [
    { q: `Does ${p.name} work with my existing TownHall site?`, a: `Yes. ${p.name} installs into the current TownHall app without replacing your members, petitions, votes, meetings or content.` },
    { q: "How do I activate it after purchase?", a: `Copy the API key shown at checkout (or copy it again from Marketplace → My Downloads), download the package ZIP on its own, upload it in your TownHall admin under ${p.type === "Template" ? "TEMPLATES" : "PLUGINS"} → Upload, paste the API key and choose Activate. TownHall verifies the key with the Marketplace before turning it on. The API key is never inside the ZIP.` },
    { q: "How do I receive updates?", a: `Updates are included for one year. Version ${p.version} is current; download the newer package from My Downloads and upload it in your TownHall admin, then activate again with your API key.` },
    { q: "Can I get a refund?", a: "Yes — eligible purchases are covered by the 30-day money-back guarantee shown on this page. A refunded API key stops verifying." },
    { q: "Who provides support?", a: `Support is provided by ${p.author} through the TownHall ticket system.` },
  ];
  if (def) {
    base.splice(1, 0, {
      q: `What does ${p.name} add to my TownHall admin?`,
      a: `${def.purpose} After activation it installs settings (${def.settings.map((s) => s.label).join(", ")}), ${def.recordLabel.toLowerCase()} records (${def.fields.map((f) => f.label).join(", ")}), sample data you can delete, and a front-end page${def.publicSubmit ? " with a public submission form" : ""}.`,
    });
  }
  return base;
}
export function installFor(p: Product) {
  const t = templateDefFor(p);
  if (t && t.installSteps.length) return t.installSteps;
  const section = p.type === "Template" ? "TEMPLATES" : "PLUGINS";
  return [
    `Purchase ${p.name} and copy the API key shown on screen at checkout. Your purchase also appears in Marketplace → My Downloads, where you can copy the API key again at any time.`,
    `Download the ${p.name} package ZIP on its own from My Downloads. The API key is not inside the ZIP — keep the key you copied.`,
    `In the TownHall installed on your own domain, open Admin → ${section} → Upload ${p.type} and upload the package ZIP. Packages are only ever uploaded in your TownHall admin, never in the Marketplace.`,
    `Paste your API key into the API key field on ${p.name} and choose Activate. TownHall verifies the API key with the Marketplace for this exact ${p.type.toLowerCase()}; a ${p.type === "Template" ? "plugin" : "template"} API key cannot activate it.`,
    p.type === "Plugin"
      ? "Once Active, configure its settings and records under Admin → Plugins → Plugin Settings & Records, and check its front-end page."
      : "Once Active, check your home, blog and member pages.",
  ];
}
export function docsFor(p: Product) {
  const t = templateDefFor(p);
  if (t) return t.documentation;
  const def = defFor(p);
  if (def) {
    return `${def.purpose} Configure ${p.name} in your TownHall admin under Plugins → Plugin Settings & Records: settings (${def.settings.map((s) => s.label).join(", ")}), ${def.recordLabel.toLowerCase()} records, and the front-end page (plugin.html?slug=${p.slug})${def.publicSubmit ? ` where visitors can submit with “${def.cta}”` : ""}. Sample records are labelled “sample” and can be deleted. Back up your TownHall database and files before upgrading.`;
  }
  return `Configure ${p.name} from your TownHall admin panel after activation. Options include branding, visibility, member permissions, notifications and update settings. Back up your TownHall database and files before upgrading.`;
}
// Related Products: always exactly 3 real, published product pages
// (when the catalog has at least 4 products). Curated related slugs are
// honoured first, but only when they still resolve to a product in the
// current catalog — dead, duplicate, self or placeholder slugs are
// dropped and the slots are filled from the live catalog, preferring
// the same vertical + type, then the same vertical, then the same
// type, most recently updated first. Every returned product therefore
// links to a real /products/<slug> page; nothing here can produce a
// placeholder or dead link.
export function relatedFor(
  p: Product,
  all: Product[] = products,
  curated: string[] = [],
) {
  const bySlug = new Map<string, Product>();
  for (const x of all) if (!bySlug.has(x.slug)) bySlug.set(x.slug, x);
  const picked: Product[] = [];
  const seen = new Set<string>([p.slug]);
  const take = (x: Product | undefined) => {
    if (x && !seen.has(x.slug) && picked.length < 3) {
      seen.add(x.slug);
      picked.push(x);
    }
  };
  for (const slug of curated) take(bySlug.get(slug));
  const recency = (x: Product) => {
    const t = Date.parse(x.updated);
    return Number.isNaN(t) ? 0 : t;
  };
  const fillers = [...bySlug.values()]
    .filter((x) => x.slug !== p.slug)
    .sort(
      (a, b) =>
        recency(b) - recency(a) || b.sales - a.sales || b.rating - a.rating,
    );
  for (const x of fillers)
    if (x.vertical === p.vertical && x.type === p.type) take(x);
  for (const x of fillers) if (x.vertical === p.vertical) take(x);
  for (const x of fillers) if (x.type === p.type) take(x);
  for (const x of fillers) take(x);
  return picked;
}
