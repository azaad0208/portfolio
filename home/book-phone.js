/* Phone only: a book leaves the shelf, turns to face you and opens into two pages.
   One number P drives it all: 0 = on the shelf, FLY = closed and facing you, 1 = open. Closing is the same film backwards. */
(()=>{
const canvas=document.querySelector('#shelfcanvas');if(!canvas)return;
const box=canvas.parentElement,bar=box.querySelector('.readbar'),hint=box.querySelector('.taphint');if(!bar||!hint)return;
const narrow=matchMedia('(max-width:760px)'),FLY=.38;
const layer=document.createElement('div');layer.className='pbook';layer.hidden=true;layer.innerHTML='<div class="pwrap"></div>';box.append(layer);layer.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="pmb" x="-30%" y="-5%" width="160%" height="110%" color-interpolation-filters="sRGB"><feGaussianBlur id="pmbs" stdDeviation="0 0"/></filter></svg>');const pmbs=layer.querySelector('#pmbs');
const wrap=layer.firstChild,prev=bar.querySelector('.oprev'),next=bar.querySelector('.onext'),shutBtn=bar.querySelector('.oclose'),label=bar.querySelector('span');
let cur=0,P=0,raf=0,busy=false,dim=0,lastT=0,lastQ=0; /* dim: keeps the shelf from flashing bright between two books */
const io=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,sine=t=>(1-Math.cos(Math.PI*t))/2,clamp=t=>Math.max(0,Math.min(1,t));
const fit=()=>Math.min(1,(document.documentElement.clientWidth-10)/360);
const list=a=>`<ul>${a.map(t=>`<li>${t}</li>`).join('')}</ul>`;

/* the layer sits exactly over the shelf picture */
function cover_(){Object.assign(layer.style,{left:canvas.offsetLeft+'px',top:canvas.offsetTop+'px',width:canvas.clientWidth+'px',height:canvas.clientHeight+'px'})}
/* the edge of a hardcover is the cover cloth: take its colours from the right edge of the cover picture */
const edgeTone=cv=>{try{const g=cv.getContext('2d');let r=0,gr=0,b=0,n=0;for(const x of[.08,.16,.84,.92])for(const y of[.15,.3,.45,.6,.75,.88]){const d=g.getImageData(Math.round(cv.width*x),Math.round(cv.height*y),1,1).data;r+=d[0];gr+=d[1];b+=d[2];n++}return `rgb(${Math.round(r/n*.92)},${Math.round(gr/n*.92)},${Math.round(b/n*.92)})`}catch(e){return ''}};
function make(i){cur=(i+kit.length)%kit.length;const k=kit[cur],m=more[cur],z=fit();
 const left=`<h5>${k[0]}</h5><p class="psub">${k[1]}</p><h6>Why I reach for it</h6>${list(k[2])}<h6>Where it sits in my work</h6><p>${m[0]}</p>`;
 const right=`<h6>How I use it</h6>${list(k[3])}<h6>What I make with it</h6><p>${m[1]}</p><h6>One habit</h6><p>${m[2]}</p><p class="phabit">${k[4]}</p>`;
 const page=(html,n)=>`<div class="ppage"><div class="pfill">${html}</div><b>${n}</b></div>`;
 wrap.style.scale=z;
 wrap.innerHTML=`<div class="pb" style="--c:${books[cur]}"><i class="pfloor"></i><div class="phalf r">${page(right,2)}</div><div class="phalf l">${page(left,1)}</div><div class="pcover"><canvas width="528" height="780" aria-hidden="true"></canvas></div><canvas class="pspine" aria-hidden="true"></canvas><div class="bwrap"><div class="board"><div class="phalf l">${page(left,1)}</div><div class="bface"><canvas width="528" height="780" aria-hidden="true"></canvas></div><i class="pedge"></i></div></div></div>`;
 const cover=wrap.querySelector('.pcover canvas');window.coverArt(cover.getContext('2d'),528,780,k[0],()=>{});
 const bf=wrap.querySelector('.bface canvas');window.coverArt(bf.getContext('2d'),528,780,k[0],()=>{});
 
 const art=window.shelfBook&&window.shelfBook.face(cur),sp=wrap.querySelector('.pspine');
 if(art){sp.width=art.width;sp.height=art.height;sp.getContext('2d').drawImage(art,0,0)}
 label.textContent=k[0]}
/* longer books get slightly smaller type so nothing is cut off */
function trim(){wrap.querySelectorAll('.ppage').forEach(p=>{let f=11.4;p.style.fontSize=f+'px';while(p.firstChild.offsetHeight>p.clientHeight-22&&f>8){f-=.2;p.style.fontSize=f+'px'}})}
/* where this book's spine is on the shelf, measured from the middle of the shelf in the book's own units */
function slot(){const r=window.shelfBook.rect(cur),z=fit();return {x:(r.x+r.w/2-canvas.clientWidth/2)/z,y:(r.y+r.h/2-canvas.clientHeight/2)/z,w:r.w/z,h:r.h/z}}

/* soft motion blur: strongest where a part moves fastest, none at rest */
const blur=v=>v>.08?` blur(${v.toFixed(2)}px)`:'';
function render(p){P=p;const b=wrap.querySelector('.pb');if(!b||!window.shelfBook)return;const [floor,r,l,c,sp,bw]=b.children,bd=bw.firstChild,face=bd.children[1],back=bd.children[0],e=bd.children[2],o=slot();
 const f=io(clamp(p/FLY)),q=io(clamp((p-FLY-.05)/(1-FLY-.05))) /* heavy: the book rests a moment facing you, the cover is slow to start, and it eases in at the end */,deg=q*180,flying=f<1;
 window.shelfBook.out(p>0?cur:-1);
 canvas.style.filter=Math.max(f,dim)?`brightness(${1-.62*Math.max(f,dim)})`:'';
 floor.style.opacity=clamp((f-.6)/.4)*.8;floor.style.left=8+176*(1-q)+'px';
 r.style.visibility=flying?'hidden':'visible';sp.style.visibility=flying?'visible':'hidden';
 if(flying){/* a solid book turning: its spine narrows as its cover widens, both always the same height */
  b.style.transform='';bd.style.visibility='hidden';bw.style.filter='';l.style.visibility='hidden';c.style.visibility='visible';floor.style.transform='translateX(-88px)'; /* under the book, which is still centred */
  const a=sine(clamp((f-.04)/.92))*Math.PI/2,h=o.h+(260-o.h)*f;
  const sw=o.w*(h/o.h)*Math.cos(a),cw=176*(h/260)*Math.sin(a),cx=176+o.x*(1-f),top=130+o.y*(1-f)-h/2,left=cx-(sw+cw)/2;
  sp.style.width=o.w+'px';sp.style.height=o.h+'px';sp.style.transform=`translate(${left}px,${top}px) scale(${sw/o.w},${h/o.h})`;const mb='';sp.style.filter=`brightness(${1-.45*Math.sin(a)})`+mb;
  c.style.transformOrigin='0 0';c.style.transform=`translate(${left+sw-176}px,${top}px) scale(${cw/176},${h/260})`;c.style.filter=`brightness(${.55+.45*Math.sin(a)})`+mb;return}
 /* closed, the cover sits in the middle; opening slides the spine to the middle */
 floor.style.transform='';b.style.transform=q==1?'':`translate(${-88*(1-q)}px,0)`;
 const lift=Math.sin(deg*Math.PI/180);
 /* motion blur follows how fast the board is turning right now: none when still, a little at the fastest */
 const now=performance.now(),dt=now-lastT;let turn=0;if(lastT&&dt>0&&dt<120)turn=Math.abs(q-lastQ)*180/dt*1000;lastT=now;lastQ=q;
 const sd=1.2*Math.sin(deg*Math.PI/180)+5.5*Math.exp(-(((deg-90)/30)**2)); /* grows from the first lift, strongest when the cover edge faces you (halfway), fades to nothing as the book lies open */pmbs.setAttribute('stdDeviation',sd.toFixed(2)+' 0');bw.style.filter=sd>.25?'url(#pmb)':''; /* blurred as a whole, in screen direction, so the edge-on cover smears like a fast real page */ /* sideways blur only, like a camera following the turn */
 r.style.filter=q<.5?`brightness(${.72+.56*q})`:'';
 c.style.visibility='hidden';
 /* open all the way: the flat left page (sharp text). Otherwise a real board turns: cover on one side, page on the other, thick edge between, so nothing can jump */
 const done=q==1;l.style.visibility=done?'visible':'hidden';bd.style.visibility=done?'hidden':'visible';
 if(!done){bd.style.transform=`perspective(6000px) rotateY(${-deg}deg)`;
  const dim=`brightness(${1-.26*lift})`;face.style.filter=dim;back.style.filter=dim;e.style.filter=`brightness(${.9-.2*lift})`}}

function play(to,ms,done){cancelAnimationFrame(raf);const from=P,t0=performance.now();
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)ms=1;
 const step=now=>{const t=clamp((now-t0)/ms);render(from+(to-from)*t);if(t<1)raf=requestAnimationFrame(step);else done&&done()};raf=requestAnimationFrame(step)}
/* the flat picture has no shadow, the book on the shelf does: once it has landed the 3D book is drawn underneath and the picture fades off it, so the shadow settles in instead of jumping */
let fade=null;
function unfade(){if(fade){fade.onfinish=null;fade.cancel();fade=null}layer.style.pointerEvents=''}
function melt(el,done){unfade();layer.style.pointerEvents='none';fade=el.animate([{opacity:1},{opacity:0}],{duration:220,delay:70,easing:'ease-in-out',fill:'forwards'});fade.onfinish=()=>{done();unfade()}}
function reset(){unfade();cancelAnimationFrame(raf);busy=false;dim=0;P=0;wrap.innerHTML='';layer.hidden=true;bar.hidden=true;hint.hidden=false;canvas.style.filter='';window.shelfBook&&window.shelfBook.out(-1)}
function open(i){if(!narrow.matches||!window.shelfBook)return;unfade();busy=false;dim=0;layer.hidden=false;bar.hidden=false;hint.hidden=true;cover_();make(i);trim();P=0;render(0);swish(.07,700,2100,.4,.35);play(1,1750)}
function shut(){if(layer.hidden)return;if(fade){if(busy)reset();return}busy=false;dim=0;swish(.05,1800,600,.3,0);play(0,1600*P,()=>{bar.hidden=true;hint.hidden=false;melt(layer,reset)})}
/* another book: this one closes and goes back to its place on the shelf, then the next comes out and opens */
function swap(i){i=(i+kit.length)%kit.length;if(layer.hidden||busy||i==cur)return;busy=true;dim=.6;
 window.bookAt=i;document.querySelectorAll('.chips button').forEach((c,n)=>c.setAttribute('aria-pressed',n==i));
 swish(.05,1800,600,.3,0);
 play(0,Math.max(1,1400*P),()=>{if(!busy)return;melt(wrap,()=>{if(!busy)return;make(i);trim();render(0);swish(.07,700,2100,.4,.25);play(1,1500,()=>{busy=false;dim=0})})})}
const pick=i=>{if(fade&&!busy)reset();layer.hidden?open(i):swap(i)};

document.addEventListener('book-phone',e=>pick(e.detail));
document.querySelectorAll('.chips button').forEach((c,n)=>c.addEventListener('click',()=>pick(n)));
const words=()=>{const on=narrow.matches;hint.textContent=on?'Tap a book to open it':'Tap the book to open it';prev.setAttribute('aria-label',on?'Previous book':'Previous page');next.setAttribute('aria-label',on?'Next book':'Next page')};
words();
hint.onclick=()=>open(window.bookAt||0);prev.onclick=()=>swap(cur-1);next.onclick=()=>swap(cur+1);shutBtn.onclick=shut;
/* swipe the open book: left for the next one, right for the one before */
let from=null,swiped=false;
layer.addEventListener('pointerdown',e=>{from={x:e.clientX,y:e.clientY};swiped=false});
layer.addEventListener('pointermove',e=>{if(!from)return;const x=e.clientX-from.x,y=e.clientY-from.y;if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.3){from=null;swiped=true;swap(cur+(x<0?1:-1))}});
for(const t of ['pointerup','pointercancel'])layer.addEventListener(t,()=>from=null);
layer.onclick=e=>{if(swiped){swiped=false;return}if(!e.target.closest('.ppage'))shut()};
addEventListener('keydown',e=>{if(e.key=='Escape')shut()});
narrow.addEventListener('change',()=>{reset();words()});
document.addEventListener('portfolio-theme-change',reset);
window.phoneBook={render,make,trim,get p(){return P},get at(){return cur}};
})();
