(()=>{
 const section=document.getElementById('member-stories');if(!section)return;
 const tabs=Array.from(section.querySelectorAll('[role=tab]'));
 const panels=Array.from(section.querySelectorAll('[role=tabpanel]'));
 const tablist=section.querySelector('.ms-tabs'), body=section.querySelector('.ms-body');
 const header=document.querySelector('header.nav');const mobile=matchMedia('(max-width:760px)');
 function sync(){const h=header?header.getBoundingClientRect().height:64;const offset=header?parseFloat(getComputedStyle(header).top)||0:8;section.style.setProperty('--ms-sticky-top',`${Math.ceil(h+offset+12)}px`);tablist.setAttribute('aria-orientation',mobile.matches?'horizontal':'vertical');}
 sync();window.addEventListener('resize',sync,{passive:true});if(header&&'ResizeObserver'in window)new ResizeObserver(sync).observe(header);
 function select(i,focus=false){
  if(tabs[i].getAttribute('aria-selected')==='true'){if(focus)tabs[i].focus({preventScroll:true});return;}
  const top=parseFloat(getComputedStyle(tablist).top)||96;
  const wasScrolled=body.getBoundingClientRect().top<top-4;
  // Return to the start of a newly selected story, rather than leaving the visitor midway through it.
  tabs.forEach((tab,j)=>{const on=j===i;tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;panels[j].hidden=!on;panels[j].classList.remove('ms-enter');if(on){void panels[j].offsetWidth;panels[j].classList.add('ms-enter');if(focus)tab.focus({preventScroll:true});}});
  if(wasScrolled){const target=body.getBoundingClientRect().top+window.scrollY-top;window.scrollTo({top:Math.max(0,target),behavior:'instant'});}
 }
 tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>select(i));tab.addEventListener('keydown',e=>{let next=i;if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(i+1)%tabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;e.preventDefault();select(next,true);});});
})();
