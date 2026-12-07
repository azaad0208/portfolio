/* Board 10: computer game room, game sounds, wheel loadout, character select, light-world motion, footer. Concept only. */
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
const link=b=>b.url?(b.url.startsWith('case')?`<a class="btn caselink" href="${b.url}">Read the ${b.n} case study</a>`:`<a class="btn" href="${b.url}" target="_blank" rel="noopener">Open ${b.n}</a>`):'<span class="btn ghost">Coming soon</span>';

/* newest first, from the CV */
const jobs=[
 ['Oct 2024 to now','UX UI Designer','KrazyBee Services, Bengaluru',['Product design across lending, investments, insurance and operations','UX architecture for secured loans, including Loan Against Property','Two-Wheeler Loans from zero: onboarding, regulatory UX, disbursal','New support ticket system, better phone menu and chatbot journeys'],'Now'],
 ['May 2022 to Sep 2024','Visual UI Designer','Webkul, Noida',['Marketplace modules for Magento, Shopify, Bagisto, Odoo, Salesforce and WooCommerce','Better discovery, cart, checkout, order tracking and vendor flows','Multi-vendor marketplace, POS, ERP connector and CRM','Reusable patterns used across client builds'],'2022'],
 ['May 2021 to Apr 2022','UX/UI Designer','Wallicon, Lucknow',['A zero to one commerce system for customers, dealers and operations','Dealer onboarding, storefronts and order dashboards','Super admin: dealers, inventory, warehouse, support, delivery','Moved dealers from calls and WhatsApp to one digital flow'],'2021'],
 ['Nov 2020 to Mar 2021','UX/UI Designer','ITLH, Navi Mumbai',['In-house website for web and mobile','Wireframes, prototypes and high fidelity UI','An MVP on a tight timeline, core journeys first','UI components and visual assets, built with developers'],'2020'],
 ['2011 to 2020','3D and VFX Artist','Film and animation',['3D animation and visual effects work','Diploma in 3D Animation and Film Making','Maya and Blender','Where the eye for motion, timing and staging comes from'],'2011']
];
const figures=[
 [['350 Cr+','portfolio scale'],['125 Cr+','secured loans, year one'],['30,000+','plans sold a month']],
 [['6','commerce platforms'],['4','product types'],['2 yrs 5 mo','with the team']],
 [['10,000+','dealers supported'],['60%','adoption in 3 months'],['80%','less manual work']],
 [['Web + mobile','one flow'],['MVP','on a tight timeline'],['Topper','UI/UX certificate']],
 [['9','years'],['3D','and VFX'],['Film','and animation']]
];
const extra=['Also: 22% revenue growth from bundling, and design systems that cut errors by 75%.','','','',''];
const list=j=>`<ul>${j[3].map(x=>`<li>${x}</li>`).join('')}</ul>`;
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
let ac,on=false,master,noiseBuf,beat=0,nextAt=0,seq=0;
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
/* a quiet looping tune, dark world only */
const bass=[55,55,65.4,49],lead=[440,0,523,659,0,587,523,0,440,523,0,659,784,0,659,523];
function music(){if(!on||root.dataset.world!='game'||document.hidden||$('#hud').open){nextAt=0;return}
 const step=60/104/4;if(!nextAt)nextAt=ac.currentTime+.05;
 while(nextAt<ac.currentTime+.25){const s=beat%16,bar=Math.floor(beat/16)%4,w=nextAt-ac.currentTime;
  if(s%4==0)tone(bass[bar]*2,step*3,.07,bass[bar]*2,'triangle',w);
  if(lead[s])tone(lead[s]*[1,1,1.189,.891][bar],step*1.6,.016,null,'square',w);
  if(s%2==1)hiss(.03,.045,7000,6000,'highpass',w);
  if(s==0||s==8)tone(110,.12,.12,42,'sine',w);
  nextAt+=step;beat++}}
$('.snd').onclick=e=>{if(!ac){ac=new AudioContext();master=ac.createGain();master.gain.value=.8;master.connect(ac.destination);noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 ac.resume();on=!on;e.target.textContent=on?'Sound on':'Turn sound on';e.target.setAttribute('aria-pressed',on);clearInterval(seq);if(on){nextAt=0;seq=setInterval(music,80);sfx.lock()}else ac.suspend()};
let lastY=scrollY,lastTick=0;
addEventListener('scroll',()=>{if(!on||root.dataset.world!='game')return;const now=performance.now();if(Math.abs(scrollY-lastY)>90&&now-lastTick>70){sfx.scrub();lastY=scrollY;lastTick=now}},{passive:true});

/* ---------- section variants ---------- */
$$('.pick').forEach(nav=>nav.onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=[...nav.children].indexOf(b);[...nav.children].forEach((x,k)=>x.setAttribute('aria-pressed',k==i));$$(`[data-g="${nav.dataset.for}"]`).forEach((v,k)=>v.hidden=k!=i)});

