// Member First Banking — TownHall template interactions (no dependencies)
(function(){
var b=document.querySelector('.burger'),n=document.querySelector('nav.main');
if(b&&n){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o);});}
document.querySelectorAll('[data-vote]').forEach(function(btn){
 btn.addEventListener('click',function(){
  var c=btn.parentElement.querySelector('.count');var v=parseInt(c.dataset.n,10)+1;c.dataset.n=v;
  c.textContent=v.toLocaleString()+' votes';btn.textContent='Vote counted \u2713';btn.disabled=true;
  var m=btn.parentElement.querySelector('.meter i');if(m){m.style.width=Math.min(100,parseFloat(m.style.width)+1)+'%';}
 });});
document.querySelectorAll('.tabs').forEach(function(tabs){
 var btns=tabs.querySelectorAll('button');
 btns.forEach(function(btn){btn.addEventListener('click',function(){
  btns.forEach(function(x){x.setAttribute('aria-selected','false');});
  btn.setAttribute('aria-selected','true');
  document.querySelectorAll('.tabpane').forEach(function(p){p.hidden=p.id!==btn.dataset.pane;});
 });});});
document.querySelectorAll('.acc-item>button').forEach(function(btn){
 btn.addEventListener('click',function(){var body=btn.nextElementSibling;var open=body.hidden;
  body.hidden=!open;btn.setAttribute('aria-expanded',open);});});
document.querySelectorAll('[data-filter-for]').forEach(function(inp){
 inp.addEventListener('input',function(){var q=inp.value.toLowerCase();
  document.querySelectorAll(inp.dataset.filterFor).forEach(function(el){
   el.style.display=el.textContent.toLowerCase().includes(q)?'':'none';});});});
document.querySelectorAll('[data-cat-filter]').forEach(function(sel){
 sel.addEventListener('change',function(){var q=sel.value;
  document.querySelectorAll(sel.dataset.catFilter).forEach(function(el){
   el.style.display=(!q||el.dataset.cat===q)?'':'none';});});});
document.querySelectorAll('form[data-demo]').forEach(function(f){
 f.addEventListener('submit',function(e){e.preventDefault();
  var m=f.querySelector('.msg');if(!m){m=document.createElement('p');m.className='msg';f.appendChild(m);}
  m.textContent=f.dataset.demo;f.reset();});});
})();

/* 2026 modern redesign: scroll reveal */
(function(){var els=document.querySelectorAll('section .card,section .stat,section h2,.hero img.ph');
els.forEach(function(el,i){el.setAttribute('data-reveal','');el.style.transitionDelay=(i%3)*70+'ms';});
if(!('IntersectionObserver' in window)){els.forEach(function(el){el.classList.add('in')});return;}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.12});
els.forEach(function(el){io.observe(el)});})();
