// Progressive enhancements; every page and link works without JavaScript.
const toggle=document.querySelector('[data-menu]');
const nav=document.querySelector('[data-nav]');
const header=document.querySelector('.site-header');
if(toggle&&nav){
 header.classList.add('nav-ready');
 toggle.hidden=false;
 const close=()=>{toggle.setAttribute('aria-expanded','false');nav.classList.remove('is-open');};
 toggle.addEventListener('click',()=>{
  const open=toggle.getAttribute('aria-expanded')!=='true';
  toggle.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('is-open',open);
 });
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){close();toggle.focus();}
 });
 document.addEventListener('click',event=>{if(!event.target.closest('.site-header'))close();});
 window.matchMedia('(min-width:701px)').addEventListener('change',close);
}
for(const root of document.querySelectorAll('[data-filter-list]')){
 const search=root.querySelector('input[type="search"]');
 const category=root.querySelector('[data-category-select]');
 const cards=[...root.querySelectorAll('[data-card]')];
 const empty=root.querySelector('[data-empty]');
 const count=root.querySelector('[data-count]');
 const controls=root.querySelector('[data-filters]');
 if(controls)controls.hidden=false;
 function update(){
  let n=0;
  const terms=(search?.value||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const active=category?.value||'All';
  cards.forEach(card=>{
   const show=(active==='All'||card.dataset.category===active)&&terms.every(term=>card.dataset.search.includes(term));
   card.hidden=!show;
   if(show)n++;
  });
  if(empty)empty.hidden=n>0;
  if(count)count.textContent=n+' '+(n===1?'entry':'entries');
 }
 category?.addEventListener('change',update);
 search?.addEventListener('input',update);
 update();
}
for(const button of document.querySelectorAll('[data-share]')){
 button.hidden=false;
 const label=button.textContent;
 button.setAttribute('aria-live','polite');
 let reset;
 button.addEventListener('click',async()=>{
  clearTimeout(reset);
  try{
   await navigator.clipboard.writeText(document.querySelector('link[rel="canonical"]').href);
   button.textContent='Link copied';
  }catch{button.textContent='Copy the URL from your address bar';}
  reset=setTimeout(()=>{button.textContent=label;},4000);
 });
}
const print=document.querySelector('[data-print]');
if(print){print.hidden=false;print.addEventListener('click',()=>window.print());}

// Reveal only offscreen presentation elements, once. Listings stay visible while filtering.
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const revealed=[...document.querySelectorAll('.section-head,.page-home .project-card,.expertise-intro,.expertise-item,.journal-row,.about-preview,.contact-panel,.two-col')];
let observer;
const showAll=()=>{
 observer?.disconnect();
 revealed.forEach(el=>{el.classList.remove('reveal-pending');el.classList.add('reveal-visible');});
};
if(!motion.matches&&'IntersectionObserver' in window){
 try{
  observer=new IntersectionObserver(entries=>{
   entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting)return;
    target.classList.remove('reveal-pending');
    target.classList.add('reveal-visible');
    observer.unobserve(target);
   });
  },{threshold:.06,rootMargin:'0px 0px -24px 0px'});
  revealed.forEach(el=>{
   if(el.getBoundingClientRect().top>window.innerHeight){
    el.classList.add('reveal-pending');
    observer.observe(el);
   }
  });
 }catch{showAll();}
}
motion.addEventListener('change',event=>{if(event.matches)showAll();});
window.addEventListener('beforeprint',showAll);
window.addEventListener('pageshow',event=>{if(event.persisted)showAll();});
document.addEventListener('focusin',event=>{
 const section=event.target.closest('.reveal-pending');
 if(section){section.classList.remove('reveal-pending');section.classList.add('reveal-visible');observer?.unobserve(section);}
});

// One scheduled update per frame; no continuous animation loop.
const progress=document.querySelector('[data-progress]');
const article=document.querySelector('.article-body');
const tocLinks=[...document.querySelectorAll('.toc nav a')];
const headings=tocLinks.map(a=>document.getElementById(a.hash.slice(1)));
let scheduled=false;
function updateScroll(){
 scheduled=false;
 header?.classList.toggle('is-scrolled',window.scrollY>16);
 if(progress&&article){
  const box=article.getBoundingClientRect();
  const total=box.height-window.innerHeight+140;
  const percent=total>0?Math.min(100,Math.max(0,(140-box.top)/total*100)):100;
  progress.style.width=percent+'%';
 }
 if(tocLinks.length){
  let active=-1;
  headings.forEach((heading,index)=>{if(heading&&heading.getBoundingClientRect().top<=155)active=index;});
  tocLinks.forEach((link,index)=>{if(index===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
 }
}
function scheduleScroll(){if(!scheduled){scheduled=true;requestAnimationFrame(updateScroll);}}
window.addEventListener('scroll',scheduleScroll,{passive:true});
window.addEventListener('resize',scheduleScroll);
window.addEventListener('load',scheduleScroll);
updateScroll();
