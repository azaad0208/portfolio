/* tells a moving thing whether it is near the screen, so it can rest when it is not */
function seenBox(el){const o={v:true};if(el)new IntersectionObserver(es=>o.v=es[es.length-1].isIntersecting,{rootMargin:'150px'}).observe(el);return o}
/* Board 13, light theme only. Runs after board-10.js and rewrites the light sections. */
const trail=()=>root.dataset.world=='trail';
const el=(html)=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstChild};
const bullets=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const knock=(i=0)=>{const now=performance.now();if(now-scrolledAt<400){flick();return}hiss(.05,.08,600,400,'bandpass',0,2);tone(190-i*12,.08,.045,120,'sine')};

/* ---------- buttons that lean to the pointer: one at a time, never onto a neighbour ---------- */
(()=>{if(still)return;const SEL='.hero .btn,#prints .btn';let held=null;
 const home=b=>{const r=b.getBoundingClientRect(),t=getComputedStyle(b).translate.split(' '),x=parseFloat(t[0])||0,y=parseFloat(t[1])||0;return {l:r.left-x,t:r.top-y,w:r.width,h:r.height}};
 const away=(r,x,y)=>Math.hypot(Math.max(r.l-x,0,x-r.l-r.w),Math.max(r.t-y,0,y-r.t-r.h));
 const drop=()=>{if(held){held.style.translate='';held=null}};
 addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;if(!trail())return drop();
  let best=null,near=99,box=null;
  $$(SEL).forEach(b=>{const r=home(b);if(!r.w)return;const d=away(r,e.clientX,e.clientY),reach=b==held?34:18;if(d<=reach&&d<near){best=b;near=d;box=r}});
  if(best!=held)drop();if(!best)return;held=best;best.classList.add('magnet');
  let x=Math.max(-12,Math.min(12,(e.clientX-box.l-box.w/2)*.22)),y=Math.max(-7,Math.min(7,(e.clientY-box.t-box.h/2)*.3));
  [...best.parentElement.children].forEach(n=>{if(n==best)return;const o=home(n),gap=6;if(!o.w)return;
   if(box.t+y<o.t+o.h+gap&&box.t+box.h+y>o.t-gap){if(o.l>=box.l+box.w)x=Math.min(x,Math.max(0,o.l-box.l-box.w-gap));else if(o.l+o.w<=box.l)x=Math.max(x,Math.min(0,o.l+o.w-box.l+gap))}
   if(box.l+x<o.l+o.w+gap&&box.l+box.w+x>o.l-gap){if(o.t>=box.t+box.h)y=Math.min(y,Math.max(0,o.t-box.t-box.h-gap));else if(o.t+o.h<=box.t)y=Math.max(y,Math.min(0,o.t+o.h-box.t+gap))}});
  best.style.translate=`${x}px ${y}px`},{passive:true});
 document.addEventListener('pointerleave',drop);
})();

/* ---------- things stuck on a wall with tape: they breathe, and swing when touched ---------- */
const hung=[];
function hang(node,rest,amount=1){const h={node,rest,a:0,v:0,ph:hung.length*1.7,amount,vis:seenBox(node)};hung.push(h);
 node.addEventListener('pointerenter',e=>{const r=node.getBoundingClientRect();h.v+=(e.clientX<r.left+r.width/2?-1:1)*.55*amount;trail()&&sfx.paper()});
 node.addEventListener('pointermove',e=>{if(Math.abs(e.movementX)>5)h.v-=e.movementX*.006*amount});
 node.addEventListener('pointerdown',()=>h.v+=.7*amount);return h}
if(!still)(function sway(ms){requestAnimationFrame(sway);if(!trail())return;const t=(ms||0)/1000;
 for(let i=hung.length-1;i>=0;i--){const h=hung[i];if(!h.node.isConnected){hung.splice(i,1);continue}if(!h.vis.v)continue;
  h.v+=-h.a*.03;h.v*=.9;h.a=Math.max(-1,Math.min(1,h.a+h.v));
  /* pinned paper barely moves; now and then a breeze catches the loose edge */
  const gust=Math.pow(Math.max(0,Math.sin(t*.5+h.ph)),8)*Math.sin(t*6+h.ph)*.14,idle=(Math.sin(t*.9+h.ph)*.09+gust)*h.amount;
  h.node.style.rotate=(h.rest+idle+h.a*.4)+'deg';h.node.style.setProperty('--bend',(idle*5+h.a*2)+'deg')}})();

hang($('#paper .card'),2.2,1);

/* ---------- the road: newest on top, Lucknow is home ---------- */
const roadData=[
 ['Now in Bengaluru','Oct 2024 to now','UX/UI Designer','KrazyBee Services, Bengaluru',['Product design for <mark>lending, investments, insurance</mark>','<mark>From zero</mark>: Two-Wheeler Loans and Loan Against Mutual Funds (LAMF)','UX architecture, <mark>onboarding, regulatory UX and disbursal</mark> for both, plus Loan Against Property','New support tickets, phone menu and chatbot journeys']],
 ['Marketplaces','May 2022 to Sep 2024','Visual UI Designer','Webkul, Noida',['Marketplace modules for <mark>6 commerce platforms</mark>','Smoother discovery, cart, checkout and order tracking','Multi-vendor, <mark>POS, ERP and CRM</mark> work','Reusable patterns across client builds']],
 ['My hometown','May 2021 to Apr 2022','UX/UI Designer','Wallicon, Lucknow',['<mark>Zero to one</mark> commerce system','Dealer onboarding, storefronts and order dashboards','Support for <mark>10,000+ dealers</mark>','Calls and WhatsApp became one digital flow']],
 ['First UX role','Nov 2020 to Mar 2021','UX/UI Designer','ITLH, Navi Mumbai',['In-house website for <mark>web and mobile</mark>','Wireframes, prototypes and high fidelity UI','An <mark>MVP on a tight timeline</mark>, core journeys first','Built side by side with developers']],
 ['3D and VFX years','2011 to 2020','3D and VFX Artist','Mumbai',['Worked on multiple <mark>Hollywood movies</mark>','<mark>3D animated</mark> TV shows, movies and adverts','For <mark>major studios</mark> and production houses','Built an eye for <mark>motion, timing and detail</mark>']]
];
roadData.forEach((d,i)=>jobs[i]=[d[1],d[2],d[3],d[4].map(x=>x.replace(/<\/?mark>/g,'')),jobs[i][4]]);
$$('#road .rdot').forEach(d=>d.remove());
$('#stops').innerHTML=roadData.map((d,i)=>`<div class="stop${i==2?' hometown':''}"><em class="flag" aria-hidden="true">${d[0]}</em><div class="roadcard"><i class="washi" aria-hidden="true"></i><small>${d[1]}</small><h3>${d[2]}</h3><p class="co">${d[3]}</p>${bullets(d[4])}</div></div>`).join('');
$$('.roadcard').forEach((c,i)=>hang(c,[-.7,.6,-.5,.7,-.6][i],.55));

/* ---------- case notes: a few highlights beside each one ---------- */
const hl=[
 ['FitOS','One gym, four kinds of people, one live system.',['Owners','Branch managers','Trainers','Members']],
 ['Hive','Design system chores, done inside the file.',['Build tokens','Build components','Audit coverage','Free and open source']],
 ['Design Arcade','Games, inside the design tool.',['Figma plugin','Playable games']]
];
$$('#prints .print').forEach(p=>{const row=p.querySelector('.row'),h=hl.find(x=>x[0]===p.querySelector('h3').textContent);row.insertAdjacentHTML('beforebegin',`<p class="note">${h[1]}</p><p class="flags">${h[2].map(x=>`<span>${x}</span>`).join('')}</p>`);
 const shot=p.querySelector('.shot');shot.insertAdjacentHTML('afterbegin','<i class="washi" aria-hidden="true"></i>')});
const seeFlags=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('draw',e.isIntersecting)),{threshold:.7});
$$('#prints .flags').forEach(f=>seeFlags.observe(f));
/* the work list: Designing for Deals across the top, then two cards a row (Design Arcade, Vivid; Vernac, Typing Arcade) */
{const D='img/projects/',more=[
  {n:'Designing for Deals',img:D+'discount-engine.webp',d:'A discount system for a luxury jewellery store.',url:'work/designing-for-deals.html',lab:'View Designing for Deals',same:true,note:'Offers that show up where people already buy.',flags:['UX Design','User Research','Discount engine','Admin panel']},
  {n:'Vernac',img:builds[3].img,d:builds[3].d,url:'work/vernac.html',lab:'View Vernac',same:true,note:'See a layout in another language before build.',flags:['Figma plugin','Indic languages','Side-by-side frames']},
  {n:'Vivid',img:builds[4].img,d:builds[4].d,url:'work/vivid.html',lab:'View Vivid',same:true,note:'Any image in, a usable palette out.',flags:['Five palette types','Lock and regenerate','PNG, JSON, CSS']},
  {n:'Typing Arcade',img:D+'ai/typing-arcade.webp',d:'Typing practice games inside Figma and FigJam.',url:'work/typing-arcade.html',lab:'View Typing Arcade',same:true,note:'Learn to type by playing, not drilling.',flags:['Figma plugin','Two games','Works offline']}];
 const card=b=>`<article class="print more"><div class="shot"><img loading="lazy" src="${b.img}" alt="${b.n}"></div><div><h3>${b.n}</h3><p class="lead" style="margin-top:10px">${b.d}</p><p class="note">${b.note}</p><p class="flags">${b.flags.map(x=>`<span>${x}</span>`).join('')}</p><div class="row">${b.soon?'<span class="soon">Coming soon</span>':`<a class="btn" href="${b.url}"${b.same?'':' target="_blank" rel="noopener"'}>${b.lab}</a>`}</div></div></article>`;
 const [deals,vernac,vivid,typing]=more,list=$('#prints'),arcade=list.querySelector('.print');
 arcade.insertAdjacentHTML('beforebegin',card(deals));arcade.insertAdjacentHTML('afterend',[vivid,vernac,typing].map(card).join(''));
  $$('#prints .print.more').forEach(p=>{const s=p.querySelector('.shot');s.insertAdjacentHTML('afterbegin','<i class="washi" aria-hidden="true"></i>');tilt(s,8,'paper');const f=p.querySelector('.flags');seeFlags.observe(f)});
  $('#seemore').parentElement.hidden=true}
/* each work card asks the question its own page opens with; it takes the place of the short note */
{const hooks={'Designing for Deals':'Why did the price change?','Design Arcade':'Need a break without leaving Figma?','Vivid':'Can any picture become your colour palette?','Vernac':'Can one design speak many languages?','Typing Arcade':'Can typing practice feel like play?'};
 $$('#prints .print').forEach(p=>{const h=p.querySelector('h3'),q=hooks[h.textContent];if(!q)return;h.insertAdjacentHTML('afterend',`<p class="hook">${q}</p>`);const n=p.querySelector('.note');n&&n.remove()})}

/* ---------- signpost: short notes, one subject each ---------- */
/* true: cardboard folders and the clipped paper sheet. false: the wooden signpost and pinned notes come back (markup, pictures and styles are all still here) */
const USE_FOLDERS=true;
const flow=`<figure class="pinned shot sketch"><svg viewBox="0 0 320 214" role="img" aria-label="How an agent flows: a request comes in, the agent drafts, a person checks the changes, then it is applied and logged. If the input is unclear the agent stops and asks"><g fill="#fff8e6" stroke="#14185a" stroke-width="2"><rect x="8" y="18" width="88" height="40" rx="9"/><rect x="116" y="18" width="88" height="40" rx="9"/><rect x="224" y="18" width="88" height="40" rx="9" fill="#ffe0f0"/><rect x="224" y="118" width="88" height="40" rx="9" fill="#dff3df"/><rect x="116" y="118" width="88" height="40" rx="9"/></g><g stroke="#14185a" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M97 38h16m-6-5 6 5-6 5M205 38h16m-6-5 6 5-6 5M268 59v55m-5-6 5 6 5-6M223 138h-16m6-5-6 5 6 5"/><path d="M232 59c-14 30-60 32-72 3m-1 10 1-10 9 4" stroke-dasharray="5 5"/><path d="M115 138C70 138 52 100 52 64m-6 8 6-8 6 8" stroke-dasharray="5 5"/></g><g font-family="Shantell Sans, cursive" font-size="14" fill="#14185a" text-anchor="middle"><text x="52" y="43">Request</text><text x="160" y="43">Agent drafts</text><text x="268" y="43">You check</text><text x="268" y="143">Apply</text><text x="160" y="143">Logged</text><text x="196" y="102" font-size="12">Not right? Redo</text><text x="60" y="164" font-size="12">Trace it back</text><text x="160" y="198" font-size="13">Unclear input? It stops and asks.</text></g></svg><figcaption>A person stays in the loop</figcaption></figure>`;
const photoNote=(src,name)=>`<figure class="pinned shot"><img src="${src}" alt="${name}"><figcaption>${name}</figcaption></figure>`;
const walls11=[
 {pic:photoNote(walls[0][0],'FitOS'),d:'Research, personas, flows and interfaces that hold up with <mark>real data and real users</mark>, and solve business problems.',t:'From my notebook',n:['Two-Wheeler Loans: <b>nothing to live</b>','Loan Against Mutual Funds: built <b>from zero</b>','Loan Against Property: <b>125 Cr+</b> in year one','5+ years in FinTech, eCommerce and SaaS','User problem first, then the business goal'],a:['work/fitos-story-2.html','See FitOS']},
 {pic:flow,d:'I design and build AI workflows where the agent does the slow work and <mark>a person keeps the decision</mark>. What it did, why, and from where stays visible.',t:'How I design agentic products',n:['Decide what <b>AI does</b> and where a person steps in','Show what it did and what it is <b>doing now</b>','Unclear input: the agent <b>asks</b>, it does not guess','Preview the exact changes, then <b>approve</b>','Nothing risky or live without a <b>yes</b>','Trace every output back to its <b>source</b>']},
 {pic:photoNote(walls[1][0],'Hive'),d:'One source of truth that <mark>designers and developers</mark> can both trust: tokens, components and the rules around them.',t:'At work and in Hive',n:['At work: shared libraries cut training time <b>50%</b>','At work: the same libraries cut errors <b>75%</b>','Hive builds tokens and components in Figma','Hive exports to <b>CSS, SCSS, W3C JSON</b> and Style Dictionary'],a:['work/hive-quick.html','See Hive']},
 {pic:photoNote(walls[3][0],'Vernac'),d:'Finding where people get stuck, then <mark>proving the fix</mark>. Language is a usability problem too.',t:'Fixes and checks',n:['New support ticket flow: team <b>25%+ faster</b>','Dealers off calls and WhatsApp: about <b>80%</b> less manual work','Vernac shows a layout in <b>another language</b> before build','Vernac lets you keep a brand name <b>untranslated</b>, language by language'],a:[builds[3].url,'See Vernac']}
];
/* the opened document: title, text, a photo held on by a paper clip, and a sticky note. Used by the desktop panel and the phone slip. */
const PCLIP='<svg class="pclip" viewBox="0 0 26 72" aria-hidden="true"><g transform="rotate(180 13 36)" fill="none" stroke-linecap="round"><path d="M7 46V15a6 6 0 0 1 12 0v40a9 9 0 0 1-18 0V48" stroke="#555c6d" stroke-width="2.8"/><path d="M7 46V15a6 6 0 0 1 12 0v40a9 9 0 0 1-18 0V48" stroke="#9aa1b1" stroke-width="1.7"/><path d="M7 46V15a6 6 0 0 1 12 0v40a9 9 0 0 1-18 0V48" stroke="#fff" stroke-width="0.65" stroke-opacity=".85" transform="translate(-.4 -.3)"/></g></svg>';
const addClips=root=>root.querySelectorAll('.pphoto').forEach(f=>{if(!f.querySelector('.pclip'))f.insertAdjacentHTML('beforeend',PCLIP)});
const sheetInner=(w,i)=>`<div class="pmain"><h3>${skills[i][0]}</h3><p>${w.d}</p></div>${w.pic.replace('pinned shot','pphoto')}<div class="pnote"><h4>${w.t}</h4>${bullets(w.n)}${w.a?`<a href="${w.a[0]}"${w.a[0].startsWith('http')?' target="_blank" rel="noopener"':''}>${w.a[1]}</a>`:''}</div>`;
sign=function(i){if(i==signAt)return;signAt=i;$$('#post button').forEach((b,k)=>b.setAttribute('aria-pressed',k==i));requestAnimationFrame(()=>$$('#post button').forEach(b=>b._run&&b._run()));const w=walls11[i];
 $('#postinfo').innerHTML=USE_FOLDERS?`<article class="psheet">${sheetInner(w,i)}</article>`:`${w.pic}<div class="pinned slip"><h3>${skills[i][0]}</h3><p>${w.d}</p></div><div class="pinned sticky"><h4>${w.t}</h4>${bullets(w.n)}${w.a?`<a href="${w.a[0]}"${w.a[0].startsWith('http')?' target="_blank" rel="noopener"':''}>${w.a[1]}</a>`:''}</div>`;
 $$('#postinfo .pinned').forEach(p=>tilt(p,9,'paper'));if(USE_FOLDERS){addClips($('#postinfo'));
  /* the photo and the note hang like the road cards; a new page gives only the note a small nudge */
  const ph=$('#postinfo .pphoto'),nt=$('#postinfo .pnote');if(ph&&!still){hang(ph,2.4,.7);tilt(ph,6,'paper')}if(nt&&!still){const h=hang(nt,-1,.6);tilt(nt,4,'paper');h.v+=.5}}trail()&&knock(i)};
