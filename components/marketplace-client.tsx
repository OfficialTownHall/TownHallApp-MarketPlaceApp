// @ts-nocheck
"use client";
// Interactive marketplace behavior ported from the static site's
// assets/marketplace.js: cart (localStorage), discount code, demo checkout
// validation + confirmation, shop filters, vertical dropdown + product tabs,
// hero explainer video modal, seller sign-up form, review slider with
// arrows/auto-scroll, lazy-image fade-in, and the promo Demo/Download modals.
// It re-initializes on every route change; persistent header/footer
// bindings are guarded so client navigation never double-binds them.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import productsData from "@/lib/products.json";

const PRODUCTS_DATA = productsData;

function initMarketplace() {

(function(){
"use strict";
var BASE="/", PRODUCTS=PRODUCTS_DATA;
var bySlug={}; PRODUCTS.forEach(function(p){bySlug[p.slug]=p});
function cart(){try{return JSON.parse(localStorage.getItem("th-market-cart")||"[]")}catch(e){return[]}}
function save(c){localStorage.setItem("th-market-cart",JSON.stringify(c));badge()}
function badge(){var n=cart().length;document.querySelectorAll("[data-cart-count]").forEach(function(el){el.textContent=n;el.hidden=n===0})}
function esc(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
function money(n){return "$"+n.toFixed(2)}
function toast(msg){var t=document.getElementById("toast");if(!t)return;t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("show")},2600)}
function add(slug){var c=cart();if(c.indexOf(slug)===-1){c.push(slug);save(c);toast("Added to cart: "+bySlug[slug].name)}else{toast("Already in your cart: "+bySlug[slug].name)}}
if(!window.__thMarketDocBound){window.__thMarketDocBound=true;document.addEventListener("click",function(e){
 var a=e.target.closest("[data-add-to-cart]"); if(a){add(a.getAttribute("data-add-to-cart"));return}
 var b=e.target.closest("[data-buy-now]"); if(b){add(b.getAttribute("data-buy-now"));location.href="/checkout";return}
 var r=e.target.closest("[data-remove]"); if(r){save(cart().filter(function(s){return s!==r.getAttribute("data-remove")}));renderCart();renderCheckout();return}
});}
var burger=document.getElementById("burger"),menu=document.getElementById("menu");
if(burger&&menu&&!burger.dataset.bound){burger.dataset.bound="1";burger.addEventListener("click",function(){menu.classList.toggle("open")});}
document.querySelectorAll("[data-newsletter]").forEach(function(f){if(f.dataset.bound)return;f.dataset.bound="1";f.addEventListener("submit",function(e){e.preventDefault();var m=f.parentElement.querySelector(".newsletter-msg");if(m)m.textContent="Thanks — you're on the list for TownHall updates.";f.reset();toast("Subscribed to TownHall updates")})});
function totals(){var c=cart(),sub=c.reduce(function(s,slug){return s+(bySlug[slug]?bySlug[slug].price:0)},0);
 var code=(localStorage.getItem("th-market-discount")||"").toUpperCase(),disc=code==="TOWNHALL10"?sub*0.10:0;
 return {items:c,sub:sub,disc:disc,total:sub-disc,code:code}}
function summaryHTML(t){return '<div class="space-y-2.5 text-sm"><div class="flex justify-between"><span class="text-slate-500">Subtotal ('+t.items.length+' item'+(t.items.length===1?"":"s")+')</span><strong>'+money(t.sub)+'</strong></div>'
 +(t.disc?'<div class="flex justify-between text-emerald-600"><span>Discount ('+t.code+')</span><strong>−'+money(t.disc)+'</strong></div>':"")
 +'<div class="flex justify-between"><span class="text-slate-500">Delivery</span><strong>Instant download</strong></div>'
 +'<div class="flex justify-between border-t border-slate-100 pt-3 text-lg"><span class="font-bold">Total</span><strong>'+money(t.total)+'</strong></div></div>'}
function itemRow(slug,removable){var p=bySlug[slug];if(!p)return "";
 return '<div class="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><a href="'+'/products/'+encodeURIComponent(p.slug)+'" class="flex-none"><img src="'+'/'+esc(String(p.img||"").replace(/^\/+/,''))+'" alt="" class="h-20 w-32 rounded-xl object-cover"></a>'
 +'<div class="min-w-0 flex-1"><p class="text-xs font-bold uppercase tracking-wider" style="color:'+esc(p.primary)+'">'+esc(p.type)+' · '+esc(p.vertical_name)+'</p>'
 +'<a href="'+'/products/'+encodeURIComponent(p.slug)+'" class="font-bold text-slate-900 hover:text-[#155282]">'+esc(p.name)+'</a>'
 +'<p class="text-sm text-slate-400">Single-site license · 1 year of updates</p></div>'
 +'<div class="flex flex-col items-end justify-between"><strong class="text-lg">$'+esc(p.price)+'</strong>'
 +(removable?'<button class="text-sm font-semibold text-red-600 hover:underline" data-remove="'+esc(p.slug)+'">Remove</button>':"")+'</div></div>'}
function renderCart(){var box=document.getElementById("cart-items");if(!box)return;var t=totals();
 box.innerHTML=t.items.length?t.items.map(function(s){return itemRow(s,true)}).join("")
 :'<div class="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm"><p class="text-5xl">🛒</p><h2 class="mt-4 text-2xl font-extrabold text-slate-900">Your cart is empty</h2><p class="mt-2 text-slate-500">Browse premium plugins for your vertical.</p><a class="btn mt-6" href="/shop">Browse the Marketplace</a></div>';
 var s=document.getElementById("cart-summary");if(s)s.innerHTML=summaryHTML(t);
 var btn=document.getElementById("to-checkout");if(btn){btn.style.opacity=t.items.length?"1":".45";btn.style.pointerEvents=t.items.length?"auto":"none"}}
function renderCheckout(){var box=document.getElementById("checkout-items");if(!box)return;var t=totals();
 box.innerHTML=t.items.length?'<div class="space-y-3">'+t.items.map(function(s){return itemRow(s,false)}).join("")+"</div>"
 :'<p class="rounded-xl bg-[#f4f8fc] p-4 text-slate-500">Your cart is empty. <a class="font-bold text-[#155282] underline" href="/shop">Browse products</a></p>';
 var s=document.getElementById("checkout-summary");if(s)s.innerHTML=summaryHTML(t)}
var applyBtn=document.getElementById("apply-discount");
if(applyBtn)applyBtn.addEventListener("click",function(){var v=document.getElementById("discount").value.trim().toUpperCase();
 if(v==="TOWNHALL10"){localStorage.setItem("th-market-discount",v);toast("10% discount applied")}else{localStorage.removeItem("th-market-discount");toast("That code is not valid")}renderCart()});
var savedNote=document.getElementById("saved-card-note");
function showSavedCard(){if(!savedNote)return;try{var sc=JSON.parse(localStorage.getItem("th-market-saved-card")||"null");if(sc&&sc.last4){savedNote.innerHTML="Saved card on file: "+String(sc.brand||"Card").replace(/</g,"&lt;")+" •••• "+String(sc.last4).replace(/</g,"&lt;")+' <button type="button" id="remove-saved-card" class="ml-2 font-bold underline">Remove</button>';savedNote.classList.remove("hidden");var rb=document.getElementById("remove-saved-card");if(rb)rb.addEventListener("click",function(){localStorage.removeItem("th-market-saved-card");savedNote.classList.add("hidden");toast("Saved card removed")});}else savedNote.classList.add("hidden")}catch(_){savedNote.classList.add("hidden")}}
showSavedCard();
var checkoutMode={mode:"demo",demo:true};
var modeNote=document.getElementById("checkout-mode-note");
function applyCheckoutMode(){
 var pay=document.getElementById("payment-section"),btn=document.getElementById("place-order");
 if(checkoutMode.demo){return}
 if(pay)pay.style.display="none";var billing=document.getElementById("billing-section");if(billing)billing.style.display="none";
 if(checkoutMode.simulatedSandbox){
  if(modeNote)modeNote.textContent="Stripe Test / Sandbox mode (simulated locally): this creates a TEST order with TEST API keys. No real charge and no payment-network request is made.";
  if(btn)btn.textContent="Place Test Order";
 }else if(checkoutMode.sandbox){
  if(modeNote)modeNote.textContent="Stripe Test / Sandbox mode: you will pay with a Stripe test card on Stripe Checkout. This creates a TEST order with TEST API keys — no real charge.";
  if(btn)btn.textContent="Continue to Stripe Test Checkout";
 }else{
  if(modeNote)modeNote.textContent="Secure checkout by Stripe. After payment your API key is shown on screen to copy, and your package ZIP is in My Downloads.";
  if(btn)btn.textContent="Continue to Stripe Checkout";
 }
}
if(document.getElementById("checkout-form")){
 fetch("/api/settings").then(function(r){return r.json()}).then(function(d){
  if(d&&d.checkout){checkoutMode=d.checkout;applyCheckoutMode();}
 }).catch(function(){});
}
function escHtml(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
function showServerConfirmation(conf,simulated){
 document.getElementById("order-number").textContent=conf.orderNumber;
 document.getElementById("order-email").textContent=conf.email;
 var text=document.getElementById("order-confirmation-text");
 if(text)text.innerHTML="Order <strong>"+escHtml(conf.orderNumber)+"</strong> is confirmed"+(conf.test?" (TEST order — Stripe Test / Sandbox mode, no real charge)":"")+". Copy your API key below, then download the package ZIP on its own from <a class=\"font-bold underline\" href=\"/account/downloads\">My Downloads</a>. In your TownHall admin open TEMPLATES or PLUGINS, choose Upload, upload the package ZIP, paste in your API key and choose Activate.";
 var box=document.getElementById("order-licenses");
 if(box){box.innerHTML=conf.purchases.map(function(p){
  return '<div class="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"><p class="text-xs font-bold uppercase tracking-wider text-emerald-700">'+escHtml(p.type)+" · "+escHtml(p.vertical)+(p.test?" · TEST":"")+'</p><h3 class="mt-1 font-extrabold text-slate-900">'+escHtml(p.productTitle)+'</h3><p class="mt-3 text-sm font-semibold text-slate-700">Your API key — copy it now:</p><div class="mt-2 flex flex-wrap items-center gap-2"><code class="rounded-lg bg-white px-3 py-2 font-mono text-sm font-bold text-slate-900" data-api-key>'+escHtml(p.apiKey)+'</code><button type="button" class="btn !px-4 !py-2 text-sm" data-copy-api-key="'+escHtml(p.apiKey)+'">Copy API key</button><a class="btn ghost !px-4 !py-2 text-sm" href="'+escHtml(p.downloadUrl)+'">Download package</a></div><p class="mt-3 text-sm text-slate-600">Upload the package ZIP in your TownHall admin ('+(p.kind==="template"?"TEMPLATES":"PLUGINS")+' → Upload), paste in this API key and choose Activate.</p></div>';
 }).join("");
 box.querySelectorAll("[data-copy-api-key]").forEach(function(b){b.addEventListener("click",function(){
  var key=b.getAttribute("data-copy-api-key");
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(key).then(function(){toast("API key copied")});
  else toast("Copy the API key shown on screen");
 });});}
 document.getElementById("checkout-wrap").classList.add("hidden");
 document.getElementById("order-confirmation").classList.remove("hidden");
 localStorage.removeItem("th-market-cart");localStorage.removeItem("th-market-discount");badge();
 window.scrollTo({top:0,behavior:"smooth"});
}
var form=document.getElementById("checkout-form");
if(form)form.addEventListener("submit",function(e){e.preventDefault();var t=totals(),err=document.getElementById("checkout-error");
 function fail(m){err.textContent=m;err.classList.remove("hidden");err.scrollIntoView({behavior:"smooth",block:"start"})}
 if(!t.items.length)return fail("Your cart is empty — add a plugin first.");
 var fd=new FormData(form);
 function val(k){return String(fd.get(k)||"").trim()}
 function bad(k,m){var el=form.querySelector('[name="'+k+'"]');if(el){el.setAttribute("aria-invalid","true");el.style.borderColor="#dc2626";el.focus()}return fail(m)}
 ["name","email","org","site","address1","city","state","zip","country","phone","card","expiry","cvc","cardname"].forEach(function(k){var el=form.querySelector('[name="'+k+'"]');if(el){el.removeAttribute("aria-invalid");el.style.borderColor=""}});
 if(val("name").length<2)return bad("name","Please enter your full name.");
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(val("email")))return bad("email","Please enter a valid email address.");
 if(!val("org"))return bad("org","Please enter your organization.");
 if(val("site")&&!/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(val("site")))return bad("site","Please enter a valid TownHall site URL, or leave it blank.");
 if(!checkoutMode.demo){
  err.classList.add("hidden");
  var btn=document.getElementById("place-order");if(btn){btn.disabled=true;btn.textContent="Processing…";}
  fetch("/api/checkout/stripe",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({
   items:t.items.map(function(slug){return{slug:slug,quantity:1}}),
   name:val("name"),email:val("email"),organization:val("org"),siteUrl:val("site"),
   discountCode:(localStorage.getItem("th-market-discount")||"")
  })}).then(function(r){return r.json().then(function(d){return{status:r.status,data:d}})})
  .then(function(res){
   var d=res.data;
   if(d.url){location.href=d.url;return}
   if(d.confirmation){showServerConfirmation(d.confirmation,d.simulated);return}
   if(btn){btn.disabled=false;applyCheckoutMode();}
   fail(d.error||"Checkout failed. Please try again.");
  }).catch(function(){if(btn){btn.disabled=false;applyCheckoutMode();}fail("Checkout could not reach the server. Please try again.");});
  return;
 }
 if(val("address1").length<4)return bad("address1","Please enter your street address.");
 if(!val("city"))return bad("city","Please enter your city.");
 if(!val("state"))return bad("state","Please enter your state or province.");
 if(!/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(val("zip")))return bad("zip","Please enter a valid ZIP or postal code.");
 if(!val("country"))return bad("country","Please select your country.");
 if(val("phone")&&val("phone").replace(/\D/g,"").length<7)return bad("phone","Please enter a valid phone number, or leave it blank.");
 var digits=val("card").replace(/[\s-]/g,"");
 if(!/^\d{13,19}$/.test(digits))return bad("card","Please enter a valid card number (demo: 4242 4242 4242 4242).");
 var sum=0,alt=false;for(var i=digits.length-1;i>=0;i--){var d=+digits[i];if(alt){d*=2;if(d>9)d-=9}sum+=d;alt=!alt}
 if(sum%10!==0)return bad("card","That card number does not look valid — please check it and try again (demo: 4242 4242 4242 4242).");
 var exp=val("expiry").match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
 if(!exp)return bad("expiry","Please enter the card expiry as MM/YY.");
 var now=new Date(),expEnd=new Date(2000+ +exp[2],+exp[1],0,23,59,59);
 if(expEnd<now)return bad("expiry","That card has expired — please use a card with a future expiry date.");
 if(!/^\d{3,4}$/.test(val("cvc")))return bad("cvc","Please enter the 3 or 4-digit CVC from the back of your card.");
 if(val("cardname").length<2)return bad("cardname","Please enter the name on the card.");
 err.classList.add("hidden");
 if(fd.get("savecard")){var digits=String(fd.get("card")||"").replace(/\D/g,"");var brand=/^4/.test(digits)?"Visa":/^(5[1-5]|2[2-7])/.test(digits)?"Mastercard":/^3[47]/.test(digits)?"American Express":/^6/.test(digits)?"Discover":"Card";try{localStorage.setItem("th-market-saved-card",JSON.stringify({brand:brand,last4:digits.slice(-4),savedAt:new Date().toISOString()}))}catch(_){}}
 var num="TH-MKT-"+Math.random().toString(36).slice(2,8).toUpperCase();
 document.getElementById("order-number").textContent=num;
 document.getElementById("order-email").textContent=String(fd.get("email"));
 var addrLines=[String(fd.get("name")||""),String(fd.get("org")||""),String(fd.get("address1")||""),String(fd.get("address2")||""),[fd.get("city"),fd.get("state"),fd.get("zip")].filter(Boolean).join(", "),String(fd.get("country")||"")].filter(function(x){return String(x).trim()});
 var addrBox=document.getElementById("order-address");
 if(addrBox)addrBox.innerHTML='<h3 class="font-extrabold text-slate-900">Billing address</h3><p class="mt-2 text-sm leading-6 text-slate-600">'+addrLines.map(function(x){return String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;")}).join("<br>")+"</p>";
 document.getElementById("order-items").innerHTML='<div class="space-y-3">'+t.items.map(function(s){return itemRow(s,false)}).join("")+"</div>"+summaryHTML(t);
 document.getElementById("checkout-wrap").classList.add("hidden");
 document.getElementById("order-confirmation").classList.remove("hidden");
 localStorage.removeItem("th-market-cart");localStorage.removeItem("th-market-discount");badge();
 window.scrollTo({top:0,behavior:"smooth"})});
/* shop filters */
var grid=document.getElementById("shop-grid");
if(grid){var q=document.getElementById("f-q"),fv=document.getElementById("f-vertical"),ft=document.getElementById("f-type"),fs=document.getElementById("f-sort");
 var params=new URLSearchParams(location.search);
 if(params.get("q"))q.value=params.get("q"); if(params.get("vertical"))fv.value=params.get("vertical"); if(params.get("type"))ft.value=params.get("type");
 function apply(){var cards=Array.prototype.slice.call(grid.children),shown=0;
  var selected=fv.options[fv.selectedIndex],verticalName=fv.value&&selected?selected.textContent.trim():"";
  var heading=document.getElementById("shop-title"),eyebrow=document.getElementById("shop-eyebrow");
  var hasTpl=cards.some(function(c){return c.dataset.type==="Template"}),hasPlg=cards.some(function(c){return c.dataset.type==="Plugin"});
  var kindLabel=hasTpl&&hasPlg?"templates & plugins":hasTpl?"templates":"premium plugins";
  if(heading)heading.textContent=verticalName?verticalName+" "+kindLabel:"Shop "+kindLabel;
  if(eyebrow)eyebrow.textContent=verticalName?"Marketplace · "+verticalName:"Marketplace";
  var kind=ft.value==="Template"||ft.value==="Plugin"?ft.value:"";
  var label=kind?kind+"s":"Templates & Plugins";
  document.title=verticalName?verticalName+" "+label+" | TownHall Marketplace":kind?"Premium "+label+" | TownHall Marketplace":"Shop Premium Templates & Plugins | TownHall Marketplace";
  var ogSlug="shop"+(fv.value?"-"+fv.value:"")+(kind?"-"+kind.toLowerCase()+"s":"");
  var ogUrl="https://marketplace.townhall.software/assets/og/"+ogSlug+"-20261225d.jpg";
  [["property","og:title",document.title],["name","twitter:title",document.title],["property","og:image",ogUrl],["name","twitter:image",ogUrl]].forEach(function(m){var el=document.querySelector('meta['+m[0]+'="'+m[1]+'"]');if(el)el.setAttribute("content",m[2])});
  cards.forEach(function(c){var ok=(!q.value||c.dataset.name.indexOf(q.value.toLowerCase())>-1)&&(!fv.value||c.dataset.vertical===fv.value)&&(!ft.value||c.dataset.type===ft.value);
   c.style.display=ok?"":"none";if(ok)shown++});
  cards.sort(function(a,b){var s=fs.value;
   if(s==="price-asc")return a.dataset.price-b.dataset.price; if(s==="price-desc")return b.dataset.price-a.dataset.price;
   if(s==="rating")return b.dataset.rating-a.dataset.rating; if(s==="name")return a.dataset.name.localeCompare(b.dataset.name); return 0})
   .forEach(function(c){grid.appendChild(c)});
  document.getElementById("shop-count").textContent="Showing "+shown+" of "+cards.length+" products";
  document.getElementById("shop-empty").classList.toggle("hidden",shown>0)}
 [q,fv,ft,fs].forEach(function(el){el.addEventListener("input",apply);el.addEventListener("change",apply)});
 var clear=document.getElementById("f-clear");if(clear)clear.addEventListener("click",function(){q.value=fv.value=ft.value="";fs.value="featured";apply()});
 apply();setTimeout(apply,350)}
badge();renderCart();renderCheckout();if(new URLSearchParams(location.search).get("checkout")==="cancelled"){toast("Stripe checkout cancelled — your cart is unchanged.");var cn=document.getElementById("cart-cancel-note");if(cn)cn.classList.remove("hidden")}
/* Storefront sync: refresh cart/checkout names+prices from the server
   catalog (MySQL published products when configured). */
fetch("/api/catalog").then(function(r){return r.json()}).then(function(d){
 if(d&&d.products){d.products.forEach(function(p){bySlug[p.slug]=Object.assign({},bySlug[p.slug]||{},p)});
  var keep=cart().filter(function(slug){return bySlug[slug]});save(keep);renderCart();renderCheckout();}
}).catch(function(){});
})();

/* 2026-12-21: vertical dropdown, product tabs, hero video, seller form */
(function(){
"use strict";
var toggle=document.getElementById("vertical-toggle"),menu=document.getElementById("vertical-menu");
var filterState={vertical:"all",verticalName:"",type:"all"};
function applyMarketFilter(){
 var shown=0;
 document.querySelectorAll(".product-card[data-type]").forEach(function(card){
  var ok=(filterState.type==="all"||card.dataset.type===filterState.type)
      &&(filterState.vertical==="all"||card.dataset.vertical===filterState.vertical);
  card.style.display=ok?"":"none";if(ok)shown++;
 });
 document.querySelectorAll("main section").forEach(function(sec){
  var cards=sec.querySelectorAll(".product-card[data-type]");if(!cards.length)return;
  var any=Array.prototype.some.call(cards,function(c){return c.style.display!=="none"});
  sec.style.display=any?"":"none";
 });
 var st=document.getElementById("tab-status");
 if(st){
  var hasTpl=!!document.querySelector('.product-card[data-type="Template"]'),hasPlg=!!document.querySelector('.product-card[data-type="Plugin"]');
  var what=filterState.type==="all"?(hasTpl&&hasPlg?"premium templates and plugins":hasTpl?"premium templates":"premium plugins"):"premium "+(filterState.type==="Template"?"templates":"plugins");
  st.textContent=filterState.vertical==="all"
   ?"Showing "+shown+" "+what+"."
   :"Showing "+shown+" "+what+" for "+filterState.verticalName+" only.";
 }
}
if(toggle&&menu){
 function close(){menu.hidden=true;toggle.setAttribute("aria-expanded","false")}
 toggle.addEventListener("click",function(e){e.stopPropagation();var open=menu.hidden;menu.hidden=!open;toggle.setAttribute("aria-expanded",String(open))});
 menu.addEventListener("click",function(e){
  var item=e.target.closest("[data-vertical-filter]");if(!item)return;
  e.preventDefault(); /* filter in place — no anchor jump */
  filterState.vertical=item.getAttribute("data-vertical-filter");
  filterState.verticalName=item.textContent.trim();
  toggle.innerHTML=(filterState.vertical==="all"?"Browse by Vertical":filterState.verticalName)+' <span aria-hidden="true">▾</span>';
  menu.querySelectorAll("[data-vertical-filter]").forEach(function(a){
   a.setAttribute("aria-current",a===item&&filterState.vertical!=="all"?"true":"false")});
  close();applyMarketFilter();
 });
 document.addEventListener("click",function(e){if(!e.target.closest(".vertical-dropdown"))close()});
 document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
}
var tabs=document.querySelectorAll("[data-product-tab]");
if(tabs.length){
 tabs.forEach(function(tab){tab.addEventListener("click",function(){
  filterState.type=tab.getAttribute("data-product-tab");
  tabs.forEach(function(t){var on=t===tab;t.classList.toggle("active",on);t.setAttribute("aria-selected",String(on))});
  applyMarketFilter();
 })});
}
var hp=document.querySelector(".hero-play"),vm=document.getElementById("videoModal");
if(hp&&vm){
 var mv=vm.querySelector("video"),box=vm.querySelector(".modal-box"),
     closeBtn=vm.querySelector(".x"),fsBtn=vm.querySelector(".fullscreen-toggle");
 function openModal(){vm.hidden=false;vm.classList.add("open");document.body.style.overflow="hidden";var p=mv.play();if(p&&p.catch)p.catch(function(){});closeBtn.focus()}
 function closeModal(){mv.pause();if(document.fullscreenElement)document.exitFullscreen();box.classList.remove("modal-fullscreen");vm.classList.remove("open");vm.hidden=true;document.body.style.overflow="";hp.focus()}
 hp.addEventListener("click",openModal);
 closeBtn.addEventListener("click",closeModal);
 vm.addEventListener("click",function(e){if(e.target===vm)closeModal()});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&vm.classList.contains("open")&&!document.fullscreenElement)closeModal()});
 fsBtn.addEventListener("click",function(){
  if(document.fullscreenElement){document.exitFullscreen();return}
  if(box.classList.contains("modal-fullscreen")){box.classList.remove("modal-fullscreen");syncFs();return}
  if(box.requestFullscreen){var p=box.requestFullscreen();if(p&&p.catch)p.catch(function(){box.classList.add("modal-fullscreen");syncFs()})}
  else{box.classList.add("modal-fullscreen");syncFs()}
 });
 function syncFs(){var on=document.fullscreenElement===box||box.classList.contains("modal-fullscreen");
  fsBtn.setAttribute("aria-pressed",String(on));
  fsBtn.setAttribute("aria-label",on?"Exit full screen":"Make modal full screen");
  fsBtn.title=on?"Exit full screen":"Full screen"}
 document.addEventListener("fullscreenchange",syncFs);
}
var sf=document.getElementById("seller-form");
if(sf)sf.addEventListener("submit",function(e){
 e.preventDefault();
 var err=document.getElementById("seller-error"),fd=new FormData(sf);
 function fail(m){err.textContent=m;err.classList.remove("hidden");err.scrollIntoView({behavior:"smooth",block:"start"})}
 if(!String(fd.get("name")||"").trim())return fail("Please enter your full name.");
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(fd.get("email")||"")))return fail("Please enter a valid email address.");
 if(!String(fd.get("store")||"").trim())return fail("Please enter your seller / store name.");
 if(!fd.get("type"))return fail("Please choose whether you will sell templates, plugins, or both.");
 if(!fd.get("vertical"))return fail("Please choose your primary vertical.");
 if(!fd.get("agree"))return fail("Please agree to the seller terms to continue.");
 err.classList.add("hidden");
 var app={name:String(fd.get("name")),email:String(fd.get("email")),store:String(fd.get("store")),type:String(fd.get("type")),vertical:String(fd.get("vertical")),website:String(fd.get("website")||""),about:String(fd.get("about")||""),submitted:new Date().toISOString()};
 try{localStorage.setItem("th-market-seller-application",JSON.stringify(app))}catch(_){}
 document.getElementById("seller-store-name").textContent=app.store;
 document.getElementById("seller-email-confirm").textContent=app.email;
 document.getElementById("seller-form-wrap").classList.add("hidden");
 document.getElementById("seller-success").classList.remove("hidden");
 window.scrollTo({top:0,behavior:"smooth"});
});
})();

