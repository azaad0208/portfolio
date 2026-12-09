/* Phone only: a book leaves the shelf, turns to face you and opens into two pages.
   One number P drives it all: 0 = on the shelf, FLY = closed and facing you, 1 = open. Closing is the same film backwards. */
(()=>{
const canvas=document.querySelector('#shelfcanvas');if(!canvas)return;
const box=canvas.parentElement,bar=box.querySelector('.readbar'),hint=box.querySelector('.taphint');if(!bar||!hint)return;
const narrow=matchMedia('(max-width:760px)'),FLY=.38;
const layer=document.createElement('div');layer.className='pbook';layer.hidden=true;layer.innerHTML='<div class="pwrap"></div>';box.append(layer);
const wrap=layer.firstChild,prev=bar.querySelector('.oprev'),next=bar.querySelector('.onext'),shutBtn=bar.querySelector('.oclose'),label=bar.querySelector('span');
let cur=0,P=0,raf=0,busy=false,dim=0; /* dim: keeps the shelf from flashing bright between two books */
const io=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,sine=t=>(1-Math.cos(Math.PI*t))/2,clamp=t=>Math.max(0,Math.min(1,t));
const fit=()=>Math.min(1,(document.documentElement.clientWidth-10)/360);
const list=a=>`<ul>${a.map(t=>`<li>${t}</li>`).join('')}</ul>`;

/* the layer sits exactly over the shelf picture */
function cover_(){Object.assign(layer.style,{left:canvas.offsetLeft+'px',top:canvas.offsetTop+'px',width:canvas.clientWidth+'px',height:canvas.clientHeight+'px'})}
function make(i){cur=(i+kit.length)%kit.length;const k=kit[cur],m=more[cur],z=fit();
 const left=`<h5>${k[0]}</h5><p class="psub">${k[1]}</p><h6>Why I reach for it</h6>${list(k[2])}<h6>Where it sits in my work</h6><p>${m[0]}</p>`;
 const right=`<h6>How I use it</h6>${list(k[3])}<h6>What I make with it</h6><p>${m[1]}</p><h6>One habit</h6><p>${m[2]}</p><p class="phabit">${k[4]}</p>`;
 const page=(html,n)=>`<div class="ppage"><div class="pfill">${html}</div><b>${n}</b></div>`;
 wrap.style.scale=z;
 wrap.innerHTML=`<div class="pb" style="--c:${books[cur]}"><i class="pfloor"></i><div class="phalf r">${page(right,2)}</div><div class="phalf l">${page(left,1)}</div><div class="pcover"><canvas width="528" height="780" aria-hidden="true"></canvas></div><canvas class="pspine" aria-hidden="true"></canvas></div>`;
 const cover=wrap.querySelector('.pcover canvas');window.coverArt(cover.getContext('2d'),528,780,k[0],()=>{});
 const art=window.shelfBook&&window.shelfBook.face(cur),sp=wrap.querySelector('.pspine');
 if(art){sp.width=art.width;sp.height=art.height;sp.getContext('2d').drawImage(art,0,0)}
 label.textContent=k[0]}
/* longer books get slightly smaller type so nothing is cut off */
function trim(){wrap.querySelectorAll('.ppage').forEach(p=>{let f=11.4;p.style.fontSize=f+'px';while(p.firstChild.offsetHeight>p.clientHeight-22&&f>8){f-=.2;p.style.fontSize=f+'px'}})}
/* where this book's spine is on the shelf, measured from the middle of the shelf in the book's own units */
function slot(){const r=window.shelfBook.rect(cur),z=fit();return {x:(r.x+r.w/2-canvas.clientWidth/2)/z,y:(r.y+r.h/2-canvas.clientHeight/2)/z,w:r.w/z,h:r.h/z}}

/* soft motion blur: strongest where a part moves fastest, none at rest */
const blur=v=>v>.08?` blur(${v.toFixed(2)}px)`:'';
function render(p){P=p;const b=wrap.querySelector('.pb');if(!b||!window.shelfBook)return;const [floor,r,l,c,sp]=b.children,o=slot();
 const f=io(clamp(p/FLY)),q=sine(clamp((p-FLY)/(1-FLY))),deg=q*180,flying=f<1;
 window.shelfBook.out(p>0?cur:-1);
 canvas.style.filter=Math.max(f,dim)?`brightness(${1-.62*Math.max(f,dim)})`:'';
 floor.style.opacity=clamp((f-.6)/.4)*.8;floor.style.left=8+176*(1-q)+'px';
 r.style.visibility=flying?'hidden':'visible';sp.style.visibility=flying?'visible':'hidden';
 if(flying){/* a solid book turning: its spine narrows as its cover widens, both always the same height */
  b.style.transform='';l.style.visibility='hidden';c.style.visibility='visible';floor.style.transform='translateX(-88px)'; /* under the book, which is still centred */
  const a=io(clamp((f-.08)/.84))*Math.PI/2,h=o.h+(260-o.h)*f;
  const sw=o.w*(h/o.h)*Math.cos(a),cw=176*(h/260)*Math.sin(a),cx=176+o.x*(1-f),top=130+o.y*(1-f)-h/2,left=cx-(sw+cw)/2;
  sp.style.width=o.w+'px';sp.style.height=o.h+'px';sp.style.transform=`translate(${left}px,${top}px) scale(${sw/o.w},${h/o.h})`;const mb=blur(1.8*Math.sin(Math.PI*f));sp.style.filter=`brightness(${1-.45*Math.sin(a)})`+mb;
  c.style.transformOrigin='0 0';c.style.transform=`translate(${left+sw-176}px,${top}px) scale(${cw/176},${h/260})`;c.style.filter=`brightness(${.55+.45*Math.sin(a)})`+mb;return}
 /* closed, the cover sits in the middle; opening slides the spine to the middle */
 floor.style.transform='';b.style.transform=q==1?'':`translate(${-88*(1-q)}px,0)`;
 const lift=Math.sin(deg*Math.PI/180);
 c.style.visibility=deg<90?'visible':'hidden';l.style.visibility=deg>=90?'visible':'hidden';
 c.style.transformOrigin='0 50%';c.style.transform=q?`perspective(1100px) rotateY(${-Math.min(90,deg)}deg)`:'';c.style.filter=q?`brightness(${1-.28*lift})`+blur(1.1*lift):'';
 r.style.filter=q<.5?`brightness(${.72+.56*q})`:'';
 l.style.transform=q==1?'':`perspective(1100px) rotateY(${180-Math.max(90,deg)}deg)`;l.style.filter=q==1?'':`brightness(${1-.28*lift})`+blur(1.1*lift)}

function play(to,ms,done){cancelAnimationFrame(raf);const from=P,t0=performance.now();
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)ms=1;
 const step=now=>{const t=clamp((now-t0)/ms);render(from+(to-from)*t);if(t<1)raf=requestAnimationFrame(step);else done&&done()};raf=requestAnimationFrame(step)}
function reset(){cancelAnimationFrame(raf);busy=false;dim=0;P=0;wrap.innerHTML='';layer.hidden=true;bar.hidden=true;hint.hidden=false;canvas.style.filter='';window.shelfBook&&window.shelfBook.out(-1)}
function open(i){if(!narrow.matches||!window.shelfBook)return;busy=false;dim=0;layer.hidden=false;bar.hidden=false;hint.hidden=true;cover_();make(i);trim();P=0;render(0);swish(.07,700,2100,.4,.35);play(1,1600)}
function shut(){if(layer.hidden)return;busy=false;dim=0;swish(.05,1800,600,.3,0);play(0,1400*P,reset)}
/* another book: this one closes and goes back to its place on the shelf, then the next comes out and opens */
function swap(i){i=(i+kit.length)%kit.length;if(layer.hidden||busy||i==cur)return;busy=true;dim=.6;
 window.bookAt=i;document.querySelectorAll('.chips button').forEach((c,n)=>c.setAttribute('aria-pressed',n==i));
 swish(.05,1800,600,.3,0);
 play(0,Math.max(1,950*P),()=>{if(!busy)return;make(i);trim();render(0);swish(.07,700,2100,.4,.25);play(1,1200,()=>{busy=false;dim=0})})}
const pick=i=>layer.hidden?open(i):swap(i);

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
