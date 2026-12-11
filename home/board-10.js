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
$('#postcard').onsubmit=e=>{e.preventDefault();sfx.paper();location.href='mailto:abcreativeux@gmail.com?subject='+encodeURIComponent('A postcard from your portfolio')+'&body='+encodeURIComponent('Dear Abhishek,\n\n'+$('#msg').value)};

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