/* type text in without moving the layout */
function typeIn(el,text,speed=14,done){clearInterval(el._t);const a=document.createElement('span'),b=document.createElement('span');b.style.visibility='hidden';a.className='typed';el.replaceChildren(a,b);let n=0;
 if(still){a.textContent=text;done&&done();return}
 b.textContent=text;el._t=setInterval(()=>{n++;a.textContent=text.slice(0,n);b.textContent=text.slice(n);if(n>=text.length){clearInterval(el._t);a.className='';done&&done()}},speed)}

/* ---------- journey ---------- */
$('#stops').innerHTML=[...jobs].map(j=>`<div class="stop"><em class="flag" aria-hidden="true">${['Now in Bengaluru','Marketplaces','10,000+ dealers','First UX role','Nine years of VFX'][jobs.indexOf(j)]}</em><small>${j[0]}</small><h3>${j[1]}</h3><p>${j[2]}</p><small>${j[3].join('. ')}.</small></div>`).join('');
const took=[
 'Draft: dense lending and admin flows, turned into screens people can finish without help.',
 'Draft: understand the business rule first, then draw the screen.',
 'Draft: cut to what the first release really needs.',
 'Draft: wireframes, feedback, and learning to explain a choice.',
 'Draft: timing, weight and attention. I still use them in interface motion.'
];
const chips=[['Admin apps','End-user flows','Team work'],['E-commerce','CRM and ERP','POS'],['Seller panels','Admin panels','MVPs'],['Wireframes','Prototypes','UI'],['3D','VFX','Motion']];
const span=['2 years and counting','2 years 5 months','1 year','5 months','9 years'];
const hues=['#ff6a4d','#ffc83d','#b9a2ff','#7fe0b4','#7cc8ff'];
$('#cards').innerHTML=jobs.map((j,i)=>`<article class="job" style="--c:${hues[i]}"><span class="spine" aria-hidden="true">${j[2].split(',')[0]} ${j[0].match(/\d{4}/)[0]}</span><i class="mini" aria-hidden="true"></i><div class="inlay"><header><h3>${j[1]}</h3><span>${i?span[i]:'Now, '+span[i]}</span></header><p class="co">${j[2]}</p><p class="when">${j[0]}</p>${list(j)}${extra[i]?`<p class="took">${extra[i]}</p>`:''}<dl class="figs">${figures[i].map(f=>`<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl><p class="chips">${chips[i].map(c=>`<span>${c}</span>`).join('')}</p></div></article>`).join('');
$('#rail').innerHTML=jobs.map((j,i)=>`<li style="--c:${hues[i]}"><button>${j[2].split(',')[0]}<small>${j[0].match(/\d{4}/)[0]}</small></button></li>`).join('');
/* one pinned screen: scroll position decides which card is on top, so nothing can slip out of order */
const career=$('#career'),jc=$$('.job'),N=jc.length;let active=-1;
function deckScroll(){
 const r=career.getBoundingClientRect();if(!r.height)return;
 const p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)))*(N-1);
 jc.forEach((c,i)=>{const enter=Math.min(1,Math.max(0,p-i+1)),under=Math.max(0,p-i);
  c.style.transform=`translateY(calc(${(1-enter)*105}vh - ${Math.min(under,4)*22}px)) scale(${1-Math.min(under,4)*.04}) rotate(${Math.min(1,under)*(i%2?1.4:-1.4)}deg)`;
  c.style.filter=`brightness(${1-Math.min(under,3)*.18})`});
 const a=Math.round(p);
 if(a!=active){active=a;$$('#rail li').forEach((l,i)=>l.classList.toggle('on',i==a));$('#vinyl').style.setProperty('--c',hues[a]);$('#vyear').textContent=jobs[a][0].match(/\d{4}/)[0];$('#vco').textContent=jobs[a][2].split(',')[0];jc.forEach((c,i)=>c.inert=i!=a);sfx.card()}
}
$$('#rail button').forEach((b,i)=>b.onclick=()=>scrollTo({top:career.offsetTop+(career.offsetHeight-innerHeight)*i/(N-1),behavior:still?'auto':'smooth'}));
addEventListener('scroll',deckScroll,{passive:true});addEventListener('resize',deckScroll);
const barH=()=>root.style.setProperty('--bar',$('.bar').offsetHeight+'px');addEventListener('resize',barH);barH();
/* ---------- work ---------- */
$('#prints').innerHTML=[builds[0],builds[1],builds[4]].map(b=>`<article class="print"><div class="shot"><img loading="lazy" src="${b.img}" alt="${b.n}"></div><div><h3>${b.n}</h3><p class="lead" style="margin-top:10px">${b.d}</p><div class="row">${link(b)}</div></div></article>`).join('');
$$('#prints .print .shot').forEach(s=>tilt(s,8,'paper'));
const files=[
 ['Design system plugin',['Token Builder','Component Builder','Table Builder','Docs','Auditor','Publisher'],'A free, open source Figma plugin. Six tools tied to the real tokens in your file.'],
 ['Product and UX case study',['Owners','Branch managers','Trainers','Members'],'From stakeholder research to one connected product, with live sync between four kinds of user.'],
 ['Figma plugin, games',['True or False','Car Race','Catch the Egg','Shoot Balls','Snake Rush'],'Games with scoring, difficulty, skins and pause or revive. Published on Figma Community.'],
 ['Figma plugin, languages',['Side by side frames','Layer exclusions','Proofreading'],'One click translation of text layers, keeping brand names and logos untouched.'],
 ['Figma plugin, colour',['Five palette types','Lock and regenerate','PNG, JSON and CSS export','Figma colour styles'],'Turns any image into palettes with HEX, RGB, CSS, HSL and HSB values.'],
 ['Concept, coming soon',['Digital ordering','Kitchen display','Manager controls','Live stock','Delivery'],'Restaurant operations and delivery for diners, kitchens, managers and riders.']
];
$('#folders').innerHTML=builds.map((b,i)=>`<button class="folder" role="tab" style="--c:${b.c}" aria-selected="false"><span class="icon" aria-hidden="true"><i class="back"></i><img loading="lazy" src="${b.img}" alt=""><i class="front"></i></span><span class="name"><b>${b.n}</b><small>${files[i][0]}</small></span></button>`).join('');
let cur=-1;
function openFile(i){i=(i+builds.length)%builds.length;if(i==cur)return;cur=i;const b=builds[i],f=files[i];
 $$('.folder').forEach((x,k)=>{x.setAttribute('aria-selected',k==i);x.tabIndex=k==i?0:-1});
 const c=$('#casefile');c.style.setProperty('--c',b.c);
 c.innerHTML=`<div class="tab">${b.n}</div><div class="inside"><figure class="clip"><img src="${b.img}" alt="${b.n}"></figure><div class="stamp">${b.url?'Open':'Locked'}</div><h3>${b.n}</h3><p class="kind">${f[0]}</p><p>${f[2]}</p><h4>In this folder</h4><ul class="sheets">${f[1].map((x,k)=>`<li style="--n:${k}">${x}</li>`).join('')}</ul><h4>Made with</h4><p class="tags">${b.t.split(', ').map(x=>`<span>${x}</span>`).join('')}</p><div class="row">${link(b)}</div></div>`}
$$('.folder').forEach((x,i)=>{x.onclick=()=>{openFile(i);sfx.folder();if(innerWidth<761)$('#casefile').scrollIntoView({block:'start'})}});
let hoverWait=0;
$$('.folder').forEach((x,i)=>{x.addEventListener('pointerenter',e=>{if(e.pointerType!='mouse')return;sfx.paper();clearTimeout(hoverWait);hoverWait=setTimeout(()=>openFile(i),160)});x.addEventListener('pointerleave',()=>clearTimeout(hoverWait))});
$('#folders').onkeydown=e=>{if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();openFile(cur+(e.key=='ArrowDown'?1:-1));$$('.folder')[cur].focus()}};
openFile(0);

/* ---------- specialities ---------- */
const seen=['Seen in FitOS.','Seen in Hive.','Seen in Hive.','Part of how I check every flow.'];
$('#post').innerHTML='<img class="pole" src="assets/pole.webp" alt=""><img class="base" src="assets/base.webp" alt="">'+skills.map((s,i)=>`<button aria-pressed="false"><img src="assets/plank${i+1}.webp" alt=""><span>${s[0]}</span></button>`).join('');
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

$('#asks').innerHTML=skills.map(s=>`<button aria-pressed="false">${s[0]}?</button>`).join('');
$$('#asks button').forEach((b,i)=>b.onclick=()=>document.dispatchEvent(new CustomEvent('level-ask',{detail:i})));
document.addEventListener('level-hit',e=>{const b=$('#bubble');b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');b.innerHTML=`<b>${skills[e.detail][0]}</b><span></span>`;typeIn(b.lastChild,answers[e.detail],10);tone(988,.09,.05,988,'square');tone(1318,.22,.05,1318,'square',.09)});
document.addEventListener('level-coin',()=>{tone(1175,.07,.05,1175,'square');tone(1568,.16,.05,1568,'square',.06)});

const how=$('#howto');
$('#playnow').onclick=()=>{how.hidden=true;$('#level').focus({preventScroll:true})};$('#help').onclick=()=>how.hidden=!how.hidden;document.addEventListener('level-ask',()=>how.hidden=true);

/* ---------- AI tools ---------- */
$('#patches').innerHTML=tools.map((t,i)=>`<button data-i="${i}" aria-pressed="false" style="--t:${[-3,2,-1,3,2,-2,1,-3][i]}deg">${ico(t[0])}<span>${t[0]}</span></button>`).join('');
function rib(i){const t=tools[i];$$('#patches button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i==i));const c=$('#ribinfo');c.innerHTML=`${ico(t[0])}<h3>${t[0]}</h3><p class="for">${t[2]}</p><dl><dt>How I use it</dt><dd>${t[3]}.</dd><dt>Why it is in the bag</dt><dd>${t[4]}.</dd><dt>Seen in</dt><dd>${t[5]}</dd></dl>`;c.classList.remove('out');void c.offsetWidth;c.classList.add('out')}
$('#patches').onclick=e=>{const b=e.target.closest('button');if(b){rib(+b.dataset.i);sfx.paper()}};$$('#patches button').forEach(b=>tilt(b,14));rib(0);
/* ---------- loadout: the wheel, turned by scrolling, think then design then build ---------- */
/* tools: index into the list above, stage, pairs well with */
const order=[2,4,0,7,1,3,5,6],stageFor={2:0,4:0,0:1,7:1,1:2,3:2,5:2,6:2};
const pairs={2:[5,0],4:[2,5],0:[7,1],7:[0,6],1:[0,3],3:[1,0],5:[2,4],6:[1,0]};
const wheel=$('#wheel'),loadout=$('#loadout'),NT=order.length;
wheel.insertAdjacentHTML('beforeend',order.map((k,i)=>`<button class="seat" style="--a:${i*45}deg" aria-pressed="false" aria-label="${tools[k][0]}"><i>${ico(tools[k][0])}</i><span>${tools[k][0]}</span></button>`).join(''));
let held=-1,settle=0;
function showTool(n,quiet){if(n==held)return;held=n;const k=order[n],t=tools[k];
 $$('.seat').forEach((b,i)=>{b.setAttribute('aria-pressed',i==n);b.tabIndex=i==n?0:-1});
 $$('#stages span').forEach((s,i)=>s.classList.toggle('on',i==stageFor[k]));
 $('#core').innerHTML=`<i>${ico(t[0])}</i><b>${t[0]}</b><small>Equipped</small>`;
 $('#brief').innerHTML=`<h3>${t[0]}</h3><p class="lead">${t[2]}</p><h4>Mission log</h4><p class="mlog"></p><h4>Combos well with</h4><div class="combos">${pairs[k].map(c=>`<button data-c="${c}">${ico(tools[c][0])}${tools[c][0]}</button>`).join('')}</div><p class="seenin">Seen in ${t[5]}</p>`;
 typeIn($('#brief .mlog'),`> ${t[3]}.\n> Why: ${t[4]}.`);
 $$('.combos button').forEach(b=>b.onclick=()=>goTool(order.indexOf(+b.dataset.c)));
 if(!quiet)sfx.ratchet()}
const progress=()=>{const r=loadout.getBoundingClientRect();return Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)))*(NT-1)};
let turnAt=0,turnTo=0,spinRaf=0;
function spinStep(){turnAt+=(turnTo-turnAt)*(still?1:.14);if(Math.abs(turnTo-turnAt)<.002)turnAt=turnTo;wheel.style.setProperty('--turn',(-turnAt*45)+'deg');showTool(Math.round(turnAt));spinRaf=turnAt==turnTo?0:requestAnimationFrame(spinStep)}
function loadScroll(){const r=loadout.getBoundingClientRect();if(!r.height||r.bottom<0||r.top>innerHeight)return;
 wheel.classList.add('live');turnTo=progress();if(!spinRaf)spinRaf=requestAnimationFrame(spinStep)}
function goTool(n){scrollTo({top:loadout.getBoundingClientRect().top+scrollY+(loadout.offsetHeight-innerHeight)*n/(NT-1),behavior:still?'auto':'smooth'})}
$$('.seat').forEach((b,i)=>b.onclick=()=>goTool(i));
wheel.onkeydown=e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(k){e.preventDefault();goTool((held+k+NT)%NT)}};
addEventListener('scroll',loadScroll,{passive:true});addEventListener('resize',loadScroll);showTool(0,true);

/* ---------- life outside work: a ring of photos ---------- */
/* put files named 1.jpg, 2.jpg ... in photos/<folder>/ and they replace the stand-ins */
const moods=[
 ['Travel','travel','Long roads and early starts.','#2f8f9d','#ffd27a'],
 ['Movies','movies','The VFX years never left: I still watch how shots are built.','#7a2f4f','#ff9f7a'],
 ['Games','games','From cassettes to whatever I am playing now.','#3d3aa8','#7ff0c0'],
 ['Music','music','Always something playing.','#1f6a4a','#d8f04a'],
 ['Party','party','Good people, loud room.','#a1286a','#ffc23d']
];
const art=(m,i)=>{const c=document.createElement('canvas');c.width=360;c.height=450;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,360,450);gr.addColorStop(0,m[3]);gr.addColorStop(1,'#111');g.fillStyle=gr;g.fillRect(0,0,360,450);g.fillStyle=m[4];g.strokeStyle=m[4];g.lineWidth=14;
 const s=i*37;
 if(m[1]=='travel'){g.beginPath();g.arc(90+s%160,110,46,0,7);g.fill();g.fillStyle='#0b2430';g.beginPath();g.moveTo(0,330);g.lineTo(110+s%70,170);g.lineTo(200,270);g.lineTo(280-s%50,200);g.lineTo(360,320);g.lineTo(360,450);g.lineTo(0,450);g.fill();g.beginPath();g.moveTo(180,300);g.lineTo(120,450);g.moveTo(190,300);g.lineTo(250,450);g.stroke()}
 if(m[1]=='movies'){g.fillRect(60,170,240,160);for(let k=0;k<5;k++){g.save();g.translate(70+k*52,140);g.rotate(-.1);g.fillRect(0,0,28,24);g.restore()}g.fillStyle='#111';g.beginPath();g.moveTo(155,215);g.lineTo(225,250);g.lineTo(155,285);g.fill()}
 if(m[1]=='games'){g.beginPath();g.roundRect(55,180,250,130,65);g.fill();g.fillStyle='#111';g.fillRect(95,237,64,18);g.fillRect(118,214,18,64);for(const [x,y] of [[240,225],[268,252]]){g.beginPath();g.arc(x,y,15,0,7);g.fill()}}
 if(m[1]=='music'){for(let k=0;k<11;k++){const h=50+((k*61+s*3)%190);g.fillRect(38+k*27,260-h/2,16,h)}}
 if(m[1]=='party'){for(let k=0;k<70;k++){g.fillStyle=['#fff','#ffc23d','#7ff0c0','#ff7aa8'][k%4];g.save();g.translate((k*97+s*5)%360,(k*53+s*9)%390);g.rotate(k);g.fillRect(0,0,16,7);g.restore()}}
 g.fillStyle='#fff';g.font='600 22px sans-serif';g.textAlign='center';g.fillText('your '+m[1]+' photo '+(i+1),180,415);
 return c.toDataURL('image/jpeg',.85)};
const found={};
const exists=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(true);i.onerror=()=>ok(false);i.src=src});
async function photos(m){if(found[m[1]])return found[m[1]];const list=[];for(let n=1;n<=12;n++){const src=`photos/${m[1]}/${n}.jpg`;if(!await exists(src))break;list.push(src)}const net=(window.STANDINS||{})[m[1]]||[];return found[m[1]]=list.length?list:net.length?net.map(x=>x[0]):Array.from({length:10},(_,i)=>art(m,i))}
let mood=0,angle=0,spin=0,dragx=null,count=7;
async function setMood(i){mood=i;$$('#moods button').forEach((b,k)=>b.setAttribute('aria-pressed',k==i));const list=await photos(moods[i]);if(mood!=i)return;
 count=Math.max(10,list.length);const R=Math.round(110/Math.tan(Math.PI/count))+(innerWidth<761?0:90);
 $('#drum').style.setProperty('--R',R+'px');
 $('#drum').innerHTML=Array.from({length:count},(_,k)=>`<figure style="--a:${k*360/count}deg"><img draggable="false" src="${list[k%list.length]}" alt="${moods[i][0]} photo ${k%list.length+1}"></figure>`).join('');
 $('#caption').textContent=moods[i][2];const net=(window.STANDINS||{})[moods[i][1]]||[];$('#credits').textContent=list[0]&&list[0].startsWith('http')?'Stand-in photos from Wikimedia Commons: '+net.map(x=>x[1]).join('; '):'';if(!still)spin=7}
$('#moods').innerHTML=moods.map(m=>`<button aria-pressed="false">${m[0]}</button>`).join('');
$$('#moods button').forEach((b,i)=>b.onclick=()=>setMood(i));
$('#pick').onchange=e=>{const f=[...e.target.files];if(!f.length)return;found[moods[mood][1]]=f.map(x=>URL.createObjectURL(x));setMood(mood)};
const car=$('#carousel');
car.onpointerdown=e=>{dragx=e.clientX;spin=0;car.setPointerCapture(e.pointerId)};
car.onpointermove=e=>{if(dragx==null)return;spin=(e.clientX-dragx)*.28;angle+=spin;dragx=e.clientX};
car.onpointerup=car.onpointercancel=()=>dragx=null;
car.onkeydown=e=>{if(e.key=='ArrowLeft'||e.key=='ArrowRight'){e.preventDefault();angle+=(e.key=='ArrowLeft'?1:-1)*360/count}};
car.tabIndex=0;car.setAttribute('aria-label','Photo ring. Drag or use arrow keys to spin.');
(function turnRing(){requestAnimationFrame(turnRing);if(!car.clientWidth)return;if(dragx==null){angle+=spin+(still?0:.07);spin*=.93}$('#drum').style.setProperty('--turn',angle+'deg')})();
const ringBox=$('#carousel');
ringBox.addEventListener('pointermove',e=>{if(still)return;const r=ringBox.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;ringBox.style.setProperty('--lx',(x*70)+'px');ringBox.style.setProperty('--ly',(y*34)+'px');ringBox.style.setProperty('--tx',(-y*14)+'deg');ringBox.style.setProperty('--ty',(x*10)+'deg')});
ringBox.addEventListener('pointerleave',()=>['--lx','--ly','--tx','--ty'].forEach(k=>ringBox.style.removeProperty(k)));


/* ---------- off the clock (nature) ---------- */
const C='https://thumb.wikimedia.org/wikipedia/commons/thumb/';
const trips=[];const unusedTrips=[
 ['f/f0','Ladakh_motorcycling.jpg','Ladakh','Ville Hyvönen, CC BY-SA 2.0'],
 ['e/eb','Chicham_Bridge.jpg','Spiti','Shivendujha, CC BY-SA 4.0'],
 ['9/94','Rural_road_Uttarakhand_India.jpg','Uttarakhand','anurag agnihotri, CC BY 2.0'],
 ['4/45','Kollam-Paravur_Coastal_Road%2C_July_2015.jpg','Kerala','Arunvrparavur, CC BY-SA 3.0'],
 ['1/19','Havelock_Island%2C_Sandy_lagoon%2C_Andaman_Islands.jpg','Andaman','Vyacheslav Argenberg, CC BY 4.0']
];
/* sample stories, not real memories */
const stories=['Thin air, long straights, and tea at every stop.','A narrow bridge, a deep gorge, and one very slow crossing.','Fog so thick the road appeared a few metres at a time.','Sea on one side, palms on the other, no hurry at all.','The ride ended at the water, so we stayed for sunset.'
];
$('#line').innerHTML=trips.map((t,i)=>`<button class="polaroid" style="--t:${[-4,3,-2,4,-3][i]}deg" aria-pressed="false"><img loading="lazy" src="${C+t[0]}/${t[1]}/960px-${t[1]}" alt="${t[2]}"><span class="front">${t[2]}<em>Tap to turn</em></span><span class="back"><b>${t[2]}</b>${stories[i]}<small>Sample story. ${t[3]}</small></span></button>`).join('');
$$('.polaroid').forEach((p,i)=>{p.insertAdjacentHTML('afterbegin','<span class="peg" aria-hidden="true"></span>');
 const rest=[-3,2,-1.5,3,-2][i];let a=rest,v=0,raf=0;
 const swing=()=>{v+=(rest-a)*.018;v*=.965;a+=v;p.style.setProperty('--t',a+'deg');raf=Math.abs(v)+Math.abs(rest-a)>.02?requestAnimationFrame(swing):0};
 const push=k=>{if(still)return;v+=k;if(!raf)raf=requestAnimationFrame(swing)};
 /* come in from the left and it swings away to the left side of the peg, and the other way round */
 p.addEventListener('pointerenter',e=>{const b=p.getBoundingClientRect(),from=e.clientX<b.left+b.width/2?-1:1;push(from*(1+Math.min(1.6,Math.abs(e.movementX)/14)));hiss(.12,.12,2500,900)});
 p.addEventListener('pointermove',e=>{const r=p.getBoundingClientRect();p.style.setProperty('--gx',((e.clientX-r.left)/r.width*100)+'%');p.style.setProperty('--gy',((e.clientY-r.top)/r.height*100)+'%');if(Math.abs(e.movementX)>6)push(-e.movementX*.012)});
 p.onclick=()=>{p.setAttribute('aria-pressed',p.getAttribute('aria-pressed')!='true');sfx.paper();push(.5)};tilt(p,13)});
$('#pocket').innerHTML=[['On the road','Bike trips, and noticing how people find their way.'],['On the screen','Games from the cassette days onward.'],['In 3D','Blender and an eye trained on animation.'],['Making things','Small tools and plugins, such as Hive.']].map(x=>`<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('');

$$('#pocket>div').forEach(d=>tilt(d,9,'paper'));

/* ---------- character profile (game) ---------- */
const about=[
 ['Story',[
  ['The hook','A controller in my hands, a tiny soldier on the screen, and one question I could not shake: who made him move like that?'],
  ['The curiosity','Mario, Contra, Duck Hunt. I finished the levels, then kept staring at how things jumped, fell and exploded.'],
  ['Animation and VFX','From 2011 to 2020 I chased that question for a living, making things move and effects feel real in 3D.'],
  ['The turn','In 2020 I wanted people to use what I made, not only watch it. That led me to product design.'],
  ['What hooked me','Watching someone get stuck, changing one thing, and seeing them sail through. A level anyone can finish.'],
  ['Now','I design products with AI inside them, and build my own tools, such as Hive, to test ideas for real.']]],
 ['Abilities',[
  ['See motion','Nine years of timing and weight. I notice when a transition explains something and when it only decorates.'],
  ['Untangle flows','Admin panels, seller tools, CRM and ERP screens taught me to find the one path through many rules.'],
  ['Build systems','Tokens and components that stay consistent, which became the idea behind Hive.'],
  ['Design for agents','How people direct, check and trust AI that acts for them.'],
  ['Ship small','Tight MVP deadlines taught me what can wait.']]],
 ['Inventory',[
  ['The laptop','Figma, Claude Code, Cursor and Google AI Studio live here.'],
  ['The water bottle','Long sessions of flows and audits need it.'],
  ['The charger','Never leave without it.'],
  ['From the VFX years','Blender, Maya and an eye for light, timing and staging.'],
  ['Always carried','Curiosity about how a thing was made.']]],
 ['Side quests',[
  ['Working','At the desk, building side tools: Hive, Vernac for Indic languages, Vivid for palettes.'],
  ['Playing games','Controller out. I also make games: Design Arcade and Typing Arcade run inside design tools.'],
  ['Watching movies','Popcorn up. After nine years in VFX I still watch how a shot is built.']]]
];
const icons=['story','abilities','inventory','quests'].map(n=>`<img src="assets/icon-${n}.webp" alt="">`);
$('#tabs').innerHTML=about.map((a,i)=>`<button role="tab" aria-selected="false"><i aria-hidden="true">${icons[i]}</i><b>${a[0]}</b></button>`).join('');
let part=0,page=0;
function entry(){const list=about[part][1],e=list[page];document.dispatchEvent(new CustomEvent('me-page',{detail:page}));$('#entry').innerHTML=`<h3>${e[0]}</h3><p></p>`;typeIn($('#entry p'),e[1],11);
 $('#dots').innerHTML=list.map((x,k)=>`<button aria-label="${x[0]}" aria-current="${k==page}"></button>`).join('');
 $$('#dots button').forEach((b,k)=>b.onclick=()=>{page=k;entry();sfx.scrub()})}
function tab(i,first){part=i;page=0;document.dispatchEvent(new CustomEvent('me-tab',{detail:{i,first}}));$$('#tabs button').forEach((b,k)=>b.setAttribute('aria-selected',k==i));entry()}
const turnPage=d=>{const n=about[part][1].length;page=(page+d+n)%n;entry();sfx.card()};
$('#prev').onclick=()=>turnPage(-1);$('#next').onclick=()=>turnPage(1);
$$('#tabs button').forEach((b,i)=>b.onclick=()=>{tab(i,false);sfx.folder()});
tab(0,true);
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){tab(0,true);o.disconnect()}},{threshold:.4}).observe($('.select'));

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

