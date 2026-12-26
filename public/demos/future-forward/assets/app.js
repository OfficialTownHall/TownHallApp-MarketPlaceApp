document.addEventListener('DOMContentLoaded',()=>{
const b=document.querySelector('.burger'),n=document.querySelector('nav.main');
if(b)b.addEventListener('click',()=>{n.classList.toggle('open');b.setAttribute('aria-expanded',n.classList.contains('open'))});
const toast=m=>{let t=document.querySelector('.toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3200)};
document.querySelectorAll('[data-vote]').forEach(btn=>{btn.addEventListener('click',()=>{const card=btn.closest('.card');const c=card.querySelector('[data-count]');const bar=card.querySelector('.meter i');let v=+c.dataset.count,goal=+c.dataset.goal;const on=btn.classList.toggle('voted');v+=on?1:-1;c.dataset.count=v;c.textContent=v.toLocaleString()+' of '+goal.toLocaleString()+' votes';bar.style.width=Math.min(100,v/goal*100)+'%';btn.textContent=on?'✓ Vote recorded':'Vote for this petition';toast(on?'Thank you — your vote was recorded.':'Vote withdrawn.')})});
document.querySelectorAll('[data-filter-group]').forEach(g=>{g.querySelectorAll('.chip').forEach(ch=>ch.addEventListener('click',()=>{g.querySelectorAll('.chip').forEach(x=>x.classList.remove('on'));ch.classList.add('on');const f=ch.dataset.filter;document.querySelectorAll('[data-cat]').forEach(el=>el.classList.toggle('hidden',f!=='All'&&el.dataset.cat!==f))}))});
const s=document.querySelector('[data-search]');if(s)s.addEventListener('input',()=>{const q=s.value.toLowerCase();document.querySelectorAll('[data-cat]').forEach(el=>el.classList.toggle('hidden',!el.textContent.toLowerCase().includes(q)))});
document.querySelectorAll('[data-rsvp]').forEach(btn=>btn.addEventListener('click',()=>{const on=btn.classList.toggle('voted');btn.textContent=on?'✓ You are attending':'RSVP to attend';toast(on?'RSVP confirmed. See you there.':'RSVP cancelled.')}));
document.querySelectorAll('[data-read]').forEach(btn=>btn.addEventListener('click',()=>{const d=document.querySelector('#reader');d.querySelector('h2').textContent=btn.dataset.read;d.querySelector('p').textContent=btn.dataset.body;d.showModal()}));
const close=document.querySelector('[data-close]');if(close)close.addEventListener('click',()=>close.closest('dialog').close());
document.querySelectorAll('form[data-form]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();if(!f.checkValidity()){f.reportValidity();return}
const list=document.querySelector('[data-thread-list]');const titleEl=f.querySelector('[name=title]');const title=titleEl?titleEl.value.trim():'';
if(list&&title&&f.hasAttribute('data-thread-form')){const li=document.createElement('div');li.className='card';li.innerHTML='<span class=pill>New thread</span><h3></h3><p>Just now · by you</p>';li.querySelector('h3').textContent=title;list.prepend(li)}
toast(f.dataset.form);f.reset()}));
});

/* 2026 modern redesign: scroll reveal */
(function(){var els=document.querySelectorAll('section .card,section .stat,section h2,.hero img.ph');
els.forEach(function(el,i){el.setAttribute('data-reveal','');el.style.transitionDelay=(i%3)*70+'ms';});
if(!('IntersectionObserver' in window)){els.forEach(function(el){el.classList.add('in')});return;}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.12});
els.forEach(function(el){io.observe(el)});})();