/* product review slider: arrows, dots, auto-scroll */
(function(){
"use strict";
document.querySelectorAll("[data-review-slider]").forEach(function(slider){
 var track=slider.querySelector("[data-review-track]");
 var cards=Array.prototype.slice.call(slider.querySelectorAll(".review-card"));
 var prev=slider.querySelector("[data-review-prev]");
 var next=slider.querySelector("[data-review-next]");
 var dotsBox=slider.querySelector("[data-review-dots]");
 if(!track||cards.length<2)return;
 var index=0,timer=null,paused=false;
 var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 var dots=cards.map(function(_,i){
  var d=document.createElement("button");
  d.type="button";d.className="review-dot";d.setAttribute("aria-label","Go to review "+(i+1));
  d.addEventListener("click",function(){go(i);restart()});
  if(dotsBox)dotsBox.appendChild(d);
  return d;
 });
 function maxScroll(){return Math.max(0,track.scrollWidth-track.clientWidth)}
 function targetFor(i){
  var card=cards[i];
  var left=card.offsetLeft-(track.clientWidth-card.offsetWidth)/2;
  return Math.max(0,Math.min(maxScroll(),left));
 }
 function paint(){
  dots.forEach(function(d,i){d.classList.toggle("active",i===index);d.setAttribute("aria-current",i===index?"true":"false")});
 }
 function go(i){
  index=(i+cards.length)%cards.length;
  track.scrollTo({left:targetFor(index),behavior:reduce?"auto":"smooth"});
  paint();
 }
 function nearest(){
  var best=0,bestDist=Infinity;
  cards.forEach(function(_,i){var dist=Math.abs(track.scrollLeft-targetFor(i));if(dist<bestDist){bestDist=dist;best=i}});
  index=best;paint();
 }
 function stop(){if(timer){clearInterval(timer);timer=null}}
 function start(){
  stop();
  if(reduce||paused||document.hidden)return;
  timer=setInterval(function(){go(index+1)},3500);
 }
 function restart(){start()}
 if(prev)prev.addEventListener("click",function(){go(index-1);restart()});
 if(next)next.addEventListener("click",function(){go(index+1);restart()});
 var scrollTimer=null;
 track.addEventListener("scroll",function(){
  clearTimeout(scrollTimer);scrollTimer=setTimeout(nearest,90);
 },{passive:true});
 ["mouseenter","focusin","touchstart"].forEach(function(ev){
  slider.addEventListener(ev,function(){paused=true;stop()},{passive:true});
 });
 ["mouseleave","focusout","touchend"].forEach(function(ev){
  slider.addEventListener(ev,function(){paused=false;restart()},{passive:true});
 });
 document.addEventListener("visibilitychange",function(){if(document.hidden)stop();else restart()});
 window.addEventListener("resize",function(){go(index)});
 paint();start();
});
})();

