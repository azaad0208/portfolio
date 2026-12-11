/* Board 10: sounds, work prints, tools, road and footer. The locked dark theme's code was taken out on 11 Dec 2026; copies are kept privately. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement;
const P='img/projects/ai/';
const builds=[
 {n:'Hive',img:P+'hive.webp',d:'Figma plugin that builds, documents and audits design systems.',t:'Figma, Gemini, Claude Code',url:'work/hive.html',c:'#e0b66a'},
 {n:'FitOS',img:P+'Fitos-gym_ecosystem.webp',d:'One system for multi-branch gyms.',t:'Gemini, AI Studio, Cursor, ChatGPT',url:'work/fitos.html',c:'#8fd6b5'},
 {n:'Design Arcade',img:P+'design-arcade.webp',d:'Playable arcade games inside Figma.',t:'Figma, ChatGPT, Gemini, VS Code',url:'https://www.figma.com/community/plugin/1630586678262398992/design-arcade',c:'#a99bff'},
 {n:'Vernac',img:P+'vernac.webp',d:'Translates Figma text layers into Indic and other languages.',t:'Figma, Gemini, VS Code',url:'https://www.figma.com/community/plugin/1665010377089179726/vernac-instant-multi-language-text-translator',c:'#f0a3a3'},
 {n:'Vivid',img:P+'vivid.webp',d:'Palettes from any image, with export.',t:'Figma, Gemini, VS Code',url:'https://www.figma.com/community/plugin/1573288416469934658/vivid-color-palette-generator',c:'#8cc4f0'},
 {n:'QuickBite',img:P+'quickbite.webp',d:'Restaurant operations and delivery. Coming soon.',t:'Gemini, AI Studio, ChatGPT',c:'#6d6890'}
];
const link=b=>b.url?((b.url.startsWith('case')||b.url.startsWith('work/'))?`<a class="btn caselink" href="${b.url}">Read the ${b.n} case study</a>`:`<a class="btn" href="${b.url}" target="_blank" rel="noopener">Open ${b.n}</a>`):'<span class="btn ghost">Coming soon</span>';

/* newest first, from the CV */
const jobs=[
 ['Oct 2024 to now','UX UI Designer','KrazyBee Services, Bengaluru',['Product design across lending, investments, insurance and operations','UX architecture for secured loans, including Loan Against Property','Two-Wheeler Loans from zero: onboarding, regulatory UX, disbursal','New support ticket system, better phone menu and chatbot journeys'],'Now'],
 ['May 2022 to Sep 2024','Visual UI Designer','Webkul, Noida',['Marketplace modules for Magento, Shopify, Bagisto, Odoo, Salesforce and WooCommerce','Better discovery, cart, checkout, order tracking and vendor flows','Multi-vendor marketplace, POS, ERP connector and CRM','Reusable patterns used across client builds'],'2022'],
 ['May 2021 to Apr 2022','UX/UI Designer','Wallicon, Lucknow',['A zero to one commerce system for customers, dealers and operations','Dealer onboarding, storefronts and order dashboards','Super admin: dealers, inventory, warehouse, support, delivery','Moved dealers from calls and WhatsApp to one digital flow'],'2021'],
 ['Nov 2020 to Mar 2021','UX/UI Designer','ITLH, Navi Mumbai',['In-house website for web and mobile','Wireframes, prototypes and high fidelity UI','An MVP on a tight timeline, core journeys first','UI components and visual assets, built with developers'],'2020'],
 ['2011 to 2020','3D and VFX Artist','Film and animation',['3D animation and visual effects work','Diploma in 3D Animation and Film Making','Maya and Blender','Where the eye for motion, timing and staging comes from'],'2011']
];
const answers=[
 'About 5 years 10 months across FinTech, eCommerce and SaaS. Two-Wheeler Loans went from nothing to live; a loan against property line reached 125 Cr+ in its first year.',
 'Hive is my AI design system engineer inside Figma: it makes tokens, builds components, audits and fixes. I also improved chatbot and phone menu journeys for support.',
 'Shared libraries I built and looked after cut training time by 50% and errors by 75%. Hive exports tokens to CSS, SCSS, W3C JSON and Style Dictionary.',
 'A new support ticket flow made the team 25%+ faster. Moving dealers off calls and WhatsApp cut manual work by about 80%. Hive scores system health from 0 to 100.'
];
const logo={'Figma':'https://cdn.simpleicons.org/figma/F24E1E','Claude Code':'https://cdn.simpleicons.org/claude/D97757','Gemini':'img/icons/gemini.webp','Cursor':'img/icons/cursor.webp','ChatGPT':'img/icons/chatgpt-logo.webp','AI Studio':'img/icons/google-ai-studio.webp','MCP':'https://cdn.simpleicons.org/modelcontextprotocol/111111','Blender':'https://cdn.simpleicons.org/blender/E87D0D'};
const ico=n=>`<img class="logo" src="${logo[n]}" alt="">`;
const skills=[
 ['Product and UX design','Research, personas, flows and interfaces that hold up on real data.'],
 ['Agentic AI products','Designing how people direct, check and trust AI that acts for them.'],
 ['Design systems and plugins','Tokens, components and Figma plugins such as Hive.'],
 ['Usability and UX audits','Finding where people get stuck, then proving the fix.']
];
/* name, icon, used for, how, why, seen in. How and why are drafts. */
const tools=[
 ['Figma','▦','Interface design and design systems','Components and tokens first, then screens','The team can inspect and reuse everything','Hive, Vivid, Vernac'],
 ['Claude Code','⌘','Turning designs into working software','Describe the flow, build in small steps, check each one','I can test a real thing, not a picture of it','Hive'],
 ['Gemini','✦','AI features and exploration','Prompt, compare answers, keep what holds up','Fast way to try an AI behaviour before designing it','Hive, FitOS'],
 ['Cursor','▸','Editing code alongside the design','Small changes with the preview open','Closes the gap between design and build','FitOS'],
 ['ChatGPT','◎','Research notes and wording','Sort notes, draft questions, challenge assumptions','A second reader when working alone','FitOS'],
 ['AI Studio','⚗','Quick AI prototypes','Test a prompt and its limits first','Shows failure cases early','FitOS'],
 ['MCP','⇄','Connecting agents to tools and data','Give the agent only what the task needs','Less copying between apps','Agent workflows'],
 ['Blender','◆','3D models and scenes','Block out, light, render','Comes from my animation years','3D and VFX work']
];

