import { PrismaClient, ProductType, ReviewStatus, UserRole } from "@prisma/client";
import products from "../lib/products.json";
import details from "../lib/product-details.json";
import templateDefinitions from "../lib/template-definitions.json";
const tplFor=(p:any)=>(templateDefinitions as any[]).find((d:any)=>d.slug===p.slug);
const db = new PrismaClient();
const galleryFor=(p:any)=>p.type==="Plugin"?[p.img,`assets/products/${p.slug}-admin.jpg`,`assets/products/${p.slug}-front.jpg`]:tplFor(p)?[p.img,`assets/products/${p.slug}-home.jpg`,`assets/products/${p.slug}-townhall.jpg`,`assets/products/${p.slug}-mobile.jpg`]:[p.img,...products.filter((x:any)=>x.vertical===p.vertical&&x.slug!==p.slug).slice(0,3).map((x:any)=>x.img),"assets/marketplace-hero.jpg"];
const faqsFor=(p:any)=>tplFor(p)?tplFor(p).faqs.map((f:any)=>({question:f.q,answer:f.a})):[ 
 {question:`Does ${p.name} work with my existing TownHall site?`,answer:`Yes. ${p.name} installs into the current TownHall app without replacing your members, petitions, votes, meetings or content.`},
 {question:"How do I activate it after purchase?",answer:`Copy the API key shown at checkout (or copy it again from Marketplace → My Downloads), download the package ZIP on its own, upload it in your TownHall admin under ${p.type==="Template"?"TEMPLATES":"PLUGINS"} → Upload, paste the API key and choose Activate. The API key is never inside the ZIP.`},
 {question:"How do I receive updates?",answer:`Updates are included for one year. Version ${p.version} is current, and newer releases appear in Admin → Marketplace → Updates.`},
 {question:"Can I get a refund?",answer:"Yes — eligible purchases are covered by the 30-day money-back guarantee shown on the product page."},
 {question:"Who provides support?",answer:`Support is provided by ${p.author} through the TownHall ticket system.`}];