/* lazy-load images fade in on scroll (hero/logo stay eager for first paint) */
(function(){
"use strict";
var imgs=Array.prototype.slice.call(document.querySelectorAll('img[loading="lazy"],img[src$="app-logo-footer.svg"]'));
if(!imgs.length)return;
imgs.forEach(function(img){img.loading="lazy";img.decoding="async";img.classList.add("lazy-fade")});
function reveal(img){
 if(img.complete&&img.naturalWidth){img.classList.add("loaded");return}
 img.addEventListener("load",function(){img.classList.add("loaded")},{once:true});
 img.addEventListener("error",function(){img.classList.add("loaded")},{once:true});
}
if(!("IntersectionObserver" in window)){imgs.forEach(reveal);return}
var io=new IntersectionObserver(function(entries){
 entries.forEach(function(en){if(en.isIntersecting){reveal(en.target);io.unobserve(en.target)}});
},{rootMargin:"120px 0px",threshold:0.05});
imgs.forEach(function(img){io.observe(img)});
})();

/* download + demo modals (promo style) from primary nav */
(function(){
"use strict";
var lastFocus=null,activeModal=null;
function open(modal,trigger){
 lastFocus=trigger||document.activeElement;
 var menu=document.getElementById("menu"); if(menu)menu.classList.remove("open");
 activeModal=modal;
 modal.hidden=false; modal.classList.add("open");
 document.body.style.overflow="hidden";
 var closeBtn=modal.querySelector(".x"); if(closeBtn)closeBtn.focus();
}
function close(){
 if(!activeModal)return;
 if(document.fullscreenElement)document.exitFullscreen();
 var box=activeModal.querySelector(".modal-box"); if(box)box.classList.remove("modal-fullscreen");
 activeModal.classList.remove("open"); activeModal.hidden=true; activeModal=null;
 document.body.style.overflow="";
 if(lastFocus&&lastFocus.focus)lastFocus.focus();
}
document.querySelectorAll("[data-open]").forEach(function(el){
 if(el.dataset.bound)return;el.dataset.bound="1";
 var modal=document.querySelector(el.getAttribute("data-open"));
 if(!modal)return;
 el.addEventListener("click",function(e){e.preventDefault();open(modal,el)});
});
document.querySelectorAll("#downloadModal,#demoModal").forEach(function(modal){
 if(modal.dataset.bound)return;modal.dataset.bound="1";
 var closeBtn=modal.querySelector(".x");
 if(closeBtn)closeBtn.addEventListener("click",close);
 modal.addEventListener("click",function(e){if(e.target===modal)close()});
 var fsBtn=modal.querySelector(".fullscreen-toggle"),box=modal.querySelector(".modal-box");
 if(fsBtn&&box){
  function syncFs(){var on=document.fullscreenElement===box||box.classList.contains("modal-fullscreen");
   fsBtn.setAttribute("aria-pressed",String(on));
   fsBtn.setAttribute("aria-label",on?"Exit full screen":"Make modal full screen");
   fsBtn.title=on?"Exit full screen":"Full screen"}
  fsBtn.addEventListener("click",function(){
   if(document.fullscreenElement){document.exitFullscreen();return}
   if(box.classList.contains("modal-fullscreen")){box.classList.remove("modal-fullscreen");syncFs();return}
   if(box.requestFullscreen){var pr=box.requestFullscreen();if(pr&&pr.catch)pr.catch(function(){box.classList.add("modal-fullscreen");syncFs()})}
   else{box.classList.add("modal-fullscreen");syncFs()}
  });
  document.addEventListener("fullscreenchange",syncFs);
 }
});
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&activeModal&&!document.fullscreenElement)close();
});
})();

}

export default function MarketplaceClient() {
  const pathname = usePathname();
  useEffect(() => {
    initMarketplace();
  }, [pathname]);
  return null;
}
