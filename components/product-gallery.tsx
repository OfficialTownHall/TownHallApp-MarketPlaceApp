"use client";
import { useEffect, useState } from "react";
export default function ProductGallery({images,title}:{images:string[];title:string}){
 const [open,setOpen]=useState<number|null>(null);
 useEffect(()=>{const f=(e:KeyboardEvent)=>{if(open===null)return;if(e.key==="Escape")setOpen(null);if(e.key==="ArrowRight")setOpen((open+1)%images.length);if(e.key==="ArrowLeft")setOpen((open-1+images.length)%images.length);};window.addEventListener("keydown",f);return()=>window.removeEventListener("keydown",f);},[open,images.length]);
 const src=(s:string)=>s.startsWith("http")||s.startsWith("data:")?s:"/"+s.replace(/^\//,"");
 return <><h3 className="mt-7 text-xl font-bold text-slate-900">Screenshots</h3><div className="product-gallery">{images.map((img,i)=><button key={img+i} type="button" onClick={()=>setOpen(i)} aria-label={`Open ${title} screenshot ${i+1}`}><img src={src(img)} alt={`${title} screenshot ${i+1}`} loading="lazy"/></button>)}</div>
 {open!==null&&<figure className="lightbox" role="dialog" aria-modal="true" aria-label={`${title} screenshot`} onClick={()=>setOpen(null)}><button className="close" aria-label="Close">✕</button><button className="prev" aria-label="Previous image" onClick={e=>{e.stopPropagation();setOpen((open-1+images.length)%images.length);}}>‹</button><div onClick={e=>e.stopPropagation()}><img src={src(images[open])} alt={`${title} screenshot ${open+1}`}/><figcaption>{title} — {open+1} of {images.length}</figcaption></div><button className="next" aria-label="Next image" onClick={e=>{e.stopPropagation();setOpen((open+1)%images.length);}}>›</button></figure>}</>;
}
