/* Christmas snow for the home page. Loaded by xmas.js, so it only runs in Christmas mode (test with ?xmas=1).
   1. A layer of snow on top of the main buttons, bending with their corners.
   2. Two soft clumps on the top corners of the bookshelf.
   3. A little snow falling over the page (not over the camp, which has its own).
   All drawn here: no picture files. Light theme only. */
(()=>{
 if(!window.XMAS)return;
 const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const dark=()=>root.getAttribute('data-theme')==='dark';
 const dpr=()=>Math.min(2,devicePixelRatio||1);

 const css=document.createElement('style');
 css.textContent=`
  .xm-cap{position:absolute;pointer-events:none;max-width:none}
  .xm-capped{position:relative}
  .xm-shelfsnow{position:absolute;left:0;pointer-events:none;z-index:2;max-width:none}
  .xm-fall{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:40}
  /* Post it takes the same shape as the other buttons while the snow is on */
  html.xmas:not([data-theme="dark"]) button.xm-post{border-radius:14px;padding:11px 20px;font-weight:600}
  html[data-theme="dark"] :is(.xm-cap,.xm-shelfsnow,.xm-fall){display:none}
  @media print{.xm-cap,.xm-shelfsnow,.xm-fall{display:none}}`;
 document.head.append(css);

 /* ---------- one piece of snow resting on the top of a box ---------- */
 const bump=(v,at,wide)=>Math.exp(-(((v-at)/wide)**2));
 /* walk the top outline of a box: 0 is where the flat top begins, below 0 goes round the left corner and down */
 const walker=([x0,y,x1,r])=>{
  const Q=r*Math.PI/2,len=x1-x0-2*r;
  return{Q,len,at(v){
   if(v<-Q)return[x0,y+r+(-Q-v),-1,0];
   if(v<0){const a=-v/r;return[x0+r-r*Math.sin(a),y+r-r*Math.cos(a),-Math.sin(a),-Math.cos(a)]}
   if(v<=len)return[x0+r+v,y,0,-1];
   if(v<=len+Q){const a=(v-len)/r;return[x1-r+r*Math.sin(a),y+r-r*Math.cos(a),Math.sin(a),-Math.cos(a)]}
   return[x1,y+r+(v-len-Q),1,0]}};
 };
 /* kind: 'button' (thin, uneven layer) or 'big' / 'small' (shelf corner clumps) */
 function snow(g,c){
  const W=walker(c.box),{Q,len}=W,t=c.t,r=c.box[3],total=c.box[2]-c.box[0];
  let from,to,thick,under;
  if(c.kind==='button'){
   from=-Q*.8;to=len+Q*.8;const L=to-from;
   thick=v=>{const p=(v-from)/L,q=c.flip?1-p:p;return t*(.82+.2*Math.sin(q*9.5+1)+.12*Math.sin(q*23)+.25*bump(q,.74,.07))};
   under=v=>{const p=(v-from)/L,q=c.flip?1-p:p;return c.cover+t*.55*bump(q,.17,.028)+t*.35*(bump(p,.04,.04)+bump(p,.96,.04))};
  }else{
   const drop=t*.75,run=total*(c.kind==='big'?.36:.27);
   if(!c.flip){from=-Q-drop;to=run}else{from=len-run;to=len+Q+drop}
   const corner=c.flip?len:0,dir=c.flip?-1:1;
   thick=v=>{const d=(v-corner)*dir/run;return t*(.34+.78*bump(d,.1,.2)+.36*bump(d,.66,.2))};
   under=v=>{const d=(v-corner)*dir;return c.cover+t*.22*bump(d,-Q,t*.7)+t*.14*bump(d/run,.45,.09)};
  }
  const N=160,out=[],inn=[];
  for(let i=0;i<=N;i++){const v=from+(to-from)*(1-Math.cos(Math.PI*i/N))/2,[px,py,nx,ny]=W.at(v);
   const e=Math.sqrt(Math.max(0,Math.min(1,Math.min(v-from,to-v)/(t*1.25)))),o=thick(v)*e,u=under(v)*e;
   out.push([px+nx*o,py+ny*o]);inn.push([px-nx*u,py-ny*u])}
  const path=()=>{g.beginPath();out.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));for(let i=N;i>=0;i--)g.lineTo(...inn[i]);g.closePath()};
  const line=(a,dy,col,lw)=>{g.strokeStyle=col;g.lineWidth=lw;g.beginPath();a.forEach((p,i)=>i?g.lineTo(p[0],p[1]+dy):g.moveTo(p[0],p[1]+dy));g.stroke()};
  const soft=c.kind==='button',y=c.box[1],k=g.getTransform().a;
  g.save();g.shadowColor='rgba(22,32,90,.34)';g.shadowBlur=t*.45*k;g.shadowOffsetY=t*.2*k;
  const gr=g.createLinearGradient(0,y-t,0,y+r+t);gr.addColorStop(0,'#f4f8ff');gr.addColorStop(.3,'#ffffff');gr.addColorStop(1,soft?'#e6eefb':'#c3d2ec');
  g.fillStyle=gr;path();g.fill();g.restore();
  /* rounding inside the shape: shaded underside, light crest. Skipped where the browser cannot blur. */
  if(typeof g.filter==='string'){
   g.save();path();g.clip();g.filter=`blur(${t*(soft?.14:.13)*k}px)`;
   line(inn,-t*(soft?.08:.14),soft?'rgba(150,172,218,.5)':'rgba(112,140,196,.6)',t*(soft?.22:.34));
   line(out,t*.3,'rgba(255,255,255,.95)',t*.3);
   g.restore();
  }
  g.save();g.lineJoin='round';g.strokeStyle='rgba(128,152,204,.45)';g.lineWidth=Math.max(.6,t*.08);path();g.stroke();g.restore();
 }

 /* ---------- the buttons ---------- */
 const PAD=14,caps=new Map();
 const paintCap=b=>{
  const w=b.offsetWidth,h=b.offsetHeight;if(!w||!h)return;
  let c=caps.get(b);
  if(!c){c=document.createElement('canvas');c.className='xm-cap';c.setAttribute('aria-hidden','true');caps.set(b,c)}
  if(c.parentNode!==b)b.append(c);
  const s=getComputedStyle(b),r=Math.max(4,Math.min(parseFloat(s.borderTopLeftRadius)||0,h/2));
  const key=[w,h,r,dpr()].join();if(c.dataset.key===key)return;c.dataset.key=key;
  const cw=w+PAD*2,ch=h+PAD*2,k=dpr();
  Object.assign(c.style,{left:(-PAD-b.clientLeft)+'px',top:(-PAD-b.clientTop)+'px',width:cw+'px',height:ch+'px'});
  c.width=cw*k;c.height=ch*k;
  const g=c.getContext('2d');g.scale(k,k);
  snow(g,{kind:'button',box:[PAD,PAD,PAD+w,r],t:5.2,cover:1.2,flip:[...caps.keys()].indexOf(b)%2});
 };
 const buttons=()=>{
  const post=[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='Post it');
  post.forEach(b=>b.classList.add('xm-post'));
  const more=document.getElementById('seemore');
  [...document.querySelectorAll('a.btn'),...post,...(more?[more]:[])].forEach(b=>{
   if(b.closest('.xm-capskip,dialog'))return;
   if(!caps.has(b)){
    b.classList.add('xm-capped');
    new ResizeObserver(()=>paintCap(b)).observe(b);
    /* a button whose words change loses its snow: put it back */
    new MutationObserver(()=>{const c=caps.get(b);if(c&&c.parentNode!==b)b.append(c)}).observe(b,{childList:true});
   }
   paintCap(b);
  });
 };

 /* ---------- the bookshelf ---------- */
 /* board-14-3d.js tells us where the two top corners of the case are on the screen */
 let shelf=null,shelfKey='';
 window.xmShelf=(x0,x1,y)=>{
  const stage=document.querySelector('.shelfstage');if(!stage)return;
  const w=stage.clientWidth,s=(x1-x0)/491,key=[Math.round(x0),Math.round(x1),Math.round(y),w,dpr()].join();
  if(key===shelfKey&&shelf&&shelf.isConnected)return;shelfKey=key;
  if(!shelf||!shelf.isConnected){shelf=document.createElement('canvas');shelf.className='xm-shelfsnow';shelf.setAttribute('aria-hidden','true');stage.append(shelf)}
  const up=40,side=24,h=Math.ceil(y+40),k=dpr();
  Object.assign(shelf.style,{top:-up+'px',left:-side+'px',width:(w+side*2)+'px',height:(h+up)+'px'});
  shelf.width=(w+side*2)*k;shelf.height=(h+up)*k;
  const g=shelf.getContext('2d');g.scale(k,k);
  const box=[x0+side,y+up,x1+side,Math.max(3,7*s)];
  snow(g,{kind:'big',box,t:21*s,cover:3*s,flip:0});
  snow(g,{kind:'small',box,t:13*s,cover:2.5*s,flip:1});
 };

 /* ---------- a little falling snow ---------- */
 const fall=()=>{
  if(calm)return;
  const c=document.createElement('canvas');c.className='xm-fall';c.setAttribute('aria-hidden','true');document.body.append(c);
  const g=c.getContext('2d'),camp=document.getElementById('campcanvas'),end=camp&&(camp.closest('section,footer')||camp);
  let W=0,H=0,flakes=[],raf=0,last=0;
  const size=()=>{
   const k=Math.min(1.5,devicePixelRatio||1);W=innerWidth;H=innerHeight;c.width=W*k;c.height=H*k;g.setTransform(k,0,0,k,0,0);
   const n=W<760?20:42;
   flakes=Array.from({length:n},(_,i)=>({x:Math.random()*W,y:Math.random()*H,r:i%7===0?3.5+Math.random()*2:1.1+Math.random()*1.6,v:16+Math.random()*24,p:Math.random()*7,star:i%7===0}));
  };
  const frame=t=>{
   const dt=Math.min(.05,(t-last)/1000||0);last=t;
   g.clearRect(0,0,W,H);
   const floor=end?Math.min(H,end.getBoundingClientRect().top):H;
   for(const f of flakes){
    f.y+=f.v*dt;if(f.y>H+8){f.y=-8;f.x=Math.random()*W}
    if(f.y>floor)continue;
    const x=f.x+Math.sin(t/1400+f.p)*12,y=f.y;
    if(f.star){g.strokeStyle='rgba(112,154,212,.7)';g.lineWidth=1.1;g.lineCap='round';g.beginPath();
     for(let i=0;i<3;i++){const a=i*Math.PI/3+f.p+t/4000;g.moveTo(x-Math.cos(a)*f.r,y-Math.sin(a)*f.r);g.lineTo(x+Math.cos(a)*f.r,y+Math.sin(a)*f.r)}g.stroke()}
    else{g.fillStyle='rgba(128,166,220,.55)';g.beginPath();g.arc(x,y,f.r,0,7);g.fill();g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.arc(x-f.r*.2,y-f.r*.25,f.r*.55,0,7);g.fill()}
   }
   raf=requestAnimationFrame(frame);
  };
  const run=()=>{if(dark()){cancelAnimationFrame(raf);raf=0}else if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}};
  size();run();addEventListener('resize',size);
  new MutationObserver(run).observe(root,{attributes:true,attributeFilter:['data-theme']});
 };

 const start=()=>{
  buttons();fall();
  /* buttons that appear later (work cards, See more) get theirs too */
  let t;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(buttons,200)}).observe(document.body,{childList:true,subtree:true});
  if(document.fonts)document.fonts.ready.then(buttons);
  new MutationObserver(()=>setTimeout(buttons,60)).observe(root,{attributes:true,attributeFilter:['data-theme']});
 };
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',start);else start();
})();