/* ---------- the old computer: it switches on, then shows the menu ---------- */
const screenEl=$('#screen'),store={};
const games=['True or False','Car Race','Catch the Egg','Shoot Balls','Firing Line','Word Ladder'];
let shown=0;setInterval(()=>{$('#attract').textContent=games[shown++%games.length]},1500);$('#attract').textContent=games[0];
(()=>{const done=()=>{screenEl.dataset.state='on';$('#monlamp').classList.add('on')};if(still)return done();
 const lines=['STUDIO PC 64K','Checking memory... OK','Loading Design Arcade','Loading Typing Arcade','Ready.'];
 setTimeout(()=>{screenEl.dataset.state='line';tone(90,.25,.12,400)},700);
 setTimeout(()=>{screenEl.dataset.state='boot';lines.forEach((l,i)=>setTimeout(()=>{$('#boot').insertAdjacentHTML('beforeend',`<span>${l}</span>`);tone(900+i*60,.03,.02,null,'square')},i*330))},1300);
 setTimeout(done,3300)})();

/* ---------- the game room: pick an arcade, play inside its own home page ---------- */
/* name, file, native width, native height, note */
const arcades=[
 ['Design Arcade','design-arcade',640,800,'True or False, Car Race, Catch the Egg and Shoot Balls'],
 ['Typing Arcade','typing-arcade',940,720,'Firing Line, Word Ladder and more typing games']
];
const hud=$('#hud'),screenBox=$('#hudscreen'),shelf=$('#hudlist');
shelf.innerHTML=arcades.map((a,i)=>`<button class="cab c${i}"><i aria-hidden="true">${i?'<u>A</u><u>S</u><u>D</u>':'<u></u><u></u><u></u>'}</i><b>${a[0]}</b><small>${a[4]}</small><em>Open</em></button>`).join('');
addEventListener('message',e=>{const f=screenBox.querySelector('iframe');if(!f||e.source!==f.contentWindow||e.origin!==location.origin)return;const m=e.data&&e.data.pluginMessage;if(!m)return;
 const back=o=>e.source.postMessage({pluginMessage:o},location.origin);
 if(m.type=='load-prefs')back({type:'prefs-loaded',payload:{}});
 if(m.type=='storage-get')back({type:'storage-get-result',reqId:m.reqId,value:store[m.key]});
 if(m.type=='storage-set'){store[m.key]=m.value;back({type:'storage-set-ack',reqId:m.reqId})}});