const aboutFor=(p:any)=>tplFor(p)?.about||`${p.tagline} Built specifically for ${p.vertical_name.toLowerCase()} running TownHall.`;
const installFor=(p:any)=>tplFor(p)?.installation||`1. Copy the API key shown on screen at checkout (or copy it again from Marketplace → My Downloads).\n2. Download the ${p.name} package ZIP on its own from My Downloads.\n3. In the TownHall installed on your own domain, open Admin → ${p.type==="Template"?"TEMPLATES":"PLUGINS"} and choose Upload.\n4. Upload the package ZIP, paste in your API key, and choose Activate. TownHall verifies the key with the Marketplace before turning it on.`;
const docsFor=(p:any)=>tplFor(p)?.documentation||`Configure ${p.name} from your TownHall admin panel after activation. Keep a backup before upgrading.`;
const featuredVideoFor=(p:any)=>p.featuredVideo||`/assets/videos/${p.type==="Template"?"templates":"plugins"}/${p.slug}.mp4`;
const featuredPosterFor=(p:any)=>p.featuredVideoPoster||`/assets/videos/${p.type==="Template"?"templates":"plugins"}/${p.slug}.jpg`;
async function main(){
 const cats=new Map<string,any>(); const authors=new Map<string,any>();
 for(const p of products as any[]){
  if(!cats.has(p.vertical)) cats.set(p.vertical,await db.category.upsert({where:{slug:p.vertical},update:{name:p.vertical_name,primaryColor:p.primary,accentColor:p.accent},create:{slug:p.vertical,name:p.vertical_name,description:`Premium templates and plugins for ${p.vertical_name.toLowerCase()}.`,primaryColor:p.primary,accentColor:p.accent,sortOrder:cats.size}}));
  if(!authors.has(p.author)){const email=p.author.toLowerCase().replace(/[^a-z0-9]+/g,".")+"@example.com";authors.set(p.author,await db.user.upsert({where:{email},update:{name:p.author},create:{name:p.author,email,role:p.type==="Template"?UserRole.DESIGNER:UserRole.DEVELOPER,storeName:p.author}}));}
 }
 await db.user.upsert({where:{email:"admin@townhall.software"},update:{},create:{name:"Marketplace Admin",email:"admin@townhall.software",username:"admin",role:UserRole.ADMIN} as any});
 for(const p of products as any[]){
  const d=(details as any)[p.slug];
  const product=await db.product.upsert({where:{slug:p.slug},update:{title:p.name,description:p.tagline,about:aboutFor(p),type:p.type==="Template"?ProductType.TEMPLATE:ProductType.PLUGIN,status:"PUBLISHED",featuredImage:p.img,priceCents:p.price*100,listPriceCents:d.listPrice*100,discountPercent:d.savePct,rating:p.rating,reviewCount:p.reviews,sales:p.sales,version:p.version,upgradeVersion:p.version,badge:p.badge,included:p.features,primaryColor:p.primary,accentColor:p.accent,categoryId:cats.get(p.vertical).id,authorId:authors.get(p.author).id,installation:installFor(p),documentation:docsFor(p),featuredVideo:featuredVideoFor(p),featuredVideoPoster:featuredPosterFor(p)},create:{
   slug:p.slug,title:p.name,description:p.tagline,about:aboutFor(p),
   type:p.type==="Template"?ProductType.TEMPLATE:ProductType.PLUGIN,featuredImage:p.img,priceCents:p.price*100,listPriceCents:d.listPrice*100,
   discountPercent:d.savePct,rating:p.rating,reviewCount:p.reviews,sales:p.sales,version:p.version,upgradeVersion:p.version,
   moneyBackGuarantee:true,guaranteeDays:30,staffPick:["Bestseller","Staff Pick"].includes(p.badge),badge:p.badge,
   featuredVideo:featuredVideoFor(p),featuredVideoPoster:featuredPosterFor(p),
   included:p.features,requirements:"TownHall app (current release) on your own domain. No code changes required.",
   installation:installFor(p),
   documentation:docsFor(p),
   primaryColor:p.primary,accentColor:p.accent,categoryId:cats.get(p.vertical).id,authorId:authors.get(p.author).id}});
  await db.galleryImage.deleteMany({where:{productId:product.id}}); await db.galleryImage.createMany({data:galleryFor(p).map((url,i)=>({productId:product.id,url,alt:`${p.name} screenshot ${i+1}`,sortOrder:i}))});
  await db.faq.deleteMany({where:{productId:product.id}}); await db.faq.createMany({data:faqsFor(p).map((f:any,i:number)=>({productId:product.id,...f,sortOrder:i}))});
  // Refresh temporary sample reviews from the catalog; genuine customer
  // reviews (isSample=false) are preserved. Then recompute rating/count
  // from APPROVED reviews so stored columns always match the reviews.
  await db.review.deleteMany({where:{productId:product.id,isSample:true}});
  await db.review.createMany({data:d.reviews.map((r:any)=>({productId:product.id,reviewerName:r.name,reviewerRole:r.role,rating:r.rating,body:r.text,title:r.title||null,createdAt:r.date?new Date(r.date):undefined,isSample:true,status:ReviewStatus.APPROVED}))});
  const approved=await db.review.findMany({where:{productId:product.id,status:ReviewStatus.APPROVED}});
  await db.product.update({where:{id:product.id},data:{rating:approved.length?Math.round(approved.reduce((a:number,r:any)=>a+Number(r.rating),0)/approved.length*10)/10:0,reviewCount:approved.length}});
 }
 await db.product.updateMany({where:{slug:{notIn:(products as any[]).map(p=>p.slug)}},data:{status:"ARCHIVED"}});
 const settings:Record<string,any>={
  cart:{discountCode:"TOWNHALL10",discountPercent:10,allowGuestCheckout:true,moneyBackDays:30},
  listing:{productsPerPage:12,topPicksCount:3,relatedCount:3,reviewsPerProduct:8,requireReviewApproval:true},
  stripe:{enabled:false,mode:"test",sandboxEnabled:false,testMode:false,publishableKey:""},
  tax:{enabled:false,defaultRatePercent:0,pricesIncludeTax:false},
  seller:{revenueSharePercent:70,payoutSchedule:"Monthly"}};
 for(const [key,value] of Object.entries(settings)) await db.setting.upsert({where:{key},update:{value},create:{key,value}});
 if(await db.taxRate.count()===0) await db.taxRate.createMany({data:[{name:"No tax (demo)",region:"*",ratePercent:0},{name:"Example state tax",region:"US-FL",ratePercent:6,enabled:false}]});
 // Sample orders only, labelled DEMO mode. No licenses/API keys are seeded:
 // real API keys are issued only by checkout fulfillment.
 if(await db.order.count()===0){
  const sample=(products as any[]).slice(0,12);
  for(let i=0;i<sample.length;i++){const p=sample[i];const prod=await db.product.findUnique({where:{slug:p.slug}});if(!prod)continue;
   await db.order.create({data:{number:`TH-MKT-DEMO-${1001+i}`,customerName:`Demo Customer ${i+1}`,customerEmail:`customer${i+1}@example.com`,organization:p.vertical_name,subtotalCents:p.price*100,totalCents:p.price*100,status:"PAID",mode:"DEMO",createdAt:new Date(Date.now()-(11-i)*86400000*7),items:{create:{productId:prod.id,productSlug:p.slug,productTitle:p.name,productType:p.type,priceCents:p.price*100,quantity:1}}}});}
 }
 console.log(`Seeded ${products.length} products, ${cats.size} categories, ${authors.size} authors.`);
}
main().finally(()=>db.$disconnect());