signAt=-1;sign(0);
/* the four sheets differ in length: give them all the height of the longest, so nothing jumps when they change */
const evenSheets=()=>{const host=$('#postinfo');if(!USE_FOLDERS||!host.clientWidth)return;const probe=el('<article class="psheet"></article>');probe.style.cssText=`position:absolute;visibility:hidden;left:0;top:0;width:${host.clientWidth}px;min-height:0;animation:none`;host.append(probe);
 let tall=0;walls11.forEach((w,i)=>{probe.innerHTML=sheetInner(w,i);addClips(probe);tall=Math.max(tall,probe.offsetHeight)});probe.remove();host.style.setProperty('--sheet',tall+'px')};
document.fonts.ready.then(()=>requestAnimationFrame(evenSheets));addEventListener('resize',evenSheets);new ResizeObserver(evenSheets).observe($('#postinfo'));
/* ---------- backpack: pick the job, the right tools hop out ---------- */
const kit=[
 ['Figma','Design and prototype tool',['Auto layout and components keep every screen consistent','Developers and product managers can open and use the same file','I can share and hand off what I design easily'],['Brainstorm first ideas and how a layout could look','Think through the UX behind each screen'],'Name layers early. Your future self reads them.'],
 ['Claude Code','AI coding agent',['It does most of my development','Any idea can become something people can use','Connected to my other tools, it works faster'],['Small steps, checked one at a time','Real data and edge cases before polish'],'I describe it, check what it builds, then keep refining.'],
 ['Gemini','AI for research and ideas',['It helps me brainstorm and explore an idea early','It does deep research and summaries','It helps me understand how a whole ecosystem works'],['Ask it to research a space and suggest directions','Compare answers and keep what holds up'],'Ask it to argue against your idea.'],
 ['More tools','The rest of the shelf, always growing',['I start with the requirement, then pick the tool','Google Stitch, Antigravity and AI Studio are free to start with','New AI tools arrive every few days, so I keep learning'],['Stitch, Antigravity and AI Studio for free first rounds','Cursor, where my AI coding started, before Claude Code'],'Photoshop, Illustrator and Maya are from my earlier years.'],
 ['ChatGPT','AI assistant',['Draft interview questions and surveys','Group research notes into themes','Try several versions of microcopy'],['A second reader when I work alone','It challenges my assumptions before testing'],'Check every claim against your own research.'],
 ['AI Studio','Google’s AI testing space',['Test the first prompt for any idea','See what the AI can and can’t do','Prototype an AI feature in minutes'],['Try the awkward inputs first','Write down what it gets wrong'],'Design the wrong answer as well as the right one.'],
 ['MCP','Connects AI to my tools',['It lets Claude Code read my Figma designs','Less copying between apps','I choose what the AI can reach'],['Mostly the Figma MCP, plus a few others','Give the agent only what the task needs'],'Give an agent access only to what the job needs.'],
 ['Blender','3D software',['3D mockups, icons and hero scenes','My 3D animation and VFX years trained my eye for motion and feel','It connects to Claude Code, so I can build 3D faster'],['Build the basic shape, add light, then make the final picture','Direct it through Claude Code'],'Render the idea in 3D so nobody has to imagine it.']
];
/* ---------- a slow background sound for the light world ---------- */
let amb=null,ambGain=null,ambTimer=0;
function ambience(){const want=on&&trail()&&!document.hidden&&!$('#hud')?.open;
 if(!ac)return;
 /* the trim sets how loud the music is overall (1 = the old level) */
 if(!ambGain){ambGain=ac.createGain();ambGain.gain.value=0;const trim=ac.createGain();trim.gain.value=.75;ambGain.connect(trim).connect(master)}
 ambGain.gain.setTargetAtTime(want?($('#campsite').getBoundingClientRect().top<innerHeight*.65?.26:1):0,ac.currentTime,want?1.2:.25);
 if(want&&!amb){
  /* a soft breeze */
  const wind=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),lfo=ac.createOscillator(),depth=ac.createGain();wind.buffer=noiseBuf;wind.loop=true;f.type='lowpass';f.frequency.value=420;g.gain.value=.05;lfo.frequency.value=.07;depth.gain.value=180;lfo.connect(depth).connect(f.frequency);wind.connect(f).connect(g).connect(ambGain);wind.start();lfo.start();amb=true;
  const note=(freq,when,len,vol)=>{const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+when;o.type='sine';o.frequency.value=freq;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+len*.4);v.gain.linearRampToValueAtTime(0,t+len);o.connect(v).connect(ambGain);o.start(t);o.stop(t+len+.05)};
  const chords=[[196,246.9,293.7,370],[164.8,246.9,329.6,392],[130.8,196,261.6,329.6],[146.8,220,293.7,370]],bells=[587.3,659.3,740,880,987.8];let n=0;
  const phrase=()=>{if(!(on&&trail()&&!document.hidden))return;chords[n++%4].forEach((c,i)=>note(c,i*.35,8.5,.022));
   note(bells[Math.floor(Math.random()*5)],2+Math.random()*2,2.6,.012);note(bells[Math.floor(Math.random()*5)],4.5+Math.random()*2,2.6,.009);
   if(Math.random()<.5)for(let i=0;i<3;i++)note(2700+Math.random()*500,3+i*.16,.12,.008)};
  if(!window.XMAS){phrase();ambTimer=setInterval(phrase,7000)}}} /* in the Christmas weeks the carols below play instead of these chords and bells */
/* at the camp the tune steps back, so the fire, birds, rain and thunder are heard; it never goes silent */
setInterval(()=>{if(!ambGain||!(on&&trail()&&!document.hidden&&!$('#hud')?.open))return;const atCamp=$('#campsite').getBoundingClientRect().top<innerHeight*.65;
 ambGain.gain.setTargetAtTime(atCamp?(window.campRain?.14:.26):1,ac.currentTime,.9)},300);
