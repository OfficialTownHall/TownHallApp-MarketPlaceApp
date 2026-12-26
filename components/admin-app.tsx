"use client";
import { useEffect, useMemo, useState } from "react";
import { downloadProductPackage } from "@/lib/product-download";
import { demoAdminData } from "@/lib/admin-data";
import { FEATURED_VIDEO_DEMO_MAX_BYTES, FEATURED_VIDEO_MAX_BYTES, FEATURED_VIDEO_MAX_DURATION_SECONDS, featuredVideoTypeError, formatBytes } from "@/lib/featured-video";
type Any=any;
// Product rating/count/sample flag always recomputed from APPROVED reviews.
const recomputeRatings=(d:Any)=>{if(!Array.isArray(d?.products)||!Array.isArray(d?.reviews))return d;d.products=d.products.map((p:Any)=>{const rs=d.reviews.filter((r:Any)=>r.productSlug===p.slug&&r.status==="APPROVED");return{...p,rating:rs.length?Math.round(rs.reduce((a:number,r:Any)=>a+Number(r.rating),0)/rs.length*10)/10:0,reviewCount:rs.length,sampleReviews:rs.length>0&&rs.every((r:Any)=>r.sample)};});return d;};
const money=(n:number)=>"$"+Number(n||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
const nav:[string,[string,string][]][]=[
 ["OVERVIEW",[["overview","Overview"],["reports","Reports"]]],
 ["TEMPLATES",[["templates","All Templates"],["add-template","Add Template"],["template-reviews","Template Reviews"]]],
 ["PLUGINS",[["plugins","All Plugins"],["add-plugin","Add Plugin"],["plugin-reviews","Plugin Reviews"]]],
 ["CATALOG",[["categories","Vertical Categories"],["licenses","Product Licenses"]]],
 ["COMMERCE",[["orders","Orders"],["purchases","Purchases & API Keys"],["customers","Customers"],["coupons","Coupons"],["payouts","Seller Payouts"],["cart-settings","Shopping Cart Settings"],["stripe","Stripe Configuration"],["tax","Tax Options"],["documentation-admin","Documentation"]]],
 ["PEOPLE",[["users","User Management"],["designers","Designers"],["developers","Developers"],["sellers","Sellers"]]],
 ["SYSTEM",[["listing","Product Listing Settings"],["security-api","Security & API"],["audit-logs","Audit Logs"],["general","General Settings"]]]];
const icons:Record<string,string[]>={
 overview:["M4 4h7v7H4z","M13 4h7v7h-7z","M4 13h7v7H4z","M13 13h7v7h-7z"],
 reports:["M4 20V10","M10 20V4","M16 20v-7","M22 20H2"],
 templates:["M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z","M4 9h16","M9 9v11"],
 "add-template":["M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z","M12 8v8","M8 12h8"],
 "template-reviews":["M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"],
 plugins:["M9 4a2 2 0 1 1 4 0v3h4a1 1 0 0 1 1 1v4h3a2 2 0 1 1 0 4h-3v4a1 1 0 0 1-1 1h-4v-3a2 2 0 1 0-4 0v3H5a1 1 0 0 1-1-1v-4H1a2 2 0 1 1 0-4h3V8a1 1 0 0 1 1-1h4z"],
 "add-plugin":["M12 5v14","M5 12h14","M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"],
 "plugin-reviews":["M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z","M8.5 11h.01","M12 11h.01","M15.5 11h.01"],
 categories:["M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"],
 licenses:["M14 4a5 5 0 1 0 4.9 6L21 8l-2-2-1.5 1.5L16 6l2-2z","M11 9l-7.5 7.5a2.1 2.1 0 1 0 3 3L14 12"],
 orders:["M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21z","M9 8h6","M9 12h6"],
 purchases:["M14 4a5 5 0 1 0 4.9 6L21 8l-2-2-1.5 1.5L16 6l2-2z","M11 9l-7.5 7.5a2.1 2.1 0 1 0 3 3L14 12"],
 "documentation-admin":["M4 19.5A2.5 2.5 0 0 1 6.5 17H20","M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z","M9 7h7","M9 11h5"],
 "cart-settings":["M3 4h2l2.4 12.4a1 1 0 0 0 1 .6h9.9a1 1 0 0 0 1-.8L21 8H6","M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z","M18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"],
 stripe:["M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z","M3 10h18","M7 15h4"],
 tax:["M19 5L5 19","M7.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z","M16.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"],
 users:["M16 19a4 4 0 0 0-8 0","M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z","M19 19a3.5 3.5 0 0 0-2-3.2","M17.5 4.6a3.5 3.5 0 0 1 0 6.3"],
 designers:["M12 19l7-7 3 3-7 7-3-3z","M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z","M2 2l7.6 7.6","M14 11a2 2 0 1 0 4 4 2 2 0 0 0-4-4z"],
 developers:["M8 6l-6 6 6 6","M16 6l6 6-6 6","M13.5 4l-3 16"],
 sellers:["M4 7l1.5-3h13L20 7","M4 7h16v3a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-4-2.6z","M5 12.5V20h14v-7.5","M9.5 20v-5h5v5"],
 listing:["M8 6h13","M8 12h13","M8 18h13","M3.5 6h.01","M3.5 12h.01","M3.5 18h.01"],
 general:["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"]};
function NavIcon({id}:{id:string}){
 return <svg className="admin-nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{(icons[id]||icons.overview).map((d,i)=><path key={i} d={d}/>)}</svg>;
}
export default function AdminApp(){
 const [data,setData]=useState<Any>(null),[view,setView]=useState("overview"),[msg,setMsg]=useState(""),[login,setLogin]=useState(false),[pw,setPw]=useState(""),[editing,setEditing]=useState<Any>(null),[query,setQuery]=useState(""),[collapsed,setCollapsed]=useState(false),[userMenu,setUserMenu]=useState(false);
 useEffect(()=>{setCollapsed(localStorage.getItem("mkt-admin-collapsed")==="1");},[]);
 function toggleCollapsed(){setCollapsed(c=>{localStorage.setItem("mkt-admin-collapsed",c?"0":"1");return !c;});}
 async function load(){
  let d:Any=null;
  try{const r=await fetch("/api/admin/bootstrap");if(r.status===401){setLogin(true);return;}d=await r.json();if(!d||!Array.isArray(d.products))throw new Error("no admin API");}
  catch{d={...demoAdminData(),mode:"demo"};setMsg("Static/demo admin — changes save in this browser only. Configure DATABASE_URL and ADMIN_PASSWORD on the Next.js host for MySQL persistence.");}
  const saved=localStorage.getItem("mkt-admin-demo-v2");
  const raw=d.mode==="mysql"||!saved?d:JSON.parse(saved);
  // Reconcile browser-demo data saved before featured videos / temporary
  // sample reviews existed, without overwriting admin edits.
  if(raw.mode!=="mysql"){
   const fresh:any=demoAdminData();
   const freshBySlug=new Map<string,Any>(fresh.products.map((x:Any)=>[x.slug,x]));
   raw.products=(raw.products||[]).map((x:Any)=>{const f=freshBySlug.get(x.slug);if(!f)return{featuredVideo:"",featuredVideoPoster:"",sampleReviews:false,...x};
    return{...x,featuredVideo:x.featuredVideo??"",featuredVideoPoster:x.featuredVideoPoster??"",sampleReviews:x.sampleReviews??f.sampleReviews,reviewCount:x.sampleReviews||f.sampleReviews?(x.reviewCount||f.reviewCount):x.reviewCount,rating:f.sampleReviews&&!x.reviewCount?f.rating:x.rating};});
   const haveReviews=new Set((raw.reviews||[]).map((r:Any)=>r.productSlug));
   raw.reviews=[...(raw.reviews||[]),...fresh.reviews.filter((r:Any)=>r.sample&&!haveReviews.has(r.productSlug))];
   try{const pending=JSON.parse(localStorage.getItem("mkt-pending-reviews-v2")||"[]");
    const ids=new Set(raw.reviews.map((r:Any)=>String(r.id)));
    raw.reviews=[...pending.filter((r:Any)=>!ids.has(String(r.id))),...raw.reviews];}catch{}
  }
  recomputeRatings(raw);
  raw.settings={...raw.settings,listing:{productsPerPage:12,topPicksCount:3,relatedCount:3,reviewsPerProduct:8,requireReviewApproval:true,...(raw.settings?.listing||{})}};
  setData(raw);
 }
 useEffect(()=>{load();},[]);
 async function persist(next:Any,action?:Any){
  recomputeRatings(next);
  setData(next);
  if(next.mode!=="mysql"){
   try{localStorage.setItem("mkt-admin-demo-v2",JSON.stringify(next));}
   catch{setMsg("Browser storage is full — this demo change could not be saved in this browser. Remove a large uploaded featured video or use the MySQL Marketplace.");return;}
  }
  if(action){
   try{const r=await fetch("/api/admin/action",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(action)});const d=await r.json().catch(()=>({}));setMsg(d.note||(r.ok?"Saved.":d.error||"Save failed"));}
   catch{setMsg("Saved in this browser demo. Configure DATABASE_URL for MySQL persistence.");}
  }else setMsg("Saved.");
 }
 if(login)return <main className="admin-login"><form onSubmit={async e=>{e.preventDefault();const r=await fetch("/api/admin/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"login",password:String(new FormData(e.currentTarget).get("password")||pw)})});if(r.ok){setLogin(false);load();}else setMsg("Invalid password");}}><img src="/assets/app-logo.svg" alt="TownHall"/><h1>Marketplace Admin</h1><label>Admin password<input name="password" autoComplete="current-password" type="password" value={pw} onChange={e=>setPw(e.target.value)} required/></label><button>Sign in</button><p>{msg}</p></form></main>;
 if(!data)return <main className="admin-shell"><p style={{padding:40}}>Loading Marketplace admin…</p></main>;
 const templates=data.products.filter((p:Any)=>p.type==="Template"),plugins=data.products.filter((p:Any)=>p.type==="Plugin");
 const revenue=data.orders.filter((o:Any)=>(o.mode||"LIVE")==="LIVE"&&["PAID","FULFILLED"].includes(o.status)).reduce((a:number,o:Any)=>a+o.total,0),pending=data.reviews.filter((r:Any)=>r.status==="PENDING").length;
 const title=nav.flatMap(x=>x[1]).find(x=>x[0]===view)?.[1]||"Overview";
 const blank=(type:string)=>({slug:"",title:"",description:"",about:"",type,status:"DRAFT",featuredImage:"assets/marketplace-hero.jpg",price:49,listPrice:79,discountPercent:0,category:data.categories[0].slug,categoryName:data.categories[0].name,author:"TownHall Studio",version:"1.0.0",upgradeVersion:"1.0.0",lastUpdated:new Date().toISOString().slice(0,10),sales:0,rating:0,reviewCount:0,moneyBackGuarantee:true,guaranteeDays:30,staffPick:false,badge:"",license:"Single site",included:[""],requirements:"TownHall app (current release).",installation:"",documentation:"",gallery:["assets/marketplace-hero.jpg"],faqs:[{q:"",a:""}],downloadUrl:"",featuredVideo:"",featuredVideoPoster:"",sampleReviews:false});
 function openView(v:string){if(v==="documentation-admin"){location.href="/account/documentation#marketplace-admin";return;}setView(v);setEditing(v==="add-template"?blank("Template"):v==="add-plugin"?blank("Plugin"):null);}
 function saveProduct(p:Any){const slug=p.slug||p.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");const prod={...p,slug,included:p.included.filter(Boolean),gallery:p.gallery.filter(Boolean),faqs:p.faqs.filter((f:Any)=>f.q)};const exists=data.products.some((x:Any)=>x.slug===slug);const next={...data,products:exists?data.products.map((x:Any)=>x.slug===slug?prod:x):[prod,...data.products]};persist(next,{action:"saveProduct",product:prod});setEditing(null);setView(prod.type==="Template"?"templates":"plugins");}
 function xls(){const rows=[["Metric","Value"],["Total Money",revenue],["Orders",data.orders.length],["Templates",templates.length],["Plugins",plugins.length],["Pending reviews",pending],[],["Order","Customer","Product","Total","Status"],...data.orders.map((o:Any)=>[o.id,o.customer,o.product,o.total,o.status])];const html=`<table>${rows.map(r=>`<tr>${r.map((c:Any)=>`<td>${c??""}</td>`).join("")}</tr>`).join("")}</table>`;const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([html],{type:"application/vnd.ms-excel"}));a.download="marketplace-report.xls";a.click();}
 const productList=(list:Any[],type:string)=>{const shown=list.filter(p=>(p.title+p.author+p.categoryName).toLowerCase().includes(query.toLowerCase()));return <><div className="admin-toolbar"><input placeholder="Search products…" value={query} onChange={e=>setQuery(e.target.value)}/><button className="admin-btn" onClick={()=>openView(type==="Plugin"?"add-plugin":"add-template")}>+ Add {type}</button></div>{list.length===0&&<div className="admin-card"><h2>No {type.toLowerCase()}s yet</h2><p>The catalog currently lists no {type.toLowerCase()}s. Use Add {type} to publish the first one — it will appear on the storefront as soon as it is published.</p></div>}<div className="admin-tablewrap"><table><thead><tr><th>Product</th><th>Vertical</th><th>Author</th><th>Price</th><th>Developer Earns (70%)</th><th>Version</th><th>Rating</th><th>Sales</th><th>Status</th><th></th></tr></thead><tbody>{shown.map(p=><tr key={p.slug}><td><img src={p.featuredImage.startsWith("data:")||p.featuredImage.startsWith("http")?p.featuredImage:"/"+p.featuredImage.replace(/^\//,"")} alt=""/><strong>{p.title}</strong>{p.staffPick&&<span className="pill">Staff Pick</span>}</td><td>{p.categoryName}</td><td>{p.author}</td><td>{money(p.price)}{p.discountPercent?` (−${p.discountPercent}%)`:""}</td><td>{money(p.price*0.7)}</td><td>{p.version}</td><td><span style={{color:"#f59e0b"}} aria-label={`Rated ${p.rating} out of 5`}>{"★".repeat(Math.max(0,Math.min(5,Math.round(Number(p.rating)))))+"☆".repeat(5-Math.max(0,Math.min(5,Math.round(Number(p.rating)))))}</span> {Number(p.rating).toFixed(1)}{p.sampleReviews?` (${p.reviewCount} temporary sample reviews)`:p.reviewCount?` (${p.reviewCount} reviews)`:" no reviews yet"}</td><td>{p.sales}</td><td>{p.status}</td><td><a href={`/api/admin/download/${p.slug}`}>Admin Download — no purchase / API key</a> <button onClick={()=>setEditing(structuredClone(p))}>Edit</button> <button className="danger" onClick={()=>{if(confirm("Remove "+p.title+"?"))persist({...data,products:data.products.filter((x:Any)=>x.slug!==p.slug)},{action:"deleteProduct",slug:p.slug});}}>Remove</button></td></tr>)}</tbody></table></div></>;};
 const reviewList=(type:string)=>{const list=data.reviews.filter((r:Any)=>r.type===type).slice().sort((a:Any,b:Any)=>(a.status==="PENDING"?0:1)-(b.status==="PENDING"?0:1));const pend=list.filter((r:Any)=>r.status==="PENDING").length;if(list.length===0)return <div className="admin-card"><h2>No {type.toLowerCase()} reviews yet</h2><p>Reviews for {type.toLowerCase()} products will wait here for moderation.</p></div>;return <><p>{list.length} {type.toLowerCase()} reviews · {pend} awaiting approval · {list.filter((r:Any)=>r.sample).length} temporary sample (not customer reviews). Approving, rejecting or deleting a review recomputes the product rating and count from its approved reviews.</p><div className="admin-cards">{list.map((r:Any)=><article key={r.id} className="admin-card"><strong>{r.productTitle}</strong><span className="pill">{r.status}</span>{r.sample&&<span className="pill">TEMPORARY SAMPLE — not a customer review</span>}{r.title&&<p><strong>{r.title}</strong></p>}<p>★ {r.rating} — {r.text}</p><small>{r.name} · {r.role}{r.date?` · ${r.date}`:""}</small><div className="row"><button onClick={()=>persist({...data,reviews:data.reviews.map((x:Any)=>x.id===r.id?{...x,status:"APPROVED"}:x)},{action:"reviewStatus",id:r.id,status:"APPROVED"})}>Approve</button><button onClick={()=>persist({...data,reviews:data.reviews.map((x:Any)=>x.id===r.id?{...x,status:"REJECTED"}:x)},{action:"reviewStatus",id:r.id,status:"REJECTED"})}>Reject</button><button className="danger" onClick={()=>persist({...data,reviews:data.reviews.filter((x:Any)=>x.id!==r.id)},{action:"deleteReview",id:r.id})}>Delete</button></div></article>)}</div></>;};
 return <main className={"admin-shell"+(collapsed?" collapsed":"")}>
  <aside className="admin-side"><div className="admin-side-top"><a href="/" className="admin-logo" title="TownHall Marketplace"><img src="/assets/app-logo-footer.svg" alt="TownHall"/></a><button type="button" className="admin-hamburger" onClick={toggleCollapsed} aria-label={collapsed?"Expand admin navigation":"Collapse admin navigation"} aria-expanded={!collapsed} title={collapsed?"Expand navigation":"Collapse navigation"} data-tooltip={collapsed?"Expand navigation":"Collapse navigation"}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg></button></div><div className="admin-market">MARKETPLACE</div>
  {nav.map(([section,links])=><div key={section}><h3>{section}</h3>{links.map(([id,label])=><button key={id} className={view===id?"active":""} onClick={()=>openView(id)} title={label} data-tooltip={label+(id.includes("reviews")&&pending?` (${pending})`:"")} aria-label={label}><NavIcon id={id}/><span>{label}{id.includes("reviews")&&pending?` (${pending})`:""}</span></button>)}</div>)}
  <a className="admin-back" href="/" title="View Marketplace" data-tooltip="View Marketplace"><span aria-hidden="true">←</span><span className="admin-back-label"> View Marketplace</span></a></aside>
  <section className="admin-main"><header className="admin-topbar"><div><p>Admin Panel</p><h1>{editing?`${editing.title?"Edit":"Add"} ${editing.type}`:title}</h1></div><div className="admin-topbar-right"><span className="pill">{data.mode==="mysql"?"MySQL connected":"Demo data — configure DATABASE_URL for MySQL"}</span>
   <div className="admin-user">
    <button type="button" className="admin-user-btn" onClick={()=>setUserMenu(m=>!m)} aria-haspopup="menu" aria-expanded={userMenu}>
     <span className="admin-avatar" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg></span>
     <span className="admin-user-name">Admin</span>
     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    {userMenu&&<div className="admin-user-menu" role="menu">
     <div className="admin-user-head"><strong>Marketplace Admin</strong><small>admin@townhall.software</small></div>
     <button type="button" role="menuitem" onClick={()=>{setUserMenu(false);openView("general");}}>General Settings</button>
     <a role="menuitem" href="/">View Marketplace</a>
     <button type="button" role="menuitem" className="admin-logout" onClick={async()=>{setUserMenu(false);await fetch("/api/admin/logout",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"logout"})}).catch(()=>null);setData(null);setLogin(true);}}>Logout</button>
    </div>}
   </div></div></header>
  {msg&&<div className="admin-msg">{msg}</div>}
  {editing?<ProductEditor p={editing} categories={data.categories} mode={data.mode} onCancel={()=>setEditing(null)} onSave={saveProduct}/>:
  view==="overview"||view==="reports"?<Overview data={data} templates={templates} plugins={plugins} revenue={revenue} pending={pending} xls={xls}/>:
  view==="templates"?productList(templates,"Template"):view==="plugins"?productList(plugins,"Plugin"):
  view==="template-reviews"?reviewList("Template"):view==="plugin-reviews"?reviewList("Plugin"):
  view==="categories"?<div className="admin-cards">{data.categories.map((c:Any)=><article className="admin-card" key={c.slug}><span className="swatch" style={{background:c.primary}}/><h2>{c.name}</h2><p>{data.products.filter((p:Any)=>p.category===c.slug).length} products</p></article>)}</div>:
  view==="licenses"?<SettingsForm title="Product Licenses" value={{defaultLicense:"Single site",updatesIncludedYears:1,activationLimit:1}} onSave={(v:Any)=>persist({...data,settings:{...data.settings,licenses:v}},{action:"saveSettings",settings:{licenses:v}})}/>:
  view==="purchases"?<Purchases data={data} persist={persist}/>:   view==="orders"?<Orders data={data} persist={persist}/>:   view==="cart-settings"?<SettingsForm title="Shopping Cart Settings" value={data.settings.cart} onSave={(v:Any)=>persist({...data,settings:{...data.settings,cart:v}},{action:"saveSettings",settings:{cart:v}})}/>:
  view==="stripe"?<StripeForm value={data.settings.stripe} status={data.stripeStatus} onSave={(v:Any)=>persist({...data,settings:{...data.settings,stripe:v}},{action:"saveSettings",settings:{stripe:v}})}/>:
  view==="tax"?<TaxEditor data={data} persist={persist}/>:
  view==="customers"?<Customers data={data}/>:
  view==="coupons"?<SettingsForm title="Coupons" value={{discountCode:data.settings.cart?.discountCode||"",discountPercent:data.settings.cart?.discountPercent||0}} onSave={(v:Any)=>persist({...data,settings:{...data.settings,cart:{...data.settings.cart,...v}}},{action:"saveSettings",settings:{cart:{...data.settings.cart,...v}}})}/>:
  view==="payouts"?<Payouts data={data}/>:
  view==="security-api"?<SecurityApi data={data}/>:
  view==="audit-logs"?<AuditLogs data={data}/>:
  ["users","designers","developers","sellers"].includes(view)?<Users data={data} persist={persist} role={view==="designers"?"DESIGNER":view==="developers"?"DEVELOPER":view==="sellers"?"SELLER":""}/>:
  view==="listing"?<SettingsForm title="Product Listing Settings" value={data.settings.listing} onSave={(v:Any)=>persist({...data,settings:{...data.settings,listing:v}},{action:"saveSettings",settings:{listing:v}})}/>:
  <SettingsForm title="General / Seller Settings" value={data.settings.seller} onSave={(v:Any)=>persist({...data,settings:{...data.settings,seller:v}},{action:"saveSettings",settings:{seller:v}})}/>}
  </section></main>;
}
function Overview({data,templates,plugins,revenue,pending,xls}:Any){
 const [stat,setStat]=useState("total-money"),[timeframe,setTimeframe]=useState("month"),[graph,setGraph]=useState("line");
 const total=data.products.length||1;
 const statOptions:[string,string][]=[["total-money","Total Money"],["gross-sales","Gross Sales (per period)"],["revenue","Revenue"],["orders","Orders"],["developer","Developer Earnings (70%)"],["marketplace","Marketplace Share (30%)"],["average","Average Order Value"]];
 const statLabel=statOptions.find(x=>x[0]===stat)?.[1]||"Revenue";
 const fmt=(v:number)=>stat==="orders"?String(Math.round(v)):money(v);
 const series=useMemo(()=>{
  const now=new Date();const buckets:{label:string,start:number,end:number,orders:Any[]}[]=[];
  const day=86400000;
  if(timeframe==="hour"){const end=new Date(now);end.setMinutes(0,0,0);for(let i=23;i>=0;i--){const s=end.getTime()-i*3600000;buckets.push({label:new Date(s).toLocaleTimeString([],{hour:"numeric"}),start:s,end:s+3600000,orders:[]});}}
  else if(timeframe==="day"){const end=new Date(now);end.setHours(0,0,0,0);for(let i=29;i>=0;i--){const s=end.getTime()-i*day;buckets.push({label:new Date(s).toLocaleDateString([],{month:"short",day:"numeric"}),start:s,end:s+day,orders:[]});}}
  else if(timeframe==="week"){const end=new Date(now);end.setHours(0,0,0,0);for(let i=11;i>=0;i--){const s=end.getTime()-(i*7+6)*day;buckets.push({label:new Date(s).toLocaleDateString([],{month:"short",day:"numeric"}),start:s,end:s+7*day,orders:[]});}}
  else if(timeframe==="month"){const first=new Date(now.getFullYear(),now.getMonth(),1);const days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();for(let i=0;i<days;i++){const s=first.getTime()+i*day;buckets.push({label:String(i+1),start:s,end:s+day,orders:[]});}}
  else if(timeframe==="year"){for(let m=0;m<12;m++){const s=new Date(now.getFullYear(),m,1);const e=new Date(now.getFullYear(),m+1,1);buckets.push({label:s.toLocaleDateString([],{month:"short"}),start:s.getTime(),end:e.getTime(),orders:[]});}}
  else{const count=timeframe==="6months"?6:12;for(let i=count-1;i>=0;i--){const s=new Date(now.getFullYear(),now.getMonth()-i,1);const e=new Date(now.getFullYear(),now.getMonth()-i+1,1);buckets.push({label:s.toLocaleDateString([],{month:"short",year:"2-digit"}),start:s.getTime(),end:e.getTime(),orders:[]});}}
  data.orders.forEach((o:Any)=>{const t=new Date(o.date).getTime();const b=buckets.find(x=>t>=x.start&&t<x.end);if(b)b.orders.push(o);});
  return buckets.map(b=>{const rev=b.orders.reduce((a:number,o:Any)=>a+o.total,0);const value=stat==="orders"?b.orders.length:stat==="total-money"||stat==="gross-sales"?rev:stat==="developer"?rev*0.7:stat==="marketplace"?rev*0.3:stat==="average"?(b.orders.length?rev/b.orders.length:0):rev;return{label:b.label,value};});
 },[data,stat,timeframe]);
 const max=Math.max(...series.map(x=>x.value),1);
 const W=640,H=230,P=34;
 const points=series.map((x,i)=>[P+(series.length>1?i*(W-2*P)/(series.length-1):(W-2*P)/2),H-28-(x.value/max)*(H-64)] as const);
 const line=points.map(p=>p.join(",")).join(" ");
 const pieTotal=series.reduce((a,x)=>a+x.value,0);
 const pieColors=["#2e7cc0","#f59e0b","#155282","#80b0dc","#b57e10","#0f7a94","#665c99","#5c7a3f","#c96f3b","#8a3b2e","#22b8cf","#e4572e"];
 let acc=0;const pieStops=series.filter(x=>x.value>0).map((x,i)=>{const from=pieTotal?acc/pieTotal*100:0;acc+=x.value;const to=pieTotal?acc/pieTotal*100:0;return`${pieColors[i%pieColors.length]} ${from}% ${to}%`;}).join(",");
 return <><div className="admin-toolbar"><button className="admin-btn" onClick={()=>window.print()}>Print Report</button><button className="admin-btn secondary" onClick={xls}>Download XLS</button></div>
 <div className="stat-grid">{[["Total Money",money(revenue)],["Orders",data.orders.length],["Templates",templates.length],["Plugins",plugins.length],["Products",data.products.length],["Pending Reviews",pending],["Designers / Developers",data.users.length],["Sales (catalog)",data.products.reduce((a:number,p:Any)=>a+p.sales,0)],["Developer Earnings (70%)",money(revenue*0.7)],["Marketplace Share (30%)",money(revenue*0.3)]].map(([k,v])=><article className="stat" key={k}><span>{k}</span><strong>{v}</strong></article>)}</div>
 <div className="admin-grid2"><article className="admin-card"><div className="graph-head"><h2>{statLabel}</h2><div className="graph-controls">
  <label>Statistic<select aria-label="Statistic" value={stat} onChange={e=>setStat(e.target.value)}>{statOptions.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
  <label>Timeframe<select aria-label="Timeframe" value={timeframe} onChange={e=>setTimeframe(e.target.value)}><option value="hour">Hour</option><option value="day">Day</option><option value="week">Week</option><option value="month">Month</option><option value="6months">Last 6 Months</option><option value="past-year">Past Year</option><option value="year">Year</option></select></label>
  <label>Graph<select aria-label="Graph type" value={graph} onChange={e=>setGraph(e.target.value)}><option value="line">Line</option><option value="bar">Bar</option><option value="area">Area</option><option value="pie">Pie</option><option value="doughnut">Doughnut</option></select></label>
 </div></div>
 {graph==="pie"||graph==="doughnut"?<><div className={"doughnut"+(graph==="pie"?" pie":"")} style={{background:pieTotal?`conic-gradient(${pieStops})`:"#e2e8f0"}}><span>{fmt(pieTotal)}</span></div><div className="graph-legend">{series.filter(x=>x.value>0).map((x,i)=><span key={x.label+i}><i style={{background:pieColors[i%pieColors.length]}}/>{x.label}: {fmt(x.value)}</span>)}{!pieTotal&&<span>No {statLabel.toLowerCase()} in this timeframe.</span>}</div></>
 :graph==="bar"?<div className="bars">{series.map((x,i)=><div key={x.label+i}><span title={`${x.label}: ${fmt(x.value)}`} style={{height:`${Math.max(4,x.value/max*170)}px`}}/><small>{x.label}<br/>{fmt(x.value)}</small></div>)}</div>
 :<><svg className="graph-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${statLabel} ${graph} graph`}>
   {[0,.25,.5,.75,1].map(f=><g key={f}><line x1={P} x2={W-P} y1={H-28-f*(H-64)} y2={H-28-f*(H-64)} stroke="#e2e8f0"/><text x={2} y={H-24-f*(H-64)} fontSize="10" fill="#64748b">{fmt(max*f)}</text></g>)}
   {graph==="area"&&<polygon points={`${P},${H-28} ${line} ${W-P},${H-28}`} fill="rgba(46,124,192,.22)"/>}
   <polyline points={line} fill="none" stroke="#2e7cc0" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
   {points.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="#f59e0b" stroke="#fff"><title>{series[i].label}: {fmt(series[i].value)}</title></circle>)}
   {series.map((x,i)=>i%Math.ceil(series.length/8)===0?<text key={i} x={points[i][0]} y={H-8} fontSize="10" fill="#64748b" textAnchor="middle">{x.label}</text>:null)}
  </svg><p className="graph-total">Total in timeframe: <b>{fmt(pieTotal)}</b> · per-period values, not cumulative</p></>}
 </article>
 <article className="admin-card"><h2>Catalog Mix</h2><div className="doughnut" style={{background:`conic-gradient(#2e7cc0 0 ${templates.length/total*100}%,#f59e0b ${templates.length/total*100}% 100%)`}}><span>{data.products.length}</span></div><p><i className="dot blue"/>Templates {templates.length} &nbsp; <i className="dot amber"/>Plugins {plugins.length}</p></article></div>
 <article className="admin-card"><h2>Top Products</h2>{[...data.products].sort((a:Any,b:Any)=>b.sales-a.sales).slice(0,8).map((p:Any)=><div className="rank" key={p.slug}><span>{p.title}</span><b>{p.sales} sales · {money(p.price*p.sales)}</b></div>)}</article></>;
}
function ProductEditor({p:initial,categories,mode,onSave,onCancel}:Any){
 const [p,setP]=useState(initial);const set=(k:string,v:Any)=>setP({...p,[k]:v});
 const field=(label:string,k:string,type="text")=><label>{label}<input type={type} value={p[k]??""} onChange={e=>set(k,type==="number"?Number(e.target.value):e.target.value)}/></label>;
 const area=(label:string,k:string)=><label className="wide">{label}<textarea rows={4} value={p[k]||""} onChange={e=>set(k,e.target.value)}/></label>;
 return <form className="admin-form" onSubmit={e=>{e.preventDefault();onSave(p);}}>
  <div className="wide admin-download-panel">
   <div>
    <strong>Download this {p.type.toLowerCase()}</strong>
    <p>{p.title||"Untitled "+p.type} · Version {p.version||"1.0.0"}{p.lastUpdated?` · Last updated ${p.lastUpdated}`:""}</p>
    <small>{p.downloadUrl?"Downloads the package file from the Package Download URL below.":"No package URL is set, so this downloads a ZIP package generated from this editor (product manifest, README, installation, documentation, FAQ and license details)."}</small>
   </div>
   <button type="button" className="admin-btn admin-download-btn" onClick={()=>{if(p.slug){location.href=`/api/admin/download/${p.slug}`;}else{downloadProductPackage(p);}}} aria-label={`Admin Download — no purchase / API key: ${p.title||p.type}`}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/></svg>
    Admin Download — no purchase / API key
   </button>
  </div>
  {field("Product Title","title")}{field("Slug","slug")}
  <label>Type<select value={p.type} onChange={e=>set("type",e.target.value)}><option>Template</option><option>Plugin</option></select></label>
  <label>Vertical Category<select value={p.category} onChange={e=>{const c=categories.find((x:Any)=>x.slug===e.target.value);setP({...p,category:c.slug,categoryName:c.name});}}>{categories.map((c:Any)=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
  {area("Product Description","description")}{area("About this "+p.type,"about")}
  <label>Featured Image URL<input value={p.featuredImage} onChange={e=>set("featuredImage",e.target.value)}/></label>
  <label>Upload Featured Image<input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f){const r=new FileReader();r.onload=()=>set("featuredImage",String(r.result));r.readAsDataURL(f);}}}/><small className="field-note">Recommended thumbnail size: <b>800 × 500 px</b> (8:5 ratio), JPG or PNG. Images with other dimensions will be center-cropped to fit the product thumbnail, so keep important content away from the edges.</small></label>
  {p.featuredImage&&<img className="editor-preview" src={p.featuredImage.startsWith("data:")||p.featuredImage.startsWith("http")?p.featuredImage:"/"+p.featuredImage.replace(/^\//,"")} alt="Featured preview"/>}
  <FeaturedVideoField p={p} set={set} mode={mode}/>
  {field("Author","author")}{field("Price ($)","price","number")}{field("List Price ($)","listPrice","number")}{field("Discount %","discountPercent","number")}<label>Developer Earnings (70%)<input readOnly value={money(p.price*0.7)}/></label><label>Marketplace Share (30%)<input readOnly value={money(p.price*0.3)}/></label>
  {field("Version","version")}{field("Upgrade Version","upgradeVersion")}{field("Date Last Updated","lastUpdated","date")}
  <label className="wide">Package Download URL<input type="url" placeholder="https://example.com/packages/product.zip" value={p.downloadUrl||""} onChange={e=>set("downloadUrl",e.target.value)}/><small className="field-note">Optional. Link to the actual {p.type.toLowerCase()} ZIP/package file. When set, the Download {p.type} button above downloads this file; leave blank to download the generated package from this editor.</small></label>
  <label>Status<select value={p.status} onChange={e=>set("status",e.target.value)}><option>DRAFT</option><option>PUBLISHED</option><option>ARCHIVED</option></select></label>
  {field("License","license")}{field("Badge","badge")}
  <label className="check"><input type="checkbox" checked={p.staffPick} onChange={e=>set("staffPick",e.target.checked)}/> Staff Pick</label>
  <label className="check"><input type="checkbox" checked={p.moneyBackGuarantee} onChange={e=>set("moneyBackGuarantee",e.target.checked)}/> Offer 30-day money-back guarantee</label>
  {field("Guarantee Days","guaranteeDays","number")}
  <fieldset className="wide"><legend>What's Included</legend>{p.included.map((x:string,i:number)=><label className="check" key={i}><input type="checkbox" checked readOnly/><input value={x} onChange={e=>set("included",p.included.map((y:string,j:number)=>j===i?e.target.value:y))}/></label>)}<button type="button" onClick={()=>set("included",[...p.included,""])}>+ Add included item</button></fieldset>
  {area("Requirements","requirements")}{area("Installation Instructions","installation")}{area("Documentation","documentation")}
  <label className="wide">Gallery Images (one URL per line)<textarea rows={4} value={p.gallery.join("\n")} onChange={e=>set("gallery",e.target.value.split("\n"))}/></label>
  <fieldset className="wide"><legend>FAQ</legend>{p.faqs.map((f:Any,i:number)=><div key={i}><input placeholder="Question" value={f.q} onChange={e=>set("faqs",p.faqs.map((x:Any,j:number)=>j===i?{...x,q:e.target.value}:x))}/><textarea placeholder="Answer" value={f.a} onChange={e=>set("faqs",p.faqs.map((x:Any,j:number)=>j===i?{...x,a:e.target.value}:x))}/></div>)}<button type="button" onClick={()=>set("faqs",[...p.faqs,{q:"",a:""}])}>+ Add FAQ</button></fieldset>
  <div className="row wide"><button className="admin-btn" type="submit">Save {p.type}</button><button type="button" onClick={onCancel}>Cancel</button></div></form>;
}


function Orders({data,persist}:Any){
 const [q,setQ]=useState(""),[mode,setMode]=useState("ALL"),[status,setStatus]=useState("ALL"),[type,setType]=useState("ALL"),[sort,setSort]=useState("date-desc"),[page,setPage]=useState(1);
 const perPage=10;
 const all=data.orders||[];
 const filtered=all.filter((o:Any)=>{
  const hay=(o.id+" "+o.customer+" "+o.email+" "+(o.items||[]).map((i:Any)=>i.title+" "+i.slug).join(" ")).toLowerCase();
  return (!q||hay.includes(q.toLowerCase()))
   &&(mode==="ALL"||(o.mode||"LIVE")===mode)
   &&(status==="ALL"||o.status===status)
   &&(type==="ALL"||(o.items||[]).some((i:Any)=>i.type===type));
 }).sort((a:Any,b:Any)=>sort==="date-asc"?String(a.createdAt||a.date).localeCompare(String(b.createdAt||b.date))
   :sort==="total-desc"?b.total-a.total:sort==="total-asc"?a.total-b.total
   :String(b.createdAt||b.date).localeCompare(String(a.createdAt||a.date)));
 const pages=Math.max(1,Math.ceil(filtered.length/perPage));
 const shown=filtered.slice((page-1)*perPage,page*perPage);
 const liveRevenue=all.filter((o:Any)=>(o.mode||"LIVE")==="LIVE"&&["PAID","FULFILLED"].includes(o.status)).reduce((a:number,o:Any)=>a+o.total,0);
 const testTotal=all.filter((o:Any)=>o.mode==="TEST").reduce((a:number,o:Any)=>a+o.total,0);
 const demoTotal=all.filter((o:Any)=>o.mode==="DEMO").reduce((a:number,o:Any)=>a+o.total,0);
 const reset=(fn:any)=>(e:any)=>{fn(e.target.value);setPage(1);};
 return <><p className="admin-note">All orders from checkout, synced with the client My Downloads panel. API keys are masked here (never shown in full in this list) — reveal one from Purchases &amp; API Keys if needed. <strong>Live revenue {money(liveRevenue)}</strong> counts paid/fulfilled LIVE orders only; TEST (Stripe Test / Sandbox) orders totalling {money(testTotal)} and DEMO sample orders totalling {money(demoTotal)} are excluded from revenue.</p>
 <div className="admin-toolbar">
  <input placeholder="Search order, customer, email, product…" value={q} onChange={reset(setQ)} aria-label="Search orders"/>
  <select value={mode} onChange={reset(setMode)} aria-label="Filter by mode"><option value="ALL">All modes</option><option value="LIVE">Live</option><option value="TEST">Test / Sandbox</option><option value="DEMO">Demo</option></select>
  <select value={status} onChange={reset(setStatus)} aria-label="Filter by payment status"><option value="ALL">All statuses</option><option>PENDING</option><option>PAID</option><option>FULFILLED</option><option>REFUNDED</option><option>CANCELLED</option></select>
  <select value={type} onChange={reset(setType)} aria-label="Filter by type"><option value="ALL">Templates &amp; plugins</option><option>Template</option><option>Plugin</option></select>
  <select value={sort} onChange={reset(setSort)} aria-label="Sort orders"><option value="date-desc">Newest first</option><option value="date-asc">Oldest first</option><option value="total-desc">Total high to low</option><option value="total-asc">Total low to high</option></select>
 </div>
 <p className="admin-note" role="status">Showing {shown.length} of {filtered.length} orders (page {Math.min(page,pages)} of {pages})</p>
 <div className="admin-tablewrap"><table><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>API key</th><th>Mode</th><th>Total</th><th>Payment status</th></tr></thead><tbody>
 {shown.map((o:Any)=><tr key={o.id}><td>{o.id}</td><td>{o.date}</td><td>{o.customer}<br/><small>{o.email}</small></td>
 <td>{(o.items&&o.items.length?o.items:[{title:o.product,type:"",quantity:1}]).map((i:Any,idx:number)=><div key={idx}>{i.title}{i.type?` (${i.type})`:""}{i.quantity>1?` × ${i.quantity}`:""}</div>)}</td>
 <td>{o.licenses&&o.licenses.length?o.licenses.map((l:Any,idx:number)=><div key={idx}><code>{l.maskedApiKey}</code><br/><small>{l.status}</small></div>):<small>No API key issued</small>}</td>
 <td>{o.mode||"LIVE"}{o.mode==="TEST"?" (Sandbox)":""}</td><td>{money(o.total)}{o.discount?<><br/><small>−{money(o.discount)} discount</small></>:""}</td>
 <td><select value={o.status} aria-label={`Payment status for ${o.id}`} onChange={e=>persist({...data,orders:data.orders.map((x:Any)=>x.id===o.id?{...x,status:e.target.value}:x)},{action:"orderStatus",id:o.id,status:e.target.value})}><option>PENDING</option><option>PAID</option><option>FULFILLED</option><option>REFUNDED</option><option>CANCELLED</option></select></td></tr>)}
 {shown.length===0&&<tr><td colSpan={8}>No orders match those filters.</td></tr>}
 </tbody></table></div>
 <div className="row" style={{marginTop:12}}><button disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button><span>Page {Math.min(page,pages)} of {pages}</span><button disabled={page>=pages} onClick={()=>setPage(page+1)}>Next</button></div></>;
}
function Purchases({data,persist}:Any){
 const [revealed,setRevealed]=useState<Record<string,string>>({});
 const [msg,setMsg]=useState("");
 const licenses=data.licenses||[];
 async function reveal(id:number){
  const r=await fetch("/api/admin/action",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"licenseReveal",id})});
  const d=await r.json().catch(()=>({}));
  if(r.ok&&d.apiKey){setRevealed({...revealed,[id]:d.apiKey});setMsg("API key revealed (admin only; this reveal was written to the audit log).");}
  else setMsg(d.error||"Reveal failed. Purchases & API Keys need MySQL configured.");
 }
 function setStatus(license:Any,status:string){
  persist({...data,licenses:licenses.map((x:Any)=>x.id===license.id?{...x,status}:x)},
   {action:status==="REVOKED"?"licenseRevoke":"licenseRestore",id:license.id});
 }
 return <><p className="admin-note">Every purchase and its API key. Keys are masked by default — the full key is stored only as a hash plus an encrypted copy. <strong>Reveal</strong> shows it to a signed-in admin and writes an audit-log entry. Revoking a key stops it verifying in TownHall; restoring re-enables it. Buyers copy their key and download the package ZIP from My Downloads. See <a href="/account/documentation">Documentation</a> for the purchase/install guide and tutorial videos.</p>
 {msg&&<div className="admin-msg" role="status">{msg}</div>}
 {licenses.length===0?<div className="admin-card"><h2>No purchases yet</h2><p>{data.mode==="mysql"?"Purchases will appear here with their masked API key, mode, status and activations.":"Demo mode: no database is configured, so there are no server purchases or API keys. Configure DATABASE_URL for MySQL persistence."}</p></div>:
 <div className="admin-tablewrap"><table><thead><tr><th>Order</th><th>Buyer</th><th>Product</th><th>API key</th><th>Mode</th><th>Status</th><th>Activations</th><th>Issued</th><th></th></tr></thead><tbody>
 {licenses.map((l:Any)=><tr key={l.id}><td>{l.orderNumber}</td><td>{l.customerEmail}</td><td>{l.productTitle}<br/><small>{l.type} · {l.productSlug}</small></td>
 <td><code>{revealed[l.id]||l.maskedApiKey}</code>{revealed[l.id]&&<> <button onClick={()=>navigator.clipboard?.writeText(revealed[l.id])}>Copy API key</button></>}</td>
 <td>{l.mode}{l.mode==="TEST"?" (Sandbox)":""}</td><td>{l.status}</td>
 <td>{l.activations?.length?l.activations.map((a:Any)=>a.siteHost).join(", "):"Not activated"}</td><td>{l.issuedAt}</td>
 <td><button onClick={()=>reveal(l.id)}>Reveal</button> {l.status==="ACTIVE"?<button className="danger" onClick={()=>setStatus(l,"REVOKED")}>Revoke</button>:<button onClick={()=>setStatus(l,"ACTIVE")}>Restore</button>}</td></tr>)}
 </tbody></table></div>}</>;
}
function StripeForm({value,status,onSave}:Any){
 const [v,setV]=useState({enabled:false,mode:"test",sandboxEnabled:false,testMode:false,publishableKey:"",...value});
 const [test,setTest]=useState<Any>(null),[testing,setTesting]=useState(false);
 const sandbox=Boolean(v.sandboxEnabled||v.testMode);
 const effectiveMode=sandbox?"test":(v.mode||"test");
 async function runTest(){setTesting(true);setTest(null);try{const r=await fetch("/api/admin/stripe-test",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"stripeTest",settings:v})});const d=await r.json().catch(()=>({}));setTest({status:r.status,...d});}catch(e){setTest({ok:false,error:String(e)});}setTesting(false);}
 const secretConfigured=effectiveMode==="test"?Boolean(status?.testSecretKeyConfigured):Boolean(status?.liveSecretKeyConfigured);
 const webhookConfigured=effectiveMode==="test"?Boolean(status?.testWebhookConfigured):Boolean(status?.liveWebhookConfigured);
 return <><p className="admin-note">Stripe Checkout is integrated at <code>/api/checkout/stripe</code> with the signed webhook at <code>/api/stripe/webhook</code>. For security, secret keys and webhook secrets live only in server environment variables (<code>STRIPE_TEST_SECRET_KEY</code>, <code>STRIPE_LIVE_SECRET_KEY</code>, <code>STRIPE_TEST_WEBHOOK_SECRET</code>, <code>STRIPE_LIVE_WEBHOOK_SECRET</code>; single-key <code>STRIPE_SECRET_KEY</code>/<code>STRIPE_WEBHOOK_SECRET</code> still work) — they are never stored in the database, shown here, or saved from this form. Use <strong>Test Connection</strong> to verify the key for the current mode reaches your Stripe account.</p>
 <form className="admin-form" onSubmit={e=>{e.preventDefault();const {secretKey,webhookSecret,...clean}=v;clean.sandboxEnabled=sandbox;clean.testMode=sandbox;clean.mode=effectiveMode;onSave(clean);}}>
  <h2 className="wide">Stripe Configuration</h2>
  <label className="check wide"><input type="checkbox" checked={sandbox} onChange={e=>setV({...v,sandboxEnabled:e.target.checked,testMode:e.target.checked,mode:e.target.checked?"test":v.mode})}/> Stripe Test / Sandbox mode<small className="field-note">When on, purchases create TEST orders with TEST API keys and no real charge. With a test secret key they run through Stripe test Checkout; without one they are simulated locally with zero payment-network requests. Turn it off for live purchases.</small></label>
  <label className="check"><input type="checkbox" checked={!!v.enabled} onChange={e=>setV({...v,enabled:e.target.checked})}/> Enable Stripe Checkout</label>
  <label>Mode<select value={effectiveMode} disabled={sandbox} onChange={e=>setV({...v,mode:e.target.value})}><option value="test">Test</option><option value="live">Live</option></select><small className="field-note">{sandbox?"Forced to Test while Stripe Test / Sandbox mode is on.":`Current mode: ${effectiveMode}. Live mode requires a live secret key and webhook secret on the server.`}</small></label>
  <label>Publishable Key<input value={v.publishableKey||""} onChange={e=>setV({...v,publishableKey:e.target.value})} placeholder={effectiveMode==="live"?"pk_live_…":"pk_test_…"} autoComplete="off"/><small className="field-note">Public key only — safe to store. Must match the mode ({effectiveMode==="live"?"pk_live_…":"pk_test_…"}). Never paste a secret key (sk_…) here.</small></label>
  <label>Secret Key (server environment)<input value={secretConfigured?`Configured on server (${effectiveMode}) — hidden`:`Not configured — set ${effectiveMode==="live"?"STRIPE_LIVE_SECRET_KEY":"STRIPE_TEST_SECRET_KEY"} on the host`} readOnly aria-readonly="true"/></label>
  <label>Webhook Secret (server environment)<input value={webhookConfigured?`Configured on server (${effectiveMode}) — hidden`:`Not configured — set ${effectiveMode==="live"?"STRIPE_LIVE_WEBHOOK_SECRET":"STRIPE_TEST_WEBHOOK_SECRET"} on the host`} readOnly aria-readonly="true"/></label>
  <div className="wide admin-note" role="status">Status: <strong>{sandbox?"Stripe Test / Sandbox mode ON":effectiveMode==="live"?"Live mode":"Test mode"}</strong> · Stripe {v.enabled?"enabled":"disabled"} · {effectiveMode} secret key {secretConfigured?"configured":"not configured"} · {effectiveMode} webhook {webhookConfigured?"configured":"not configured"}{sandbox&&!secretConfigured?" · sandbox purchases simulated locally (no payment-network requests)":""}.</div>
  <div className="wide admin-note"><strong>Host setup checklist:</strong> 1) In Stripe Dashboard (test mode first), copy the test secret/publishable keys. 2) On the Marketplace host set <code>STRIPE_TEST_SECRET_KEY</code>, <code>STRIPE_TEST_PUBLISHABLE_KEY</code>, <code>DATABASE_URL</code>, <code>LICENSE_ENCRYPTION_KEY</code>, <code>ADMIN_PASSWORD</code> and <code>MARKETPLACE_URL=https://marketplace.townhall.software</code>, then restart/redeploy. 3) Add a Stripe webhook endpoint <code>https://marketplace.townhall.software/api/stripe/webhook</code> for <code>checkout.session.completed</code>, <code>checkout.session.async_payment_succeeded</code>, <code>charge.refunded</code>, <code>charge.dispute.created</code>, <code>charge.dispute.closed</code>; put its signing secret in <code>STRIPE_TEST_WEBHOOK_SECRET</code>. 4) Here: Enable Stripe Checkout + Stripe Test / Sandbox mode ON, Save, Test Connection, then buy with Stripe test card 4242 4242 4242 4242 (any future expiry/CVC). 5) For live: repeat with live keys/webhook (<code>STRIPE_LIVE_SECRET_KEY</code>, <code>STRIPE_LIVE_PUBLISHABLE_KEY</code>, <code>STRIPE_LIVE_WEBHOOK_SECRET</code>), set Mode=Live, Sandbox OFF, Save and Test Connection. Secret/webhook values belong only in host env — never paste them into this form.</div>
  <div className="wide row"><button className="admin-btn">Save Settings</button><button type="button" className="admin-btn secondary" onClick={runTest} disabled={testing}>{testing?"Testing…":"Test Connection"}</button></div>
  {test&&<div className="wide admin-note" role="status">{test.ok?<><strong>{test.simulated?"Sandbox ready (simulated).":`Connected to Stripe (${test.mode}).`}</strong> {test.message||`Balance API reachable${test.currencies?.length?` · Currencies ${test.currencies.join(", ").toUpperCase()}`:""} · Webhook secret ${test.webhookConfigured?"configured":"not configured"}.`}</>:<><strong>Not connected.</strong> {test.error||"Stripe connection failed."}</>}</div>}
 </form></>;
}
function SettingsForm({title,value,onSave}:Any){const [v,setV]=useState(value);const labels:Record<string,string>={topPicksCount:"Top Picks Count (products shown in Top Picks)"};return <form className="admin-form" onSubmit={e=>{e.preventDefault();onSave(v);}}><h2 className="wide">{title}</h2>{Object.entries(v).map(([k,val]:Any)=><label key={k}>{labels[k]||k.replace(/([A-Z])/g," $1")}{typeof val==="boolean"?<input type="checkbox" checked={val} onChange={e=>setV({...v,[k]:e.target.checked})}/>:<input type={typeof val==="number"?"number":"text"} min={k==="topPicksCount"?1:undefined} max={k==="topPicksCount"?54:undefined} step={k==="topPicksCount"?1:undefined} value={val??""} onChange={e=>setV({...v,[k]:typeof val==="number"?Number(e.target.value):e.target.value})}/>}{k==="topPicksCount"&&<small className="field-note">How many products the client-side Top Picks section lists, distributed across the nine verticals (27 = 3 per vertical). Shown in rows of 3.</small>}</label>)}<div className="wide"><button className="admin-btn">Save Settings</button></div></form>;}
function TaxEditor({data,persist}:Any){const [rates,setRates]=useState(data.taxRates);const [tax,setTax]=useState(data.settings.tax);return <><SettingsForm title="Tax Options" value={tax} onSave={(v:Any)=>{setTax(v);persist({...data,settings:{...data.settings,tax:v}},{action:"saveSettings",settings:{tax:v}});}}/><form className="admin-form" onSubmit={e=>{e.preventDefault();persist({...data,taxRates:rates},{action:"saveTax",taxRates:rates});}}><h2 className="wide">Tax Rates</h2>{rates.map((r:Any,i:number)=><div className="wide row" key={i}><input value={r.name} onChange={e=>setRates(rates.map((x:Any,j:number)=>j===i?{...x,name:e.target.value}:x))}/><input value={r.region} onChange={e=>setRates(rates.map((x:Any,j:number)=>j===i?{...x,region:e.target.value}:x))}/><input type="number" step="0.001" value={r.ratePercent} onChange={e=>setRates(rates.map((x:Any,j:number)=>j===i?{...x,ratePercent:Number(e.target.value)}:x))}/><label className="check"><input type="checkbox" checked={r.enabled} onChange={e=>setRates(rates.map((x:Any,j:number)=>j===i?{...x,enabled:e.target.checked}:x))}/> Enabled</label></div>)}<div className="wide row"><button type="button" onClick={()=>setRates([...rates,{name:"New tax",region:"*",ratePercent:0,enabled:true}])}>+ Add Rate</button><button className="admin-btn">Save Tax Rates</button></div></form></>;}
function Users({data,persist,role}:Any){const [u,setU]=useState<any>({name:"",email:"",role:role||"DESIGNER",storeName:"",active:true,permissions:{manageProducts:true,manageReviews:true,manageOrders:false,manageUsers:false,manageSettings:false,manageStripe:false}});const list=data.users.filter((x:Any)=>!role||x.role===role);return <><form className="admin-form" onSubmit={e=>{e.preventDefault();persist({...data,users:[...data.users.filter((x:Any)=>x.email!==u.email),u]},{action:"saveUser",user:u});setU({...u,name:"",email:"",storeName:""});}}><h2 className="wide">Add / Update User</h2><label>Name<input required value={u.name} onChange={e=>setU({...u,name:e.target.value})}/></label><label>Email<input required type="email" value={u.email} onChange={e=>setU({...u,email:e.target.value})}/></label><label>Role<select value={u.role} onChange={e=>setU({...u,role:e.target.value})}><option>ADMIN</option><option>DESIGNER</option><option>DEVELOPER</option><option>SELLER</option><option>CUSTOMER</option></select></label><label>Store Name<input value={u.storeName} onChange={e=>setU({...u,storeName:e.target.value})}/></label><fieldset className="wide"><legend>User Permissions</legend>{[["manageProducts","Manage Templates & Plugins"],["manageReviews","Approve Reviews"],["manageOrders","Manage Orders"],["manageUsers","Manage Users"],["manageSettings","Manage Settings"],["manageStripe","Manage Stripe & Tax"]].map(([k,label])=><label className="check" key={k}><input type="checkbox" checked={!!u.permissions?.[k]} onChange={e=>setU({...u,permissions:{...u.permissions,[k]:e.target.checked}})}/> {label}</label>)}<label className="check"><input type="checkbox" checked={u.active} onChange={e=>setU({...u,active:e.target.checked})}/> Active account</label></fieldset><div className="wide"><button className="admin-btn">Save User</button></div></form><div className="admin-tablewrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Store</th><th>Permissions</th><th>Active</th><th></th></tr></thead><tbody>{list.map((x:Any)=><tr key={x.email}><td>{x.name}</td><td>{x.email}</td><td>{x.role}</td><td>{x.storeName}</td><td>{Object.entries(x.permissions||{}).filter(([,v])=>v).map(([k])=>k.replace("manage","")).join(", ")||"None"}</td><td>{x.active?"Yes":"No"}</td><td><button onClick={()=>setU(x)}>Edit</button> <button className="danger" onClick={()=>persist({...data,users:data.users.filter((y:Any)=>y.email!==x.email)},{action:"deleteUser",id:x.id})}>Remove</button></td></tr>)}</tbody></table></div></>;}

function Customers({data}:Any){
 const byEmail=new Map<string,Any>();
 for(const o of data.orders){const k=(o.email||o.customer||"guest").toLowerCase();const c=byEmail.get(k)||{name:o.customer,email:o.email,orders:0,liveTotal:0,last:""};c.orders++;if((o.mode||"LIVE")==="LIVE"&&["PAID","FULFILLED"].includes(o.status))c.liveTotal+=o.total;if((o.date||"")>c.last)c.last=o.date;byEmail.set(k,c);}
 const rows=[...byEmail.values()].sort((a,b)=>b.liveTotal-a.liveTotal);
 return <><p className="admin-note">Customers are derived from orders (guest purchases are claimed by matching account email at sign-in). Test and demo orders never count toward live totals.</p><div className="admin-tablewrap"><table><thead><tr><th>Customer</th><th>Email</th><th>Orders</th><th>Live total</th><th>Last order</th></tr></thead><tbody>{rows.map((c:Any)=><tr key={c.email||c.name}><td>{c.name}</td><td>{c.email}</td><td>{c.orders}</td><td>{money(c.liveTotal)}</td><td>{String(c.last).slice(0,10)}</td></tr>)}</tbody></table></div></>;
}
function Payouts({data}:Any){
 const byAuthor=new Map<string,Any>();
 for(const o of data.orders){if((o.mode||"LIVE")!=="LIVE"||!["PAID","FULFILLED"].includes(o.status))continue;for(const item of (o.items||[])){const author=item.author||data.products.find((p:Any)=>p.slug===item.slug)?.author||"TownHall Labs";const r=byAuthor.get(author)||{author,items:0,gross:0};r.items+=item.quantity||1;r.gross+=(item.price||0)*(item.quantity||1);byAuthor.set(author,r);}}
 const rows=[...byAuthor.values()];
 return <><p className="admin-note">Seller payout ledger from paid live orders only (test/demo excluded). Developer share is 70%; Marketplace share is 30%. Payouts are settled outside the Marketplace (no automated transfer is configured) — export from Reports for your records.</p><div className="admin-tablewrap"><table><thead><tr><th>Seller / Author</th><th>Items sold (live)</th><th>Gross</th><th>Developer payout (70%)</th><th>Marketplace (30%)</th></tr></thead><tbody>{rows.length?rows.map((r:Any)=><tr key={r.author}><td>{r.author}</td><td>{r.items}</td><td>{money(r.gross)}</td><td>{money(r.gross*0.7)}</td><td>{money(r.gross*0.3)}</td></tr>):<tr><td colSpan={5}>No paid live orders yet.</td></tr>}</tbody></table></div></>;
}
function SecurityApi({data}:Any){
 const st=data.stripeStatus||{};
 return <div className="admin-cards">
  <article className="admin-card"><h2>Licensing API</h2><p><code>POST /api/licenses/verify</code> — TownHall sends the pasted API key, product slug and kind; activation only succeeds when the Marketplace confirms the purchase. Rate limited, no key logging, <code>Cache-Control: no-store</code>.</p><p><a href="/account/documentation#template-plugin-api">Template &amp; Plugin API documentation</a></p></article>
  <article className="admin-card"><h2>API Keys</h2><p>Keys are stored as SHA-256 hash + last 4 + AES-256-GCM encrypted panel copy (<code>LICENSE_ENCRYPTION_KEY</code> server env). Masked by default in Purchases &amp; API Keys; reveal is admin-only and audit-logged.</p></article>
  <article className="admin-card"><h2>Stripe secrets</h2><p>Test secret key: {st.testSecretKeyConfigured?"configured":"not configured"} · Live secret key: {st.liveSecretKeyConfigured?"configured":"not configured"} · Test webhook: {st.testWebhookConfigured?"configured":"not configured"} · Live webhook: {st.liveWebhookConfigured?"configured":"not configured"}. Secrets live only in server environment variables.</p></article>
  <article className="admin-card"><h2>Admin access</h2><p>Admin sign-in is rate limited with a timing-safe password check and secure cookie on HTTPS. Admin actions require a same-origin request (CSRF guard). Security headers (nosniff, frame, referrer, permissions) are sent on every response.</p></article>
 </div>;
}
function AuditLogs({data}:Any){
 const rows=data.auditLogs||[];
 return <><p className="admin-note">License audit trail (issue, reveal, revoke, restore, refund, dispute, activation events). API keys are never written to the log.</p><div className="admin-tablewrap"><table><thead><tr><th>When</th><th>Action</th><th>Product</th><th>Detail</th></tr></thead><tbody>{rows.length?rows.map((r:Any)=><tr key={r.id}><td>{String(r.createdAt).slice(0,19).replace("T"," ")}</td><td>{r.action}</td><td>{r.productSlug||""}</td><td>{r.detail||""}</td></tr>):<tr><td colSpan={4}>No audit events yet.</td></tr>}</tbody></table></div></>;
}

function FeaturedVideoField({p,set,mode}:Any){
 const [status,setStatus]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const isMysql=mode==="mysql";
 const maxBytes=isMysql?FEATURED_VIDEO_MAX_BYTES:FEATURED_VIDEO_DEMO_MAX_BYTES;
 const poster=p.featuredVideoPoster||p.featuredImage||"";
 const posterSrc=poster.startsWith("data:")||poster.startsWith("http")||poster.startsWith("/")?poster:"/"+poster.replace(/^\//,"");
 const videoSrc=p.featuredVideo?(p.featuredVideo.startsWith("data:")||p.featuredVideo.startsWith("http")||p.featuredVideo.startsWith("/")?p.featuredVideo:"/"+p.featuredVideo.replace(/^\//,"")):"";
 function probeDuration(file:File):Promise<number>{
  return new Promise((resolve,reject)=>{
   const url=URL.createObjectURL(file);const v=document.createElement("video");
   v.preload="metadata";
   v.onloadedmetadata=()=>{const d=v.duration;URL.revokeObjectURL(url);resolve(d);};
   v.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("That video could not be read. Use an MP4 (H.264) or WebM file."));};
   v.src=url;
  });
 }
 async function onFile(file:File|undefined){
  setError("");setStatus("");
  if(!file)return;
  const typeError=featuredVideoTypeError(file);
  if(typeError){setError(typeError);return;}
  if(file.size===0){setError("That video file is empty.");return;}
  if(file.size>maxBytes){setError(`Featured video is ${formatBytes(file.size)}; the ${isMysql?"server":"browser-demo"} limit is ${formatBytes(maxBytes)}.${isMysql?"":" Use the MySQL Marketplace for larger videos."}`);return;}
  setBusy(true);
  try{
   const duration=await probeDuration(file);
   if(!Number.isFinite(duration)||duration<=0)throw new Error("That video has no readable duration.");
   if(duration>FEATURED_VIDEO_MAX_DURATION_SECONDS)throw new Error(`Featured video is ${Math.round(duration)} seconds; the limit is ${FEATURED_VIDEO_MAX_DURATION_SECONDS} seconds (10 minutes).`);
   if(isMysql){
    const form=new FormData();form.set("file",file);form.set("slug",p.slug||p.title||"product");
    const r=await fetch("/api/admin/upload-video",{method:"POST",body:form});
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(d.error||"Video upload failed.");
    set("featuredVideo",d.url);
    setStatus(`Uploaded ${file.name} (${formatBytes(file.size)}, ${Math.round(duration)}s). Save this ${p.type.toLowerCase()} to publish it on the product page — it overrides the default explainer video.`);
   }else{
    const dataUrl=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(new Error("That video could not be read."));r.readAsDataURL(file);});
    set("featuredVideo",dataUrl);
    setStatus(`Demo: ${file.name} (${formatBytes(file.size)}, ${Math.round(duration)}s) is saved in this browser only when you save this ${p.type.toLowerCase()}. It overrides the default explainer video on the product page in this browser.`);
   }
  }catch(e:any){setError(e?.message||"Video upload failed.");}
  finally{setBusy(false);}
 }
 return <fieldset className="wide">
  <legend>Featured Video</legend>
  <small className="field-note">Optional. An uploaded featured video replaces the default explainer video behind the play button on this {p.type.toLowerCase()}&apos;s product page. MP4 or WebM, up to {formatBytes(maxBytes)} and 10 minutes{isMysql?" (uploaded to the server; the URL is saved in MySQL)":" in this browser demo (saved in this browser only — use the MySQL Marketplace for server upload)"}. The featured image is the video poster unless you set a poster below. Remove the video to return to the default explainer.</small>
  <label>Featured Video URL<input value={p.featuredVideo&&p.featuredVideo.startsWith("data:")?"":p.featuredVideo||""} placeholder="https://example.com/videos/product.mp4" onChange={e=>{set("featuredVideo",e.target.value);setStatus("");setError("");}}/>{p.featuredVideo&&p.featuredVideo.startsWith("data:")&&<small className="field-note">An uploaded demo video is stored in this browser (data URL hidden). Replace it below or remove it.</small>}</label>
  <label>{p.featuredVideo?"Replace Featured Video":"Upload Featured Video"}<input type="file" accept="video/mp4,video/webm,.mp4,.webm" disabled={busy} onChange={e=>{onFile(e.target.files?.[0]);e.target.value="";}}/></label>
  {busy&&<p className="featured-video-status">Checking video…</p>}
  {status&&<p className="featured-video-status" role="status">{status}</p>}
  {error&&<p className="featured-video-error" role="alert">{error}</p>}
  {videoSrc&&<><video className="editor-video-preview" controls playsInline preload="metadata" poster={posterSrc} src={videoSrc} aria-label={`${p.title||p.type} featured video preview`}/>
  <div className="row"><button type="button" className="danger" onClick={()=>{set("featuredVideo","");setStatus("Featured video removed. Save to return the product page to the default explainer video.");setError("");}}>Remove Featured Video</button></div></>}
  <label>Video Poster Image URL (optional)<input value={p.featuredVideoPoster&&p.featuredVideoPoster.startsWith("data:")?"":p.featuredVideoPoster||""} placeholder="Leave blank to use the featured image as the poster" onChange={e=>set("featuredVideoPoster",e.target.value)}/></label>
  <label>Upload Video Poster Image<input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f){const r=new FileReader();r.onload=()=>set("featuredVideoPoster",String(r.result));r.readAsDataURL(f);}}}/></label>
  {p.featuredVideoPoster&&<div className="row"><button type="button" onClick={()=>set("featuredVideoPoster","")}>Remove Poster (use featured image)</button></div>}
 </fieldset>;
}
