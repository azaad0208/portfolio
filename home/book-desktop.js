/* Wide screens, changing books: the book closes and slides aside, the next one is set down on the table from above, and opens.
   The real book is hidden while this runs; what is seen is drawn from copies of it, so it ends on the exact same picture. */
(()=>{
const tome=document.querySelector('#tome'),spread=document.querySelector('#spread');if(!tome||!spread)return;
const usual=readBook,quiet=matchMedia('(prefers-reduced-motion:reduce)');
/* the timeline, in ms: close, then the old one leaves while the new one comes down, then open */
const CLOSE=700,AWAY=[540,520],DROP=[900,600],LAND=.66 /* the share of the drop at which it touches the table */,OPEN=[1530,1200],END=OPEN[0]+OPEN[1],P='perspective(6000px) ' /* a long lens: the turning cover grows only a little as it comes toward you */;
/* soft motion blur: strongest where a part moves fastest, none at rest */
const blur=v=>v>.08?` blur(${v.toFixed(2)}px)`:'';
let busy=false,want=0,seen=false,hold=null; /* hold: freezes one moment, for checking frames */
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){seen=true;o.disconnect()}},{threshold:.5}).observe(tome);

const style=document.createElement('style');style.textContent=`
.rigbook{position:absolute;z-index:8;pointer-events:none}
.rigbook>*{position:absolute;box-sizing:border-box}
html body .tome .rigbook>.spread{left:0;top:0;width:100%;height:100%;margin:0;box-shadow:none;transition:none;transform-origin:50% 50%}
.rigbook>.cast{top:calc(100% - 10px);height:42px;right:0;filter:blur(4px);background:radial-gradient(50% 100% at 50% 10px,rgba(22,34,58,.32),rgba(22,34,58,.14) 55%,rgba(22,34,58,0))} /* starts a little under the book and is soft, so no straight edge shows below a tilted or lifted book */
.rigbook>.under{left:50%;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#140f2e66,#140f2e1f 45%,#140f2e00 85%)}
.rigbook>canvas{left:50%;top:0;width:50%;height:100%;border-radius:2px;transform-origin:left center}
.rigbook>.edge{left:50%;top:2px;width:5px;height:calc(100% - 4px);border-radius:1px;transform-origin:0 50%;background:linear-gradient(90deg,#0000002e,#00000000 50%,#0000002e),var(--c);visibility:hidden}
.rigbook>.gloss{left:50%;top:0;width:50%;height:100%;border-radius:2px;transform-origin:left center;background:linear-gradient(90deg,#0000004d,#ffffff26 5%,#0000 11%)}`;
document.head.append(style);

