import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getProduct } from "@/lib/products";
export async function POST(r:NextRequest){
 const key=process.env.STRIPE_SECRET_KEY;
 if(!key)return NextResponse.json({error:"Stripe is not configured. Add STRIPE_SECRET_KEY and enable Stripe in Admin → Commerce → Stripe."},{status:501});
 const {items,email}=await r.json();
 const stripe=new Stripe(key);
 const session=await stripe.checkout.sessions.create({mode:"payment",customer_email:email,success_url:`${r.nextUrl.origin}/checkout?stripe=success`,cancel_url:`${r.nextUrl.origin}/cart`,line_items:(items||[]).map((i:any)=>{const p=getProduct(i.slug);if(!p)throw new Error("Unknown product");return{quantity:1,price_data:{currency:"usd",unit_amount:p.price*100,product_data:{name:p.name,description:p.tagline}}};})});
 return NextResponse.json({url:session.url});
}
