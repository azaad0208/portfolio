/* Board 20: the case study as a walk. Words, pictures and videos come from the real pages. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(tag,cls,...kids)=>{const n=document.createElement(tag);if(cls)n.className=cls;n.append(...kids);return n};
const p=['fitos','deals'].includes(document.body.dataset.p)?document.body.dataset.p:'hive';
document.body.dataset.case=p;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,flat=matchMedia('(max-width:900px)');
const base=new URL('../case-source/',location.href);
$$('a[data-p]').forEach(a=>{a.href=`${a.dataset.p}.html`;if(a.dataset.p==p)a.setAttribute('aria-current','page')});
const NAVS=['flow','trail','rail','outline','bar'],nv=new URLSearchParams(location.search).get('nav'),nav0=NAVS.includes(nv)?nv:'flow';
document.body.dataset.nav=nav0;
/* FitOS shows the shorter draft; add &old to the address to compare with the live words */
const old=new URLSearchParams(location.search).has('old');
function shorter(doc,draft){
 const d=new DOMParser().parseFromString(draft,'text/html');
 const first=doc.querySelector('#tldr'),refs=doc.querySelector('#references');
 doc.querySelector('.work-tabs').replaceWith(d.querySelector('.work-tabs'));
 doc.querySelectorAll('.work-panel').forEach(s=>{if(s!=first&&s!=refs)s.remove()});
 let at=first;d.querySelectorAll('.work-panel').forEach(s=>{at.after(s);at=s})}

const net=navigator.connection||{},slowNet=!!(net.saveData||/(2g|3g)/.test(net.effectiveType||''));
fetch(new URL((document.body.dataset.src||p)+'.html',base)).then(r=>{if(!r.ok)throw 0;return r.text()}).then(html=>{
 const doc=new DOMParser().parseFromString(html,'text/html');
 return (p=='fitos'&&!old?fetch(new URL('fitos-short.html',base)).then(r=>{if(!r.ok)throw 0;return r.text()}).then(d=>shorter(doc,d)):Promise.resolve()).then(()=>{
 if(p=='hive'&&!old)hiveDraft(doc);
 const names={};doc.querySelectorAll('.work-tabs a[href^="#"]').forEach(a=>{const n=a.cloneNode(true);if(n.querySelector('.work-tab-full'))n.querySelector('.work-tab-short')?.remove();names[a.getAttribute('href').slice(1)]=n.textContent.trim()});
 doc.querySelectorAll('script,style,.work-page-back,.work-vid-light,[data-lucide]').forEach(e=>e.remove());
 const abs=u=>/^(#|https?:|mailto:|tel:|data:)/.test(u)?u:new URL(u,base).href;
 doc.querySelectorAll('[src],[poster],[href],[srcset]').forEach(e=>{for(const a of ['src','poster','href'])if(e.getAttribute(a))e.setAttribute(a,abs(e.getAttribute(a)));
  const set=e.getAttribute('srcset');if(set)e.setAttribute('srcset',set.split(',').map(s=>{const [u,w]=s.trim().split(/\s+/);return abs(u)+(w?' '+w:'')}).join(', '))});
 doc.querySelectorAll('video').forEach(m=>{m.setAttribute('preload','none');m.setAttribute('playsinline','');if(!m.classList.contains('work-loop')||still||slowNet)m.setAttribute('controls','')});
 if(p=='fitos')myRole(doc);
 hero(doc);
 if(p=='hive')hiveLook(doc);
 enhance(doc);
 const panels=[...doc.querySelectorAll('.work-panel')];
 $('#body').append(...panels);
 panels.forEach(s=>{s.dataset.name=names[s.id]||s.querySelector('h2')?.textContent.trim()||s.id});
 overview(panels[0]);
 if(!still){document.documentElement.classList.add('reveal-on');const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -6% 0px',threshold:.05});$$('#body .work-section').forEach(s=>io.observe(s))}
 const watch=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!still&&!slowNet)e.target.play().catch(()=>{});else e.target.pause()}),{threshold:.35});
 $$('video.work-loop').forEach(v=>{v.muted=true;watch.observe(v)});
 /* a video the visitor started: when it leaves the screen, picture and sound fade away and it pauses where it is */
 const fade=(v,on)=>{if(!on){cancelAnimationFrame(v._fade);if(v._vol!=null){v.volume=v._vol;v._vol=null}v.style.opacity='';return}
  if(v.paused||v._vol!=null)return;v._vol=v.volume;const t0=performance.now();
  const step=now=>{const k=Math.max(0,Math.min(1,(now-t0)/700));v.volume=v._vol*(1-k);v.style.opacity=1-.75*k;if(k<1)v._fade=requestAnimationFrame(step);else{v.pause();fade(v,false)}};v._fade=requestAnimationFrame(step)};
 const leave=new IntersectionObserver(es=>es.forEach(e=>fade(e.target,e.intersectionRatio<.35)),{threshold:[0,.35]});
 $$('video:not(.work-loop)').forEach(v=>leave.observe(v));
 $$('.work-quote').forEach(q=>{if(q.querySelector('mark'))return;const m=el('mark');m.append(...q.childNodes);q.append(m)});
 trail(panels);
 /* show the page only when the words, fonts and the first picture are ready, so nothing flickers or jumps */
 const hi=$('#hero img'),wait=[document.fonts&&document.fonts.ready];if(hi&&hi.decode)wait.push(hi.decode().catch(()=>{}));
 Promise.race([Promise.all(wait),new Promise(r=>setTimeout(r,2200))]).then(()=>requestAnimationFrame(()=>{document.body.classList.add('ready');stuckCheck()}));
 });
}).catch(e=>{console.error(e);document.body.classList.add('ready');$('#hero').innerHTML='<p>The case study did not load. Please refresh the page.</p>'});
/* Back to home appears in the side navigation once it locks to the top */
function stuckCheck(){const nav=$('#trail');if(!nav)return;const top=parseFloat(getComputedStyle(nav).top)||0;const stuck=nav.getBoundingClientRect().top<=top+1&&scrollY>40;if(nav.classList.contains('listed'))return;nav.classList.toggle('stuck',stuck);const h=$('#here');if(h)h.setAttribute('aria-disabled',flat.matches&&!stuck)}
{let t=0;addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(()=>{t=0;stuckCheck()})},{passive:true});addEventListener('resize',stuckCheck)}