/* the edge of a hardcover is the cover cloth: take its colours from the right edge of the cover picture */
const edgeTone=cv=>{try{const g=cv.getContext('2d');let r=0,gr=0,b=0,n=0;for(const x of[.08,.16,.84,.92])for(const y of[.15,.3,.45,.6,.75,.88]){const d=g.getImageData(Math.round(cv.width*x),Math.round(cv.height*y),1,1).data;r+=d[0];gr+=d[1];b+=d[2];n++}return `rgb(${Math.round(r/n*.92)},${Math.round(gr/n*.92)},${Math.round(b/n*.92)})`}catch(e){return ''}};
/* one book as it stands now (call after its pages are in the real book) */
function rig(i){const box=document.createElement('div');box.className='rigbook';box.setAttribute('aria-hidden','true');
 /* exact size and place, fractions included: a rounded width would wrap the text differently */
 const at=spread.getBoundingClientRect(),home=tome.getBoundingClientRect(),edge=getComputedStyle(tome);
 Object.assign(box.style,{left:at.left-home.left-parseFloat(edge.borderLeftWidth)+'px',top:at.top-home.top-parseFloat(edge.borderTopWidth)+'px',width:at.width+'px',height:at.height+'px'});
 box.style.setProperty('--c',books[i]);
 const half=clip=>{const c=spread.cloneNode(true);c.removeAttribute('id');c.className='spread';c.style.cssText='';
  c.querySelectorAll('.opener,.leaf,.bookshadow').forEach(x=>x.remove());c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
  c.style.setProperty('--c',books[i]);c.style.clipPath=clip;return c};
 const add=(cls,tag='i')=>{const e=document.createElement(tag);if(cls)e.className=cls;box.append(e);return e};
 const cast=add('cast'),right=half('inset(0 0 0 50%)');box.append(right);
 const under=add('under'),left=half('inset(0 50% 0 0)');box.append(left);
 const cover=add('','canvas'),gloss=add('gloss'),rim=add('edge');const W=at.width/2; /* edge: the thickness of the hardcover board, seen on its free edge while it turns */
 cover.width=spread.offsetWidth;cover.height=spread.offsetHeight*2;window.coverArt(cover.getContext('2d'),cover.width,cover.height,kit[i][0]);
 const tone=edgeTone(cover);if(tone)box.style.setProperty('--edge',tone);
 tome.append(box);
 /* shut: 0 is wide open, 1 is closed. One leaf turns about the spine the whole way */
 const set=shut=>{const a=shut*180,rad=a*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad),over=a>90;
  left.style.visibility=over?'hidden':'visible';const tz=6*Math.min(1,sin*5); /* the board is turned about its middle, so the face and its edge meet at the halfway point */
  left.style.transform=a?P+`rotateY(${Math.min(a,90)}deg) translateZ(${tz}px)`:'none';left.style.filter=a?`brightness(${1-.22*sin})`+blur(.8*sin):'none'; /* flat means no effect at all, so the text is drawn as in the real book */
  cover.style.visibility=gloss.style.visibility=over?'visible':'hidden';
  cover.style.transform=gloss.style.transform=P+`rotateY(${Math.min(0,a-180)}deg) translateZ(${tz}px)`;cover.style.filter=`brightness(${1-.22*sin})`+blur(1.3*sin);
  right.style.visibility=shut>=1?'hidden':'visible';under.style.opacity=shut>=1?0:sin;
  cast.style.left=50*(1-sine(clamp((180-a)/150)))+'%'; /* the shadow spreads under the page as it lifts, in step with it */
  if(a<1||a>179)rim.style.visibility='hidden';else{rim.style.visibility='visible';
   rim.style.opacity=Math.min(1,sin*4);
   rim.style.transform=over?P+`rotateY(${a-180}deg) translateZ(${tz}px) translateX(${W}px) rotateY(90deg)`:P+`rotateY(${a}deg) translateZ(${tz}px) translateX(${-W}px) rotateY(90deg)`;
   rim.style.filter=over?cover.style.filter:left.style.filter}};
 box.style.transformOrigin='75% 50%'; /* the middle of the closed book */
 /* where the whole book is: moved across and down, size, tilt, and how high above the table */
 const put=(x,y,size,tilt,high,seen,soft)=>{box.style.translate=x||y?`${x}px ${y}px`:'none';box.style.scale=size==1?'none':size;box.style.rotate=tilt?tilt+'deg':'none';
  box.style.opacity=seen;box.style.filter=blur(soft).trim()||'none';
  /* lying flat, the shadow sits just under the book: wider and fainter while it is held up, tight and dark once it touches */
  cast.style.transform=high?`translateY(${high*30}px) scaleX(${1+.1*high})`:'none';cast.style.opacity=1-.6*high};
 return{box,set,put}}

const sine=t=>(1-Math.cos(Math.PI*t))/2,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,clamp=t=>Math.max(0,Math.min(1,t));
const ready=i=>Promise.race([Promise.all([window.logoImg(kit[i][0]),document.fonts.ready]),new Promise(r=>setTimeout(r,400))]).catch(()=>{});