/* ---------- Christmas weeks: soft music-box carols instead of the usual music (public-domain tunes: Silent Night, We Wish You a Merry Christmas, Jingle Bells) ---------- */
if(window.XMAS){
 const NOTE={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11},hz=n=>{const m=n.match(/^([A-G]#?)(\d)$/);return 440*Math.pow(2,((NOTE[m[1]]+12*(+m[2]+1))-69)/12)};
 const tune=(unit,str)=>({unit,notes:str.trim().split(/\s+/).map(x=>{const [n,d]=x.split(':');return [hz(n),+d]})});
 const carols=[
  tune(.34,'G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6 A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 F5:3 D5:1 B4:2 C5:6 E5:6 C5:3 G4:2 E4:3 G4:2 F4:3 D4:2 C4:9'),
  tune(.5,'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3'),
  tune(.4,'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4')
 ];
 let cg=null,send=null,started=false,idx=0;
 const setup=()=>{cg=ac.createGain();cg.gain.value=0;const d=ac.createDelay(1),fb=ac.createGain(),wet=ac.createGain(),lp=ac.createBiquadFilter();d.delayTime.value=.33;fb.gain.value=.34;wet.gain.value=.3;lp.type='lowpass';lp.frequency.value=3200;
  cg.connect(master);cg.connect(wet);wet.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(master);send=cg};
 /* one music-box note: a bright strike that rings and fades, with a faint higher partial */
 const box=(f,at,len,vol)=>{const a=ac.createOscillator(),b=ac.createOscillator(),ga=ac.createGain(),gb=ac.createGain();a.type=b.type='sine';a.frequency.value=f;b.frequency.value=f*4;
  ga.gain.setValueAtTime(.0001,at);ga.gain.exponentialRampToValueAtTime(vol,at+.006);ga.gain.exponentialRampToValueAtTime(.0001,at+len);
  gb.gain.setValueAtTime(.0001,at);gb.gain.exponentialRampToValueAtTime(vol*.22,at+.004);gb.gain.exponentialRampToValueAtTime(.0001,at+len*.35);
  a.connect(ga).connect(send);b.connect(gb).connect(send);a.start(at);b.start(at);a.stop(at+len+.05);b.stop(at+len*.35+.05)};
 const play=()=>{const c=carols[idx++%carols.length];let at=ac.currentTime+.4;
  for(const [f,d] of c.notes){const dur=d*c.unit;box(f,at,Math.max(.9,dur*1.7),.05);at+=dur}
  setTimeout(play,(at-ac.currentTime+7)*1000)}; /* a pause between carols */
 setInterval(()=>{if(!ac||!master)return;if(!cg)setup();
  const want=on&&!document.hidden&&!$('#hud')?.open,atCamp=trail()&&$('#campsite').getBoundingClientRect().top<innerHeight*.65;
  cg.gain.setTargetAtTime(want?(atCamp?(window.campRain?.35:.55):1):0,ac.currentTime,want?1.2:.3);
  if(want&&!started){started=true;play()}},300);
}
const soundClick=$('.snd').onclick;$('.snd').onclick=e=>{soundClick.call($('.snd'),{target:$('.snd')});ambience();try{localStorage.setItem('portfolio-sound',on?'on':'off')}catch(x){}};
/* Sound is on by default. Browsers only allow sound after the visitor has clicked, tapped or pressed a key,
   so it starts at that first moment. Someone who switches it off stays off on their next visit. */
{let off=false;try{off=localStorage.getItem('portfolio-sound')=='off'}catch(x){}
 if(!off){const first=e=>{
   if(e.type=='keydown'&&!['Enter',' '].includes(e.key))return;
   removeEventListener('click',first,true);removeEventListener('keydown',first,true);
   /* a press on a sound button does its own job */
   if(on||e.target.closest?.('.snd,.soundkey,.soundtip'))return;
   const clunk=sfx.lock;sfx.lock=()=>{};$('.snd').onclick();sfx.lock=clunk;
   /* started by us, not asked for: an iPhone on silent stays silent */
   if(navigator.audioSession)navigator.audioSession.type='auto'};
  addEventListener('click',first,true);addEventListener('keydown',first,true)}}
$$('[data-w]').forEach(b=>b.addEventListener('click',ambience));document.addEventListener('visibilitychange',ambience);

if(!new URLSearchParams(location.search).get('world'))world('trail');else road();


/* ---------- the menu: shows where you are, stays on top, no sticking ---------- */
const dockLinks=$$('.dock2 a'),dockMap=[['#top','#top'],['#journey','#journey'],['#work','#work'],['#skills','#work'],['#stack','#stack'],['#me','#me'],['#contact','#contact']];
function whereAmI(){let at='#top';for(const [sec,link] of dockMap){const s=$(sec);if(s&&s.getClientRects().length&&s.getBoundingClientRect().top<innerHeight*.5)at=link}
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)at='#contact';
 dockLinks.forEach(a=>{const on_=a.getAttribute('href')==at;on_?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')})}
addEventListener('scroll',whereAmI,{passive:true});addEventListener('resize',whereAmI);

/* ---------- road cards lean like the photo at the top ---------- */
$$('.roadcard').forEach(c=>tilt(c,6,'scratch'));

/* ---------- signpost: one pole, boards fixed to it, a whole mound under it ---------- */
removeEventListener('scroll',signs);signs=()=>{};
const sp=$('#post');
const signpostMarkup=()=>`<i class="pole2" aria-hidden="true"></i>${skills.map((s,i)=>`<button aria-pressed="false" style="--i:${i}"><img src="assets/plank${i+1}.webp" alt=""><span>${s[0]}</span></button>`).join('')}<svg class="mound2" viewBox="0 0 240 70" aria-hidden="true"><ellipse cx="120" cy="61" rx="112" ry="8" fill="#16223a22"/><path d="M16 61C32 32 72 20 120 20s88 12 104 41q-104 9-208 0Z" fill="#6f9f4e"/><path d="M46 60c12-20 40-30 74-30s62 10 74 30q-74 6-148 0Z" fill="#86b65c"/><g stroke="#4f7f38" stroke-width="3" fill="none" stroke-linecap="round"><path d="M52 44l-4-12M56 43l2-13M60 44l7-10M176 40l-5-12M180 40l1-14M184 41l7-10M92 28l-3-9M96 28l3-10"/></g><g fill="#fff"><circle cx="76" cy="46" r="3"/><circle cx="158" cy="50" r="3"/></g><circle cx="140" cy="38" r="3" fill="#ff8cc6"/><ellipse cx="190" cy="55" rx="14" ry="8" fill="#a9a59c"/></svg>`;
if(USE_FOLDERS){sp.className='sp folders';
 sp.innerHTML=skills.map((s,i)=>`<button type="button" aria-pressed="false" aria-label="${s[0]}" style="--i:${i}"><img loading="lazy" src="assets/folders/folder${i}-4.webp?v=8" width="389" height="430" alt="" draggable="false"></button>`).join('')}
else{sp.className='sp';sp.innerHTML=signpostMarkup()}
const boards=$$('#post button');
/* folders (desktop): the cover swings open a little and the papers rise, on hover and on the chosen one */
if(USE_FOLDERS){const FR=12,ease=x=>1-(1-x)*(1-x),frames=[];
 boards.forEach((b,i)=>{const im=b.querySelector('img');b._c=0;b._hover=false;
  const draw=()=>{const f=Math.round(ease(b._c)*FR),src=f?`assets/folders/folder${i}-o${f}.webp?v=8`:`assets/folders/folder${i}-4.webp?v=8`;if(b._src!==src){b._src=src;im.src=src}};
  b._run=()=>{if(b._raf)return;/* the opening frames are fetched only for a folder that is actually opened */if(!still&&!b._ready&&(b._hover||b.getAttribute('aria-pressed')=='true')){b._load();return}let was=performance.now();const step=now=>{const dt=Math.min(50,Math.max(0,(now||was)-was));was=now||was;const goal=(b._hover||b.getAttribute('aria-pressed')=='true')?1:0;b._c=still?goal:b._c+Math.sign(goal-b._c)*Math.min(Math.abs(goal-b._c),dt/260);draw();b._raf=b._c!==goal?requestAnimationFrame(step):0};b._raf=requestAnimationFrame(step)};
  b.addEventListener('pointerenter',e=>{if(e.pointerType=='touch'||!b.classList.contains('up'))return;b._hover=true;b._run()});
  b.addEventListener('pointerleave',()=>{b._hover=false;b._run()})});
 const seenSp=new Promise(r=>new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();r()},{threshold:.1}).observe(sp));
 boards.forEach((b,i)=>{b._load=()=>b._p||(b._p=seenSp.then(()=>Promise.all(Array.from({length:FR},(_,k)=>{const f=new Image();f.src=`assets/folders/folder${i}-o${k+1}.webp?v=8`;frames.push(f);return f.decode().catch(()=>{})}))).then(()=>{b._ready=true;b._run()}))})}
boards.forEach((b,i)=>{b.onclick=()=>sign(i);
 b.onpointerenter=()=>{if(!b.classList.contains('up'))return;sign(i);if(USE_FOLDERS||still)return;knock(i);b.animate([{rotate:'0deg'},{rotate:'-2.2deg'},{rotate:'1.5deg'},{rotate:'-.7deg'},{rotate:'0deg'}],{duration:640,easing:'ease-out'})}});
new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();boards.forEach((b,i)=>setTimeout(()=>{b.classList.add('up');trail()&&knock(i);
  /* desktop: once, as each folder arrives, it sways on its pin (the cover does not open) */
  if(!still&&trail()&&innerWidth>760)setTimeout(()=>{b.animate([{transform:'rotate(0deg)'},{transform:'rotate(.55deg)',offset:.25},{transform:'rotate(-.32deg)',offset:.55},{transform:'rotate(.12deg)',offset:.8},{transform:'rotate(0deg)'}],{duration:2200,easing:'ease-in-out'})},500)},still?0:i*240))},{threshold:.35}).observe(sp);
signAt=-1;sign(0);

/* ---------- tools: a 3D bookcase on the left, the open book on the right ---------- */
const books=['#a8362a','#a65a24','#2f4a9e','#2b2f3a','#1d6b57','#5d3a8c','#7c2238','#b86e12'];
/* draft notes for each tool: general practice, to be checked by the owner */
const more=[
 ['My daily tool for designing, handoff and early brainstorming.','Wireframes, UI, components and prototypes','Wireframes and layout ideas start here, before the real UI.'],
 ['Where my ideas become working products.','Working prototypes, tools, plugins, software and SaaS apps','Ask for a plan before asking for code.'],
 ['The first step, before I design anything.','Research summaries, directions and a clear picture of a space','Give it the context a new teammate would need.'],
 ['Before the build. I test ideas on free tools first. Codex, Figma Make, Perplexity, Midjourney and Meshy AI join in as needed.','Early tests, first versions','Find problems early, while they are cheap to fix.'],
 ['Research and words, and a lot of everyday help.','Discussion guides, themes and microcopy','Ask for three options, then write my own.'],
 ['The first test, before I build anything.','Prompt tests, early prototypes and first versions of a feature','Save the prompts that broke it.'],
 ['The link between my design files and my code.','Design-to-code work where Claude Code gets the context it needs','Start with read-only access.'],
 ['Where I make 3D for my designs. I used Maya in my earlier years, and it is Blender now.','3D mockups, icons and hero scenes','Check the shape before the details.']
];
$('#stack .trail-only .wrap').innerHTML=`<h2>Tools on my shelf</h2><p class="lead">Each book is a tool I work with. Pull one off the shelf to see how I use it.</p>
<div class="library">
 <div class="casewrap"><canvas id="shelfcanvas" aria-label="A wooden bookcase with one hardcover book for each tool, and small toy figures"></canvas>
  <div class="chips" role="group" aria-label="Tools">${kit.map((k,i)=>`<button data-i="${i}" aria-pressed="false">${k[0]}</button>`).join('')}</div></div>
 <div class="tome" id="tome">
  <div class="spread" id="spread"><div class="pg lft" id="bleft" aria-live="polite"></div><div class="pg rgt" id="bright" aria-live="polite"></div></div>
  <i class="ribbon" aria-hidden="true"></i>
  <div class="pager"><button class="turn prev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>Previous</button><span id="pageno"></span><button class="turn next">Next<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg></button></div>
 </div>
</div>`;
const leftOf=i=>`<header>${ico(kit[i][0])}<div><h3>${kit[i][0]}</h3><p>${kit[i][1]}</p></div></header><h4>Why I reach for it</h4>${bullets(kit[i][2])}<h4>Where it sits in my work</h4><p class="line1">${more[i][0]}</p>`;
const rightOf=i=>`<h4>How I use it</h4>${bullets(kit[i][3])}<h4>What I make with it</h4><p class="line1">${more[i][1]}</p><h4>One habit</h4><p class="line1">${more[i][2]}</p><p class="tip">${kit[i][4]}</p>`;
window.bookAt=0;let book=-1;
function readBook(i){i=(i+kit.length)%kit.length;if(i==book)return;const old=book,back=i<old;book=window.bookAt=i;
 $$('.chips button').forEach((b,n)=>b.setAttribute('aria-pressed',n==i));
 $('#tome').style.setProperty('--c',books[i]);$('#pageno').textContent=`Book ${i+1} of ${kit.length}`;
 document.dispatchEvent(new CustomEvent('book-show',{detail:i}));
 const L=$('#bleft'),R=$('#bright'),spread=$('#spread');
 spread.querySelectorAll('.leaf').forEach(x=>x.remove());
 if(old<0||still||innerWidth<=900){L.innerHTML=leftOf(i);R.innerHTML=rightOf(i);
  if(old>=0&&!still)spread.animate([{opacity:0,transform:`translateX(${back?-26:26}px)`},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});return}
 /* a real leaf: it carries the old page on one face and the new page on the other */
 const leaf=el(`<div class="leaf ${back?'back':'fwd'}" aria-hidden="true"><div class="side front pg ${back?'lft':'rgt'}">${back?leftOf(old):rightOf(old)}</div><div class="side rear pg ${back?'rgt':'lft'}">${back?rightOf(i):leftOf(i)}</div></div>`);
 (back?L:R).innerHTML=back?leftOf(i):rightOf(i);
 spread.append(leaf);
 leaf.animate([{transform:'rotateY(0deg)'},{transform:`rotateY(${back?180:-180}deg)`}],{duration:900,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'}).onfinish=()=>{(back?R:L).innerHTML=back?rightOf(i):leftOf(i);leaf.remove()};
 swish(.035,800,2000,.4,0);swish(.02,1900,700,.3,.45)}
$$('.chips button').forEach(b=>b.onclick=()=>{readBook(+b.dataset.i);knock(1)});
$('.turn.prev').onclick=()=>readBook(book-1);$('.turn.next').onclick=()=>readBook(book+1);
document.addEventListener('book-pick',e=>{readBook(e.detail);knock(1)});
readBook(0);

/* ---------- clothes line: real turning, and the whole wire moves together ---------- */
/* the line is a loop: the same photos are hung several times over, and the scroll wraps round. Works for any number of photos */
const PHOTOS=trips.length,SETS=Math.max(3,Math.ceil(Math.max(screen.width,innerWidth)/(PHOTOS*170))+2);
$('#line').innerHTML=Array.from({length:SETS*PHOTOS},(_,n)=>{const i=n%PHOTOS,real=n>=PHOTOS&&n<PHOTOS*2;const [f,name,note,wide,pos,place,title]=trips[i];return `<button class="snap${wide?' wide':''}" aria-pressed="false" ${real?`aria-label="${title}, ${place}. ${note} Tap to turn it over"`:'aria-hidden="true" tabindex="-1"'}><span class="peg" aria-hidden="true"></span><span class="flip"><span class="face a"><img loading="lazy" draggable="false" src="img/offclock/${f}.webp" style="object-position:${pos}" alt=""><b>${title}</b><em>${name}</em></span><span class="face z"><b>${place}</b><span>${note}</span></span></span></button>`}).join('');
/* ---------- hanging photos: each is a small pendulum, and the wire passes a little of each move along ---------- */
const cards=$$('.snap').map((node,i)=>({node,rest:[-3,2,-1.5,2.5,-2][i%PHOTOS%5],a:0,v:0,y:0,vy:0,push:0,lift:0}));
const nudge=(i,k)=>{cards[i].v+=k};
/* the line moves with transforms, so it glides between pixels: fx is the sideways remainder, sy the rise and dip along the wire */
const glide={fx:0,sy:()=>0};
cards.forEach((c,i)=>{const n=c.node;
 n.addEventListener('pointerenter',e=>{const r=n.getBoundingClientRect(),side=(e.clientX-r.left)/r.width-.5;c.lift=-8;nudge(i,side<0?-18:18);if(trail())flick()});
 n.addEventListener('pointermove',e=>{const r=n.getBoundingClientRect();c.push=Math.max(-.5,Math.min(.5,(e.clientX-r.left)/r.width-.5))*-5;c.v+=Math.max(-14,Math.min(14,e.movementX||0))*-.55});
 n.addEventListener('pointerleave',()=>{c.lift=0;c.push=0});
 n.onclick=()=>{const on=n.getAttribute('aria-pressed')!='true';cards.forEach((o,k)=>{if(k%PHOTOS==i%PHOTOS)o.node.setAttribute('aria-pressed',on)});sfx.paper();nudge(i,10);c.vy+=40}});
if(!still){let before=0;const vis=seenBox(cards[0]&&cards[0].node.parentElement);(function swing(ms){requestAnimationFrame(swing);const dt=Math.min(.033,(ms-before)/1000||.016);before=ms;if(!trail()||!vis.v)return;const t=ms/1000;
 cards.forEach((c,i)=>{const near=[cards[i-1],cards[i+1]].filter(Boolean);
  /* gravity pulls to the rest angle, air slows it, the shared wire tugs it toward its neighbours */
  let aa=-26*(c.a-c.push)-2.6*c.v,ay=-90*(c.y-c.lift)-11*c.vy;
  near.forEach(o=>{aa+=4.5*(o.v-c.v)+5*(o.a-c.a);ay+=7*((o.y-o.lift*.8)-(c.y-c.lift*.8))});
  c.v+=aa*dt;c.a=Math.max(-7,Math.min(7,c.a+c.v*dt));c.vy+=ay*dt;c.y+=c.vy*dt;
  c.node.style.rotate=(c.rest+c.a+Math.sin(t*1.05+i*.9)*.35)+'deg';c.node.style.translate=`${glide.fx.toFixed(2)}px ${(c.y+glide.sy(i)).toFixed(2)}px`})})(0)}
else cards.forEach(c=>c.node.style.rotate=c.rest+'deg');

$('#pocket').innerHTML=[['On the road','Bike trips make me happy. New roads, slow tea stops, and a lighter head on the way back.'],['On the screen','Movies, anime, TV shows and video games. This is how I unwind after work.'],['Chef mode','Cooking is my other craft. I usually check a recipe, add a few twists, and it turns into a good meal.'],['On repeat','Old classic rock keeps me company. Some songs are older than me, and I still play them on repeat.'],['Making things','I build plugins, tools and games, and AI products like FitOS. Seeing someone use them is the best part.']].map(x=>`<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('');
$$('#pocket>div').forEach(d=>tilt(d,9,'paper'));

/* ---------- footer: the postcard first, the camp closes the page ---------- */
const camp=$('.camp'),form=$('#postcard');
const writing=el(`<div class="writing"><h2>Send me a postcard</h2><p class="lead">Write a line and post it right here.</p><div class="cardwrap" id="cardwrap"></div></div>`);
form.querySelector('.stampbox').outerHTML=`<span class="stampbox" aria-hidden="true"><svg viewBox="0 0 80 96"><rect width="80" height="96" fill="#bfe0ff"/><circle cx="62" cy="20" r="9" fill="#ffd23f"/><path d="M0 70h80v26H0Z" fill="#6f9f4e"/><g fill="#fff3dc" stroke="#7a4a2a" stroke-width="1"><path d="M8 66h64v8H8zM14 48h52v18H14z"/><path d="M26 40h28v8H26z"/><path d="M32 40c0-14 16-14 16 0Z"/><path d="M15 48c0-8 11-8 11 0ZM54 48c0-8 11-8 11 0Z"/></g><path d="M40 29v-8m0 0 6 2-6 2" stroke="#d4202c" stroke-width="1.4" fill="#d4202c"/><g stroke="#7a4a2a" stroke-width="2"><path d="M20 66V52M27 66V52M34 66V52M40 66V52M46 66V52M53 66V52M60 66V52"/></g><g fill="#ff8cc6"><circle cx="9" cy="76" r="6"/><circle cx="71" cy="76" r="6"/></g><path d="M6 80h68" stroke="#4f7f38" stroke-width="3"/></svg><b>BENGALURU</b></span>`;
writing.querySelector('#cardwrap').append(form);
const scene=el(`<div class="campsite" id="campsite">
 <canvas id="campcanvas" aria-label="A 3D camp beside a lake with a tent, a campfire and a Thunderbird motorcycle. Drag the sky to change the time. Click things to wake them."></canvas>
 <div class="camphead"><h3>Stay a while at my camp</h3><p>Drag the sky. Click the fire, the trees, the water, the sky.</p></div>
 <p class="found" id="found" aria-live="polite">Found 0 of 6</p>
 <p class="hint" id="camphint" aria-live="polite">Try the fire</p>
 <div class="campbtns"><label class="clock"><span id="clocktext">6:15 pm</span><input type="range" id="hour" min="6" max="29" step="0.05" value="18.25" aria-label="Time of day"></label>
  <button data-do="fire">Stoke the fire</button><button data-do="stone">Throw a stone</button><button data-do="guitar">Play guitar</button><button data-do="bike">Start the bike</button><button data-do="star">Wish on a star</button><button data-do="season" id="season">Season: Clear</button></div>
 <p class="bye">Until the next idea. <a href="#top">Back to the top</a></p>
 <p class="copyright">© 2026 Abhishek Bhowmick · Made with <span aria-hidden="true">❤</span><span class="sr">love</span></p>
</div>`);
camp.replaceChildren(writing,scene);
/* a small nudge that the camp has sound: the words show for a few seconds, then it shrinks to the speaker.
   the waves ripple each time the camp comes into view; it goes away once sound is on */
{const snd=$('.snd'),tip=el('<button type="button" class="soundtip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/><path class="w1" d="M15.6 9.2a4 4 0 0 1 0 5.6"/><path class="w2" d="M18.3 6.8a7.6 7.6 0 0 1 0 10.4"/></svg><span>Turn sound on</span></button>'),
 sync=()=>tip.hidden=snd.getAttribute('aria-pressed')=='true';
 scene.append(tip);tip.onclick=()=>snd.click();new MutationObserver(sync).observe(snd,{attributes:true});sync();
 /* keep the folded speaker centred under the Easter egg, wherever each screen size puts the egg (13 = half the speaker) */
 const line=()=>{const egg=scene.querySelector('.egg'),host=tip.offsetParent;if(!egg||!host)return;const r=egg.getBoundingClientRect();if(r.width)tip.style.right=host.getBoundingClientRect().right-r.left-r.width/2-13+'px'};
 new ResizeObserver(line).observe(scene);addEventListener('resize',line);addEventListener('load',line);
 let fold=0;new IntersectionObserver(([e])=>{line();tip.classList.toggle('ping',e.isIntersecting);
  if(e.isIntersecting&&!fold&&!tip.hidden)fold=setTimeout(()=>tip.classList.add('small'),5000)},{threshold:.4}).observe(scene)}
tilt($('#cardwrap'),4,'paper');

/* soft sounds made for the camp */
const sweep=(from,to,d,v,when=0,type='sine')=>tone(from,d,v,to,type,when);
const chirp=when=>{const f=2600+Math.random()*1200;for(let i=0;i<3;i++){sweep(f,f*1.5,.055,.035,when+i*.09);sweep(f*1.5,f*.9,.045,.02,when+i*.09+.05)}};
const campFound=new Set(),campSays={fire:'The fire is roaring',firerain:'It hisses and smokes in the rain',firesnow:'Warm patch in the snow',bike:'Thunderbird is awake',star:'A shooting star. Make a wish',tent:'Lantern on in the tent',tree:'The birds took off',treerain:'Drops shaken off the leaves',treesnow:'Snow tumbles off the branches',lake:'Ripples on the lake',plop:['Plop. Straight to the bottom','Sank like my Friday energy','That stone chose to swim','No bounce. The fish say hi'],skip3:['Nice throw. Three skips','That was cool','Smooth. Three hops'],skip5:['Five skips. Show off','Wow, five hops','Lake champion right there']};
document.addEventListener('camp-hit',e=>{const k=e.detail,base=k.startsWith('tree')?'tree':/^(plop|skip|ice)/.test(k)?'lake':k;campFound.add(base.startsWith('fire')?'fire':base);$('#found').textContent=campFound.size<6?`Found ${campFound.size} of 6`:'Found all 6. You camp like a local';const said=campSays[k];$('#camphint').textContent=Array.isArray(said)?said[Math.floor(Math.random()*said.length)]:said;
 if(k.startsWith('fire')){hiss(.9,.1,250,1100,'lowpass');for(let i=0;i<22;i++){const f=1400+Math.random()*3600;hiss(.008+Math.random()*.02,.04+Math.random()*.13,f,f*.5,'bandpass',.08+Math.random()*1.2,4)}if(k=='firerain')hiss(1.4,.09,7000,2500,'highpass',.1)}
 if(k=='bike'&&!window.bikeSound()){for(let i=0;i<7;i++){tone(130+i*4,.05,.07,90,'square',i*.075);hiss(.04,.06,900,500,'bandpass',i*.075)}let w=.56;for(let i=0;i<19;i++){const big=i<3?1.25:1;tone(78,.15,.34*big,34,'sine',w);tone(52,.12,.2*big,30,'sawtooth',w);hiss(.09,.17*big,420,90,'lowpass',w);hiss(.008,.035,4200,3000,'bandpass',w+.045,6);w+=i<3?.13:i<6?.17:(i%2?.15:.2)}}
 if(k=='star')[1568,2093,2637,3136].forEach((f,i)=>sweep(f,f*.99,1.1-i*.15,.018,i*.09));
 if(k=='tent'){/* a light switch: higher click for on, lower for off */const lamp=window.tentLamp=!window.tentLamp;hiss(.012,.5,lamp?3800:2600,lamp?3000:1800,'bandpass',0,5);tone(lamp?1500:900,.025,.1,lamp?1100:600,'square');hiss(.02,.3,lamp?2200:1500,900,'bandpass',.045,4)}
 if(k=='tree')for(let i=0;i<4;i++)chirp(i*.22+Math.random()*.08);
 if(k=='treesnow'){hiss(.5,.14,1400,300,'lowpass',.05);hiss(.18,.12,500,150,'lowpass',.5);chirp(.2)}
 if(k=='treerain')for(let i=0;i<26;i++){const f=900+Math.random()*1500;sweep(f,f*1.7,.035,.016,Math.random()*1.1)}
 if(/^(lake|plop|skip)/.test(k)){tone(240,.16,.22,70,'sine');hiss(.07,.22,1200,300,'lowpass');hiss(.45,.09,2600,700,'bandpass',.03);for(let i=0;i<7;i++){const w=.18+Math.random()*.5,f=700+Math.random()*900;tone(f,.04,.02,f*1.8,'sine',w)}}});
$$('.campbtns button').forEach(b=>b.onclick=()=>document.dispatchEvent(new CustomEvent('camp-do',{detail:b.dataset.do})));
/* rain that you can hear while it is raining */
let rainGain=null;
setInterval(()=>{if(!ac)return;const want=on&&trail()&&!document.hidden&&window.campRain&&$('#campsite').getBoundingClientRect().top<innerHeight;
 if(!rainGain){if(!want)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=noiseBuf;s.loop=true;f.type='highpass';f.frequency.value=2400;rainGain=ac.createGain();rainGain.gain.value=0;s.connect(f).connect(rainGain).connect(master);s.start()}
 rainGain.gain.setTargetAtTime(want?(performance.now()<(window.thunderUntil||0)?.018:.05):0,ac.currentTime,.4)},400);

whereAmI();

/* ---------- board 13 ---------- */
/* the road: line and rider move together, starting once the map is more than half in view */
removeEventListener('scroll',road);removeEventListener('resize',road);
road=function(){const box=$('#road'),r=box.getBoundingClientRect();if(!r.height)return;
 const svg=box.querySelector('svg').getBoundingClientRect(),len=ride.getTotalLength();
 const p=still?1:Math.min(1,Math.max(0,(innerHeight*(innerWidth<=760?.65:.62)-r.top)/r.height)),tip=p*r.height;
 const along=u=>{let a=0,b=len;for(let k=0;k<22;k++){const m=(a+b)/2;ride.getPointAtLength(m).y<u?a=m:b=m}return a};
 const stops=$$('.stop'),ys=stops.map(s=>s.offsetTop+18);
 stops.forEach((s,i)=>{let dot=s._dot;if(!dot){dot=s._dot=document.createElement('i');dot.className='rdot';dot.setAttribute('aria-hidden','true');box.append(dot)}
  const pt=ride.getPointAtLength(along(ys[i]/r.height*1000));dot.style.left=(svg.left-r.left+pt.x/120*svg.width)+'px';dot.style.top=ys[i]+'px';
  const lit=still||tip>=ys[i]||i==0;if(lit&&i&&!dot.classList.contains('on'))tone(660,.09,.03,990);dot.classList.toggle('on',lit);s.classList.toggle('on',lit)});
 ride.style.strokeDasharray=len;ride.style.strokeDashoffset=len-(p>=1?len:along(p*1000));
 let at=0;for(let i=0;i<ys.length-1;i++)if(tip>ys[i])at=i+Math.min(1,(tip-ys[i])/(ys[i+1]-ys[i]));window.rideAt=at};
addEventListener('scroll',road,{passive:true});addEventListener('resize',road);road();
$('#pocket').lastElementChild.querySelector('p').textContent='I build plugins, tools, games, apps, websites and other software. Seeing someone use them is the best part.';

/* ---------- camp: the day drifts by itself until you take the slider ---------- */
(()=>{const hour=$('#hour'),camp=$('#campsite'),canvas=$('#campcanvas');let seen=false,mine=false,started=false,last=0,x=null;
 const take=()=>mine=true;
 ['pointerdown','input','keydown'].forEach(n=>hour.addEventListener(n,take));
 canvas.addEventListener('pointerdown',e=>x=e.clientX);addEventListener('pointerup',()=>x=null);
 canvas.addEventListener('pointermove',e=>{if(x!=null&&Math.abs(e.clientX-x)>8)take()});
 document.addEventListener('camp-hit',e=>{if(e.detail=='star')take()});
 new IntersectionObserver(es=>{seen=es[0].intersectionRatio>=.4;if(seen&&!started&&!mine){started=true;hour.value=6}},{threshold:[0,.4,.8]}).observe(camp);
 const tick=now=>{const dt=Math.min(.1,(now-last)/1000);last=now;if(seen&&started&&!mine&&!still&&!document.hidden){let h=+hour.dataset.t||6;if(Math.abs(h-hour.value)>.2)h=+hour.value;h+=dt*.2;if(h>=29)h=6;hour.dataset.t=h;hour.value=h}requestAnimationFrame(tick)};requestAnimationFrame(tick)})();

/* ---------- the fire you can hear: a low roar and uneven crackles, hissing in rain ---------- */
let roar=null;
setInterval(()=>{if(!ac)return;const p=window.firePower||0,r=$('#campsite').getBoundingClientRect(),want=on&&trail()&&!document.hidden&&r.top<innerHeight*.7&&r.bottom>0;
 if(!roar){if(!want)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=noiseBuf;s.loop=true;f.type='lowpass';f.frequency.value=320;roar=ac.createGain();roar.gain.value=0;s.connect(f).connect(roar).connect(master);s.start()}
 roar.gain.setTargetAtTime(want?.02+p*.05:0,ac.currentTime,.3);if(!want)return;
 for(let i=0;i<3;i++)if(Math.random()<p*.3){const f=1500+Math.random()*3800;hiss(.006+Math.random()*.018,.025+Math.random()*.09,f,f*.6,'bandpass',Math.random()*.09,4)}
 if(Math.random()<p*.05){hiss(.05,.14,900,180,'lowpass');tone(150,.05,.05,60,'triangle')}
 if(window.campRain&&Math.random()<.12)hiss(.2,.035,6500,3500,'highpass')},100);

/* ---------- phone round ---------- */
const phone=matchMedia('(max-width:760px)');
const clampTo=(v,m)=>Math.max(-m,Math.min(m,v));

/* which way: four wooden crates (rendered in Blender) that rock a little as you move the phone; tap one and a notebook slip opens */
/* the crate pictures are kept too: USE_FOLDERS=false brings the wooden boxes back */
const crateSrc=(i,k)=>USE_FOLDERS?`assets/folders/folder${i}-${k}.webp?v=8`:`assets/boxes/box${i}-${k}.webp`;
const ways=el(`<div class="ways"><div class="crates">${walls11.map((w,i)=>`<button class="crate" type="button" data-i="${i}" aria-haspopup="dialog" aria-label="${skills[i][0]}"><img src="${crateSrc(i,4)}" width="${USE_FOLDERS?389:411}" height="${USE_FOLDERS?430:309}" alt="" draggable="false"></button>`).join('')}</div></div>`);
$('#post').closest('.signs').after(ways);
{const slip=el(`<dialog class="slip" aria-label="Details"><button class="slipx" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="slipbody"></div></dialog>`),body=slip.querySelector('.slipbody');document.body.append(slip);
 const crates=[...ways.querySelectorAll('.crate')],imgs=crates.map(c=>c.querySelector('img'));
 /* phone: the clip sits on the slip itself, outside the scrolling part, so it can wrap the paper's edge */
 const edgeClip=()=>{const c=body.querySelector('.pclip'),f=body.querySelector('.pphoto');if(!c||!f)return;slip.append(c);let y=f.offsetHeight*.4;for(let e=f;e&&e!==slip;e=e.offsetParent)y+=e.offsetTop;
  const put=()=>{c.style.top=y-24-body.scrollTop+'px';c.style.opacity=body.scrollTop>f.offsetHeight*.6?0:1};put();body.onscroll=put;f.querySelector('img')?.addEventListener('load',()=>{if(!c.isConnected)return;y=f.offsetHeight*.4;for(let e=f;e&&e!==slip;e=e.offsetParent)y+=e.offsetTop;put()})};
 const open=i=>{const w=walls11[i];body.innerHTML=USE_FOLDERS?`<div class="psheet">${sheetInner(w,i)}</div>`:`<h3>${skills[i][0]}</h3><p class="slipd">${w.d}</p><h4>${w.t}</h4>${bullets(w.n)}${w.a?`<a class="slipa" href="${w.a[0]}"${w.a[0].startsWith('http')?' target="_blank" rel="noopener"':''}>${w.a[1]}</a>`:''}`;slip.querySelectorAll(':scope>.pclip').forEach(c=>c.remove());if(USE_FOLDERS)addClips(body);slip.showModal();body.scrollTop=0;if(USE_FOLDERS)edgeClip();sfx.paper();knock(i)};
 /* the folders hang from a pin, so they swing a small, heavy sway like the desktop folders: when they first come into view, and again when the paper is put back */
 const swing=(c,dir=1)=>{if(still_)return;const r=parseFloat(getComputedStyle(c).rotate)||0,e='ease-in-out';c.getAnimations().forEach(a=>a.cancel());
  c.animate([{rotate:r+'deg',offset:0,easing:e},{rotate:r+.55*dir+'deg',offset:.25,easing:e},{rotate:r-.32*dir+'deg',offset:.55,easing:e},{rotate:r+.12*dir+'deg',offset:.8,easing:e},{rotate:r+'deg',offset:1}],{duration:2200})};
 new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();crates.forEach((c,i)=>setTimeout(()=>{swing(c,i%2?-1:1);sfx.paper&&sfx.paper()},250+i*170))},{threshold:.55}).observe(ways);
 let openI=-1;crates.forEach((c,i)=>c.onclick=()=>{openI=i;open(i)});
 /* the slip leaves as gently as it arrives */
 const shut=()=>{if(!slip.open||slip.classList.contains('bye'))return;sfx.paper();/* the paper goes back into its folder, and the folder moves a little */const done=()=>{slip.close();const c=crates[openI];if(c)swing(c,openI%2?-1:1)};if(still)return done();slip.classList.add('bye');setTimeout(()=>{slip.classList.remove('bye');done()},280)};
 slip.addEventListener('cancel',e=>{e.preventDefault();shut()});
 slip.querySelector('.slipx').onclick=shut;
 slip.addEventListener('click',e=>{if(e.target===slip)shut()});
 /* tilt: frames 0..8 are the crate turned from left to right */
 let frame=4,target=4,shown=-1,seen=false,idle=0;const FR=9,still_=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const show=k=>{if(USE_FOLDERS){/* one picture, turned by the browser, so the lean is perfectly smooth */if(Math.abs(k-shown)<.004)return;shown=k;imgs.forEach(im=>{im.style.transform=`perspective(900px) rotateY(${((k-4)*4).toFixed(2)}deg)`});return}k=Math.max(0,Math.min(FR-1,Math.round(k)));if(k==shown)return;shown=k;imgs.forEach((im,i)=>{im.src=crateSrc(i,k)})};
 const preload=()=>{if(!USE_FOLDERS)for(let k=0;k<FR;k++)for(let i=0;i<4;i++)new Image().src=crateSrc(i,k)};
 const aim=v=>{target=4+Math.max(-1.5,Math.min(1.5,v));idle=performance.now()};
 addEventListener('deviceorientation',e=>{if(e.gamma!=null)aim(Math.max(-1.5,Math.min(1.5,e.gamma/16)))},{passive:true});
 ways.addEventListener('pointermove',e=>{aim(((e.clientX/innerWidth)-.5)*3)},{passive:true});
  new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(seen){preload();loop()}}).observe(ways);
 const loop=()=>{if(!seen)return;const now=performance.now();if(!still_&&now-idle>900)target+=(4-target)*.04;frame+=(target-frame)*.1;show(frame);requestAnimationFrame(loop)};
 if(still_)show(4)}

/* shelf: on a phone the 3D book opens itself; these are its page buttons */
const canvas_=$('#shelfcanvas'),shelfBox=el('<div class="shelfstage"></div>');
canvas_.before(shelfBox);shelfBox.append(canvas_);
const bar=el(`<div class="readbar" hidden><button class="oprev" type="button" aria-label="Previous page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><span aria-live="polite"></span><button class="onext" type="button" aria-label="Next page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><button class="oclose" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>Close book</button></div>`);
const taphint=el('<button class="taphint">Tap the book to open it</button>');
shelfBox.append(taphint,bar);
const emit=(n,d)=>document.dispatchEvent(new CustomEvent(n,{detail:d}));
taphint.onclick=()=>emit('book-open');bar.querySelector('.oclose').onclick=()=>emit('book-close');
bar.querySelector('.oprev').onclick=()=>emit('book-step',-1);bar.querySelector('.onext').onclick=()=>emit('book-step',1);
document.addEventListener('reader-state',e=>{const d=e.detail;bar.hidden=!d.open;taphint.hidden=d.open;bar.querySelector('span').textContent=`${kit[d.i][0]}, page ${d.page+1} of 2`;canvas_.setAttribute('aria-label',d.open?`${kit[d.i][0]}. ${d.page?kit[d.i][3].join('. '):kit[d.i][2].join('. ')}`:'A wooden bookcase with a book for each tool')});

/* off the clock: a sagging rope, and photos that rustle against the wall as you scroll */
const rope=$('#line'),ropeSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');
ropeSvg.setAttribute('class','rope');ropeSvg.setAttribute('aria-hidden','true');ropeSvg.innerHTML='<path fill="none" stroke="#8a6a47" stroke-width="3.6" stroke-linecap="round"/>';rope.append(ropeSvg);
/* wide screens keep the one still rope, and the photos slide along it, rising and dipping with the sag */
const lineWrap=document.createElement('div');lineWrap.className='linewrap';rope.before(lineWrap);lineWrap.append(rope);
let spots=[];
glide.sy=i=>{if(phone.matches||!spots.length)return 0;const V=rope.clientWidth-28,x=rope.scrollLeft-glide.fx+14,t=(spots[i]-x-V/2)/(V*.4236);return Math.max(18,38-18*t*t)-38};
glide.paint=()=>cards.forEach((c,i)=>{c.node.style.translate=`${glide.fx.toFixed(2)}px ${(c.y+glide.sy(i)).toFixed(2)}px`});
function slide(){if(!still||phone.matches||!spots.length)return;cards.forEach((c,i)=>c.node.style.translate='0 '+glide.sy(i).toFixed(2)+'px')}
function drape(){if(!rope.clientWidth)return;ropeSvg.style.width='0';cards.forEach(c=>c.node.style.marginTop='0px');
 if(!phone.matches){cards.forEach(c=>c.node.style.marginTop='38px');ropeSvg.firstChild.setAttribute('d','');rope.style.minHeight=112+Math.max(...cards.map(c=>c.node.offsetHeight))+'px';spots=cards.map(c=>c.node.offsetLeft+c.node.offsetWidth/2);slide();return}
 rope.style.minHeight='';
 /* phones: the rope moves with the photos, one sag for every five, so there is no seam */
 const W=rope.scrollWidth,first=cards[0].node.offsetLeft,setW=cards[PHOTOS].node.offsetLeft-first;ropeSvg.style.width=W+'px';ropeSvg.setAttribute('viewBox',`0 0 ${W} 100`);
 const span=setW/Math.max(1,Math.round(PHOTOS/5)),start=first-42;let path='';
 for(let x=start-span*Math.ceil(start/span);x<W;x+=span)path+=`M${x} 14Q${x+span/2} 130 ${x+span} 14`;
 ropeSvg.firstChild.setAttribute('d',path);
 cards.forEach(c=>{const u=(((c.node.offsetLeft+c.node.offsetWidth/2-start)%span)+span)%span/span;c.node.style.marginTop=232*u*(1-u)+'px';c.rest=clampTo((1-2*u)*7,5)})}
addEventListener('resize',drape);new ResizeObserver(drape).observe(rope);drape();
if(!still){let lastY=scrollY,lastX=0,rustled=0,before=0,live=false;
 cards.forEach(c=>{c.b=0;c.bv=0});const vis=seenBox(rope);
 const stir=d=>{if(!phone.matches||!trail())return;const r=rope.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  const k=clampTo(d,60);cards.forEach((c,i)=>{c.bv+=k*(1.5+(i%3)*.5);c.v+=k*(i%2?-.28:.28)});
  if(Math.abs(k)>6&&performance.now()-rustled>220){rustled=performance.now();hiss(.09,.035,3200,1400,'bandpass')}};
 addEventListener('scroll',()=>{stir(scrollY-lastY);lastY=scrollY},{passive:true});
 rope.addEventListener('scroll',()=>{const d=rope.scrollLeft-lastX;lastX=rope.scrollLeft;if(Math.abs(d)>2&&Math.abs(d)<300)stir(d)},{passive:true});
 (function flutter(ms){requestAnimationFrame(flutter);const dt=Math.min(.033,(ms-before)/1000||.016);before=ms;if(!vis.v)return;
  if(!phone.matches){if(live){live=false;cards.forEach(c=>c.node.style.transform='')}return}live=true;
  cards.forEach(c=>{c.bv+=(-55*c.b-4.2*c.bv)*dt;c.b=clampTo(c.b+c.bv*dt,22);c.node.style.transform=`perspective(600px) rotateX(${c.b.toFixed(2)}deg)`})})(0)}

/* it drifts by itself and can be swiped or dragged without end; it waits while someone is looking */
{const vis=seenBox(rope),setW=()=>cards[PHOTOS].node.offsetLeft-cards[0].node.offsetLeft;
 let pos=-1,before=0,wait=0,over=false,drag=null,dragged=false;
 const wrap=()=>{const w=setW(),x=rope.scrollLeft;if(w<=0)return;const max=rope.scrollWidth-rope.clientWidth;
  if(x<w*.5){rope.scrollLeft=x+w;pos=rope.scrollLeft;if(drag)drag.from+=w}else if(x>max-w*.5){rope.scrollLeft=x-w;pos=rope.scrollLeft;if(drag)drag.from-=w}};
 const hold=()=>{wait=performance.now()+2500};
 rope.addEventListener('scroll',()=>{wrap();slide()},{passive:true});
 rope.addEventListener('wheel',hold,{passive:true});rope.addEventListener('touchstart',hold,{passive:true});rope.addEventListener('touchmove',hold,{passive:true});
 rope.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse')over=true});rope.addEventListener('pointerleave',()=>over=false);
 rope.addEventListener('pointerdown',e=>{dragged=false;hold();if(e.pointerType=='mouse'&&!e.button)drag={x:e.clientX,from:rope.scrollLeft}});
 addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>5)dragged=true;if(dragged){rope.scrollLeft=drag.from-dx;rope.classList.add('dragging')}});
 addEventListener('pointerup',()=>{if(drag){drag=null;hold();rope.classList.remove('dragging')}});
 rope.addEventListener('click',e=>{if(dragged){e.stopPropagation();e.preventDefault();dragged=false}},true);
 (function drift(ms){requestAnimationFrame(drift);const dt=Math.min(.05,(ms-before)/1000||.016);before=ms;
  const w=setW();if(!vis.v||w<=0)return;
  if(pos<0){rope.scrollLeft=w;pos=rope.scrollLeft;return}
  if(still||over||drag||ms<wait||rope.querySelector('[aria-pressed="true"]')||rope.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')){pos=rope.scrollLeft;glide.fx=0;return}
  if(Math.abs(rope.scrollLeft-pos)>3)pos=rope.scrollLeft;
  pos+=28*dt;rope.scrollLeft=pos;wrap();glide.fx=rope.scrollLeft-pos;if(!still)glide.paint()})(0)}

/* the last note under the line */
{const last=$('#pocket').lastElementChild;last.querySelector('h3').textContent='Always curious';last.querySelector('p').textContent='I like learning new things and trying them out. Some things I build just to satisfy my own curiosity.'}

/* road cards: a touch makes them swing and rustle, and each pops in when the rider reaches it */
$$('.roadcard').forEach((c,i)=>{c.addEventListener('pointerdown',()=>{const h=hung.find(x=>x.node==c);if(h)h.v+=(i%2?-2.2:2.2);sfx.card();if(!still)c.animate([{scale:1},{scale:.988},{scale:1}],{duration:320,easing:'ease-out'})});
 const stop=c.closest('.stop');let was=stop.classList.contains('on');new MutationObserver(()=>{const now_=stop.classList.contains('on');if(now_&&!was&&!still){c.animate([{scale:.975,translate:'0 8px'},{scale:1,translate:'0 0'}],{duration:480,easing:'ease-out'});const h=hung.find(x=>x.node==c);if(h)h.v+=1.4;if(trail())sfx.paper()}was=now_}).observe(stop,{attributes:true,attributeFilter:['class']})});

/* ---------- headings on a pinned note ---------- */
const tack=()=>el('<img class="tack" src="assets/pin-in.webp" alt="" aria-hidden="true">');
const tackUp=(node,cls)=>{const w=el(`<div class="tacked ${cls}"></div>`);node.before(w);w.append(node,tack());return w};
const noteHead=(h2,rest)=>{const w=tackUp(h2,'notehead'),paper=el('<div class="npaper"></div>');w.prepend(paper);paper.append(h2);hang(paper,rest,.8);return w};
const workNote=noteHead($('#work .trail-only h2'),-.7);
noteHead($('#skills .trail-only h2'),.6);

/* the line leaves the last card, travels down, and the pin goes in where it lands */
{const tail=el('<div class="railtail" aria-hidden="true"><svg><path class="bg"/><path class="fg"/><circle r="11"/></svg></div>');$('#road').after(tail);
 const [bg,fg]=tail.querySelectorAll('path'),knot=tail.querySelector('circle');let L=0,end=0,was=false,pinWait=0;
 const lay=()=>{const box=tail.getBoundingClientRect(),road_=$('#road svg').getBoundingClientRect(),n=workNote.getBoundingClientRect();if(!box.width||!n.width)return;
  const x=road_.left-box.left+58/120*road_.width,ex=n.left+n.width/2-box.left,ey=n.top-box.top+12;end=ey;
  const lean=road_.width/120*28/(road_.height/1000*150);const d=`M${x} 0C${x+lean*ey*.3} ${ey*.3} ${ex} ${ey*.45} ${ex} ${ey}`;bg.setAttribute('d',d);fg.setAttribute('d',d);L=fg.getTotalLength();fg.style.strokeDasharray=L;run()};
 const run=()=>{if(!L)return;const r=tail.getBoundingClientRect(),p=still?1:Math.max(0,Math.min(1,(innerHeight*(innerWidth<=760?.65:.62)-r.top)/end));
  fg.style.strokeDashoffset=L*(1-p);const at=fg.getPointAtLength(L*p);knot.setAttribute('cx',at.x);knot.setAttribute('cy',at.y);knot.classList.toggle('on',p>0);
  const done=p>=1;knot.style.opacity=done||p<=0?0:1;if(done)workNote.classList.add('laid','landed');else workNote.classList.remove('laid','landed');
  if(done&&!was){const h=hung.find(h=>h.node==workNote.firstElementChild);if(h&&!still)h.v+=1.8;if(trail())knock(1)}was=done};
 addEventListener('scroll',run,{passive:true});addEventListener('resize',lay);new ResizeObserver(lay).observe(document.body);lay()}

/* camp: every action gets a line, an egg keeps count */
const hunt=[['fire','Stoke the fire'],['bike','Start the bike'],['star','Wish on a star'],['tent','Light the tent lantern'],['tree','Shake a tree'],['lake','Throw a stone'],['guitar','Play the guitar']];
Object.assign(campSays,{
 fire:['The fire is roaring','Marshmallow time','Warm hands, clear head','Best seat in the camp'],
 firerain:['You can\u2019t stoke a fire in this rain','The sky says no','Wet wood. Nice try'],
 firesnow:['Warm patch in the snow','Chai would be perfect now','Toes are thankful'],
 bike:['Thunderbird is awake','Let\u2019s go for a ride','What\u2019s the plan?','Hear that thump?','Ladakh again?'],
 star:['Make a wish','Did you see that?','What did you wish for?','Blink and you miss it'],
 tent:['Lantern on in the tent','Cosy mode','Five more minutes of sleep','Who left the light on?'],
 tree:['The birds took off','Sorry, birds','That tree felt it'],treerain:['Free shower','Drops shaken off the leaves'],treesnow:['Snow down your neck','Tumbling off the branches'],
 guitar:['Campfire classics','One more song','That chord had feelings','Yes, those are real chords','Sounds like a real guitar, right?'],
 plop:['Plop. Straight to the bottom','Sank like my Friday energy','That stone chose to swim','No bounce. The fish say hi'],
 season0:['Clear skies again'],season1:['Don’t miss the rainbow'],season2:['Let it snow','Snow day']});
for(let n=1;n<=7;n++)campSays['skip'+n]=n<3?[`${n} skip${n>1?'s':''}. Warming up`,'A shy little hop']:n<5?[`Nice throw. ${n} skips`,'That was cool',`${n} hops, smooth`]:[`${n} skips! Show off`,`Wow, ${n} hops`,'Lake champion right there'];
{const camp_=$('#campsite'),hintEl=$('#camphint'),got=new Set();let wait=0,pro=false;
 const egg=el(`<div class="eggbox"><button class="egg" aria-expanded="false" aria-label="Easter eggs found"><i aria-hidden="true"></i><b>0/${hunt.length}</b></button><p class="eggnote" aria-live="polite"></p><ul class="egglist" hidden></ul></div>`);camp_.append(egg);
 const btn=egg.querySelector('.egg'),note=egg.querySelector('.eggnote'),listEl=egg.querySelector('.egglist');let noteWait=0;
 const fill=()=>listEl.innerHTML=hunt.map(([k,n])=>`<li class="${got.has(k)?'done':''}">${got.has(k)?n:'Not found yet'}</li>`).join('');fill();
 btn.onclick=()=>{listEl.hidden=!listEl.hidden;btn.setAttribute('aria-expanded',!listEl.hidden);note.classList.remove('show');sfx.paper()};
 const caption=t=>{hintEl.textContent=t;hintEl.classList.remove('gone');if(!still)hintEl.animate([{scale:.7},{scale:1.06},{scale:1}],{duration:320});clearTimeout(wait);wait=setTimeout(()=>hintEl.classList.add('gone'),2800)};
 document.addEventListener('camp-hit',e=>{const k=e.detail,base=/^(plop|skip|ice)/.test(k)?'lake':k.startsWith('tree')?'tree':k.startsWith('fire')?'fire':k;
  const said=campSays[k];if(said)caption(Array.isArray(said)?said[Math.floor(Math.random()*said.length)]:said);
  if(!hunt.some(h=>h[0]==base)||got.has(base))return;got.add(base);fill();btn.querySelector('b').textContent=`${got.size}/${hunt.length}`;
  if(!still)btn.animate([{rotate:'0deg',scale:1},{rotate:'-16deg',scale:1.25},{rotate:'13deg',scale:1.2},{rotate:'0deg',scale:1}],{duration:600});
  [880,1175,1568].forEach((f,i)=>tone(f,.14,.04,f,'sine',i*.08));
  note.textContent=`Found: ${hunt.find(h=>h[0]==base)[1]}`;note.classList.add('show');clearTimeout(noteWait);noteWait=setTimeout(()=>note.classList.remove('show'),2200);
  if(got.size==hunt.length&&!pro){pro=true;setTimeout(()=>{const p=el('<p class="campro">You camp like a pro</p>');camp_.append(p);setTimeout(()=>p.remove(),3600)},1300)}});
 $('#campcanvas').addEventListener('pointerdown',()=>{listEl.hidden=true;hintEl.classList.add('gone')});
 /* six little strums */
 const chords=[[196,247,294,392,494],[131,196,262,330,392],[147,220,294,370],[165,247,330,392,494],[110,220,262,330,440],[175,262,349,440]];
 const patterns=[[0,.3,.6,.9],[0,.45,.6,1.05,1.2],[0,.2,.4,.6,.8,1],[0,.5,1],[0,.15,.6,.75,1.2],[0,.35,.5,.85,1.35]];let last_=-1;
 document.addEventListener('camp-hit',e=>{if(e.detail!='guitar'||window.guitarSound())return;let n;do n=Math.floor(Math.random()*6);while(n==last_);last_=n;
  patterns[n].forEach((at,s)=>{const down=s%2==0,notes=down?chords[n]:[...chords[n]].reverse().slice(0,3);notes.forEach((f,i)=>{const w=at+i*.022;tone(f,.7,.06,f*.998,'triangle',w);tone(f*2,.25,.016,f*2,'sine',w)});hiss(.03,.04,3500,2200,'bandpass',at)})})}
 document.addEventListener('camp-skip',e=>{const f=620+e.detail*90;tone(f,.07,.09,f*1.5,'sine');hiss(.05,.08,3000,1500,'bandpass')});

/* ---------- the sound of the place: birds by day, frogs and crickets by night, rain and thunder ---------- */
(()=>{
 const camp=document.querySelector('#campsite'),hourEl=document.querySelector('#hour');if(!camp)return;
 let near=false;new IntersectionObserver(es=>near=es[0].isIntersecting,{threshold:.15}).observe(camp);
 let bus=null,rainGain=null;
 const setup=()=>{bus=ac.createGain();bus.gain.value=0;bus.connect(master);
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),l=ac.createBiquadFilter();s.buffer=noiseBuf;s.loop=true;f.type='highpass';f.frequency.value=500;l.type='lowpass';l.frequency.value=5200;rainGain=ac.createGain();rainGain.gain.value=0;s.connect(f);f.connect(l);l.connect(rainGain);rainGain.connect(bus);s.start()};
 const out=pan=>{const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));p.connect(bus);return p};
 const note=(to,at,d,f0,f1,v,type='sine')=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+d);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+d*.25);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g);g.connect(to);o.start(at);o.stop(at+d+.02)};
 const noise=(to,at,d,f0,f1,v,type='lowpass',swell=.1)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;s.loop=true;f.type=type;f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+d);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(v,at+d*swell);g.gain.exponentialRampToValueAtTime(.0001,at+d);s.connect(f);f.connect(g);g.connect(to);s.start(at,Math.random());s.stop(at+d+.05)};
 const R=(a,b)=>a+Math.random()*(b-a);
 /* four different birds */
 const birds=[
  (to,t)=>{const f=R(2600,3400);for(let i=0;i<3;i++)note(to,t+i*.13,.09,f,f*1.35,.035)},
  (to,t)=>{const f=R(3800,4600);for(let i=0;i<9;i++)note(to,t+i*.055,.045,f+(i%2)*500,f*.85+(i%2)*500,.02)},
  (to,t)=>{const f=R(1900,2300);note(to,t,.34,f,f*1.28,.04);note(to,t+.46,.42,f*1.18,f*.82,.035)},
  (to,t)=>{const f=R(3000,3600);for(let i=0;i<2;i++){note(to,t+i*.3,.07,f*1.4,f*.8,.035);note(to,t+i*.3+.09,.12,f*.9,f*1.1,.025)}}];
 const frog=(to,t)=>{const f=R(120,230),n=Math.random()<.5?2:1;for(let k=0;k<n;k++)for(let i=0;i<9;i++){const at=t+k*.34+i*.022;note(to,at,.024,f*R(2.6,2.9),f*2.2,.045,'triangle');note(to,at,.024,f,f*.9,.05,'sawtooth')}};
 const cricket=(to,t)=>{const f=R(4300,5100);for(let c=0;c<4;c++)for(let i=0;i<4;i++)note(to,t+c*.32+i*.034,.024,f,f*.99,.011)};
 let nextBird=0,nextFrog=0,nextCricket=0;
 setInterval(()=>{if(typeof ac=='undefined'||!ac)return;if(!bus)setup();
  const hear=on&&near&&!document.hidden,t=ac.currentTime,h=+hourEl.value,season=window.campSeason||0,night=h<18.8?0:h<28.3?1:.4;
  bus.gain.setTargetAtTime(hear?1:0,t,.5);rainGain.gain.setTargetAtTime(season==1?(night?.09:.05)*(performance.now()<(window.thunderUntil||0)?.4:1):0,t,.4);
  if(!hear)return;if(season==1){if(t>nextFrog){nextFrog=t+(night>=1?R(.2,.8):R(.9,2.4));frog(out(R(-.9,.9)),t+.05);if(Math.random()<(night>=1?.65:.25))frog(out(R(-.9,.9)),t+R(.15,.6))}return}if(season)return;
  if(night<1&&t>nextBird){nextBird=t+(h<11||h>28?R(1.2,3.4):R(4,9));birds[Math.floor(R(0,4))](out(R(-.9,.9)),t+.05);if(h<10&&Math.random()<.35)birds[Math.floor(R(0,4))](out(R(-.9,.9)),t+R(.4,.9))}
  if(night>=1){if(t>nextFrog){nextFrog=t+R(1.1,3.6);frog(out(R(-.8,.8)),t+.05)}if(t>nextCricket){nextCricket=t+R(.9,1.9);cricket(out(R(-1,1)),t+.05)}}
 },200);
 const hear=()=>typeof ac!='undefined'&&ac&&on&&near&&bus;
 /* thunder: further away means quieter and duller (a low-pass filter closes from ~6 kHz to ~400 Hz); timers are tracked so none are left behind */
 const thunderTimers=new Set(),thunderNodes=new Set();
 const stopThunder=()=>{thunderTimers.forEach(clearTimeout);thunderTimers.clear();thunderNodes.forEach(n=>{try{n.disconnect()}catch(e){}});thunderNodes.clear()};
 addEventListener('pagehide',stopThunder);
 document.addEventListener('camp-thunder',e=>{if(!hear())return;const {wait,pan}=e.detail,dist=e.detail.dist||600,nr=Math.max(0,Math.min(1,e.detail.near!=null?e.detail.near:.8)),
   vol=.25+.75*Math.pow(nr,1.2),cut=dist<500?6000:Math.max(380,6000*Math.pow(380/6000,Math.min(1,(dist-500)/1700))), /* 6000 Hz under 500 m, down to 380 Hz past ~2200 m */
   to=ac.createGain(),lp=ac.createBiquadFilter(),t=ac.currentTime+wait;
  lp.type='lowpass';lp.frequency.value=cut;lp.Q.value=.5;to.gain.value=vol;to.connect(lp);lp.connect(out(pan*.6));thunderNodes.add(to);thunderNodes.add(lp);
  const comp=ac.createDynamicsCompressor();comp.connect(to);
  /* the rain draws back while the thunder rolls */
  const id=setTimeout(()=>{thunderTimers.delete(id);window.thunderUntil=performance.now()+3200},wait*1000);thunderTimers.add(id);
  const clean=setTimeout(()=>{thunderTimers.delete(clean);[to,lp].forEach(n=>{thunderNodes.delete(n);try{n.disconnect()}catch(e){}})},(wait+9)*1000);thunderTimers.add(clean);
  const power=Math.max(.7,e.detail.power),roll=1+(1-nr)*.6; /* far thunder rolls longer */
  noise(comp,t,.5,6000,700,.9*power,'lowpass',.03);noise(comp,t+.05,R(2.8,4)*roll,1100,90,1.8*power,'lowpass',.05);noise(comp,t+R(.5,.9),2.2*roll,600,70,1.2*power,'lowpass',.25)});
 document.addEventListener('camp-fish',e=>{if(!hear())return;const to=out(R(-.6,.6)),t=ac.currentTime,up=e.detail=='up';noise(to,t,up?.16:.28,up?2400:1600,500,up?.035:.07,'lowpass');for(let i=0;i<(up?2:4);i++)note(to,t+R(.04,.3),.05,R(500,900),R(1000,1600),.012)});
})();
/* ---------- board 14 ---------- */
/* every pinned note: the pin stays in the wall, only the paper under it moves */
const lean={shot:-2.2,slip:1.5,sticky:-.6};
const pinAll=()=>$$('#postinfo>.pinned').forEach(p=>{const kind=p.classList.contains('shot')?'shot':p.classList.contains('sticky')?'sticky':'slip';tackUp(p,'w-'+kind);hang(p,lean[kind],kind=='sticky'?.6:.9)});
{const before_=sign;sign=function(i){const same=i==signAt;before_(i);if(!same)pinAll()};pinAll()}
/* the case notes rustle like the road cards do */
/* the two tall cards: still at rest (a constant nudge made their text shimmer); one soft swing when the pointer arrives */
$$('.qcards .qcard').forEach((s,i)=>{const at=i?1.7:.7;s.style.rotate=at+'deg';let run;
 s.addEventListener('pointerenter',ev=>{if(still||(run&&run.playState=='running'))return;const r=s.getBoundingClientRect(),d=ev.clientX<r.left+r.width/2?-1:1;
  run=s.animate([0,.45,-.2,.07,0].map(k=>({rotate:(at+k*d)+'deg',easing:'ease-in-out'})),{duration:1800})})});
$$('#prints .print .shot').forEach((s,i)=>{hang(s,i%2?2:0,.7);
 new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();if(still)return;s.animate([{scale:.975,translate:'0 8px'},{scale:1,translate:'0 0'}],{duration:480,easing:'ease-out'});const h=hung.find(h=>h.node==s);if(h)h.v+=i%2?-.8:.8},{threshold:.4}).observe(s)});
/* trees do not always give up birds */
campSays.treesnowonly=['Only the snow came down','A soft thump of snow','Nobody up there today'];
campSays.treedust=['Only a puff of dust','A few leaves came down','Nobody home up there'];
document.addEventListener('camp-hit',e=>{if(e.detail=='treedust')for(let i=0;i<7;i++)hiss(.12,.05,2600+Math.random()*2400,900,'bandpass',i*.07+Math.random()*.05)});
/* snow slumps off a branch: a soft rush, leaves ticking down, then small thuds on the ground */
document.addEventListener('camp-hit',e=>{if(e.detail!='treesnowonly')return;
 hiss(.55,.075,2600,700,'lowpass',0);hiss(.4,.045,1400,500,'bandpass',.12);
 for(let i=0;i<9;i++)hiss(.03+Math.random()*.03,.022+Math.random()*.02,3400+Math.random()*2200,1800,'bandpass',.1+i*.09+Math.random()*.07,3);
 for(let i=0;i<6;i++){const at=.55+i*.13+Math.random()*.1;hiss(.12,.1-i*.01,520,130,'lowpass',at);if(i<3)tone(95-i*9,.12,.05-i*.012,55,'sine',at)}});

/* beside the menu: a day and night switch, and sound on or off */
{const ic={sun:'<svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="M12 2v2.6M12 19.4V22M2 12h2.6M19.4 12H22M4.9 4.9l1.9 1.9M17.2 17.2l1.9 1.9M19.1 4.9l-1.9 1.9M6.8 17.2l-1.9 1.9" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
 moon:'<svg class="moon" viewBox="0 0 24 24"><path d="M20.5 14.6A8.8 8.8 0 0 1 9.4 3.5a8.8 8.8 0 1 0 11.1 11.1z" fill="currentColor"/><path d="M17 3.6l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="currentColor"/></svg>',
 spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/><path class="waves" d="M15.6 9.2a4 4 0 0 1 0 5.6M18.3 6.8a7.6 7.6 0 0 1 0 10.4"/><path class="cross" d="M15.8 9.6l5 4.8M20.8 9.6l-5 4.8"/></svg>'};
 const box=el(`<div class="dockctl"><button class="daynight" role="switch" aria-label="Dark mode"><span class="knob">${ic.sun}${ic.moon}</span></button><button class="soundkey" aria-label="Sound">${ic.spk}</button></div>`);
 document.body.append(box);
 const sw=box.querySelector('.daynight'),sk=box.querySelector('.soundkey'),snd=$('.snd'),dock=$('.dock2');
 const place=()=>{const r=dock.getBoundingClientRect();if(innerWidth>760){box.style.left=r.right+10+'px';box.style.right='auto';box.style.bottom=innerHeight-r.bottom+'px';box.style.height=r.height+'px'}else{box.style.left='auto';box.style.right='10px';box.style.height='';box.style.bottom=innerHeight-r.top+8+'px'}};
 const read=()=>{sw.setAttribute('aria-checked',!trail());const on_=snd.getAttribute('aria-pressed')=='true';sk.setAttribute('aria-pressed',on_);sk.title=on_?'Sound on':'Sound off';sw.title=trail()?'Switch to dark mode':'Switch to light mode';place()};
 sw.onclick=()=>$(`.bar [data-w="${trail()?'game':'trail'}"]`).click();
 sk.onclick=()=>snd.click();
 new MutationObserver(read).observe(document.documentElement,{attributes:true,attributeFilter:['data-world']});
 new MutationObserver(read).observe(snd,{attributes:true});
 new ResizeObserver(read).observe(dock);addEventListener('resize',read);addEventListener('load',read);read()}

/* the road: one dot rides the tip of the line from the very first stop, then hands over to the tail */
{const road_=$('#road'),dot=el('<i class="roadtip" aria-hidden="true"></i>');road_.append(dot);
 const move=()=>{const r=road_.getBoundingClientRect();if(!r.height)return;
  const svg=road_.querySelector('svg').getBoundingClientRect(),len=ride.getTotalLength(),p=still?1:Math.max(0,Math.min(1,(innerHeight*(innerWidth<=760?.65:.62)-r.top)/r.height));
  const first=road_.querySelector('.stop'),u=Math.max(p*1000,first?(first.offsetTop+18)/r.height*1000:0);
  let a=0,b=len;for(let k=0;k<22;k++){const m=(a+b)/2;ride.getPointAtLength(m).y<u?a=m:b=m}const pt=ride.getPointAtLength(a);
  dot.style.left=svg.left-r.left+pt.x/120*svg.width+'px';dot.style.top=pt.y/1000*r.height+'px';dot.style.opacity=p<1?1:0};
 addEventListener('scroll',move,{passive:true});addEventListener('resize',move);new ResizeObserver(move).observe(road_);move()}

/* tools: a closed book arrives on the right, its cover swings over, and the pages are there to read */
{const tome=$('#tome'),spread=$('#spread');let running=[];
 const floor=el('<i class="bookshadow" aria-hidden="true"></i>');spread.append(floor);
 const waits=!still&&innerWidth>900;if(waits)tome.classList.add('waiting');setTimeout(()=>kit.forEach(k=>window.logoImg&&window.logoImg(k[0]).catch(()=>{})),0); /* logoImg is set up further down, so ask on the next tick */
 /* until the shelf reaches the middle of the screen the book is not hidden: its closed cover sits on the table, and the opening starts from exactly that picture */
 if(waits)Promise.race([Promise.all([window.logoImg&&window.logoImg(kit[book][0]),document.fonts.ready]),new Promise(r=>setTimeout(r,600))]).catch(()=>{}).then(()=>{if(!tome.classList.contains('waiting')||spread.querySelector('.opener'))return;
  const op=el(`<div class="opener" aria-hidden="true"><canvas class="front"></canvas><div class="inside"><div class="pg lft">${leftOf(book)}</div></div></div>`);spread.append(op);spread.classList.add('shut','closed');
  const c=op.querySelector('canvas');c.width=op.offsetWidth*2;c.height=op.offsetHeight*2;window.coverArt(c.getContext('2d'),c.width,c.height,kit[book][0]);op.querySelector('.inside').style.visibility='hidden';tome.classList.add('previewed')});
 let turn=0;
  /* the cover is drawn only when its logo and fonts are ready, so nothing changes on it once it is seen */
  const open=()=>{const t=++turn,go=()=>{if(t===turn)start()};Promise.race([Promise.all([window.logoImg&&window.logoImg(kit[book][0]),document.fonts.ready]),new Promise(r=>setTimeout(r,300))]).then(go,go)};
  const start=()=>{const first=tome.classList.contains('waiting')&&!tome.classList.contains('previewed');tome.classList.remove('waiting','previewed');running.forEach(a=>a.cancel());running=[];spread.querySelectorAll('.opener,.leaf').forEach(x=>x.remove());spread.classList.remove('shut','closed');
  if(still||innerWidth<=900)return;
  const name=kit[book][0],op=el(`<div class="opener" aria-hidden="true"><canvas class="front"></canvas><div class="inside"><div class="pg lft">${leftOf(book)}</div></div></div>`);
  spread.append(op);spread.classList.add('shut','closed');
  {const c=op.querySelector('canvas');c.width=op.offsetWidth*2;c.height=op.offsetHeight*2;window.coverArt(c.getContext('2d'),c.width,c.height,name)}
  const cover=op.querySelector('canvas'),leaf=op.querySelector('.inside');
  /* first visit: a short fade in. Changing books: the new cover is simply there */
   const come=op.animate([{opacity:first?0:1},{opacity:1}],{duration:160,easing:'ease-out',fill:'backwards'});
  const lift=cover.animate([{transform:'perspective(1800px) rotateY(0deg)',filter:'brightness(1)'},{transform:'perspective(1800px) rotateY(-90deg)',filter:'brightness(.8)'}],{duration:380,delay:110,easing:'cubic-bezier(.45,0,.9,.6)',fill:'forwards'});
  const land=leaf.animate([{transform:'perspective(1800px) rotateY(90deg)',filter:'brightness(.8)'},{transform:'perspective(1800px) rotateY(0deg)',filter:'brightness(1)'}],{duration:420,delay:480,easing:'cubic-bezier(.15,.5,.35,1)',fill:'both'});
  lift.onfinish=()=>{cover.style.visibility='hidden'};
  leaf.style.visibility='hidden';setTimeout(()=>{leaf.style.visibility=''},495);
  setTimeout(()=>{if(op.isConnected)spread.classList.remove('closed')},110);
  running=[come,lift,land,floor.animate([{transform:'scaleX(.5)'},{transform:'none'}],{duration:420,delay:480,easing:'cubic-bezier(.15,.5,.35,1)',fill:'backwards'}),floor.animate([{opacity:first?0:1},{opacity:1}],{duration:160,easing:'ease-out'})];land.onfinish=()=>{spread.classList.remove('shut','closed');op.remove()};
  swish(.05,1200,600,.3,0);swish(.035,800,2000,.4,.2)};
 readBook=i=>{i=(i+kit.length)%kit.length;if(i==book)return;book=window.bookAt=i;
  $$('.chips button').forEach((b,n)=>b.setAttribute('aria-pressed',n==i));
  tome.style.setProperty('--c',books[i]);$('#pageno').textContent=`Book ${i+1} of ${kit.length}`;
  $('#bleft').innerHTML=leftOf(i);$('#bright').innerHTML=rightOf(i);
  document.dispatchEvent(new CustomEvent('book-show',{detail:i}));open()};
 /* it starts as the book comes into view, so it is already open when the section arrives */
 const ready=()=>{const r=tome.getBoundingClientRect(),vh=innerHeight;return r.top<vh*.8&&r.bottom>vh*.2};
 let begun=false;const check=()=>{if(begun||!ready())return;begun=true;removeEventListener('scroll',check);removeEventListener('resize',check);open()};
 addEventListener('scroll',check,{passive:true});addEventListener('resize',check);new IntersectionObserver(es=>{if(es[0].isIntersecting)check()},{threshold:[0,.25,.5,.75,1]}).observe(tome);check()}

/* off the clock: some prints are upright, some lie flat */

/* ---------- tool books: real marks, and a different cover for every book ---------- */
Object.assign(logo,{'Figma':'https://cdn.jsdelivr.net/gh/devicons/devicon@2.16.0/icons/figma/figma-original.svg','More tools':'img/icons/more-tools.svg'});
books.splice(0,books.length,'#2d2358','#b4552f','#1f2f73','#121216','#0d6350','#2a5fc4','#454a54','#b75c08');
{const cache={};
 /* small vector marks are given a large size first, so they stay sharp on a cover */
 window.logoImg=name=>cache[name]||(cache[name]=(async()=>{let src=logo[name];
  if(/svg|simpleicons/.test(src)){const t=await (await fetch(src)).text();src=URL.createObjectURL(new Blob([t.replace(/<svg([^>]*)>/,(m,a)=>`<svg${a.replace(/\s(width|height)="[^"]*"/g,'')} width="512" height="512">`)],{type:'image/svg+xml'}))}
  const im=new Image();im.crossOrigin='anonymous';im.src=src;await im.decode();return im})());
 window.coverArt=(g,w,h,name,done)=>{const i=kit.findIndex(k=>k[0]==name),u=w/440,H=h/u,TAU=Math.PI*2;
  g.save();g.scale(u,u);
  const fill=c=>{g.fillStyle=c;g.fillRect(0,0,440,H)};
  const line=(c,lw,pts)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();pts.forEach((p,n)=>n?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  const ring=(x,y,r,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};
  const cx=220,cy=H*.34;let ink='#ffffff',plate='#ffffff',serif='700 54px "Space Grotesk",sans-serif';
  fill(books[i]);
  if(i==0){/* design canvas: shapes, a frame and its handles */
   [['#f24e1e',70,70,54],['#a259ff',380,110,74],['#1abcfe',10,H-24,84],['#0acf83',420,H-40,50]].forEach(([c,x,y,r])=>dot(x,y,r,c+'cc'));
   g.setLineDash([8,7]);g.strokeStyle='#18a0fb';g.lineWidth=2;g.strokeRect(cx-110,cy-110,220,220);g.setLineDash([]);
   for(const [x,y] of [[-110,-110],[110,-110],[-110,110],[110,110]]){g.fillStyle='#fff';g.fillRect(cx+x-7,cy+y-7,14,14);g.strokeRect(cx+x-7,cy+y-7,14,14)}}
  else if(i==1){fill('#f1e9dc');ink='#2b1d16';plate='#fffaf2';serif='400 58px Gambarino,Georgia,serif';
   g.fillStyle='#c96442';g.fillRect(0,H*.66,440,H*.34);
   for(let n=0;n<36;n++){const a=n/36*TAU,r=n%2?150:185;line('#c9644266',4,[[cx+Math.cos(a)*104,cy+Math.sin(a)*104],[cx+Math.cos(a)*r,cy+Math.sin(a)*r]])}}
  else if(i==2){const gr=g.createLinearGradient(0,0,440,H);gr.addColorStop(0,'#0b1030');gr.addColorStop(.55,'#2b4bb8');gr.addColorStop(1,'#8e63c9');fill(gr);serif='500 56px Supreme,sans-serif';
   const star=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r);g.fill()};
   star(cx,cy,170,'#ffffff1f');[[60,60,18],[370,90,28],[330,H-110,16],[80,H-170,24],[400,H*.55,10]].forEach(([x,y,r])=>star(x,y,r,'#fff'))}
  else if(i==3){serif='700 56px "Space Grotesk",sans-serif';
   for(let x=-400;x<840;x+=52){line('#ffffff14',1,[[x,0],[x+H*.58,H]]);line('#ffffff14',1,[[x,0],[x-H*.58,H]])}
   const p=Array.from({length:6},(_,n)=>[cx+Math.cos(n/6*TAU-Math.PI/2)*160,cy+Math.sin(n/6*TAU-Math.PI/2)*160]);line('#ffffffaa',2,[...p,p[0]]);for(const n of [0,2,4])line('#ffffff66',2,[[cx,cy],p[n]])}
  else if(i==4){fill('#0f6b57');serif='600 54px Supreme,sans-serif';
   for(let n=0;n<12;n++){const a=n/12*TAU;ring(cx+Math.cos(a)*62,cy+Math.sin(a)*62,100,'#bdf0df40',2)}
   line('#ffffff55',2,[[40,H-84],[400,H-84]])}
  else if(i==5){fill('#f7f9fe');ink='#14213f';serif='500 54px "Space Grotesk",sans-serif';
   for(let x=22;x<440;x+=28)for(let y=22;y<H;y+=28)dot(x,y,1.8,'#2a5fc455');
   g.fillStyle='#2a5fc4';g.fillRect(0,H*.66,440,H*.34);
   g.strokeStyle='#2a5fc4';g.lineWidth=3;g.beginPath();g.roundRect(cx-120,cy-120,240,240,28);g.stroke()}
  else if(i==6){fill('#ece7dc');ink='#17181b';serif='700 62px "Space Grotesk",sans-serif';
   const nodes=[[60,80],[380,60],[392,cy+100],[48,cy+110]];
   nodes.forEach(([x,y],n)=>{line('#17181b88',2.5,[[cx,cy],[x,cy],[x,y]]);dot(x,y,11,n%2?'#17181b':'#e0533a')})}
  else{const gr=g.createRadialGradient(cx,cy,20,cx,cy,H*.8);gr.addColorStop(0,'#6a3a14');gr.addColorStop(1,'#1a110a');fill(gr);serif='700 56px Unbounded,sans-serif';
   const hy=H*.62;for(let n=-8;n<=8;n++)line('#ff9a3355',1.5,[[cx+n*18,hy],[cx+n*90,H]]);for(let n=0;n<8;n++){const y=hy+(n*n)*4.6+n*8;line('#ff9a3355',1.5,[[0,y],[440,y]])}
   for(let n=-2;n<=2;n++){g.strokeStyle='#ffc27a55';g.lineWidth=1.5;g.beginPath();g.ellipse(cx,cy,150,Math.abs(n)*55+4,0,0,TAU);g.stroke()}}
  const low=H*.66;
  const dark=i==1||i==5;
  g.textAlign='center';g.textBaseline='alphabetic';
  let fs=+serif.match(/(\d+)px/)[1];g.font=serif;while(g.measureText(name).width>372){fs-=2;g.font=serif.replace(/\d+px/,fs+'px')}
  const ty=H*.66+62,over=dark?'#ffffff':ink;
  g.fillStyle=over;g.fillText(name,cx,ty);
  g.font='500 21px Supreme,sans-serif';let words=kit[i][1].split(' '),row='',y=ty+40;for(const s of words){if(g.measureText(row+s).width>340){g.fillText(row.trim(),cx,y);row='';y+=28}row+=s+' '}g.fillText(row.trim(),cx,y);
  g.font='500 18px "Shantell Sans",cursive';g.fillText('Abhishek Bhowmick',cx,H-30);
  /* the binding fold */
  const fold=g.createLinearGradient(0,0,30,0);fold.addColorStop(0,'#00000066');fold.addColorStop(.6,'#0000001a');fold.addColorStop(.75,'#ffffff30');fold.addColorStop(1,'#0000');g.fillStyle=fold;g.fillRect(0,0,30,H);
  g.shadowColor='#0005';g.shadowBlur=22;g.shadowOffsetY=10;g.fillStyle=plate;g.beginPath();g.roundRect(cx-78,cy-78,156,156,i==6||i==3?12:78);g.fill();
  g.restore();
  window.logoImg(name).then(im=>{const s=100*u,r=im.naturalWidth/im.naturalHeight||1,iw=r>1?s:s*r,ih=r>1?s/r:s;g.drawImage(im,cx*u-iw/2,cy*u-ih/2,iw,ih);done&&done()}).catch(e=>console.warn('logo',name,e))};
 $('#tome').style.setProperty('--c',books[book]);$('#bleft').innerHTML=leftOf(book);$('#bright').innerHTML=rightOf(book)}

