import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getProduct } from "@/lib/products";
import { db, hasDatabase } from "@/lib/db";
export async function POST(r:NextRequest){
 const key=process.env.STRIPE_SECRET_KEY;
 if(!key)return NextResponse.json({error:"Stripe is not configured. Add STRIPE_SECRET_KEY on the server and enable Stripe in Admin → Commerce → Stripe Configuration."},{status:501});
 if(hasDatabase()){
  try{const row=await db.setting.findUnique({where:{key:"stripe"}});const cfg:any=row?.value||{};
   if(cfg.enabled===false)return NextResponse.json({error:"Stripe is disabled in Admin → Commerce → Stripe Configuration."},{status:503});
   const keyMode=key.startsWith("sk_live_")?"live":key.startsWith("sk_test_")?"test":null;
   if(cfg.mode&&keyMode&&cfg.mode!==keyMode)return NextResponse.json({error:`Stripe mode mismatch: admin is set to ${cfg.mode} but the server secret key is a ${keyMode} key.`},{status:503});
  }catch{/* settings unavailable: fall through to env-key checkout */}
 }
 const {items,email}=await r.json();
 if(!items?.length)return NextResponse.json({error:"Cart is empty."},{status:400});
 const stripe=new Stripe(key);
 try{
  const session=await stripe.checkout.sessions.create({mode:"payment",customer_email:email||undefined,success_url:`${r.nextUrl.origin}/checkout?stripe=success`,cancel_url:`${r.nextUrl.origin}/cart`,line_items:items.map((i:any)=>{const p=getProduct(i.slug);if(!p)throw new Error("Unknown product");return{quantity:Math.max(1,Number(i.quantity)||1),price_data:{currency:"usd",unit_amount:p.price*100,product_data:{name:p.name,description:p.tagline}}};})});
  return NextResponse.json({url:session.url});
 }catch(e:any){return NextResponse.json({error:e?.message||"Stripe checkout failed."},{status:502});}
}