/* Hive draft: small edits made on the live words, add &old to compare. Only repeats are removed. */
function hiveDraft(doc){
 const q=s=>doc.querySelector(s),all=s=>[...doc.querySelectorAll(s)];
 /* said already in the overview */
 all('#why p').find(n=>/^Primitives, then semantics/.test(n.textContent))?.remove();
 all('#overview p').forEach(n=>{if(/find it on GitHub with the download link/.test(n.textContent))n.innerHTML=n.innerHTML.replace(/\s*Check out the plugin, or find it on GitHub with the download link\./,'')});
 /* principles are read before the six tools */
 const pr=q('#principles'),tools=q('#tools'),link=q('.work-tabs a[href="#principles"]'),before=q('.work-tabs a[href="#tools"]');
 if(pr&&tools)tools.before(pr);if(link&&before)before.before(link);
 /* the comparison: two answers to each question, side by side */
 const table=q('#why table');
 if(table){const box=el('div','hv-vs'),heads=[...table.querySelectorAll('thead th')].map(h=>h.textContent);
  box.innerHTML=`<div class="hv-head" aria-hidden="true"><span></span><b>${heads[1]}</b><b>${heads[2]}</b></div>`+[...table.querySelectorAll('tbody tr')].map(r=>{const c=[...r.children].map(d=>d.innerHTML);
   return `<div class="hv-row"><h3>${c[0]}</h3><p><span class="sr-only">${heads[1]}: </span>${c[1]}</p><p><span class="sr-only">${heads[2]}: </span>${c[2]}</p></div>`}).join('');
  (table.closest('.work-table-wrap')||table).replaceWith(box)}
 q('#how .work-prompts:not(.work-points)')?.classList.add('hv-say');
 q('#principles .work-mini-grid')?.classList.add('hv-notes');
 q('#trust .work-mini-grid')?.classList.add('hv-list');
 q('#try .work-mini-grid')?.classList.add('hv-steps')}

/* FitOS only, concept draft: a My role note built from the user's own words and the page's AI section */
function myRole(doc){
 const box=doc.querySelector('.work-tldr');
 const path=['Research','Problem framing','UX decisions','Architecture','Design','Development','Validation'];
 const card=el('article','work-tldr-card');
 card.innerHTML=`<p class="work-tldr-kicker">My role</p><p><strong>Research, design and development, with AI tools and agents.</strong> This is a UX case study, so much of the work was research. I used different tools for different jobs, over several steps.</p>
 <ul class="work-role-list"><li><strong>Researched</strong> with ChatGPT, Gemini and Perplexity.</li><li><strong>Designed</strong> the flows with AI tools and agents.</li><li><strong>Developed</strong> them mostly in Cursor AI, then moved to Claude.</li><li><strong>Iterated</strong> on the flows, step by step.</li></ul>
 <div class="work-tldr-path rolepath">${path.map(s=>`<span>${s}</span>`).join('')}</div>`;
 box.append(card);
 doc.querySelectorAll('.work-section-lead').forEach(n=>{if(/^\s*My role:/.test(n.textContent))n.remove()});
 const chips=doc.querySelector('.ai-work-chips');if(chips)for(const n of ['Perplexity','Claude'])chips.append(el('span','ai-chip',el('span','',n)));
 const gem=[...doc.querySelectorAll('.work-card h3')].find(h=>h.textContent.trim()=='Gemini')?.closest('.work-card');
 if(gem){const c=el('div','work-card');c.innerHTML='<h3>Perplexity</h3><p>Research</p>';gem.after(c)}}

/* top: title and words, the cover as a taped print, then what it is made with */
function hero(doc){
 const copy=doc.querySelector('.work-hero-copy'),cover=doc.querySelector('.work-hero-img');
 document.title=copy.querySelector('h1').textContent+' case study | Abhishek Bhowmick';
 const kicker=copy.querySelector('.work-kicker'),chips=copy.querySelector('.ai-work-chips'),quote=copy.querySelector('.work-quote');
 [kicker,chips,quote].forEach(n=>n?.remove());
 const h2_=copy.querySelector('h2'),HOOK=document.body.dataset.hook?[document.body.dataset.hook,document.body.dataset.mark]:{fitos:['What happens when the owner is not at the gym?','not at the gym'],hive:['What if your design system built itself?','built itself'],deals:['Why did the price change?','price change']}[p];
 if(h2_&&HOOK){const hk=el('p','hook');hk.innerHTML=HOOK[0].replace(HOOK[1],`<mark class="v-hi">${HOOK[1]}</mark>`);const sub=el('p','sub');sub.textContent=h2_.textContent;h2_.replaceWith(hk);hk.after(sub);sub.after(el('i','cue'));}
 const words=el('div','words',...copy.children),out=[words];
 if(cover){cover.removeAttribute('class');out.push(el('figure','print taped',cover))}
 if(kicker||chips){const label=el('div','label');
  if(kicker){const ul=el('ul','fields');kicker.textContent.split('·').forEach(t=>ul.append(el('li','',t.trim())));label.append(ul)}
  if(chips)label.append(chips);out.push(label)}
 if(quote)out.push(quote);
 $('#hero').replaceChildren(...out)}