/* "which way" heading: the note goes up first, then its pin, like the one above the work */
{const note=$('#skills .notehead');new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();note.classList.add('laid','landed');
  if(still)return;const h=hung.find(h=>h.node==note.firstElementChild);if(h)h.v+=1.6;if(trail())knock(1)},{threshold:1,rootMargin:'0px 0px -12% 0px'}).observe(note)}

/* the lake in snow: what the ice sounds like and what the camp says */
Object.assign(campSays,{icethin:['Crunch. Straight through','Thin ice. Gone','Plunk, and a little hole'],icemed:['It bounced and left cracks','Cracked, but it held','A spiderweb on the ice'],icethick:['Look at it skitter','Solid ice. It just slid','That one is still going... stopped']});
document.addEventListener('camp-ice',e=>{const {k,v=1}=e.detail;
 if(k=='break'){hiss(.06,.2,3200,900,'bandpass');for(let i=0;i<9;i++)hiss(.02+Math.random()*.03,.1,2400+Math.random()*3000,800,'bandpass',.03+Math.random()*.22,3);tone(150,.2,.2,55,'sine',.04);hiss(.25,.1,700,200,'lowpass',.08)}
 if(k=='crack'){tone(210,.1,.16,90,'triangle');for(let i=0;i<12;i++)hiss(.008+Math.random()*.012,.14-i*.008,4500+Math.random()*2500,2500,'bandpass',i*.028+Math.random()*.02,5)}
 if(k=='tap'){tone(520+Math.random()*180,.06,.09*v,300,'triangle');hiss(.03,.07*v,3800,1800,'bandpass')}
 if(k=='scrape')hiss(v,.045,5200,1500,'bandpass')});