function fit(){const f=screenBox.querySelector('iframe');if(!f)return;const a=arcades[+f.dataset.i],k=Math.min((screenBox.clientWidth-16)/a[2],(screenBox.clientHeight-16)/a[3],1.25);f.style.transform=`translate(-50%,-50%) scale(${k})`}
addEventListener('resize',fit);
function play(i){const a=arcades[i];$('#hudname').textContent=a[0];shelf.hidden=true;screenBox.hidden=false;$('#hudback').hidden=false;
 screenBox.innerHTML=`<iframe data-i="${i}" title="${a[0]}" src="games/${a[1]}.html" style="width:${a[2]}px;height:${a[3]}px"></iframe>`;fit();
 const f=screenBox.firstChild;f.onload=()=>{const doc=f.contentDocument;doc.head.insertAdjacentHTML('beforeend','<style>#btn-minimize{display:none!important}</style>');
  setTimeout(()=>{if(a[1]=='typing-arcade'&&doc.documentElement.dataset.theme!='dark')doc.querySelector('#btn-dark')?.click();f.focus()},250)}}
function shelfView(){screenBox.innerHTML='';screenBox.hidden=true;shelf.hidden=false;$('#hudback').hidden=true;$('#hudname').textContent='Pick an arcade'}
const zoomFrom=()=>{const a=$('.crtscreen').getBoundingClientRect();return{transform:`translate(${a.left+a.width/2-innerWidth/2}px,${a.top+a.height/2-innerHeight/2}px) scale(${a.width/innerWidth},${a.height/innerHeight})`,borderRadius:'60px'}};
function openRoom(){shelfView();const from=zoomFrom();hud.showModal();sfx.lock();if(!still)hud.animate([from,{transform:'none',borderRadius:'0px'}],{duration:520,easing:'cubic-bezier(.6,0,.2,1)'})}
function stop(){if(!hud.open)return;const done=()=>{hud.close();screenBox.innerHTML=''};if(still)return done();hud.animate([{transform:'none'},zoomFrom()],{duration:380,easing:'cubic-bezier(.6,0,.2,1)'}).onfinish=done}
$('#startgames').onclick=openRoom;
$$('.cab').forEach((b,i)=>b.onclick=()=>{sfx.folder();play(i)});
$('#hudback').onclick=shelfView;
$('#hudclose').onclick=stop;hud.addEventListener('cancel',e=>{e.preventDefault();stop()});