/* ---------- sound: everything is made here, nothing is downloaded ---------- */
let ac,on=false,master,noiseBuf;
function tone(f,d=.08,v=.04,to,type,when=0){if(!on)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+when;o.type=type||(root.dataset.world=='game'?'triangle':'sine');o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.02)}
function hiss(d,v,from,to,type='bandpass',when=0,q=1.2){if(!on)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+when;s.buffer=noiseBuf;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.012,d/3));g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(master);s.start(t,Math.random());s.stop(t+d+.02)}
/* soft paper: a few slow swishes with small ripples, never sharp */
let lastPaper=0;
function swish(vol,from,to,d,when){if(!on)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+when;s.buffer=noiseBuf;f.type='bandpass';f.Q.value=.6;f.frequency.setValueAtTime(from,t);f.frequency.linearRampToValueAtTime(to,t+d);
 g.gain.setValueAtTime(0,t);const n=10;for(let i=1;i<n;i++)g.gain.linearRampToValueAtTime(vol*Math.sin(i/n*Math.PI)*(.45+Math.random()*.55),t+d*i/n);g.gain.linearRampToValueAtTime(0,t+d);s.connect(f).connect(g).connect(master);s.start(t,Math.random());s.stop(t+d+.02)}
const sfx={
 paper:()=>{const now=performance.now();if(now-lastPaper<350)return;lastPaper=now;swish(.05,1500,2600,.34,0);swish(.035,2400,1200,.3,.16)},
 scratch:()=>{const now=performance.now();if(now-lastPaper<420)return;lastPaper=now;swish(.07,900,1500,.18,0);swish(.06,1300,700,.24,.14)},
 scrub:()=>hiss(.035,.12,3400,2200,'bandpass',0,4),
 card:()=>{hiss(.11,.5,4200,900);tone(150,.09,.12,70,'sine',.07);hiss(.04,.22,1800,1200,'bandpass',.085)},
 folder:()=>{hiss(.09,.3,900,3800);hiss(.12,.22,3000,1400,'highpass',.06);tone(120,.11,.16,60,'sine',.14);hiss(.03,.3,900,700,'bandpass',.14)},
 ratchet:()=>{hiss(.028,.35,2600,1900,'bandpass',0,6);tone(900,.025,.03,500,'square')},
 lock:()=>{hiss(.04,.5,3000,1500,'bandpass',0,3);tone(190,.07,.14,90,'square',.01);hiss(.05,.45,1200,500,'bandpass',.09,3);tone(95,.16,.2,55,'sine',.09)}
};
/* anything pinned up leans toward the pointer */
function tilt(el,deg=9,sound){el.classList.add('tilt');el.addEventListener('pointerenter',()=>sound&&sfx[sound]());
 el.addEventListener('pointermove',e=>{if(still)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--ry',(x*deg*2)+'deg');el.style.setProperty('--rx',(-y*deg*2)+'deg');el.style.setProperty('--mx',x);el.style.setProperty('--my',y)});
 el.addEventListener('pointerleave',()=>['--rx','--ry','--mx','--my'].forEach(k=>el.style.removeProperty(k)))}
$('.snd').onclick=e=>{if(!ac){ac=new AudioContext();master=ac.createGain();master.gain.value=.8;master.connect(ac.destination);noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 on=!on;/* iPhone: play even in silent mode, only while the visitor has sound switched on */if(navigator.audioSession)navigator.audioSession.type=on?'playback':'auto';ac.resume();e.target.textContent=on?'Sound on':'Turn sound on';e.target.setAttribute('aria-pressed',on);if(on)sfx.lock();else ac.suspend()};
/* ---------- section variants ---------- */
$$('.pick').forEach(nav=>nav.onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=[...nav.children].indexOf(b);[...nav.children].forEach((x,k)=>x.setAttribute('aria-pressed',k==i));$$(`[data-g="${nav.dataset.for}"]`).forEach((v,k)=>v.hidden=k!=i)});

/* ---------- journey ---------- */
$('#stops').innerHTML=[...jobs].map(j=>`<div class="stop"><em class="flag" aria-hidden="true">${['Now in Bengaluru','Marketplaces','10,000+ dealers','First UX role','Nine years of VFX'][jobs.indexOf(j)]}</em><small>${j[0]}</small><h3>${j[1]}</h3><p>${j[2]}</p><small>${j[3].join('. ')}.</small></div>`).join('');
const barH=()=>root.style.setProperty('--bar',$('.bar').offsetHeight+'px');addEventListener('resize',barH);barH();
/* ---------- work ---------- */
const DEALS={n:'Designing for Deals',img:'img/projects/discount-engine.webp',d:'A discount system for a luxury jewellery store.',url:'https://www.behance.net/gallery/208140321/Designing-for-Deals-A-Simple-Discount-System-Design',lab:'Read the case study on Behance'};
$('#prints').innerHTML=[builds[0],builds[1],DEALS].map(b=>`<article class="print"><div class="shot"><img loading="lazy" src="${b.img}" alt="${b.n}"></div><div><h3>${b.n}</h3><p class="lead" style="margin-top:10px">${b.d}</p><div class="row">${b.lab?`<a class="btn" href="${b.url}" target="_blank" rel="noopener">${b.lab}</a>`:link(b)}</div></div></article>`).join('');
$$('#prints .print .shot').forEach(s=>tilt(s,8,'paper'));
/* a click anywhere on a work card does what its button does */
$('#prints').addEventListener('click',e=>{const card=e.target.closest('.print'),go=card&&card.querySelector('.row a.btn');
 if(!go||e.target.closest('a,button')||String(getSelection()))return;
 if(e.ctrlKey||e.metaKey)window.open(go.href,'_blank','noopener');else go.click()});
/* ---------- specialities ---------- */
const seen=['Seen in FitOS.','Seen in Hive.','Seen in Hive.','Part of how I check every flow.'];
$('#post').innerHTML='<img loading="lazy" class="pole" src="assets/pole.webp" alt=""><img loading="lazy" class="base" src="assets/base.webp" alt="">'+skills.map((s,i)=>`<button aria-pressed="false"><img loading="lazy" src="assets/plank${i+1}.webp" alt=""><span>${s[0]}</span></button>`).join('');
let signAt=-1;
const walls=[[P+'Fitos-gym_ecosystem.webp','FitOS','work/fitos.html'],[P+'hive.webp','Hive','work/hive.html'],[P+'vivid.webp','Vivid',builds[4].url],[P+'vernac.webp','Vernac',builds[3].url]];
function sign(i){if(i==signAt)return;signAt=i;$$('#post button').forEach((b,k)=>b.setAttribute('aria-pressed',k==i));const x=walls[i];
 $('#postinfo').innerHTML=`<figure class="pinned shot"><img src="${x[0]}" alt="${x[1]}"><figcaption>${x[1]}</figcaption></figure><div class="pinned slip"><h3>${skills[i][0]}</h3><p>${skills[i][1]}</p></div><div class="pinned sticky"><p>${answers[i]}</p><a href="${x[2]}"${x[2].startsWith('http')?' target="_blank" rel="noopener"':''}>See ${x[1]}</a></div>`;
 $$('#postinfo .pinned').forEach(p=>tilt(p,10,'paper'));tone(330+i*70,.12,.05)}
const skillSec=$('#skills');
function signs(){const r=skillSec.getBoundingClientRect();if(!r.height||root.dataset.world!='trail')return;const p=still?1:Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));const n=r.top>innerHeight*.45?0:Math.min(4,1+Math.floor(p*4.4));
 $$('#post button').forEach((b,k)=>b.classList.toggle('up',still||k<n));if(n)sign(n-1)}