/* the bike starting: the first few seconds of a real 350cc recording; the made sound stays as the fallback */
{let bytes=null,buf=null,src=null;
 /* fetched only when the visitor is getting near the camp */
 new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();fetch('assets/sfx/350cc-bike-firing.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>bytes=b).catch(()=>{})},{rootMargin:'900px'}).observe($('#campsite'));
 const play=()=>{if(!on||!ac)return;if(src)src.stop();const t=ac.currentTime,g=ac.createGain();src=ac.createBufferSource();src.buffer=buf;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9,t+.05);g.gain.setValueAtTime(.9,t+6);g.gain.linearRampToValueAtTime(0,t+8.5); /* full for 6 s, then the engine winds down: quieter and lower */
  src.playbackRate.setValueAtTime(1,t+6);src.playbackRate.linearRampToValueAtTime(.62,t+8.5);
  src.connect(g).connect(master);src.start(t,0,8.6);window.bikeHeard=(window.bikeHeard||0)+1};
 window.bikeSound=()=>{if(!bytes&&!buf)return false;if(!on||!ac)return true;if(buf)play();else ac.decodeAudioData(bytes.slice(0)).then(b=>{buf=b;play()});return true}}

/* ---------- the road and its run-on to the next heading, drawn as one single line ---------- */
{const road_=$('#road'),old=road_.querySelector('svg'),NS='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(NS,'svg');svg.setAttribute('class','oneline');svg.setAttribute('aria-hidden','true');svg.innerHTML='<path class="bg"/><path class="fg"/><circle r="11"/>';
 old.after(svg);road_.classList.add('single');$('.railtail').classList.add('gone');
 const [bg,fg]=svg.querySelectorAll('path'),dot=svg.querySelector('circle');let L=0,end=0;
 const lenAt=y=>{let a=0,b=L;for(let k=0;k<24;k++){const m=(a+b)/2;fg.getPointAtLength(m).y<y?a=m:b=m}return a};
 const lay=()=>{const sr=old.getBoundingClientRect(),rr=road_.getBoundingClientRect(),n=workNote.getBoundingClientRect();if(!rr.height||!n.width)return;
  const ox=sr.left-rr.left,sx=sr.width/120,H=rr.height,sy=H/1000,P=(x,y)=>`${ox+x*sx} ${y*sy}`;
  const ex=n.left+n.width/2-rr.left,ey=n.top-rr.top+12,gap=ey-H,dy=gap*.35;end=ey;
  const d=`M${P(58,0)}C${P(100,130)} ${P(20,230)} ${P(58,350)}C${P(96,470)} ${P(96,580)} ${P(58,700)}C${P(20,820)} ${P(30,900)} ${P(58,1000)}C${ox+58*sx+28*sx*dy/(100*sy)} ${H+dy} ${ex} ${ey-gap*.5} ${ex} ${ey}`;
  svg.setAttribute('width',rr.width);svg.setAttribute('height',H);bg.setAttribute('d',d);fg.setAttribute('d',d);L=fg.getTotalLength();fg.style.strokeDasharray=L;run()};
 /* the dot and the line glide toward the scroll position instead of jumping with every wheel tick */
 let goal=0,cur=0,raf=0,last=0,fresh=true;
 const paint=()=>{const first=road_.querySelector('.stop'),at=lenAt(cur),p=fg.getPointAtLength(lenAt(Math.max(cur,first?first.offsetTop+18:0)));
  fg.style.strokeDashoffset=cur>=end-.01?0:L-at;dot.setAttribute('cx',p.x.toFixed(2));dot.setAttribute('cy',p.y.toFixed(2));dot.style.opacity=cur>=end-.01?0:1};
 const glide=now=>{raf=0;const dt=Math.min(.05,Math.max(.001,(now-last)/1000));last=now;const gap=goal-cur;
  if(Math.abs(gap)<.15){cur=goal;paint();return}
  cur+=gap*(1-Math.exp(-dt*9));paint();raf=requestAnimationFrame(glide)};
 const run=()=>{if(!L)return;const rr=road_.getBoundingClientRect();goal=still?end:Math.max(0,Math.min(end,innerHeight*(innerWidth<=760?.65:.62)-rr.top));
  if(still||fresh){cur=goal;fresh=false;paint();return}
  if(!raf){last=performance.now();raf=requestAnimationFrame(glide)}};
 addEventListener('resize',()=>fresh=true);
 addEventListener('scroll',run,{passive:true});addEventListener('resize',lay);new ResizeObserver(lay).observe(document.body);lay()}

