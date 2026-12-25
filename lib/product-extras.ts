import { products, type Product } from "./products";
import pluginDefinitions from "./plugin-definitions.json";

type Def = {
  slug: string; purpose: string; recordLabel: string;
  fields: { label: string }[]; settings: { label: string }[];
  publicSubmit: boolean; cta: string;
};
const defFor = (p: Product): Def | undefined =>
  (pluginDefinitions as Def[]).find((d) => d.slug === p.slug);

export function galleryFor(p: Product) {
  if (p.type === "Plugin") {
    return [
      p.img,
      `assets/products/${p.slug}-admin.jpg`,
      `assets/products/${p.slug}-front.jpg`,
    ];
  }
  return [p.img, ...products.filter((x) => x.vertical === p.vertical && x.slug !== p.slug).slice(0, 3).map((x) => x.img), "assets/marketplace-hero.jpg"];
}
export function faqsFor(p: Product) {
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
  const def = defFor(p);
  if (def) {
    return `${def.purpose} Configure ${p.name} in your TownHall admin under Plugins → Plugin Settings & Records: settings (${def.settings.map((s) => s.label).join(", ")}), ${def.recordLabel.toLowerCase()} records, and the front-end page (plugin.html?slug=${p.slug})${def.publicSubmit ? ` where visitors can submit with “${def.cta}”` : ""}. Sample records are labelled “sample” and can be deleted. Back up your TownHall database and files before upgrading.`;
  }
  return `Configure ${p.name} from your TownHall admin panel after activation. Options include branding, visibility, member permissions, notifications and update settings. Back up your TownHall database and files before upgrading.`;
}
export function relatedFor(p: Product, all: Product[] = products) {
  const same = all.filter((x) => x.slug !== p.slug && x.vertical === p.vertical);
  const rest = all.filter((x) => x.slug !== p.slug && x.vertical !== p.vertical && x.type === p.type);
  return [...same, ...rest].slice(0, 3);
}
