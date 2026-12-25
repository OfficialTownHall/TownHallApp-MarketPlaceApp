import { NextRequest, NextResponse } from "next/server";
import { db, hasDatabase } from "@/lib/db";
import { demoAdminData } from "@/lib/admin-data";
import Stripe from "stripe";
import { isAdminRequest, adminToken } from "@/lib/admin-auth";
import { decryptApiKey, maskApiKey } from "@/lib/license-keys";
import { effectiveStripeMode, normalizeStripeSettings, stripeSecretKey, stripeStatus as stripeStatusFor, stripeWebhookSecret, publishableKeyError } from "@/lib/stripe-config";
import { rateLimited } from "@/lib/auth";
import crypto from "crypto";
function sameOrigin(r:NextRequest){const origin=r.headers.get("origin");if(!origin)return true;try{return new URL(origin).host===r.headers.get("host");}catch{return false;}}
function passwordMatches(given:unknown){const expected=process.env.ADMIN_PASSWORD||"";const a=Buffer.from(String(given||""));const b=Buffer.from(expected);return a.length===b.length&&crypto.timingSafeEqual(a,b);}
function cookieSecure(r:NextRequest){return process.env.NODE_ENV==="production"&&(process.env.MARKETPLACE_URL||"").startsWith("https://")||r.headers.get("x-forwarded-proto")==="https";}
export const dynamic="force-dynamic";
const token=adminToken;
const authed=(r:NextRequest)=>isAdminRequest(r);
async function bootstrap(){
 if(!hasDatabase())return demoAdminData();
 const [products,categories,reviews,users,orders,settings,taxRates,licenses,auditLogs]=await Promise.all([
  db.product.findMany({include:{category:true,author:true,gallery:{orderBy:{sortOrder:"asc"}},faqs:{orderBy:{sortOrder:"asc"}}},orderBy:{title:"asc"}}),
  db.category.findMany({orderBy:{sortOrder:"asc"}}),
  db.review.findMany({include:{product:true},orderBy:{createdAt:"desc"}}),
  db.user.findMany({orderBy:{name:"asc"}}),
  db.order.findMany({include:{items:{include:{product:true,licenses:true}}},orderBy:{createdAt:"desc"}}),
  db.setting.findMany(),db.taxRate.findMany(),
  (db as any).license.findMany({include:{product:true,activations:true,orderItem:{include:{order:true}}},orderBy:{issuedAt:"desc"}}).catch(()=>[]),
  (db as any).licenseAuditLog.findMany({orderBy:{createdAt:"desc"},take:200,include:{license:{select:{productSlug:true}}}}).catch(()=>[])]);
 const s:Object=Object.fromEntries(settings.map(x=>[x.key,x.value]));
 return {mode:"mysql",products:products.map(p=>({id:p.id,slug:p.slug,title:p.title,description:p.description,about:p.about||"",type:p.type==="TEMPLATE"?"Template":"Plugin",status:p.status,featuredImage:p.featuredImage,price:p.priceCents/100,listPrice:(p.listPriceCents||p.priceCents)/100,discountPercent:p.discountPercent,category:p.category.slug,categoryName:p.category.name,author:p.author?.name||"",version:p.version,upgradeVersion:p.upgradeVersion||p.version,lastUpdated:p.lastUpdatedAt.toISOString().slice(0,10),sales:p.sales,rating:Number(p.rating),reviewCount:p.reviewCount,moneyBackGuarantee:p.moneyBackGuarantee,guaranteeDays:p.guaranteeDays,staffPick:p.staffPick,badge:p.badge,license:p.license,included:p.included as string[],requirements:p.requirements||"",installation:p.installation||"",documentation:p.documentation||"",gallery:p.gallery.map(g=>g.url),faqs:p.faqs.map(f=>({q:f.question,a:f.answer})),downloadUrl:(p as {downloadUrl?:string|null}).downloadUrl||""})),
 categories:categories.map(c=>({slug:c.slug,name:c.name,primary:c.primaryColor,accent:c.accentColor})),
 reviews:reviews.map(r=>({id:r.id,productSlug:r.product.slug,productTitle:r.product.title,type:r.product.type==="TEMPLATE"?"Template":"Plugin",name:r.reviewerName,role:r.reviewerRole,rating:Number(r.rating),text:r.body,status:r.status})),
 users:users.map(u=>({id:u.id,name:u.name,email:u.email,role:u.role,storeName:u.storeName||"",active:u.active,permissions:u.permissions||{}})),
 orders:orders.map(o=>({id:o.number,customer:o.customerName,email:o.customerEmail,product:o.items.map(i=>i.product.title).join(", "),items:o.items.map(i=>({title:i.product.title,slug:i.product.slug,type:i.product.type==="TEMPLATE"?"Template":"Plugin",quantity:(i as any).quantity||1,price:i.priceCents/100})),licenses:o.items.flatMap(i=>((i as any).licenses||[]).map((l:any)=>({maskedApiKey:maskApiKey(l.kind==="TEMPLATE"?"template":"plugin",l.mode==="TEST",l.keyLast4),status:l.status,mode:l.mode}))),subtotal:o.subtotalCents/100,discount:o.discountCents/100,total:o.totalCents/100,status:o.status,mode:(o as any).mode||"LIVE",date:o.createdAt.toISOString().slice(0,10),createdAt:o.createdAt.toISOString()})),
 licenses:(licenses||[]).map((l:any)=>({id:l.id,orderNumber:l.orderItem.order.number,customerEmail:l.customerEmail,productTitle:l.product.title,productSlug:l.productSlug,kind:l.kind==="TEMPLATE"?"template":"plugin",type:l.kind==="TEMPLATE"?"Template":"Plugin",mode:l.mode,status:l.status,maskedApiKey:maskApiKey(l.kind==="TEMPLATE"?"template":"plugin",l.mode==="TEST",l.keyLast4),issuedAt:l.issuedAt.toISOString().slice(0,10),activations:l.activations.map((a:any)=>({siteHost:a.siteHost,siteUrl:a.siteUrl,version:a.version,lastVerifiedAt:a.lastVerifiedAt.toISOString().slice(0,10)}))})),
 auditLogs:(auditLogs||[]).map((r:any)=>({id:r.id,action:r.action,detail:r.detail,createdAt:r.createdAt.toISOString(),productSlug:r.license?.productSlug||""})),settings:{...demoAdminData().settings,...s},taxRates:taxRates.map(t=>({id:t.id,name:t.name,region:t.region,ratePercent:Number(t.ratePercent),enabled:t.enabled}))};
}
const stripeStatus=(settings?:any)=>stripeStatusFor(normalizeStripeSettings(settings));
export async function GET(r:NextRequest){if(!authed(r))return NextResponse.json({error:"login-required",demo:!process.env.ADMIN_PASSWORD},{status:401});try{const d:any=await bootstrap();const st=stripeStatus(d.settings?.stripe);d.stripeStatus=st;if(d.settings?.stripe){d.settings.stripe={...normalizeStripeSettings(d.settings.stripe),...st};delete d.settings.stripe.secretKey;delete d.settings.stripe.webhookSecret;}return NextResponse.json(d);}catch(e){const demo:any=demoAdminData();return NextResponse.json({...demo,mode:"demo-fallback",auditLogs:[],stripeStatus:stripeStatus(demo.settings?.stripe),warning:String(e)});}}
export async function POST(r:NextRequest){
 if(!sameOrigin(r))return NextResponse.json({error:"Cross-origin request rejected."},{status:403});
 const body=await r.json().catch(()=>({}));
 if(body.action==="login"){if(rateLimited(r,"admin-login",10,15*60_000))return NextResponse.json({error:"Too many sign-in attempts. Please try again later."},{status:429});if(process.env.ADMIN_PASSWORD&&!passwordMatches(body.password))return NextResponse.json({error:"Invalid password"},{status:401});const res=NextResponse.json({ok:true});res.cookies.set("mkt_admin",token(),{httpOnly:true,sameSite:"lax",path:"/",maxAge:86400,secure:cookieSecure(r)});return res;}
 if(body.action==="logout"){const res=NextResponse.json({ok:true});res.cookies.set("mkt_admin","",{httpOnly:true,sameSite:"lax",path:"/",maxAge:0,secure:cookieSecure(r)});return res;}
 if(!authed(r))return NextResponse.json({error:"login-required"},{status:401});
 if(body.action==="stripeTest"){const settingsRow=hasDatabase()?await db.setting.findUnique({where:{key:"stripe"}}).catch(()=>null):null;const settings=normalizeStripeSettings(body.settings||settingsRow?.value);const mode=effectiveStripeMode(settings);const key=stripeSecretKey(mode);
  if(mode==="test"&&!key)return NextResponse.json({ok:true,configured:false,mode:"test",sandbox:true,simulated:true,webhookConfigured:Boolean(stripeWebhookSecret("test")),message:"Stripe Test / Sandbox mode is on and no test secret key is configured: sandbox purchases are simulated locally with TEST orders and TEST API keys, and no payment-network request is made. Set STRIPE_TEST_SECRET_KEY to run sandbox purchases through Stripe test Checkout instead."});
  if(!key)return NextResponse.json({ok:false,configured:false,mode,error:mode==="live"?"Live secret key is not set in the server environment (STRIPE_LIVE_SECRET_KEY or a live STRIPE_SECRET_KEY). Add it on the host, then test again.":"Test secret key is not set in the server environment (STRIPE_TEST_SECRET_KEY or a test STRIPE_SECRET_KEY). Add it on the host, then test again."},{status:501});
  try{const stripe=new Stripe(key);const balance=await stripe.balance.retrieve();return NextResponse.json({ok:true,configured:true,mode,livemode:Boolean((balance as any).livemode),currencies:[...new Set([...(balance.available||[]),...(balance.pending||[])].map((b:any)=>b.currency))],webhookConfigured:Boolean(stripeWebhookSecret(mode))});}catch(e:any){return NextResponse.json({ok:false,configured:true,mode,error:e?.message||"Stripe connection failed."},{status:502});}}
 if(!hasDatabase())return NextResponse.json({ok:true,mode:"demo",note:"Saved in this browser demo. Configure DATABASE_URL for MySQL persistence."});
 try{
  if(body.action==="saveProduct"){const p=body.product;const cat=await db.category.findUnique({where:{slug:p.category}});if(!cat)throw new Error("Unknown category");
   let author=await db.user.findFirst({where:{name:p.author}});if(!author)author=await db.user.create({data:{name:p.author,email:p.author.toLowerCase().replace(/[^a-z0-9]+/g,".")+"@example.com",role:p.type==="Template"?"DESIGNER":"DEVELOPER",storeName:p.author}});
   const data={slug:p.slug,title:p.title,description:p.description,about:p.about,type:p.type==="Template"?"TEMPLATE":"PLUGIN",status:p.status,featuredImage:p.featuredImage,priceCents:Math.round(p.price*100),listPriceCents:Math.round((p.listPrice||p.price)*100),discountPercent:Number(p.discountPercent||0),version:p.version,upgradeVersion:p.upgradeVersion,lastUpdatedAt:new Date(p.lastUpdated||Date.now()),moneyBackGuarantee:!!p.moneyBackGuarantee,guaranteeDays:Number(p.guaranteeDays||30),staffPick:!!p.staffPick,badge:p.badge||"",license:p.license,included:p.included,requirements:p.requirements,installation:p.installation,documentation:p.documentation,downloadUrl:(typeof p.downloadUrl==="string"&&/^https:\/\//i.test(p.downloadUrl.trim())?p.downloadUrl.trim():null),categoryId:cat.id,authorId:author.id} as any;
   const saved=await db.product.upsert({where:{slug:p.slug},update:data,create:data});
   await db.galleryImage.deleteMany({where:{productId:saved.id}});await db.galleryImage.createMany({data:(p.gallery||[]).map((url:string,i:number)=>({productId:saved.id,url,alt:`${p.title} screenshot ${i+1}`,sortOrder:i}))});
   await db.faq.deleteMany({where:{productId:saved.id}});await db.faq.createMany({data:(p.faqs||[]).map((f:any,i:number)=>({productId:saved.id,question:f.q,answer:f.a,sortOrder:i}))});}
  else if(body.action==="deleteProduct")await db.product.delete({where:{slug:body.slug}});
  else if(body.action==="reviewStatus")await db.review.update({where:{id:Number(body.id)},data:{status:body.status}});
  else if(body.action==="deleteReview")await db.review.delete({where:{id:Number(body.id)}});
  else if(body.action==="saveUser"){const u=body.user;await db.user.upsert({where:{email:u.email},update:{name:u.name,role:u.role,storeName:u.storeName,active:u.active,permissions:u.permissions||{}},create:{name:u.name,email:u.email,role:u.role,storeName:u.storeName,active:u.active,permissions:u.permissions||{}}});}
  else if(body.action==="deleteUser")await db.user.delete({where:{id:Number(body.id)}});
  else if(body.action==="saveSettings"){for(const [key,value] of Object.entries(body.settings)){const v:any={...(value as any)};if(key==="stripe"){const clean=normalizeStripeSettings(v);const pubErr=publishableKeyError(effectiveStripeMode(clean),clean);if(pubErr)throw new Error(pubErr);Object.assign(v,clean);delete v.secretKey;delete v.webhookSecret;delete v.secretKeyConfigured;delete v.webhookConfigured;}await db.setting.upsert({where:{key},update:{value:v},create:{key,value:v}});}}
  else if(body.action==="saveTax"){for(const t of body.taxRates){if(t.id&&Number(t.id)>0)await db.taxRate.update({where:{id:Number(t.id)},data:{name:t.name,region:t.region,ratePercent:t.ratePercent,enabled:t.enabled}});else await db.taxRate.create({data:{name:t.name,region:t.region,ratePercent:t.ratePercent,enabled:t.enabled}});}}
  else if(body.action==="orderStatus"){const order=await db.order.update({where:{number:body.id},data:{status:body.status},include:{items:{include:{licenses:true}}}} as any);if(body.status==="REFUNDED"){const ids=(order as any).items.flatMap((i:any)=>i.licenses.map((l:any)=>l.id));if(ids.length)await (db as any).license.updateMany({where:{id:{in:ids}},data:{status:"REFUNDED"}});}}
  else if(body.action==="licenseRevoke"||body.action==="licenseRestore"){const status=body.action==="licenseRevoke"?"REVOKED":"ACTIVE";await (db as any).license.update({where:{id:Number(body.id)},data:{status,revokedAt:status==="REVOKED"?new Date():null}});await (db as any).licenseAuditLog.create({data:{licenseId:Number(body.id),action:status==="REVOKED"?"revoke":"restore",actor:"admin"}});}
  else if(body.action==="licenseReveal"){const license=await (db as any).license.findUnique({where:{id:Number(body.id)}});if(!license)return NextResponse.json({error:"Purchase not found."},{status:404});await (db as any).licenseAuditLog.create({data:{licenseId:license.id,action:"reveal",actor:"admin",detail:"Admin revealed API key from Purchases & API Keys."}});return NextResponse.json({ok:true,mode:"mysql",apiKey:decryptApiKey(license.keyEncrypted)});}
  return NextResponse.json({ok:true,mode:"mysql"});
 }catch(e){return NextResponse.json({error:String(e)},{status:500});}
}