/* which way: a picked board gives the things on the wall a short shuffle; they stay stuck where they are */
{const shuffle=()=>{if(still)return;$$('#postinfo .pinned').forEach((n,i)=>{const d=i%2?-1:1;n.style.transformOrigin='50% 12px';
  n.animate([0,2.6,-1.9,1.1,-.5,0].map(r=>({transform:`rotate(${r*d}deg)`})),{duration:900,delay:i*60,easing:'ease-in-out',composite:'add'})});if(trail())sfx.paper()};
 const before_=sign;sign=function(i){const same=i==signAt;before_(i);if(!same)shuffle()}}
/* the wall pictures are fetched a little before the wall is reached, so a new one is simply there */
new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();walls11.forEach(w=>{const m=String(w.pic).match(/src="([^"]+)"/);if(m){const i=new Image();i.src=m[1];i.decode&&i.decode().catch(()=>{})}})},{rootMargin:'600px'}).observe($('#post'));

{const last=$('#pocket').lastElementChild;last.querySelector('p').textContent='Learning something new, or exploring a fresh idea or thought, keeps me curious.'}

/* the spine of each book, in the same design as its cover */
window.spineArt=(g,w,h,name,done)=>{const i=kit.findIndex(k=>k[0]==name),TAU=Math.PI*2;g.save();
 const fill=(c,y=0,hh=h)=>{g.fillStyle=c;g.fillRect(0,y,w,hh)},dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 const line=(c,lw,a,b,d,e)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(a,b);g.lineTo(d,e);g.stroke()};
 let ink='#ffffff',foot='#ffffff',font='700 {s}px "Space Grotesk",sans-serif';fill(books[i]);
 if(i==0){[['#f24e1e',0],['#a259ff',1],['#1abcfe',2],['#0acf83',3]].forEach(([c,n])=>{g.fillStyle=c;g.fillRect(n*w/4,h*.865,w/4+1,h*.05)})}
 else if(i==1){fill('#f1e9dc');fill('#c96442',h*.8,h*.2);ink='#2b1d16';font='400 {s}px Gambarino,Georgia,serif';fill('#c96442',h*.2,5)}
 else if(i==2){const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0b1030');gr.addColorStop(.55,'#2b4bb8');gr.addColorStop(1,'#8e63c9');fill(gr);font='500 {s}px Supreme,sans-serif';for(const [x,y,r] of [[.25,.23,5],[.78,.3,3],[.2,.82,4],[.75,.88,6],[.5,.94,3]])dot(x*w,y*h,r,'#fff')}
 else if(i==3){for(let y=h*.8;y<h;y+=26){line('#ffffff40',2,0,y,w/2,y+16);line('#ffffff40',2,w/2,y+16,w,y)}}
 else if(i==4){font='600 {s}px Supreme,sans-serif';g.strokeStyle='#bdf0df55';g.lineWidth=2;for(let n=0;n<6;n++){g.beginPath();g.arc(w/2+Math.cos(n)*w*.12,h*.87+Math.sin(n)*w*.12,w*.28,0,TAU);g.stroke()}}
 else if(i==5){fill('#f7f9fe');ink='#14213f';font='500 {s}px "Space Grotesk",sans-serif';for(let x=18;x<w;x+=26)for(let y=18;y<h*.8;y+=26)dot(x,y,1.6,'#2a5fc455');fill('#2a5fc4',h*.84,h*.16)}
 else if(i==6){fill('#ece7dc');ink='#17181b';foot='#17181b';line('#17181b',3,w/2,h*.8,w/2,h*.92);line('#17181b',3,w*.22,h*.92,w*.78,h*.92);dot(w/2,h*.8,9,'#e0533a');dot(w*.22,h*.92,9,'#17181b');dot(w*.78,h*.92,9,'#17181b')}
 else{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#6a3a14');gr.addColorStop(1,'#1a110a');fill(gr);font='700 {s}px Unbounded,sans-serif';for(let n=-3;n<=3;n++)line('#ff9a33aa',2,w/2+n*8,h*.8,w/2+n*38,h);for(let y=h*.8,n=8;y<h;y+=n,n*=1.45)line('#ff9a33aa',2,0,y,w,y)}
 /* head and tail bands */
 const band=i==1||i==5||i==6?'#00000055':'#e7c46a';for(const y of [16,28,h-24])fill(band,y,5);
 /* the title runs down the spine */
 g.save();g.translate(w/2,h*.52);g.rotate(Math.PI/2);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';let s=Math.round(w*.4);const set=()=>g.font=font.replace('{s}',s);set();while(g.measureText(name).width>h*.47){s-=2;set()}g.fillText(name,0,0);g.restore();
 /* round the spine with light and shade */
 const sh=g.createLinearGradient(0,0,w,0);sh.addColorStop(0,'#00000080');sh.addColorStop(.14,'#0000001f');sh.addColorStop(.38,'#ffffff2e');sh.addColorStop(.6,'#ffffff00');sh.addColorStop(.88,'#00000024');sh.addColorStop(1,'#0000008c');g.fillStyle=sh;g.fillRect(0,0,w,h);
 const cy=h*.13,r=w*.36;dot(w/2,cy+3,r,'#00000045');dot(w/2,cy,r,'#fffdf7');g.restore();
 window.logoImg(name).then(im=>{const box=r*1.24,a=im.naturalWidth/im.naturalHeight||1,iw=a>1?box:box*a,ih=a>1?box/a:box;g.drawImage(im,w/2-iw/2,cy-ih/2,iw,ih);done&&done()}).catch(()=>{})};

/* the guitar: short pieces of real recordings, a different one each time */
{const files=['freesound_community-open-strings-guitar-90335.mp3','freesound_community-strumming-guitar-99851.mp3','u_op8btczor7-guitar-f-strum-508252.mp3','acoustic-guitar-chords-campfire_128bpm_G_major.mp3','acoustic-guitar-chords-smooth_84bpm_D_major.mp3','relaxing-acoustic-guitar-chords_120bpm_A_major.mp3','smooth-acoustic-guitar-chords-indie-pop_94bpm_A_minor.mp3','smooth-guitar-chords-delicate-melody_137bpm.mp3'];
 const cache={};let last=-1,src=null,out=null,asked=0,bag=[];
 const load=f=>cache[f]||(cache[f]=fetch('assets/sfx/'+f).then(r=>{if(!r.ok)throw f;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)));
 window.guitarSound=()=>{if(!on||!ac)return true;
  if(!bag.length)bag=files.map((f,i)=>i).sort(()=>Math.random()-.5);if(bag[bag.length-1]==last)bag.unshift(bag.pop());
  const n=last=bag.pop(),turn=++asked;
  load(files[n]).then(buf=>{if(turn!=asked||!on)return;const d=buf.getChannelData(0);let s=0,peak=.05;while(s<d.length&&Math.abs(d[s])<.02)s++;const from=s/buf.sampleRate,long=Math.min(4,buf.duration-from);
   for(let i=s;i<Math.min(d.length,s+long*buf.sampleRate);i+=16)peak=Math.max(peak,Math.abs(d[i]));
   if(src){out.gain.cancelScheduledValues(ac.currentTime);out.gain.setTargetAtTime(0,ac.currentTime,.04);src.stop(ac.currentTime+.2)}
   const t=ac.currentTime,v=Math.min(2.2,.6/peak);out=ac.createGain();src=ac.createBufferSource();src.buffer=buf;const tail=Math.min(2.4,long*.65);out.gain.setValueAtTime(v,t);out.gain.setValueCurveAtTime(Float32Array.from([1,.8,.6,.43,.3,.2,.12,.07,.035,.012,0],x=>x*v),t+long-tail,tail-.02);
   src.connect(out).connect(master);src.start(t,from,long);window.guitarHeard=files[n]}).catch(err=>{delete cache[files[n]];console.warn('guitar',err)});
  return true}}

{const box=$('.eggbox'),drop=el('<div class="eggdrop"></div>');drop.append(box.querySelector('.eggnote'),box.querySelector('.egglist'));box.append(drop)}

/* dark is not ready: the first screen blurred behind a note, and a way back (add ?peek to work on it) */
if(!new URLSearchParams(location.search).has('peek')){
 const d=document.createElement('dialog');d.className='cooking';d.setAttribute('aria-labelledby','cookh');
 d.innerHTML=`<h2 id="cookh">The dark side is still cooking</h2>
 <p>I'm still designing the experience for this theme, and how it feels.</p>
 <p class="level">A game world, built level by level.</p>
 <div class="machine" aria-hidden="true"><img loading="lazy" src="assets/cooking-computer.webp?v=2" width="956" height="852" alt=""><div class="work"><div class="log"></div><div class="ask"><span></span><b></b></div></div></div>
 <p>Come back <mark>soon to check it out.</mark></p>
 <button type="button" autofocus>Go back to the light</button>`;
 /* me typing, the AI answering: runs only while the note is open */
 const talk=[['I want to do this.',"Oh sure, we can do that. Let's work on it."],
  ['I want it like that.',"Oh, for sure, we'll do that."],
  ['And can we do this?','Sounds great. We can totally go ahead and do that.'],
  ['But I want it that wayyyyy.','Tell me why?'],
  ['Coz I want it that way. 😉😉',"You're right. I will go ahead and do it that way."]];
 /* typing sound: one real keystroke from the recording for every letter that appears */
 let keys=null,hits=[],loading=null;
 const soundOn=()=>document.querySelector('.snd').getAttribute('aria-pressed')=='true'&&typeof ac!='undefined'&&!!ac;
 const loadKeys=()=>loading||(loading=fetch('assets/sfx/keyboard-typing-sound-effect-335503.mp3').then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(x=>ac.decodeAudioData(x)).then(buf=>{
  const s=buf.getChannelData(0),sr=buf.sampleRate,step=Math.round(sr*.005),env=[];for(let i=0;i<s.length;i+=step){let m=0;for(let j=i;j<Math.min(s.length,i+step);j++)m=Math.max(m,Math.abs(s[j]));env.push(m)}
  const top=Math.max(...env);for(let i=1;i<env.length;i++)if(env[i]>top*.25&&env[i]>env[i-1]*1.8&&(!hits.length||i*.005-hits[hits.length-1]>.07))hits.push(Math.max(0,i*.005-.004));
  keys=buf;d.dataset.hits=hits.length}).catch(err=>{loading=null;console.warn('typing sound',err)}));
 const tap=()=>{if(!soundOn()||!keys||!hits.length||document.hidden)return;const src=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime,i=Math.floor(Math.random()*hits.length),len=Math.min(.11,(hits[i+1]??keys.duration)-hits[i]);
  src.buffer=keys;g.gain.setValueAtTime(.9,t);g.gain.setValueAtTime(.9,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);src.connect(g).connect(ac.destination);src.start(t,hits[i],len);d.dataset.taps=+(d.dataset.taps||0)+1};
 /* the theme's own sound is silent while the note is open */
 const hush=quiet=>{if(typeof master!='undefined'&&master)master.gain.setTargetAtTime(quiet?0:.8,ac.currentTime,.05)};
 const log=d.querySelector('.log'),field=d.querySelector('.ask span');let round=0;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const bubble=(who,text)=>{const n=document.createElement('p');n.className=who;n.textContent=text;log.append(n);while(log.children.length>4)log.firstChild.remove();return n};
 const chat=async()=>{const mine=++round,live=()=>mine==round&&d.open;log.textContent='';field.textContent='';
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){bubble('me',talk[0][0]);bubble('ai',talk[0][1]);return}
  for(let i=0;live();i++){const [q,a]=talk[i%talk.length];
   if(soundOn())await loadKeys();
   const letters=Array.from(q);
   for(let c=1;c<=letters.length&&live();c++){field.textContent=letters.slice(0,c).join('');field.parentNode.scrollLeft=9999;tap();await wait(80+Math.random()*60+(letters[c-1]==' '?50:0))}
   await wait(300);if(!live())return;field.textContent='';bubble('me',q);
   if(!a){await wait(2200);continue}
   const n=bubble('ai','');n.innerHTML='<i></i><i></i><i></i>';await wait(1100);if(!live())return;
   const words=a.split(' ');for(let w=1;w<=words.length&&live();w++){n.textContent=words.slice(0,w).join(' ');await wait(85)}
   await wait(1700)}};
 document.body.append(d);
 let was=0;const root=document.documentElement;
 const check=()=>{const dark=root.dataset.world=='game';
  if(dark&&!d.open){was=scrollY;scrollTo({top:0,behavior:'instant'});d.showModal();root.classList.add('cooked');hush(true);chat()}
  else if(!dark&&d.open){d.close();root.classList.remove('cooked');hush(false);setTimeout(()=>scrollTo({top:was,behavior:'instant'}),60)}};
 const back=()=>document.querySelector('.bar [data-w="trail"]').click();
 d.querySelector('button').onclick=back;
 d.addEventListener('cancel',e=>{e.preventDefault();back()});
 new MutationObserver(check).observe(root,{attributes:true,attributeFilter:['data-world']});check();
}

/* ---------- board 17 ---------- */
/* phone: menu, day and night switch and sound live in one slim bar; the menu words slide sideways */
{const dock=$('.dock2'),box=$('.dockctl'),links=document.createElement('div'),phone=matchMedia('(max-width:760px)');
 links.className='docklinks';links.append(...dock.children);dock.append(links);
 const follow=()=>{const a=links.querySelector('a[aria-current]');if(a&&phone.matches)links.scrollTo({left:a===links.querySelector('a:not([href="#top"])')?0:Math.max(0,Math.min(links.scrollWidth-links.clientWidth,a.offsetLeft-28)),behavior:'smooth'}) /* on the first word the row sits at the start; on any other word it slides along so that word is fully in view with a little of the word before it peeking in from the left, and never slides further than the end */};
 /* soft fade only on the side where more words are hidden */
 const edges=()=>{const m=links.scrollWidth-links.clientWidth;links.style.setProperty('--ml',links.scrollLeft>2?'12px':'0px');links.style.setProperty('--mr',links.scrollLeft<m-2?'12px':'0px')};links.addEventListener('scroll',edges,{passive:true});addEventListener('resize',edges);document.fonts&&document.fonts.ready.then(edges);edges();
 const seat=()=>{(phone.matches?dock:document.body).append(box);dispatchEvent(new Event('resize'));follow();edges()};
 phone.addEventListener('change',seat);
 /* one pill that glides (and stretches) from tab to tab */
 const pill=document.createElement('i');pill.className='dockpill';pill.setAttribute('aria-hidden','true');links.prepend(pill);links.classList.add('hasPill');let px=-1;
 const slide=()=>{const a=links.querySelector('a[aria-current]');if(!a||!a.offsetWidth){pill.style.opacity=0;return}const x=a.offsetLeft,r=x>=px;
  pill.style.setProperty('--tl',r?'.55s .07s':'.4s');pill.style.setProperty('--tw',r?'.4s':'.55s .07s');
  Object.assign(pill.style,{opacity:1,left:x+'px',top:a.offsetTop+'px',width:a.offsetWidth+'px',height:a.offsetHeight+'px'});px=x};
 new MutationObserver(()=>{follow();slide()}).observe(links,{subtree:true,attributes:true,attributeFilter:['aria-current']});
 addEventListener('resize',slide);document.fonts&&document.fonts.ready.then(slide);new MutationObserver(slide).observe(document.documentElement,{attributes:true,attributeFilter:['data-world']});
 seat();slide()}

{const aim=()=>document.querySelectorAll('a[href^="case.html"]').forEach(a=>a.setAttribute('href',a.getAttribute('href').replace(/case\.html\?p=(\w+)/,'work/$1.html')));
 new MutationObserver(aim).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});aim()}

