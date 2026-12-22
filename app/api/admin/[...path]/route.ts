import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db, hasDatabase } from "@/lib/db";
import { demoAdminData } from "@/lib/admin-data";
import Stripe from "stripe";
export const dynamic="force-dynamic";
const token=()=>crypto.createHmac("sha256",process.env.ADMIN_SESSION_SECRET||process.env.ADMIN_PASSWORD||"demo").update("townhall-marketplace-admin").digest("hex");
const authed=(r:NextRequest)=>!process.env.ADMIN_PASSWORD||r.cookies.get("mkt_admin")?.value===token();
async function bootstrap(){
 if(!hasDatabase())return demoAdminData();
 const [products,categories,reviews,users,orders,settings,taxRates]=await Promise.all([
  db.product.findMany({include:{category:true,author:true,gallery:{orderBy:{sortOrder:"asc"}},faqs:{orderBy:{sortOrder:"asc"}}},orderBy:{title:"asc"}}),
  db.category.findMany({orderBy:{sortOrder:"asc"}}),
  db.review.findMany({include:{product:true},orderBy:{createdAt:"desc"}}),
  db.user.findMany({orderBy:{name:"asc"}}),
  db.order.findMany({include:{items:{include:{product:true}}},orderBy:{createdAt:"desc"}}),
  db.setting.findMany(),db.taxRate.findMany()]);
 const s:Object=Object.fromEntries(settings.map(x=>[x.key,x.value]));
 return {mode:"mysql",products:products.map(p=>({id:p.id,slug:p.slug,title:p.title,description:p.description,about:p.about||"",type:p.type==="TEMPLATE"?"Template":"Plugin",status:p.status,featuredImage:p.featuredImage,price:p.priceCents/100,listPrice:(p.listPriceCents||p.priceCents)/100,discountPercent:p.discountPercent,category:p.category.slug,categoryName:p.category.name,author:p.author?.name||"",version:p.version,upgradeVersion:p.upgradeVersion||p.version,lastUpdated:p.lastUpdatedAt.toISOString().slice(0,10),sales:p.sales,rating:Number(p.rating),reviewCount:p.reviewCount,moneyBackGuarantee:p.moneyBackGuarantee,guaranteeDays:p.guaranteeDays,staffPick:p.staffPick,badge:p.badge,license:p.license,included:p.included as string[],requirements:p.requirements||"",installation:p.installation||"",documentation:p.documentation||"",gallery:p.gallery.map(g=>g.url),faqs:p.faqs.map(f=>({q:f.question,a:f.answer})),downloadUrl:(p as {downloadUrl?:string|null}).downloadUrl||""})),
 categories:categories.map(c=>({slug:c.slug,name:c.name,primary:c.primaryColor,accent:c.accentColor})),
 reviews:reviews.map(r=>({id:r.id,productSlug:r.product.slug,productTitle:r.product.title,type:r.product.type==="TEMPLATE"?"Template":"Plugin",name:r.reviewerName,role:r.reviewerRole,rating:Number(r.rating),text:r.body,status:r.status})),
 users:users.map(u=>({id:u.id,name:u.name,email:u.email,role:u.role,storeName:u.storeName||"",active:u.active,permissions:u.permissions||{}})),
 orders:orders.map(o=>({id:o.number,customer:o.customerName,email:o.customerEmail,product:o.items.map(i=>i.product.title).join(", "),total:o.totalCents/100,status:o.status,date:o.createdAt.toISOString().slice(0,10)})),
 settings:{...demoAdminData().settings,...s},taxRates:taxRates.map(t=>({id:t.id,name:t.name,region:t.region,ratePercent:Number(t.ratePercent),enabled:t.enabled}))};
}
const stripeStatus=()=>{const key=process.env.STRIPE_SECRET_KEY||"";return{secretKeyConfigured:Boolean(key),webhookConfigured:Boolean(process.env.STRIPE_WEBHOOK_SECRET),keyMode:key.startsWith("sk_live_")?"live":key.startsWith("sk_test_")?"test":key?"unknown":null,publishableKeyConfigured:Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)};};
export async function GET(r:NextRequest){if(!authed(r))return NextResponse.json({error:"login-required",demo:!process.env.ADMIN_PASSWORD},{status:401});try{const d:any=await bootstrap();d.stripeStatus=stripeStatus();if(d.settings?.stripe){d.settings.stripe={...d.settings.stripe,...stripeStatus()};delete d.settings.stripe.secretKey;delete d.settings.stripe.webhookSecret;}return NextResponse.json(d);}catch(e){return NextResponse.json({...demoAdminData(),mode:"demo-fallback",stripeStatus:stripeStatus(),warning:String(e)});}}
export async function POST(r:NextRequest){
 const body=await r.json().catch(()=>({}));
 if(body.action==="login"){if(process.env.ADMIN_PASSWORD&&body.password!==process.env.ADMIN_PASSWORD)return NextResponse.json({error:"Invalid password"},{status:401});const res=NextResponse.json({ok:true});res.cookies.set("mkt_admin",token(),{httpOnly:true,sameSite:"lax",path:"/",maxAge:86400});return res;}
 if(body.action==="logout"){const res=NextResponse.json({ok:true});res.cookies.set("mkt_admin","",{httpOnly:true,sameSite:"lax",path:"/",maxAge:0});return res;}
 if(!authed(r))return NextResponse.json({error:"login-required"},{status:401});
 if(body.action==="stripeTest"){const key=process.env.STRIPE_SECRET_KEY;if(!key)return NextResponse.json({ok:false,configured:false,error:"STRIPE_SECRET_KEY is not set in the server environment. Add it on the host, then test again."},{status:501});try{const stripe=new Stripe(key);const balance=await stripe.balance.retrieve();return NextResponse.json({ok:true,configured:true,mode:key.startsWith("sk_live_")?"live":"test",livemode:Boolean((balance as any).livemode),currencies:[...new Set([...(balance.available||[]),...(balance.pending||[])].map((b:any)=>b.currency))],webhookConfigured:Boolean(process.env.STRIPE_WEBHOOK_SECRET)});}catch(e:any){return NextResponse.json({ok:false,configured:true,error:e?.message||"Stripe connection failed."},{status:502});}}
 if(!hasDatabase())return NextResponse.json({ok:true,mode:"demo",note:"Saved in this browser demo. Configure DATABASE_URL for MySQL persistence."});
 try{
  if(body.action==="saveProduct"){const p=body.product;const cat=await db.category.findUnique({where:{slug:p.category}});if(!cat)throw new Error("Unknown category");
   let author=await db.user.findFirst({where:{name:p.author}});if(!author)author=await db.user.create({data:{name:p.author,email:p.author.toLowerCase().replace(/[^a-z0-9]+/g,".")+"@example.com",role:p.type==="Template"?"DESIGNER":"DEVELOPER",storeName:p.author}});
   const data={slug:p.slug,title:p.title,description:p.description,about:p.about,type:p.type==="Template"?"TEMPLATE":"PLUGIN",status:p.status,featuredImage:p.featuredImage,priceCents:Math.round(p.price*100),listPriceCents:Math.round((p.listPrice||p.price)*100),discountPercent:Number(p.discountPercent||0),version:p.version,upgradeVersion:p.upgradeVersion,lastUpdatedAt:new Date(p.lastUpdated||Date.now()),moneyBackGuarantee:!!p.moneyBackGuarantee,guaranteeDays:Number(p.guaranteeDays||30),staffPick:!!p.staffPick,badge:p.badge||"",license:p.license,included:p.included,requirements:p.requirements,installation:p.installation,documentation:p.documentation,downloadUrl:p.downloadUrl||null,categoryId:cat.id,authorId:author.id} as any;
   const saved=await db.product.upsert({where:{slug:p.slug},update:data,create:data});
   await db.galleryImage.deleteMany({where:{productId:saved.id}});await db.galleryImage.createMany({data:(p.gallery||[]).map((url:string,i:number)=>({productId:saved.id,url,alt:`${p.title} screenshot ${i+1}`,sortOrder:i}))});
   await db.faq.deleteMany({where:{productId:saved.id}});await db.faq.createMany({data:(p.faqs||[]).map((f:any,i:number)=>({productId:saved.id,question:f.q,answer:f.a,sortOrder:i}))});}
  else if(body.action==="deleteProduct")await db.product.delete({where:{slug:body.slug}});
  else if(body.action==="reviewStatus")await db.review.update({where:{id:Number(body.id)},data:{status:body.status}});
  else if(body.action==="deleteReview")await db.review.delete({where:{id:Number(body.id)}});
  else if(body.action==="saveUser"){const u=body.user;await db.user.upsert({where:{email:u.email},update:{name:u.name,role:u.role,storeName:u.storeName,active:u.active,permissions:u.permissions||{}},create:{name:u.name,email:u.email,role:u.role,storeName:u.storeName,active:u.active,permissions:u.permissions||{}}});}
  else if(body.action==="deleteUser")await db.user.delete({where:{id:Number(body.id)}});
  else if(body.action==="saveSettings"){for(const [key,value] of Object.entries(body.settings)){const v:any={...(value as any)};if(key==="stripe"){v.secretKeyConfigured=Boolean(process.env.STRIPE_SECRET_KEY);v.webhookConfigured=Boolean(process.env.STRIPE_WEBHOOK_SECRET);delete v.secretKey;delete v.webhookSecret;}await db.setting.upsert({where:{key},update:{value:v},create:{key,value:v}});}}
  else if(body.action==="saveTax"){for(const t of body.taxRates){if(t.id&&Number(t.id)>0)await db.taxRate.update({where:{id:Number(t.id)},data:{name:t.name,region:t.region,ratePercent:t.ratePercent,enabled:t.enabled}});else await db.taxRate.create({data:{name:t.name,region:t.region,ratePercent:t.ratePercent,enabled:t.enabled}});}}
  else if(body.action==="orderStatus")await db.order.update({where:{number:body.id},data:{status:body.status}});
  return NextResponse.json({ok:true,mode:"mysql"});
 }catch(e){return NextResponse.json({error:String(e)},{status:500});}
}
