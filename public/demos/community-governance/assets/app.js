
document.addEventListener('DOMContentLoaded',()=>{
 const b=document.querySelector('.burger'),n=document.querySelector('nav.main');
 if(b)b.onclick=()=>{n.classList.toggle('open');b.setAttribute('aria-expanded',n.classList.contains('open'))};
 document.querySelectorAll('[data-tabs]').forEach(g=>{const btns=g.querySelectorAll('button');
  btns.forEach(btn=>btn.onclick=()=>{btns.forEach(x=>x.classList.remove('on'));btn.classList.add('on');
   document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id===btn.dataset.target));});});
 document.querySelectorAll('[data-filter]').forEach(inp=>{const sel=document.querySelector(inp.dataset.filter);
  const run=()=>{const q=inp.value.toLowerCase(),c=sel?sel.value:'';
   document.querySelectorAll('[data-item]').forEach(it=>{it.style.display=
    (it.textContent.toLowerCase().includes(q)&&(!c||it.dataset.cat===c))?'':'none';});};
  inp.oninput=run; if(sel)sel.onchange=run;});
 document.querySelectorAll('[data-vote]').forEach(btn=>btn.onclick=()=>{
  const c=btn.parentElement.querySelector('.count');let v=parseInt(c.textContent.replace(/[^0-9]/g,''))||0;
  const on=btn.classList.toggle('on');c.textContent=(v+(on?1:-1)).toLocaleString();
  btn.textContent=on?'✓ Signed / Voted':'Sign / Vote';});
 document.querySelectorAll('form[data-demo]').forEach(f=>f.onsubmit=e=>{e.preventDefault();
  const m=f.querySelector('.form-msg');if(m)m.textContent='Thank you — in TownHall this is saved to your site and the board is notified. (Template preview: nothing was sent.)';f.reset();});
});

/* 2026 modern redesign: scroll reveal */
(function(){var els=document.querySelectorAll('section .card,section .stat,section h2,.hero img.ph');
els.forEach(function(el,i){el.setAttribute('data-reveal','');el.style.transitionDelay=(i%3)*70+'ms';});
if(!('IntersectionObserver' in window)){els.forEach(function(el){el.classList.add('in')});return;}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.12});
els.forEach(function(el){io.observe(el)});})();