/* camp: a cover from the very start, until the tent, bike and lake have really been drawn */
{const camp_=$('#campsite'),lines=['Setting up my camp','Cleaning my bike','Tuning my guitar','Lighting up the wood'];
 if(camp_){const box=el(`<div class="camploader" role="status"><i aria-hidden="true"></i><p>${lines[0]}</p></div>`);camp_.append(box);let i=0,tick=0,since=0,gone=false;
  const done=()=>{if(gone)return;gone=true;clearInterval(tick);/* long enough to be read, never a flash */setTimeout(()=>{box.classList.add('out');setTimeout(()=>box.remove(),600)},Math.max(0,1100-(since?performance.now()-since:0)))};
  new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();since=performance.now();tick=setInterval(()=>{box.querySelector('p').textContent=lines[++i%lines.length]},1300);if(window.campReady)done();setTimeout(done,25000)}).observe(camp_);
  document.addEventListener('camp-ready',()=>{if(since)done();else{gone=true;box.remove()}})}}

/* fish bowl: a tiny line above the bowl, only after a tap, once the fish has done its thing */
{let note=null,off=0;document.addEventListener('bowl-say',e=>{const c=$('#shelfcanvas');if(!c)return;if(!note){note=el('<p class="bowlsay" role="status"></p>');c.parentElement.append(note)}
 const {text,x,y}=e.detail;note.textContent=text;note.style.left=(c.offsetLeft+x*c.clientWidth)+'px';note.style.top=(c.offsetTop+y*c.clientHeight)+'px';note.classList.add('on');clearTimeout(off);off=setTimeout(()=>note.classList.remove('on'),2200)})}
