(()=>{
 const root=document.documentElement,header=document.querySelector('header.nav'),bar=document.querySelector('.v3-sticky'),sections=[...document.querySelectorAll('main > [data-section-label]')];
 if(!sections.length)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const currentURL=new URL(document.baseURI);
 const page=currentURL.pathname.split('/').pop()||'index.html';
 const home=page==='index.html',membership=page==='membership.html';
 let offset=82,active=null,links=[],scroller=null,pending=false,manualDock=false;
 function measure(){
  if(header){const top=parseFloat(getComputedStyle(header).top)||0;offset=Math.ceil(top+header.getBoundingClientRect().height+2);}
  root.style.setProperty('--aevlo-anchor-top',offset+'px');
  if(bar&&bar.classList.contains('has-section-nav')){const base=Math.ceil(bar.getBoundingClientRect().height+12);const last=sections[sections.length-1];const currentPadding=parseFloat(getComputedStyle(document.body).paddingBottom)||0;const rest=document.documentElement.scrollHeight-(last.getBoundingClientRect().top+window.scrollY)-currentPadding;const extra=Math.max(0,Math.ceil(innerHeight-offset-rest-base));root.style.setProperty('--aevlo-dock-height',(base+extra)+'px');}
 }
 const mainLinks=[...document.querySelectorAll('header.nav #navlinks a')];
 function topCurrent(id){
  const group={home:'',authority:'',goals:'',check:'',baseline:'baseline',how:'how','member-stories':'how','running-feature':'how',weekly:'how',tracking:'how',technology:'how',rewards:'membership',membership:'membership',gift:'gift',service:'how',standards:'standards',founder:'standards',start:'', 'membership-overview':'membership',plans:'membership','plus-value':'membership',compare:'membership',promises:'membership','membership-start':'membership','programmes-overview':'programmes'}[id];
  mainLinks.forEach(a=>{const u=new URL(a.href,location.href),key=u.hash?u.hash.slice(1):u.pathname.split('/').pop().replace('.html','');if(group&&key===group)a.setAttribute('aria-current',u.hash?'location':'page');else a.removeAttribute('aria-current');});
 }
 function dockArrows(){if(!scroller)return;const prev=scroller.previousElementSibling,next=scroller.nextElementSibling;prev.disabled=scroller.scrollLeft<=1;next.disabled=scroller.scrollLeft+scroller.clientWidth>=scroller.scrollWidth-1;}
 function setActive(id,force=false){if(active===id&&!force)return;active=id;topCurrent(id);links.forEach(a=>{const on=a.getAttribute('href')==='#'+id;if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  const selected=links.find(a=>a.getAttribute('aria-current')==='location');if(selected&&scroller&&!manualDock){const r=selected.getBoundingClientRect(),s=scroller.getBoundingClientRect();if(r.left<s.left||r.right>s.right)scroller.scrollLeft+=r.left-s.left-(scroller.clientWidth-r.width)/2;}dockArrows();
 }
 function sync(){pending=false;measure();const y=offset+6;let current=sections[0];for(const s of sections){if(s.getBoundingClientRect().top<=y)current=s;else break;}if(window.scrollY>0&&window.scrollY+innerHeight>=document.documentElement.scrollHeight-3)current=sections[sections.length-1];setActive(current.id);}
 function schedule(){if(!pending){pending=true;requestAnimationFrame(sync);}}
 function targetFromHash(hash){if(!hash||hash==='#')return null;try{return document.getElementById(decodeURIComponent(hash.slice(1)));}catch{return null;}}
 function jump(target,updateHash=false){if(!target)return;measure();if(updateHash&&location.hash!=='#'+target.id){try{history.pushState(null,'','#'+target.id);}catch{}}
  const top=Math.max(0,Math.round(target.getBoundingClientRect().top+window.scrollY-offset));
  // One live header offset. Do not combine scroll-padding with a second section margin.
  window.scrollTo({top,behavior:reduced.matches?'instant':'smooth'});
  target.tabIndex=-1;target.focus({preventScroll:true});manualDock=false;
  const section=target.closest('main > [data-section-label]');if(section)setActive(section.id,true);schedule();
 }
 if(bar&&sections.length>1){
  const dock=document.createElement('nav');dock.className='section-dock';dock.setAttribute('aria-label','Page sections');
  const label=document.createElement('span');label.className='section-dock-label';label.textContent='On this page';dock.append(label);
  const prev=document.createElement('button'),next=document.createElement('button');prev.type=next.type='button';prev.textContent='‹';next.textContent='›';prev.setAttribute('aria-label','Previous section links');next.setAttribute('aria-label','More section links');
  scroller=document.createElement('div');scroller.className='section-dock-scroll';
  sections.forEach(s=>{const a=document.createElement('a');a.href='#'+s.id;a.textContent=s.dataset.sectionLabel;scroller.append(a);links.push(a);});
  dock.append(prev,scroller,next);bar.prepend(dock);bar.classList.add('has-section-nav');
  const move=dir=>{manualDock=true;scroller.scrollBy({left:dir*Math.max(120,scroller.clientWidth*.75),behavior:reduced.matches?'instant':'smooth'});};prev.onclick=()=>move(-1);next.onclick=()=>move(1);scroller.addEventListener('scroll',dockArrows,{passive:true});
  scroller.addEventListener('pointerdown',()=>{manualDock=true;},{passive:true});
  window.addEventListener('scroll',()=>{manualDock=false;},{passive:true});
 }
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download')||a.hasAttribute('data-goal')||a.hasAttribute('data-check-start'))return;let u;try{u=new URL(a.href,location.href);}catch{return;}if(u.origin!==currentURL.origin||u.pathname!==currentURL.pathname||u.search!==currentURL.search||!u.hash)return;const t=targetFromHash(u.hash);if(!t)return;e.preventDefault();jump(t,true);});
 function hashJump(){const t=targetFromHash(location.hash);if(t){measure();window.scrollTo({top:Math.max(0,Math.round(t.getBoundingClientRect().top+scrollY-offset)),behavior:'instant'});schedule();}}
 window.addEventListener('hashchange',hashJump);window.addEventListener('popstate',hashJump);window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',()=>{measure();schedule();},{passive:true});
 if('ResizeObserver'in window){const ro=new ResizeObserver(()=>{measure();schedule();});if(header)ro.observe(header);if(bar)ro.observe(bar);}
 measure();if(location.hash){requestAnimationFrame(hashJump);window.addEventListener('load',()=>{if(!userMoved)hashJump();},{once:true});}
 let userMoved=false;['wheel','touchstart','pointerdown','keydown'].forEach(t=>window.addEventListener(t,()=>{userMoved=true;},{once:true,passive:true}));
 // Correct initial deep links after webfonts settle, but never interrupt a reader.
 if(document.fonts?.ready&&location.hash)document.fonts.ready.then(()=>{if(!userMoved)hashJump();});
 const table=document.querySelector('.comparison-table');if(table){const modes=[...document.querySelectorAll('[data-compare-mode]')];function setMode(mode){table.classList.toggle('is-all',mode==='all');table.querySelectorAll('[data-plan]').forEach(c=>{c.hidden=mode==='core'&&['Digital','Signature'].includes(c.dataset.plan);});modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.compareMode===mode)));document.querySelector('.comparison-hint').textContent=(mode==='all'?'Digital, Essential, Plus, Precision and Signature.':'Essential, Plus and Precision.')+' Swipe across the table on smaller screens.';table.parentElement.scrollLeft=0;schedule();}modes.forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.compareMode)));setMode('core');}
 sync();
})();