/* ---------- chat bar that types on its own ---------- */
const thoughts=['What if the audit ran while I design?','Tokens first, then components','Can a layout speak Hindi?','Make the empty state do some work','Let people check what the AI did','A game that lives inside Figma'];
const replies=['I can run that as a pass over your layers.','Good order. I will set the tokens up first.','Vernac does exactly that for Indic scripts.','Let us give it one clear next step.','I will show what changed and why.','Design Arcade started with that thought.'];
(()=>{const t=$('#typing'),log=$('#log');const say=(cls,text)=>{log.insertAdjacentHTML('beforeend',`<p class="${cls}">${text}</p>`);while(log.children.length>3)log.firstChild.remove()};
 if(still){say('me',thoughts[0]);say('bot',replies[0]);return}let i=0,n=0;
 (function step(){const s=thoughts[i%thoughts.length];t.textContent=s.slice(0,++n);
  if(n<s.length)return setTimeout(step,45+Math.random()*55);
  setTimeout(()=>$('#send').classList.add('go'),600);
  setTimeout(()=>{$('#send').classList.remove('go');t.textContent='';say('me',s);say('wait','<i></i><i></i><i></i>')},950);
  setTimeout(()=>{log.lastChild.remove();say('bot',replies[i%replies.length])},2100);
  setTimeout(()=>{n=0;i++;step()},4200)})()})();

/* ---------- footers ---------- */
let secs=9;setInterval(()=>{const c=$('#count');if(!c.offsetParent||c.getBoundingClientRect().top>innerHeight)return;secs=secs?secs-1:9;c.textContent=secs},1000);
$('#no').onclick=()=>{sfx.lock();scrollTo({top:0,behavior:still?'auto':'smooth'})};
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
function world(w){root.dataset.world=w;$$('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w==w));if(w!='game')stop();pals();road();deckScroll();loadScroll();signs();fontLabel()}
$$('[data-w]').forEach(b=>b.onclick=()=>world(b.dataset.w));
world(new URLSearchParams(location.search).get('world')||'game');