/* overview: problem, approach and where it is now side by side; my role (or the product) underneath */
const STEPIC=['<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>','<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.5-4 3.5-6 7-6s6.5 2 7 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.5.6 3.7 2.6 4 6"/>','<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5h.01"/>','<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>','<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>','<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5"/>','<path d="M12 2l10 5-10 5L2 7zM2 17l10 5 10-5M2 12l10 5 10-5"/>','<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>','<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>'];
const KICKIC={problem:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',status:'<path d="M10 6h11M10 12h11M10 18h11M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',approach:'<circle cx="12" cy="12" r="9"/><path d="M16 8l-2 6-6 2 2-6z"/>',product:'<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>'};
function overview(panel){
 const box=panel.querySelector('.work-tldr');if(!box)return;
 const cards=[...box.querySelectorAll('.work-tldr-card')],kind=c=>c.querySelector('.work-tldr-kicker')?.textContent.trim().toLowerCase()||'';
 const wide=cards.find(c=>/role/.test(kind(c)))||cards.find(c=>/product/.test(kind(c)));
 const product=cards.find(c=>c!=wide&&/product/.test(kind(c)));
 const row=el('div','three',...cards.filter(c=>c!=wide&&c!=product));
 const pa=row.querySelector('.work-tldr-path');if(pa){const ol=el('ol','v-steps');[...pa.children].forEach((s,i)=>ol.insertAdjacentHTML('beforeend',`<li><i><svg viewBox="0 0 24 24" role="presentation">${STEPIC[i]||STEPIC[0]}</svg></i><span>${s.textContent}</span></li>`));pa.closest('.work-tldr-card').classList.add('approach');pa.replaceWith(ol)}
 cards.forEach(c=>{const k=['problem','status','approach','product'].find(x=>kind(c).includes(x));if(!k)return;c.classList.add('k-'+k)});
 box.replaceChildren(row);
 if(product){product.classList.add('strip');box.append(product)}
 if(wide){const left=el('div','lead'),right=el('div','more');
  [...wide.children].forEach(n=>(n.matches('ul')?right:n.matches('.rolepath')?wide:left).append(n));
  const tail=wide.querySelector(':scope>.rolepath');wide.replaceChildren(left,...(right.children.length?[right]:[]),...(tail?[tail]:[]));wide.classList.add('wide');box.append(wide)}}

/* the trail: down the left on a laptop, across the top on a phone */
function trail(panels){
 const nav=$('#trail'),way=$('#way'),list=$('#stops'),walker=way.querySelector('.walker'),here=$('#here');
 const svg=way.querySelector('svg'),path=svg.querySelector('.path'),walked=svg.querySelector('.walked');
 /* what sits under each stop: its headings; the six tools list (with the two Docs tools); the interface subheadings */
 const branches=panels.map(s=>{const all=q=>[...s.querySelectorAll(q)].filter(h=>h.textContent.trim()),hs=all(':scope>.work-section>h2');
  if(s.id=='tools')return all(':scope>.work-section>h2, :scope>.work-section>h3.work-sub-head').filter(h=>h!==hs[0]&&(h.tagName=='H2'||/^\s*Docs/.test(h.textContent)));
  if(s.id=='interface')return all(':scope>.work-section>h3');
  return hs.length>1?hs:[]});
 list.innerHTML=panels.map((s,i)=>`<li><a href="#${s.id}"><i></i><span></span></a>${branches[i].length?'<ul></ul>':''}</li>`).join('');
 const items=[...list.children];
 items.forEach((li,i)=>{li.querySelector('span').textContent=panels[i].dataset.name;
  branches[i].forEach((h,n)=>{h.id=h.id||`${panels[i].id}-part-${n+1}`;const a=el('a','',(c=>{c.querySelectorAll('.work-pill').forEach(p=>p.remove());return c.textContent})(h.cloneNode(true)).replace(/^\s*\d+/,'').trim());a.href='#'+h.id;if(panels[i].id=='tools'&&h.tagName=='H3')a.dataset.deep='';li.querySelector('ul').append(el('li','',a))})});
 /* phone menu: the panel grows and folds back by its real height, so closing is as soft as opening */
 let slide=null;
 const isOpen=()=>nav.classList.contains('listed')&&!nav.classList.contains('closing');
 const setOpen=open=>{
  if(open===isOpen())return;
  here.setAttribute('aria-expanded',open);
  const calm=!flat.matches||matchMedia('(prefers-reduced-motion:reduce)').matches||!way.animate;
  if(slide){slide.cancel();slide=null}
  if(calm){nav.classList.toggle('listed',open);nav.classList.remove('closing');return}
  const ease='cubic-bezier(.22,.8,.2,1)',flat0={height:'0px',paddingTop:'0px',paddingBottom:'0px',opacity:0,transform:'translateY(-8px)'};
  way.style.overflow='hidden';way.style.boxSizing='border-box';
  if(open){nav.classList.remove('closing');nav.classList.add('listed')}
  else nav.classList.add('closing');
  const cs=getComputedStyle(way),full={height:way.getBoundingClientRect().height+'px',paddingTop:cs.paddingTop,paddingBottom:cs.paddingBottom,opacity:1,transform:'none'};
  slide=way.animate(open?[flat0,full]:[full,flat0],{duration:open?460:380,easing:ease,fill:'forwards'});
  const mine=slide;
  mine.onfinish=()=>{if(slide!==mine)return;if(!open)nav.classList.remove('listed');nav.classList.remove('closing');way.style.overflow='';way.style.boxSizing='';mine.cancel();slide=null};
 };
 const shut=()=>setOpen(false);
 here.onclick=()=>{if(!isOpen()&&flat.matches&&!nav.classList.contains('stuck'))return;setOpen(!isOpen())};
 list.addEventListener('click',e=>{if(e.target.closest('a'))shut()});
 addEventListener('keydown',e=>{if(e.key=='Escape')shut()});
 document.addEventListener('click',e=>{if(nav.classList.contains('listed')&&!e.target.closest('#trail'))shut()});
 let marks=[],total=0;
 /* a path that wanders a little between the stops */
 const draw=()=>{if(flat.matches){run();return}const wr=way.getBoundingClientRect();let pts;
  if(flat.matches){const gap=(wr.width-28)/(panels.length-1);pts=panels.map((s,i)=>({x:14+i*gap,y:i%2?30:18}));
   items.forEach((li,i)=>{li.style.left=pts[i].x+'px';li.style.top=pts[i].y+'px'})}
  else{items.forEach(li=>li.removeAttribute('style'));
   pts=items.map(li=>{const r=li.querySelector('i').getBoundingClientRect();return{x:r.left+r.width/2-wr.left,y:r.top+r.height/2-wr.top}})}
  const bend=(a,b,i)=>flat.matches?`C${(a.x+b.x)/2} ${a.y} ${(a.x+b.x)/2} ${b.y} ${b.x} ${b.y}`
   :`C${a.x+(i%2?-13:13)} ${a.y+(b.y-a.y)/3} ${b.x+(i%2?-13:13)} ${a.y+2*(b.y-a.y)/3} ${b.x} ${b.y}`;
  let d=`M${pts[0].x} ${pts[0].y}`;marks=[0];
  pts.slice(1).forEach((b,i)=>{d+=bend(pts[i],b,i);path.setAttribute('d',d);marks.push(path.getTotalLength())});
  path.setAttribute('d',d);walked.setAttribute('d',d);total=path.getTotalLength();walked.style.strokeDasharray=`${total} ${total}`;run()};
 const dots=$('#dots');panels.forEach(()=>dots.append(el('i')));
 const go=n=>{const t=panels[Math.max(0,Math.min(panels.length-1,n))];t.scrollIntoView()};
 $('#prev').onclick=()=>go(cur-1);$('#nxt').onclick=()=>go(cur+1);
 let cur=0;
 const phone=at=>{cur=at;[...dots.querySelectorAll('i')].forEach((d,i)=>d.className=i<at?'done':i==at?'on':'');$('#prev').disabled=!at;$('#nxt').disabled=at==panels.length-1;
  const bb=here.querySelector('b');if(bb.textContent!==panels[at].dataset.name){bb.textContent=panels[at].dataset.name;here.classList.remove('sw');void here.offsetWidth;here.classList.add('sw')}here.querySelector('span').textContent=`${at+1} of ${panels.length}`};
 const settle=()=>{const t0=performance.now(),f=()=>{draw();if(performance.now()-t0<1100)requestAnimationFrame(f)};f()};
 let was=-1;
 const run=()=>{const line=innerHeight*.45;let at=0;panels.forEach((s,i)=>{if(s.getBoundingClientRect().top<line)at=i});
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)at=panels.length-1;
  const r=panels[at].getBoundingClientRect(),part=at<panels.length-1?Math.max(0,Math.min(1,(line-r.top)/r.height)):0;
  if(!flat.matches&&total){const len=marks[at]+((marks[at+1]??marks[at])-marks[at])*part,pt=path.getPointAtLength(len);
   walked.style.strokeDashoffset=total-len;walker.style.transform=`translate(${pt.x}px,${pt.y}px)`}
  items.forEach((li,i)=>{li.classList.toggle('on',i==at);li.classList.toggle('done',i<at);const a=li.firstElementChild;if(i==at)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
  let sub=-1;branches[at].forEach((h,n)=>{if(h.getBoundingClientRect().top<line)sub=n});
  items.forEach((li,i)=>li.querySelectorAll(':scope>ul a').forEach((a,n)=>a.classList.toggle('on',i==at&&n==sub)));
  phone(at);
  const sb=$('#subbar');if(sb){if(sb.dataset.at!=at){sb.dataset.at=at;sb.dataset.s='';sb.innerHTML='';[...items[at].querySelectorAll(':scope>ul a')].forEach(a=>{const c=a.cloneNode(true);c.className='';sb.append(c)});sb.hidden=!sb.children.length;const ta=items[at].firstElementChild;way.scrollTo({left:ta.offsetLeft-20,behavior:'smooth'})}
   [...sb.children].forEach((c,n)=>{c.classList.toggle('on',n==sub);if(n==sub&&sb.dataset.s!=n){sb.dataset.s=n;sb.scrollTo({left:c.offsetLeft-20,behavior:'smooth'})}})}
  if(!nav.classList.contains('listed'))document.documentElement.style.setProperty('--tb',(flat.matches||document.body.dataset.nav=='bar'?nav.offsetHeight:0)+'px');
  if(document.body.dataset.nav=='flow'&&!flat.matches){const or=list.getBoundingClientRect(),c=e=>{const r=e.getBoundingClientRect();return r.top+r.height/2-or.top},dotY=n=>c(items[n].querySelector('i')),subs=[...items[at].querySelectorAll(':scope>ul a')];
   const A=[panels[at].getBoundingClientRect().top],Y=[dotY(at)];branches[at].forEach((h,n)=>{A.push(h.getBoundingClientRect().top);Y.push(c(subs[n]))});
   if(at<panels.length-1){A.push(panels[at+1].getBoundingClientRect().top);Y.push(dotY(at+1))}else{A.push(A[A.length-1]+1);Y.push(Y[Y.length-1])}
   let k=0;for(let q=0;q<A.length-1;q++)if(A[q]<=line)k=q;const f=Math.max(0,Math.min(1,(line-A[k])/((A[k+1]-A[k])||1)));
   let mk=list.querySelector(':scope>.mk');if(!mk){mk=document.createElement('i');mk.className='mk';mk.setAttribute('aria-hidden','true');list.append(mk)}nav.style.setProperty('--py',(Y[k]+(Y[k+1]-Y[k])*f).toFixed(1)+'px');nav.style.setProperty('--ph',dotY(items.length-1).toFixed(1)+'px');
   items.forEach((li,n)=>{const u=li.querySelector(':scope>ul');if(u)u.style.height=(n==at?u.scrollHeight:0)+'px'})}
  nav.style.setProperty('--p',((at+part)/panels.length).toFixed(3));
  if(at!=was){was=at;if(!flat.matches){requestAnimationFrame(settle);setTimeout(()=>{const tr=$('#trail'),box=tr.getBoundingClientRect(),end=items[at].lastElementChild.getBoundingClientRect(),st=items[at].getBoundingClientRect(),hn=tr.querySelector('.home-nav'),pad=hn?hn.offsetHeight+12:0; /* the back link stays pinned at the top of the menu, so keep the current stop below it */if(end.bottom>box.bottom-8)tr.scrollTop+=Math.min(end.bottom-box.bottom+24,st.top-box.top-pad);else if(st.top<box.top+pad)tr.scrollTop-=box.top+pad-st.top},560)}}};
 addEventListener('scroll',run,{passive:true});addEventListener('resize',draw);flat.addEventListener('change',()=>{shut();draw()});
 new ResizeObserver(()=>run()).observe($('#body'));document.fonts.ready.then(draw);draw()}

/* ---------- Board 20, round 2: the page reworked section by section ---------- */
const PATHS={owner:'<path d="M3 21h18M5 21V5l8-2v18M13 9l6 2v10M8 8h2M8 12h2M8 16h2"/>',co:'<path d="M4 10v11h16V10M3 10l2-6h14l2 6M9 21v-6h6v6"/>',trainer:'<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',trainee:'<circle cx="12" cy="7" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${PATHS[k]}</svg>`;
const roleKey=s=>/co-?owner|branch/i.test(s)?'co':/owner/i.test(s)?'owner':/trainer/i.test(s)?'trainer':'trainee';
function logoFor(name){const n=name.toLowerCase();
 const f={chatgpt:['icons/chatgpt-logo.webp'],gemini:['icons/gemini.webp'],'google ai studio':['icons/google-ai-studio.webp'],cursor:['icons/cursor.webp']};
 for(const k in f)if(n.includes(k))return new URL('../img/'+f[k][0],base).href;
 if(n.includes('claude'))return new URL('../case/assets/ai/claude.svg',location.href).href;
 if(n.includes('perplexity'))return new URL('../case/assets/ai/perplexity.svg',location.href).href;
 return ''}
const logo=n=>{const u=logoFor(n);return u?`<img src="${u}" alt="" width="22" height="22">`:''};

let tabUid=0;
function roleTabs(roles){
 const bar=el('div','rtabs'),box=el('div','rswitch',bar),buttons=[],panes=[];
 bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Choose a role');
 const pick=(n,focus)=>{buttons.forEach((b,i)=>{b.setAttribute('aria-selected',i==n);b.tabIndex=i==n?0:-1;panes[i].hidden=i!=n});if(focus)buttons[n].focus()};
 roles.forEach((r,i)=>{const id='rt'+(++tabUid),name=r.querySelector('h3').textContent,b=el('button');b.type='button';b.id=id+'t';
  b.innerHTML=ic(roleKey(name))+`<span>${name}</span>`;b.setAttribute('role','tab');b.setAttribute('aria-controls',id);
  const pane=el('div','rpane',r);pane.id=id;pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby',id+'t');
  b.onclick=()=>pick(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();pick((i+d+roles.length)%roles.length,true)}};
  buttons.push(b);panes.push(pane);bar.append(b);box.append(pane)});
 pick(0);return box}

function enhance(doc){
 /* headings use & instead of the word and */
 doc.querySelectorAll('h1,h2,h3,h4').forEach(h=>{const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())n.textContent=n.textContent.replace(/and/gi,m=>'&')});

 const q=(s,r=doc)=>r.querySelector(s),qa=(s,r=doc)=>[...r.querySelectorAll(s)];
 /* tool icons on the opening chips */
 qa('.ai-chip',$('#hero')).forEach(c=>{if(c.querySelector('img'))return;const u=logoFor(c.textContent);if(u){const i=el('img');i.src=u;i.alt='';c.prepend(i)}});

 /* role by role: needs and answer side by side, one role at a time */
 const roles=qa('#research .v-role');
 roles.forEach(r=>{const hs=qa(':scope>h4',r);if(hs.length<2)return;
  const pair=el('div','v-pair',el('div','v-col',hs[0],hs[0].nextElementSibling),el('div','v-col v-resp',hs[1],hs[1].nextElementSibling));
  r.querySelector(':scope>ul.v-solve').before(pair)});
 if(roles.length){const mark=el('i');roles[0].before(mark);mark.replaceWith(roleTabs(roles))}

 /* the finale of the story is one piece */
 const fin=qa('#learnings .work-section').find(s=>/Core Product Principle/.test(s.querySelector('h2').textContent));
 if(fin){const kids=qa(':scope>*:not(h2)',fin),box=el('div','finale');fin.append(box);box.append(...kids);const pin=el('img','tack');pin.src='../case/assets/pin-in.webp';pin.alt='';pin.setAttribute('aria-hidden','true');box.append(pin)}

 /* storyboards: role tiles, and the line about the person goes under the pictures */
 qa('.sb>label').forEach(l=>l.insertAdjacentHTML('afterbegin',ic(roleKey(l.textContent))));
 /* iPhone shows a pressed state only when something is listening for touches */
document.addEventListener('touchstart',()=>{},{passive:true});
/* phone: a tapped role tab slides towards the middle, so its neighbours show on both sides */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.sb-tabs>label,.rtabs button');if(!t)return;const bar=t.parentElement;if(bar.scrollWidth>bar.clientWidth)bar.scrollTo({left:t.offsetLeft-(bar.clientWidth-t.offsetWidth)/2,behavior:'smooth'})});
qa('.sb').forEach(sb=>{const labels=[...sb.querySelectorAll(':scope>label')],inputs=[...sb.querySelectorAll(':scope>input')],w=Object.assign(document.createElement('sb-tabs'),{className:'sb-tabs'});labels.forEach(l=>w.append(l));sb.prepend(w);
  const sync=()=>labels.forEach((l,i)=>l.classList.toggle('sel',inputs[i].checked));inputs.forEach((inp,i)=>{inp.addEventListener('change',sync);inp.addEventListener('focus',()=>{if(inp.matches(':focus-visible'))labels[i].classList.add('fv')}); /* the ring is for keyboard users, never for a tap */inp.addEventListener('blur',()=>labels[i].classList.remove('fv'))});sync()});
 qa('.sb-pane').forEach(pn=>{const ld=pn.querySelector(':scope>.sb-lead'),ol=pn.querySelector(':scope>.sb-scenes');if(ld&&ol)ol.after(ld)});

 /* long paragraphs read better one sentence at a time */
 qa('.work-section>p:not([class]),.work-section>.work-section-lead').forEach(pp=>{const txt=pp.textContent.trim();if(txt.length<150||pp.closest('.callout,.finale'))return;
  const parts=pp.innerHTML.split(/(?<=[.!?])\s+(?=[A-Z\u201C"<])/);if(parts.length<2)return;
  let at=pp;parts.forEach((h,i)=>{if(!i){pp.innerHTML=h;pp.classList.add('split');return}const n=el(pp.tagName.toLowerCase(),pp.className);n.innerHTML=h;at.after(n);at=n})});

 /* the chains of the final outcome get a card of their own */
 const flows=qa('.v-flow');
 if(flows.length){const ROLES=[['Trainee','Trainer','Branch Co-Owner','Global Owner'],['Trainee','Branch Co-Owner','Trainee','Branch Co-Owner','Global Owner'],['Trainer','Branch Co-Owner','Trainer','Trainer','Trainee']],EV=['A member checks in','A renewal is paid','A trainer clocks in'];
  const card=el('div','flows',el('h3','','How the features connect'));flows[0].before(card);const list=el('div','flowlist');card.append(list);
  flows.forEach((c,i)=>{const row=el('div','fl'),ol=el('ol','fl-steps');row.append(el('h4','',EV[i]||''));
   [...c.children].forEach((sp,k)=>{const r=(ROLES[i]||[])[k]||'';const li=el('li','r-'+r.toLowerCase().replace(/[^a-z]/g,''));li.innerHTML=`<b>${sp.textContent}</b><small>${r}</small>`;ol.append(li)});
   row.append(ol);list.append(row);c.remove()})}

 qa('#journeys ol.v-journey+.v-chain').forEach(c=>c.classList.add('jflow'));
 /* a line that stands alone gets what belongs to it, and a look of its own */
 qa('.work-quote-center').forEach(qt=>{if(qt.closest('.finale'))return;
  const w=el('div','callout'),prev=qt.previousElementSibling;qt.before(w);
  if(prev&&prev.matches('.v-chain:not(.v-flow):not(.jflow),.sb-support')){if(/real-world events/.test(qt.textContent))prev.classList.add('v-found');else w.append(prev)}
  const adopt=qt.closest('.work-section')?.querySelector(':scope>h2')?.textContent.includes('Adoption');
  if(adopt){const a=w.previousElementSibling,b=qt.nextElementSibling;if(a?.matches('p'))w.prepend(a);w.append(qt);if(b?.matches('p'))w.append(b);w.classList.add('full')}
  else{w.append(qt);const found=/real-world events/.test(qt.textContent);let n=w.nextElementSibling;while(n&&n.matches('.v-chain:not(.v-flow):not(.jflow),.sb-support')){const m=n.nextElementSibling;if(found)n.classList.add('v-found');else w.append(n);n=m}}
  if(!adopt&&(qt.textContent.trim().length<64||qt.closest('.sb-pane')))w.classList.add('small')});

 /* storyboards after FitOS count 1, 2, 3 */
 qa('#after .sb-scenes').forEach(ol=>qa(':scope>li h3 b',ol).forEach((b,i)=>b.textContent=i+1));

 /* each "Designing the ... Experience" opens with its person */
 qa('#experience .work-section').forEach(s=>{const h=s.querySelector(':scope>h2');if(!h||!/^\s*Designing the/.test(h.textContent))return;
  s.classList.add('exp');const k=roleKey(h.textContent.replace(/^\s*Designing the\s*/,''));
  h.insertAdjacentHTML('afterbegin',`<span class="exp-ic">${ic(k)}</span>`)});

 /* AI: real marks, three rounds, and the way back */
 const ai=q('#ai .v-ai');
 if(ai){const stages=qa(':scope>li',ai).map(li=>({t:li.querySelector('h3').textContent.replace(/\band\b/gi,'&'),tools:qa('.v-tools li',li).map(x=>x.textContent.trim()),p:li.querySelector('p').textContent}));
  const row=el('ol','v-stages');
  const AIC=['<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5M8 11h6M11 8v6"/>','<path d="M10 2v7.5L4.7 18.6A2 2 0 0 0 6.4 22h11.2a2 2 0 0 0 1.7-3.4L14 9.5V2M8.5 2h7M7 16h10"/>','<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>'];
  stages.forEach((s,i)=>{const li=el('li','stage');
   li.innerHTML=`<span class="sic"><svg class="ic" viewBox="0 0 24 24" role="presentation">${AIC[i]}</svg></span><span class="sn">Round ${i+1}</span>${i<2?'<span class="ar two" aria-hidden="true"><i></i></span>':''}<h3>${s.t}</h3><ul class="v-tl">${s.tools.map((n,k)=>`<li>${logo(n)}<span>${n}</span></li>${i==2&&k==0?'<li class="then" aria-hidden="true">then</li>':''}`).join('')}</ul><p>${s.p}</p>`;row.append(li)});
  const back=el('div','v-return');
  back.innerHTML='<svg viewBox="0 0 1000 80" preserveAspectRatio="none" role="presentation"><path class="loop-line" d="M860 0V34Q860 70 824 70H176Q140 70 140 34V14" vector-effect="non-scaling-stroke"/><path class="loop-head" d="M129 22L140 6L151 22" vector-effect="non-scaling-stroke"/><path class="loop-line" d="M790 0V28Q790 52 766 52H524Q500 52 500 28V14" vector-effect="non-scaling-stroke"/><path class="loop-head" d="M489 22L500 6L511 22" vector-effect="non-scaling-stroke"/></svg><p><span class="spin" aria-hidden="true"></span>It is not a straight line. Each round of feedback goes back into research, and the loop starts again.</p>';
  const loop=el('div','v-loop',row,back);ai.replaceWith(loop)}


 /* key learnings: three colours, mixed so no two touch */
 qa('.v-learn>li').forEach((li,i)=>li.classList.add('n-'+['y','b','p','p','y','b'][i%6]));
 /* next step: a small arrow */
 q('.v-claims>li:last-child>strong')?.insertAdjacentHTML('afterbegin','<svg class="ic" viewBox="0 0 24 24" role="presentation"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M13 8l4 4-4 4"/></svg>');
 /* validation tasks: a person on each card */
 qa('.v-tasks>li').forEach(li=>{const n=li.querySelector('strong').textContent;const k=/Co-Owner/i.test(n)?'co':/Owner/i.test(n)?'owner':/Trainer/i.test(n)?'trainer':/Trainee/i.test(n)?'trainee':'';
  li.insertAdjacentHTML('afterbegin',`<span class="tic">${k?ic(k):'<svg class="ic" viewBox="0 0 24 24" role="presentation"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M3 21v-5h5"/></svg>'}</span>`)});
 /* early impact: a mark on each card */
 const SIC=['<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/>','<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M3 21v-5h5"/>','<path d="M22 7l-8.5 8.5-5-5L2 17M16 7h6v6"/>'];
 qa('.v-shift>li').forEach((li,i)=>li.insertAdjacentHTML('afterbegin',`<span class="sic"><svg class="ic" viewBox="0 0 24 24" role="presentation">${SIC[i]}</svg></span>${i<2?'<span class="ar" aria-hidden="true"><i></i></span>':''}`));
 /* what is proven: how many points sit in each column */

 /* the last idea, one line at a time */
 const fq=q('.finale .work-quote:not(.work-quote-center)');if(fq&&!fq.querySelector('.qm')){const o=document.createElement('span');o.className='qm';o.textContent='\u201C';const c=document.createElement('span');c.className='qm';c.textContent='\u201D';fq.prepend(o);fq.append(c)}
 qa('#experience h2 .exp-ic').forEach(e=>{const x=e.parentElement.textContent;e.dataset.r=/Owner/.test(x)&&!/Co-Owner/.test(x)?'owner':/Branch/.test(x)?'co':/Trainer/.test(x)?'trainer':'trainee'})
 const hl=q('.finale .work-quote-center');if(hl){const parts=hl.textContent.trim().split(/(?<=\.)\s+/);hl.innerHTML=parts.map((s,i)=>`<span class="hl hl${i}">${s}</span>`).join(' ')}

 /* references: a short list, not a page */
 const refs=q('#references');
 if(refs){const sec=q('.work-section',refs);
  const a=qa('.work-card-grid-2 .work-card',sec).map(c=>{const l=c.querySelector('a');return `<li><b>${c.querySelector('h4').textContent}</b><a href="${l.href}" target="_blank" rel="noopener noreferrer">${l.textContent.split(' — ').pop()}</a></li>`}).join('');
  const b=qa('.work-stack p',sec).map(p=>{const l=p.querySelector('a');return `<li><b>${p.textContent.split(':')[0]}</b><a href="${l.href}" target="_blank" rel="noopener noreferrer">${l.textContent}</a></li>`}).join('');
  sec.innerHTML=`<h2>References</h2><div class="refs"><div><h3>Industry and market research</h3><ul>${a}</ul></div><div><h3>Competitive study sources</h3><ul>${b}</ul></div></div>`}
}


/* ---------- Hive, same look as FitOS: thin blue icons, tinted cards, sticky notes ---------- */
const HI={
 'primitives':'<path d="M12 2l10 5-10 5L2 7zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
 'semantics':'<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8zM7 7h.01"/>',
 'components':'<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
 'hand-built drift':'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
 'invented values':'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>',
 'documentation that rots':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5"/>',
 'read the file first':'<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
 'build from what exists':'<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M13 7h4a2 2 0 0 1 2 2v2M11 17H7a2 2 0 0 1-2-2v-2"/>',
 'check the result':'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
 'figma canvas':'<path d="M5 3v18M19 3v18M3 5h18M3 19h18"/>',
 'hive plugin panel':'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
 'ai provider you choose':'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4"/>',
 'canvas engine':'<path d="M5 3v18M19 3v18M3 5h18M3 19h18"/>',
 'plugin panel':'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
 'bring your own key':'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
 'optional local bridge':'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
 'nothing invented':'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
 'reuse before rebuild':'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M3 21v-5h5"/>',
 'one scale, everywhere':'<path d="M3 17L17 3l4 4L7 21zM7 13l2 2M11 9l2 2M15 5l2 2"/>',
 'math decides, ai adds texture':'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h4"/>',
 'mobile first':'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
 'say the real cost':'<circle cx="12" cy="12" r="9"/><path d="M14.5 9a2.5 2.5 0 0 0-2.5-1.5c-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2A2.5 2.5 0 0 1 9.5 15M12 6v2M12 16v2"/>',
 'your key stays with you':'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
 'nothing in the middle':'<path d="M5 12h14M13 6l6 6-6 6"/>',
 'what your provider sees':'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 'free to run':'<path d="M20 12v9H4v-9M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
 'tokens':'<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.3"/><circle cx="14" cy="8.5" r="1.3"/><circle cx="15.5" cy="14" r="1.3"/><path d="M12 21a2 2 0 0 1 0-4c1.5 0 2-1 2-2"/>',
 'table builder':'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
 'publisher':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
 'docs':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5"/>',
 'audit':'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'};
const hsvg=k=>HI[k]?`<svg class="ic" viewBox="0 0 24 24" role="presentation">${HI[k]}</svg>`:'';
function hiveLook(doc){
 const norm=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
 /* cards: an icon beside the name */
 doc.querySelectorAll('.work-card .work-ico').forEach(i=>{if(i.closest('.work-tldr-card'))return;const h=i.parentElement.querySelector('h3');const s=h&&hsvg(norm(h.textContent));if(s){i.innerHTML=s;i.classList.add('hv-ico')}});
 /* the two flows of three */
 doc.querySelectorAll('ol.work-steps').forEach(ol=>{ol.classList.add('hv-flow');ol.querySelectorAll(':scope>li').forEach(li=>{const s=hsvg(norm(li.querySelector('strong').textContent));li.querySelector('.work-step-n')?.remove();if(s)li.insertAdjacentHTML('afterbegin',`<span class="hv-ico">${s}</span>`)})});
 /* six tools: the tool's own icon instead of a number */
 doc.querySelectorAll('h2:has(.work-tool-num)').forEach(h=>{const n=h.querySelector('.work-tool-num');const s=hsvg(norm(h.textContent.replace(n.textContent,'')));if(s){n.innerHTML=s;n.classList.add('hv-ico')}});
 /* standalone lines become sticky notes, like the FitOS page */
 doc.querySelectorAll('#overview .work-quote,#why .work-quote').forEach(q=>{if(!q.closest('.work-tldr'))q.classList.add('work-quote-center')});
 /* the third overview card */
 doc.querySelectorAll('#overview .work-tldr-card').forEach(c=>{if(/where/i.test(c.querySelector('.work-tldr-kicker')?.textContent||''))c.classList.add('k-now')});
}

/* "Check the next case study" leans towards the pointer, like the buttons on the home page */
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const find=()=>document.querySelector('.thanks-nav a:not(.home-end)');let x=0,y=0;
 addEventListener('pointermove',e=>{const b=find();if(!b)return;const r=b.getBoundingClientRect(),cx=r.left-x+r.width/2,cy=r.top-y+r.height/2,near=Math.abs(e.clientX-cx)<r.width/2+34&&Math.abs(e.clientY-cy)<r.height/2+34;
  x=near?Math.max(-12,Math.min(12,(e.clientX-cx)*.18)):0;y=near?Math.max(-8,Math.min(8,(e.clientY-cy)*.3)):0;b.style.transition='translate .22s cubic-bezier(.22,.8,.2,1)';b.style.translate=near?`${x}px ${y}px`:''},{passive:true})}
