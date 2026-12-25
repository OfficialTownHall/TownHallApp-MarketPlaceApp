import { products, type Product } from "./products";
export function galleryFor(p:Product){return [p.img,...products.filter(x=>x.vertical===p.vertical&&x.slug!==p.slug).slice(0,3).map(x=>x.img),"assets/marketplace-hero.jpg"];}
export function faqsFor(p:Product){return [
 {q:`Does ${p.name} work with my existing TownHall site?`,a:`Yes. ${p.name} installs into the current TownHall app without replacing your members, petitions, votes, meetings or content.`},
 {q:"How do I receive updates?",a:`Updates are included for one year. Version ${p.version} is current, and newer releases appear in Admin → Marketplace → Updates.`},
 {q:"Can I get a refund?",a:"Yes — eligible purchases are covered by the 30-day money-back guarantee shown on this page."},
 {q:"Who provides support?",a:`Support is provided by ${p.author} through the TownHall ticket system.`}];}
export function installFor(p:Product){return [`Download ${p.name} from your Marketplace account or this product page after checkout.`,`In TownHall, open Admin → Template → Marketplace and choose Upload ${p.type}.`,"Upload the ZIP, review the preview and requirements, then click Install.","Activate it, clear any site cache, and check your home, blog and member pages."];}
export function docsFor(p:Product){return `Configure ${p.name} from Admin → Marketplace → ${p.name}. Options include branding, visibility, member permissions, notifications and update settings. Back up your TownHall database and files before upgrading, then use the one-click upgrade button when a new version is available.`;}
export function relatedFor(p:Product,all:Product[]=products){const same=all.filter(x=>x.slug!==p.slug&&x.vertical===p.vertical);const rest=all.filter(x=>x.slug!==p.slug&&x.vertical!==p.vertical&&x.type===p.type);return [...same,...rest].slice(0,3);}