async function change(i){
 busy=true;const from=book,d=(i-from+kit.length)%kit.length<=kit.length/2?1:-1;
 await Promise.all([ready(from),ready(i)]);
 spread.querySelectorAll('.opener,.leaf').forEach(x=>x.remove());spread.classList.remove('shut','closed');tome.classList.remove('waiting');
 const old=rig(from);old.set(0);spread.style.visibility='hidden';
 /* put the next book into the real (hidden) one */
 book=window.bookAt=i;tome.style.setProperty('--c',books[i]);
 document.querySelector('#pageno').textContent=`Book ${i+1} of ${kit.length}`;
 document.querySelector('#bleft').innerHTML=leftOf(i);document.querySelector('#bright').innerHTML=rightOf(i);
 document.dispatchEvent(new CustomEvent('book-show',{detail:i}));
 const next=rig(i);next.set(1);next.box.style.opacity=0;
 /* closed, a book sits on the right half; this much to the left puts it in the middle of the table */
 const mid=-spread.getBoundingClientRect().width/4,aside=spread.getBoundingClientRect().width*.3;let s1=false,s2=false,s3=false;
 const thud=()=>{if(typeof tone!='function')return;try{tone(92,.28,.26,38,'sine');tone(58,.2,.14,34,'sine',.025);hiss(.09,.32,900,160,'lowpass',0,.8)}catch(e){}},part=([at,ms],t)=>clamp((t-at)/ms),out3=t=>1-Math.pow(1-t,3);
 const draw=t=>{
  /* the old book: shuts, drifting to the middle, then glides aside and melts away well inside the page */
  const c=sine(clamp(t/CLOSE)),k=part(AWAY,t),g=ease(k);
  old.set(c);old.put(mid*c-d*aside*g,10*g,1-.05*g,-d*4*g,0,1-ease(clamp(k*1.1-.08)),3.2*Math.sin(Math.PI*k));
  /* the new one: comes down from above, slows as it nears the table, then opens as it slides into place */
  /* a heavy book laid down on its back: it comes down from above toward the table, cover up (so it grows a little, then settles to its size), touches and stays put (a heavy book does not bounce: it only presses down a hair and the shadow spreads for a moment), then it opens */
  const f=part(DROP,t),fall=clamp(f/LAND),h=1-fall*fall,bp=clamp((f-LAND)/(1-LAND)),press=Math.sin(bp*Math.PI)*(1-bp)*1.7,op=part(OPEN,t),o=ease(op),so=ease(clamp((op-.08)/.92)) /* heavy: the cover is slow to start, and the book follows a little behind it, then eases in at the end */;
  next.set(1-o);next.box.style.transform=P+`rotateX(${(5*h).toFixed(2)}deg)`;next.put(mid*(1-so),-26*h+.8*press,1+.16*h-.008*press,d*3*h*(1-bp*bp),h-.06*press,ease(clamp(f*5)),3.4*h*h*h)};
 swish(.06,1800,700,.35,0);
 await new Promise(done=>{let t=0,last=performance.now();const tick=now=>{
   if(hold===null)t+=Math.min(64,Math.max(0,now-last));else t=hold;last=now;draw(t);
   if(!s1&&t>DROP[0]){s1=true;swish(.05,700,2100,.35,0)}
   if(!s3&&t>DROP[0]+DROP[1]*LAND){s3=true;thud()} /* the sound of a heavy book on a table */
   if(!s2&&t>OPEN[0]){s2=true;swish(.07,700,2100,.45,0)}
   t<END?requestAnimationFrame(tick):done()};requestAnimationFrame(tick)});
 spread.style.visibility='';old.box.remove();next.box.remove();busy=false;
 if(want!==i)readBook(want)}

readBook=i=>{i=(i+kit.length)%kit.length;
 const mark=()=>document.querySelectorAll('.chips button').forEach((b,n)=>b.setAttribute('aria-pressed',n==i));
 want=i;
 if(busy){mark();return}
 if(i==book)return;
 if(!seen||innerWidth<=900||quiet.matches||document.documentElement.dataset.world!='trail')return usual(i);
 mark();change(i)};
window.deskBook={hold:t=>hold=t,times:[CLOSE,AWAY,DROP,OPEN]};
})();