$$('#post button').forEach((b,i)=>b.onclick=()=>{if(still)return sign(i);scrollTo({top:skillSec.offsetTop+(skillSec.offsetHeight-innerHeight)*(i+.2)/4.4,behavior:'smooth'})});
addEventListener('scroll',signs,{passive:true});sign(0);

/* ---------- AI tools ---------- */
$('#patches').innerHTML=tools.map((t,i)=>`<button data-i="${i}" aria-pressed="false" style="--t:${[-3,2,-1,3,2,-2,1,-3][i]}deg">${ico(t[0])}<span>${t[0]}</span></button>`).join('');
function rib(i){const t=tools[i];$$('#patches button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i==i));const c=$('#ribinfo');c.innerHTML=`${ico(t[0])}<h3>${t[0]}</h3><p class="for">${t[2]}</p><dl><dt>How I use it</dt><dd>${t[3]}.</dd><dt>Why it is in the bag</dt><dd>${t[4]}.</dd><dt>Seen in</dt><dd>${t[5]}</dd></dl>`;c.classList.remove('out');void c.offsetWidth;c.classList.add('out')}
$('#patches').onclick=e=>{const b=e.target.closest('button');if(b){rib(+b.dataset.i);sfx.paper()}};$$('#patches button').forEach(b=>tilt(b,14));rib(0);
/* the clothes line in the light theme (board-17) uses these */
/* file in img/offclock, place on the front, line on the back, wide card, crop focus, full place on the back, title on the front */
const trips=[
 ['lake','Nainital','Boats, ducks and one purple tree.',0,'70% 50%','Nainital','By the lake'],
 ['scuba','Andaman','Meeting clownfish face to face.',1,'50% 55%','Andaman','Under the sea'],
 ['manikaran','Manikaran','Steam rising beside a cold river.',0,'50% 60%','Manikaran, Kasol','Hot springs'],
 ['panchgani','Panchgani','Farms, water and flat-topped mountains.',1,'50% 55%','Panchgani, Mahabaleshwar','Between the hills'],
 ['bike','Parvati Valley','The Thunderbird taking a break.',0,'50% 62%','Parvati Valley, Himachal Pradesh','On the road'],
 ['maheshwar','Maheshwar','Every bit of the stone is carved.',0,'50% 68%','Maheshwar, Madhya Pradesh','Old temple'],
 ['monsoon','Mumbai','Wet road, loud green.',1,'50% 55%','Mumbai','Monsoon ride'],
 ['evening','Bengaluru','Lights on, sky still blue.',0,'50% 75%','Bengaluru','Food stop'],
 ['cliff','Nandi Hills','An orange sky through the haze.',0,'75% 50%','Nandi Hills, Bengaluru','Sunset point'],
 ['trees','Rishikesh','Bare branches and a tiny red sun.',0,'50% 50%','Rishikesh, Uttarakhand','Through the trees'],
 ['shadow','Anywhere','It never skips a trip.',0,'50% 30%','Anywhere','My shadow']
];

$('#pocket').innerHTML=[['On the road','Bike trips, and noticing how people find their way.'],['On the screen','Games from the cassette days onward.'],['In 3D','Blender and an eye trained on animation.'],['Making things','Small tools and plugins, such as Hive.']].map(x=>`<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('');

$$('#pocket>div').forEach(d=>tilt(d,9,'paper'));

/* ---------- the print on the wall: it only leans a little, and scratches the wall ---------- */
tilt($('#paper'),5,'scratch');$('#paper').addEventListener('pointerdown',()=>sfx.scratch());

/* ---------- underline (nature hero) ---------- */
const path=$('.path');
const underline=()=>{for(const e of [path,$('#flags')]){e.classList.remove('draw');void e.offsetWidth;e.classList.add('draw')}};
$('#paper').onclick=()=>underline();$('#headline').onclick=underline;setTimeout(underline,600);

/* ---------- road ---------- */
const ride=$('#ride');
function road(){const box=$('#road'),r=box.getBoundingClientRect();if(!r.height)return;
 const svg=box.querySelector('svg').getBoundingClientRect(),len=ride.getTotalLength();
 const p=still?1:Math.min(1,Math.max(0,(innerHeight*.7-r.top)/r.height));let reach=0;
 $$('.stop').forEach(s=>{let dot=s._dot;if(!dot){dot=s._dot=document.createElement('i');dot.className='rdot';dot.setAttribute('aria-hidden','true');box.append(dot)}
  const y=s.offsetTop+18,uy=y/r.height*1000;let a=0,b=len;for(let k=0;k<22;k++){const m=(a+b)/2;ride.getPointAtLength(m).y<uy?a=m:b=m}
  const pt=ride.getPointAtLength(a);dot.style.left=(svg.left-r.left+pt.x/120*svg.width)+'px';dot.style.top=y+'px';
  const lit=still||p*1000>=uy;if(lit&&!dot.classList.contains('on'))tone(660,.09,.03,990);dot.classList.toggle('on',lit);s.classList.toggle('on',lit)});
 /* fill up to the same height the dots use */
 let a=0,b=len;for(let k=0;k<22;k++){const m=(a+b)/2;ride.getPointAtLength(m).y<p*1000?a=m:b=m}
 ride.style.strokeDasharray=len;ride.style.strokeDashoffset=len-(p>=1?len:a);
 const stops=$$('.stop'),at=innerHeight*.55;let far=0;stops.forEach((s,i)=>{const t=s.getBoundingClientRect().top;if(t<at){const nx=stops[i+1]?stops[i+1].getBoundingClientRect().top:t+200;far=i+Math.min(1,(at-t)/(nx-t))}});
 window.rideAt=Math.min(stops.length-1,far);const c=Math.round(window.rideAt);$('#mapnote').textContent=jobs[c][2]+', '+jobs[c][0]}
addEventListener('scroll',road,{passive:true});addEventListener('resize',road);

/* ---------- footers ---------- */
/* the postcard is sent from the site (Netlify Forms), then folds into an envelope and flies off */
const card=$('#postcard');
card.onsubmit=async e=>{e.preventDefault();const btn=card.querySelector('button'),note=card.querySelector('.sendnote');if(btn.disabled)return;
 sfx.paper();note.hidden=true;btn.disabled=true;btn.textContent='Posting...';
 /* on the laptop preview there is no Netlify, so nothing is really sent */
 const preview=/^(127\.0\.0\.1|localhost)$/.test(location.hostname);
 try{if(!preview){const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(card)).toString()});if(!r.ok)throw 0}
  await postAway();posted(preview)}
 catch{note.innerHTML='That did not go through. Please try again, or <a href="mailto:abcreativeux@gmail.com?subject='+encodeURIComponent('A postcard from your portfolio')+'&body='+encodeURIComponent(card.message.value)+'">send it by email</a>.';note.hidden=false}
 btn.disabled=false;btn.textContent='Post it'};
/* the letter: two halves of the card. A wide card folds sideways, a tall one (phone) folds bottom to top */
function foldable(W,H,side){const copy=()=>{const c=document.createElement('div');c.className=card.className.replace(/\b(tilt|posting)\b/g,'');c.innerHTML=card.innerHTML;
  const from=card.querySelectorAll('input,textarea');c.querySelectorAll('input,textarea').forEach((el,i)=>{el.value=from[i].value;el.removeAttribute('name');el.removeAttribute('id')});
  c.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));c.style.cssText=`width:${W}px;height:${H}px;box-sizing:border-box;margin:0;max-width:none;rotate:0deg;transform:none;box-shadow:none;visibility:visible`;return c};
 const letter=document.createElement('div');letter.className='pcl';letter.inert=true;letter.setAttribute('aria-hidden','true');letter.style.cssText=`width:${W}px;height:${H}px;transform-origin:${side?W/4:W/2}px ${side?H/2:H/4}px`;
 letter.innerHTML='<div class="pcl-shadow"></div><div class="pcl-half pcl-top"><div class="pcl-face"></div></div><div class="pcl-half pcl-bot"><div class="pcl-face"></div><div class="pcl-face pcl-rear"></div></div>';
 const [a,b]=letter.querySelectorAll('.pcl-face');a.append(copy());const low=copy();low.style[side?'marginLeft':'marginTop']=-(side?W:H)/2+'px';b.append(low);if(side)letter.classList.add('side');letter.querySelector('.pcl-shadow').style.boxShadow=getComputedStyle(card).boxShadow;return letter}
async function postAway(){const wrap=card.parentElement;if(still){card.style.visibility='hidden';return}
 const W=card.offsetWidth,H=card.offsetHeight,side=W>H,w=Math.min(360,W*.9),h=Math.round(w*.64),x=(W-w)/2,y=(H-h)/2+(side?90:34),
  fw=side?W/2:W,fh=side?H:H/2,k=Math.min(w*.9/fw,h*(side?.66:.76)/fh),turn=d=>side?`rotateY(${-d}deg)`:`rotateX(${d}deg)`;
 const run=(el,f,ms,{delay=0,easing='cubic-bezier(.45,0,.15,1)'}={})=>el.animate(f,{duration:ms,delay,easing,fill:'both'}).finished;
 const make=(tag,cls,css,html='')=>{const d=document.createElement(tag);d.className=cls;d.setAttribute('aria-hidden','true');d.style.cssText=css;d.innerHTML=html;wrap.append(d);return d};
 wrap.style.minHeight=H+'px';
 const letter=foldable(W,H,side);letter.style.zIndex=6;wrap.append(letter);card.classList.add('posting');card.style.visibility='hidden';
 const bot=letter.querySelector('.pcl-bot');
 /* 1. fold along the middle */
 sfx.paper();
 const fold={delay:180,easing:'cubic-bezier(.6,0,.2,1)'};
 await Promise.all([run(letter,[{rotate:'-1deg',scale:'1'},{rotate:'0deg',scale:'.98',offset:.55},{rotate:'0deg',scale:'1'}],420),
  run(bot,[{transform:turn(0)},{transform:turn(180)}],720,fold),
  run(letter.querySelector('.pcl-shadow'),[[0,1],[.25,.854],[.5,.5],[1,.5]].map(([offset,v])=>({offset,transform:side?`scaleX(${v})`:`scaleY(${v})`})),720,fold)]);
 /* the envelope: one rectangle, three pocket pieces and a flap that all meet in the corners */
 const box=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
 const grad=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
 const art=(cls,inner)=>make('div','env '+cls,box,`<svg viewBox="0 0 320 205" preserveAspectRatio="none">${inner}</svg>`);
 const cast=make('div','env cast',box);
 const back=art('back',`<defs>${grad('eIn','#c29d5d','#d9b97e')}</defs><path d="M0 0H320V205H0Z" fill="url(#eIn)"/>`);
 const front=art('front',`<defs>${grad('eL','#f4e1b6','#ead29b')}${grad('eR','#efd9a8','#e4ca8f')}${grad('eB','#f9eac5','#ecd5a0')}</defs>
  <path d="M0 0 160 116 0 205Z" fill="url(#eL)"/><path d="M320 0 160 116 320 205Z" fill="url(#eR)"/><path d="M0 205 148 102Q160 94 172 102L320 205Z" fill="url(#eB)"/>
  <path d="M0 205 148 102Q160 94 172 102L320 205" fill="none" stroke="#a88446" stroke-opacity=".6" stroke-width="1"/><path d="M.5 0V204.500H319.5V0" fill="none" stroke="#a88446" stroke-opacity=".45"/>`);
 const flap=art('flap',`<defs>${grad('eF','#f1dcab','#e2c383')}</defs><path class="under" d="M0 3 148 121Q160 130 172 121L320 3" fill="none" stroke="#6b4a17" stroke-width="6" opacity="0"/><path class="leaf" d="M0 0H320L172 117Q160 126 148 117Z" fill="#e7cd97"/><path d="M0 0 148 117Q160 126 172 117L320 0" fill="none" stroke="#a88446" stroke-opacity=".55" stroke-width="1"/>`);
 const flapAt=d=>`perspective(900px) rotateX(${d}deg)`;
 /* 2. the folded letter waits just above the opening, then the envelope comes up under it */
 const lh=fh*k,to=cy=>`translate(${W/2-(side?W/4:W/2)}px,${cy-(side?H/2:H/4)}px) scale(${k})`,above=to(y-10-lh/2),inside=to(y+h*.56);
 const rise=[{opacity:0,translate:'0 70px'},{opacity:1,translate:'0 62px',offset:.12},{opacity:1,translate:'0 0'}],soft={delay:240,easing:'cubic-bezier(.3,.6,.35,1)'};
 flap.animate([{transform:flapAt(180)},{transform:flapAt(180)}],{duration:1,fill:'both'});
 const env=[cast,back,front,flap];
 await Promise.all([
  run(letter,[{transform:'none'},{transform:above}],640,{easing:'cubic-bezier(.5,0,.2,1)'}),
  ...env.map(el=>run(el,rise,420,soft))]);
 /* 3. straight down into the pocket */
 sfx.paper();
letter.style.zIndex=2;
 await run(letter,[{transform:above},{transform:to(y-15-lh/2),offset:.14},{transform:inside}],560,{easing:'cubic-bezier(.35,0,.3,1)'});
 /* the envelope gives a little as the letter lands */
 [...env,letter].forEach(el=>el.animate([{translate:'0 0'},{translate:'0 5px',offset:.35},{translate:'0 -1px',offset:.75},{translate:'0 0'}],{duration:280,easing:'ease-out'}));
 /* 4. the flap closes: behind everything until it stands upright, in front after that */
 sfx.paper();
 await run(flap,[{transform:flapAt(180)},{transform:flapAt(90)}],230,{easing:'cubic-bezier(.5,0,1,1)'});
 flap.classList.add('shut');flap.querySelector('.leaf').setAttribute('fill','url(#eF)');
 await run(flap,[{transform:flapAt(90)},{transform:flapAt(0)}],270,{easing:'cubic-bezier(0,0,.4,1)'});
 letter.remove();
 flap.querySelector('.under').animate([{opacity:0},{opacity:.14}],{duration:220,fill:'both'});
 /* 5. warm wax is poured, then the stamp comes down on it */
 const s=w*.25,cx=x+w/2,cy=y+h*.59;
 const blob='M49 3C58 1 66 8 74 9S88 15 89 25s11 14 9 25-1 15-5 23 1 15-10 19-13 3-20 10-16 2-26 4-14-8-23-10-3-12-9-20S0 62 4 52 2 37 9 29s5-15 15-18S40 5 49 3Z';
 const mark=(dx,dy,fill)=>`<text x="${50+dx}" y="${60.500+dy}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="30" letter-spacing="-1.500" fill="${fill}">AB</text>`;
 const seal=make('div','seal',`left:${cx-s/2}px;top:${cy-s/2}px;width:${s}px;height:${s}px`,`<svg viewBox="0 0 100 100"><defs>
  <radialGradient id="wx" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#d84a3d"/><stop offset=".5" stop-color="#ab2022"/><stop offset=".85" stop-color="#85151a"/><stop offset="1" stop-color="#640d12"/></radialGradient>
  <linearGradient id="lip" x1=".15" y1=".1" x2=".85" y2=".9"><stop offset="0" stop-color="#ee7a69"/><stop offset=".45" stop-color="#b22a28"/><stop offset="1" stop-color="#58090e"/></linearGradient>
  <linearGradient id="dip" x1=".15" y1=".1" x2=".85" y2=".9"><stop offset="0" stop-color="#6d0f13"/><stop offset=".55" stop-color="#9c1d20"/><stop offset="1" stop-color="#c63a32"/></linearGradient></defs>
  <path d="${blob}" fill="url(#wx)"/><path d="${blob}" fill="none" stroke="url(#lip)" stroke-width="2.200"/>
  <path d="M13 38C15 24 27 13 42 10" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="3.500" stroke-linecap="round"/><circle cx="12" cy="47" r="1.700" fill="#fff" opacity=".35"/>
  <g class="print"><circle cx="50" cy="50" r="35.500" fill="url(#dip)" stroke="url(#lip)" stroke-width="5.500"/>
  <circle cx="50" cy="50" r="27.500" fill="none" stroke="#4f070c" stroke-width="3.200" stroke-linecap="round" stroke-dasharray="0 6.170" transform="translate(.9 .9)"/><circle cx="50" cy="50" r="27.500" fill="none" stroke="#e5685b" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 6.170"/>
  <circle cx="50" cy="50" r="22.500" fill="none" stroke="url(#lip)" stroke-width="1.400"/>
  ${mark(-1.100,-1.100,'#f48a7c')}${mark(1.500,1.600,'#420508')}${mark(0,0,'#bd3230')}</g></svg>`);
 const print=seal.querySelector('.print');print.style.opacity=0;
 await run(seal,[{opacity:0,scale:'.15'},{opacity:1,scale:'.8',offset:.45},{opacity:1,scale:'1.04',offset:.8},{opacity:1,scale:'1'}],460,{easing:'ease-out'});
 /* the stamp: turned wooden handle on a brass die, with its shadow tightening as it nears the wax */
 const sw=s*1.12,sh=sw*1.7;
 const shade=make('div','shade',`left:${cx-s*.5}px;top:${cy-s*.1}px;width:${s}px;height:${s*.6}px`);
 const stamp=make('div','stamper',`left:${cx-sw/2}px;top:${cy+s*.3-sh*160/170}px;width:${sw}px;height:${sh}px`,`<svg viewBox="0 0 100 170"><defs>
  <linearGradient id="wd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f1608"/><stop offset=".18" stop-color="#6b3817"/><stop offset=".36" stop-color="#b9763f"/><stop offset=".55" stop-color="#8d4d22"/><stop offset=".82" stop-color="#52270f"/><stop offset="1" stop-color="#341808"/></linearGradient>
  <linearGradient id="br" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5c410e"/><stop offset=".16" stop-color="#a98128"/><stop offset=".32" stop-color="#fbe7a2"/><stop offset=".46" stop-color="#d6ad4c"/><stop offset=".68" stop-color="#99721f"/><stop offset=".86" stop-color="#d9b75e"/><stop offset="1" stop-color="#5f430f"/></linearGradient>
  <linearGradient id="bt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf0bd"/><stop offset="1" stop-color="#b28c33"/></linearGradient></defs>
  <path d="M50 3C68 3 78 15 78 31 78 45 69 53 62 59 58 64 58 71 60 79 63 90 69 96 69 103H31C31 96 37 90 40 79 42 71 42 64 38 59 31 53 22 45 22 31 22 15 32 3 50 3Z" fill="url(#wd)"/>
  <path d="M34 15C29 21 28 31 31 39M45 66C46 78 43 88 38 97" fill="none" stroke="#ffe2bd" stroke-opacity=".55" stroke-width="3.500" stroke-linecap="round"/>
  <path d="M26 31C40 37 60 37 74 31M41 58C47 60 53 60 59 58" fill="none" stroke="#2a1206" stroke-opacity=".3" stroke-width="1"/>
  <path d="M29 102H71Q74 102 74 106V112Q74 116 71 116H29Q26 116 26 112V106Q26 102 29 102Z" fill="url(#br)"/>
  <path d="M35 116H65L67 128H33Z" fill="url(#br)"/>
  <path d="M12 134V152C12 156 29 160 50 160S88 156 88 152V134Z" fill="url(#br)"/><ellipse cx="50" cy="134" rx="38" ry="7" fill="url(#bt)"/><ellipse cx="50" cy="130" rx="17" ry="3.500" fill="#8a6619" opacity=".55"/>
  <path d="M12 144C12 148 29 152 50 152S88 148 88 144" fill="none" stroke="#6b4c12" stroke-width="1.600"/><path d="M12 145.500C12 149.500 29 153.500 50 153.500S88 149.500 88 145.500" fill="none" stroke="#ffefb8" stroke-opacity=".6" stroke-width=".9"/></svg>`);
 const near=[[0,{opacity:0,scale:'1.7'}],[1,{opacity:.4,scale:'1.35'}],[2,{opacity:.85,scale:'.9'}]].map(a=>a[1]);
 run(shade,[near[0],near[1]],420);
 const lift=(n,sc=1)=>({translate:`0 ${-s*n}px`,scale:String(sc)});
 await run(stamp,[{opacity:0,...lift(1.5,1.14)},{opacity:1,...lift(.9,1.1)}],420,{easing:'cubic-bezier(.2,.8,.3,1)'});
 run(shade,[near[1],near[1],near[2]],360,{easing:'cubic-bezier(.7,0,1,.6)'});
 await run(stamp,[{opacity:1,...lift(.9,1.1)},{opacity:1,...lift(1.15,1.12)},{opacity:1,...lift(0)}],360,{easing:'cubic-bezier(.7,0,1,.6)'});
 print.style.opacity=1;tone(120,.16,.22,45,'sine');hiss(.09,.35,900,180,'lowpass');
 run(seal,[{scale:'1'},{scale:'1.14',offset:.35},{scale:'1.08'}],240,{easing:'ease-out'});
 [...env,seal,stamp].forEach(el=>el.animate([{transform:el===flap?flapAt(0):'none'},{transform:(el===flap?flapAt(0)+' ':'')+'translateY(7px)',offset:.25},{transform:(el===flap?flapAt(0)+' ':'')+'translateY(-2px)',offset:.65},{transform:el===flap?flapAt(0):'none'}],{duration:300,easing:'ease-out'}));
 await run(stamp,[{opacity:1,...lift(0)},{opacity:1,...lift(0)}],420);
 run(shade,[near[2],near[0]],420);
 await run(stamp,[{opacity:1,...lift(0)},{opacity:1,...lift(1,1.1),offset:.55},{opacity:0,...lift(1.5,1.14)}],520,{easing:'cubic-bezier(.4,0,.2,1)'});
 stamp.remove();shade.remove();
 /* 6. swipe: a small pull back to the right, then away to the left with a trail behind it */
 const flyer=make('div','flyer',box,'<span class="streak"></span><span class="streak"></span><span class="streak"></span>');
 env.forEach(el=>{el.style.left=el.style.top='0px';flyer.append(el)});
 seal.style.left=(w-s)/2+'px';seal.style.top=cy-y-s/2+'px';flyer.append(seal);
 const away=wrap.getBoundingClientRect().left+x+w+120,mid=x+w/2;
 const trail=make('div','trail',`left:${mid-away}px;top:${y+h/2-40}px;width:${away}px;clip-path:inset(0 0 0 100%)`,`<svg width="${away}" height="80" viewBox="0 0 ${away} 80"><path d="M0 22C${away*.3} 70 ${away*.62} 4 ${away} 44"/></svg>`);
 wrap.append(trail,flyer);
 await run(flyer,[{transform:'none'},{transform:'translateX(30px) rotate(3deg) scale(.96,1.03)'}],260,{delay:120,easing:'cubic-bezier(.3,0,.2,1)'});
 swish(.09,500,2800,.5,0);
 const go={easing:'cubic-bezier(.75,0,.95,.45)'};
 await Promise.all([
  run(flyer,[{transform:'translateX(30px) rotate(3deg) scale(.96,1.03)'},{transform:`translate(${-away*.4}px,-14px) rotate(-6deg) scale(1.08,.95)`,offset:.5},{transform:`translate(${-away}px,-30px) rotate(-8deg) scale(1.12,.93)`}],400,go),
  run(trail,[{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0%)'}],400,go),
  ...[...flyer.querySelectorAll('.streak')].map((el,i)=>run(el,[{opacity:0,transform:'scaleX(0)'},{opacity:.9,transform:'scaleX(.7)',offset:.45},{opacity:.7,transform:'scaleX(1.1)'}],400,{delay:i*20,easing:'ease-in'}))]);
 flyer.remove();
 run(trail,[{opacity:1},{opacity:0}],700,{easing:'ease-out'}).then(()=>trail.remove());
 card.classList.remove('posting')}
function posted(preview){const wrap=card.parentElement;wrap.style.minHeight=card.offsetHeight+'px';
 const done=document.createElement('div');done.className='sentnote';done.setAttribute('role','status');
 done.innerHTML=`<svg class="tick" viewBox="0 0 120 120" aria-hidden="true"><circle class="ring" cx="60" cy="60" r="32"/><g class="sparks"><path d="M60 17V7" transform="rotate(0 60 60)"/><path d="M60 17V7" transform="rotate(45 60 60)"/><path d="M60 17V7" transform="rotate(90 60 60)"/><path d="M60 17V7" transform="rotate(135 60 60)"/><path d="M60 17V7" transform="rotate(180 60 60)"/><path d="M60 17V7" transform="rotate(225 60 60)"/><path d="M60 17V7" transform="rotate(270 60 60)"/><path d="M60 17V7" transform="rotate(315 60 60)"/></g><g class="badge"><circle cx="60" cy="60" r="32"/><path d="M46 61l10 10 19-21"/></g></svg><h3>Your message has been sent</h3><p>${preview?'Preview only: nothing was really sent.':'Thank you. I will write back to you.'}</p><button type="button">Write another</button>`;
 wrap.append(done);tone(660,.12,.05,990);
 done.querySelector('button').onclick=()=>{done.remove();card.reset();card.style.visibility='';wrap.style.minHeight='';card.querySelector('textarea').focus()}}

/* ---------- two font sets per world ---------- */
const fontNames={game:['Tanker with Switzer','Panchang with Supreme'],trail:['Gambarino with Supreme','Zodiak with Switzer']};
function fontLabel(){const k=root.dataset.fonts=='b'?1:0;$('#fontset').textContent='Fonts: '+fontNames[root.dataset.world][k]}
$('#fontset').onclick=()=>{root.dataset.fonts=root.dataset.fonts=='b'?'a':'b';fontLabel()};

/* ---------- palettes ---------- */
const sets={
 trail:[['Riso print','#fbfbf7','#2b3bd6','#ff8cc6'],['Rhododendron','#fff5f6','#b01e55','#b8e27a'],['River stone','#e9edea','#23524a','#f2b134'],['Marigold market','#fff8df','#5b2a86','#ffb000'],['Monsoon coast','#edf4f5','#0b6b7a','#ffc2a8']],
 game:[['Dot matrix','#0b0b0c','#f4f4f1','#ff4b2b'],['Cobalt print','#121a5c','#ffd23f','#ff7aa8'],['Aubergine and tennis','#24102b','#d8f04a','#ff8fb8'],['Bottle green','#0e2b22','#ff9d42','#9fe0c0'],['Oxblood','#2b0d12','#7fd6e8','#ffb23e']]
};
function pals(){const w=root.dataset.world;$('#pals').innerHTML=sets[w].map((s,i)=>`<button aria-pressed="${i==root.dataset.pal}" title="${s[0]}" aria-label="${s[0]}" style="--a:${s[1]};--b:${s[2]};--c:${s[3]}"></button>`).join('')+`<span>${sets[w][root.dataset.pal][0]}</span>`;
 $$('#pals button').forEach((b,i)=>b.onclick=()=>{root.dataset.pal=i;pals()});barH()}

/* ---------- world switch ---------- */
function world(w){root.dataset.world=w;$$('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w==w));pals();road();signs();fontLabel()}
$$('[data-w]').forEach(b=>b.onclick=()=>world(b.dataset.w));
world(new URLSearchParams(location.search).get('world')||'trail'); /* the dark theme is locked: never start in it, not even for a moment */
