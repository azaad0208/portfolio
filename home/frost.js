/* Christmas frost on the work cards. Loaded by xmas.js, so it only runs in Christmas mode (test with ?xmas=1).
   Point at a card and frost grows round the edge of its picture: many tiny feathery ice crystals,
   thickest in the corners, with a few snowflakes along the top. On phones the card in the middle of
   the screen gets it. All drawn here: no picture files. */
(()=>{
 if(!window.XMAS)return;

 const css=document.createElement('style');
 css.textContent=`
  .xm-frost{position:absolute;pointer-events:none;z-index:3;border-radius:10px;opacity:0;transition:opacity .35s ease-out}
  @media(hover:hover){#prints .print .shot:hover>.xm-frost,#prints .print .shot:focus-within>.xm-frost,.qcard:hover>.xm-frost{opacity:.85}}
  .shot.xm-cold>.xm-frost,.qcard.xm-cold>.xm-frost{opacity:.85}
  html[data-theme="dark"] .xm-frost{display:none}
  @media print{.xm-frost{display:none}}`;
 document.head.append(css);

 /* the same crystals every time */
 const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;

 /* one feather of ice: a short curved spine with fine needles on both sides */
 function feather(g,R,x,y,a,len){
  const step=1.7,n=Math.max(3,len/step|0),bend=(R()-.5)*.14;
  g.beginPath();
  for(let i=0;i<n;i++){
   a+=bend;const nx=x+Math.cos(a)*step,ny=y+Math.sin(a)*step,l=len*.3*(1-i/n)+.8;
   g.moveTo(x,y);g.lineTo(nx,ny);
   for(const d of[1,-1]){const s=a+d*(.95+R()*.2),m=l*(.6+R()*.6);g.moveTo(nx,ny);g.lineTo(nx+Math.cos(s)*m,ny+Math.sin(s)*m)}
   x=nx;y=ny;
  }
  g.stroke();
 }

 /* one six-armed snowflake */
 function flake(g,R,x,y,r){
  const turn=R();
  g.beginPath();
  for(let i=0;i<6;i++){
   const a=turn+i*Math.PI/3,c=Math.cos(a),s=Math.sin(a);g.moveTo(x,y);g.lineTo(x+c*r,y+s*r);
   for(const[at,size]of[[.45,.34],[.7,.24]])for(const d of[1,-1]){const px=x+c*r*at,py=y+s*r*at;g.moveTo(px,py);g.lineTo(px+Math.cos(a+d*.9)*r*size,py+Math.sin(a+d*.9)*r*size)}
  }
  g.stroke();
 }

 function paint(g,w,h){
  const R=rnd(97),m=Math.min(w,h),ice=a=>`rgba(232,244,255,${a})`;
  g.lineCap='round';

  /* a faint breath of cold right at the edge */
  g.save();g.filter=`blur(${m*.025}px)`;g.strokeStyle=ice(.14);g.lineWidth=m*.025;g.strokeRect(0,0,w,h);g.restore();

  /* a point on the edge, `deep` pixels in, with the direction that leads inward */
  const edge=(t,deep)=>{
   let p=t*2*(w+h);
   if(p<w)return[p,deep,Math.PI/2];p-=w;
   if(p<h)return[w-deep,p,Math.PI];p-=h;
   if(p<w)return[w-p,h-deep,-Math.PI/2];p-=w;
   return[deep,h-p,0];
  };
  /* how close to a corner a point is, 0 to 1 */
  const nearCorner=(x,y)=>Math.max(0,1-Math.hypot(Math.min(x,w-x),Math.min(y,h-y))/(m*.6));
  /* how far the frost reaches: uneven, and fuller in the corners */
  const reach=(x,y)=>{
   const corner=Math.max(0,1-Math.hypot(Math.min(x,w-x),Math.min(y,h-y))/(m*.55));
   return m*(.028+corner*corner*.11)*(.75+.35*Math.sin(x*.045+y*.031)+.25*Math.sin(x*.11-y*.087));
  };
  const count=Math.round((w+h)*.45);
  for(let i=0;i<count;i++){
   const t=R(),[ex,ey,inward]=edge(t,0);
   /* mostly in the corners: the middle of each side stays open, so each crystal can be seen */
   if(R()>.18+.82*nearCorner(ex,ey))continue;
   const far=reach(ex,ey),deep=R()*R()*far*.7,[x,y]=edge(t,deep);
   const fade=1-deep/(far+1);
   g.strokeStyle=ice((.28+R()*.45)*fade+.08);g.lineWidth=.55+R()*.35;
   feather(g,R,x,y,inward+(R()-.5)*1.9,Math.max(6,far*(.45+R()*.6)));
  }
  /* bright specks, like light catching the ice */
  for(let i=0;i<count;i++){
   const t=R(),[ex,ey]=edge(t,0),[x,y]=edge(t,R()*R()*reach(ex,ey));
   if(R()>.15+.5*nearCorner(ex,ey))continue;
   g.fillStyle=ice(.25+R()*.6);g.beginPath();g.arc(x,y,.35+R()*.7,0,7);g.fill();
  }

  /* snowflakes along the top, fading as they come down, more of them near the corners */
  for(let i=0;i<Math.round(w/28);i++){
   let u=R();u=u<.5?u*u*2:1-(1-u)*(1-u)*2;
   const down=R()*R(),x=u*w,y=down*h*.2,r=m*(.02+R()*R()*.038),a=(1-down*.7)*(.55+R()*.4);
   g.strokeStyle=ice(a);g.lineWidth=Math.max(.5,r*.11);flake(g,R,x,y,r);
  }
  /* soft out-of-focus dots */
  for(let i=0;i<Math.round(w/55);i++){
   const x=R()*w,y=R()*R()*h*.28,r=1.5+R()*R()*m*.022,soft=g.createRadialGradient(x,y,0,x,y,r);
   soft.addColorStop(0,ice(.26));soft.addColorStop(1,ice(0));g.fillStyle=soft;g.beginPath();g.arc(x,y,r,0,7);g.fill();
  }
 }

 /* one canvas laid exactly over the picture of each card */
 const painted=new WeakMap();
 const paintCard=shot=>{
  const pic=shot.querySelector(shot.classList.contains('qcard')?'.qin':'video,img');if(!pic)return;
  const w=pic.offsetWidth,h=pic.offsetHeight;if(!w||!h)return;
  let c=painted.get(shot);
  if(!c||!c.isConnected){c=document.createElement('canvas');c.className='xm-frost';c.setAttribute('aria-hidden','true');shot.append(c);painted.set(shot,c)}
  Object.assign(c.style,{left:pic.offsetLeft+'px',top:pic.offsetTop+'px',width:w+'px',height:h+'px'});
  if(c.dataset.size===w+'x'+h)return;c.dataset.size=w+'x'+h;
  const k=Math.min(2,devicePixelRatio||1),g=c.getContext('2d');
  c.width=w*k;c.height=h*k;g.scale(k,k);paint(g,w,h);
 };
 const later=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:800}):setTimeout(f,200);

 const start=()=>{
  const prints=document.getElementById('prints');if(!prints)return;
  /* phones have no pointing: a card gets its frost while it is in the middle of the screen */
  const touch=matchMedia('(hover: none)').matches;
  const mid=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&touch)paintCard(e.target);e.target.classList.toggle('xm-cold',touch&&e.isIntersecting)}),{rootMargin:'-42% 0px -42% 0px'});
  const close=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)later(()=>paintCard(e.target))}),{rootMargin:'200px'});

  const seen=new WeakSet();
  const watch=()=>document.querySelectorAll('.qcards .qcard,#prints .print .shot').forEach(s=>{if(seen.has(s))return;seen.add(s);
   close.observe(s);mid.observe(s);s.addEventListener('pointerenter',()=>paintCard(s))});
  watch();new MutationObserver(watch).observe(prints,{childList:true,subtree:true});

  let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>document.querySelectorAll('.qcard>.xm-frost,#prints .shot>.xm-frost').forEach(c=>paintCard(c.parentElement)),250)});
 };
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',start);else start();
})();
