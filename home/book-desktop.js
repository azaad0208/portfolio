/* Wide screens, changing books: the book closes, slides away as the next one slides in, and opens.
   The real book is hidden while this runs; what is seen is drawn from copies of it, so it ends on the exact same picture. */
(()=>{
const tome=document.querySelector('#tome'),spread=document.querySelector('#spread');if(!tome||!spread)return;
const usual=readBook,quiet=matchMedia('(prefers-reduced-motion:reduce)');
const CLOSE=720,SLIDE=560,OPEN=860,P='perspective(2400px) ';
let busy=false,want=0,seen=false,hold=null; /* hold: freezes one moment, for checking frames */
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){seen=true;o.disconnect()}},{threshold:.5}).observe(tome);

const style=document.createElement('style');style.textContent=`
.rigbook{position:absolute;z-index:8;pointer-events:none}
.rigbook>*{position:absolute;box-sizing:border-box}
html body .tome .rigbook>.spread{left:0;top:0;width:100%;height:100%;margin:0;box-shadow:none;transition:none;transform-origin:50% 50%}
.rigbook>.cast{top:100%;height:30px;right:0;background:radial-gradient(50% 100% at 50% 0,rgba(22,34,58,.32),rgba(22,34,58,.14) 55%,rgba(22,34,58,0))}
.rigbook>.under{left:50%;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#140f2e66,#140f2e1f 45%,#140f2e00 85%)}
.rigbook>canvas{left:50%;top:0;width:50%;height:100%;border-radius:2px;transform-origin:left center}
.rigbook>.gloss{left:50%;top:0;width:50%;height:100%;border-radius:2px;transform-origin:left center;background:linear-gradient(90deg,#0000004d,#ffffff26 5%,#0000 11%)}`;
document.head.append(style);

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
 const cover=add('','canvas'),gloss=add('gloss');
 cover.width=spread.offsetWidth;cover.height=spread.offsetHeight*2;window.coverArt(cover.getContext('2d'),cover.width,cover.height,kit[i][0]);
 tome.append(box);
 /* shut: 0 is wide open, 1 is closed. One leaf turns about the spine the whole way */
 const set=shut=>{const a=shut*180,rad=a*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad),over=a>90;
  left.style.visibility=over?'hidden':'visible';left.style.transform=a?P+`rotateY(${Math.min(a,90)}deg)`:'none';left.style.filter=a?`brightness(${1-.22*sin})`:'none'; /* flat means no effect at all, so the text is drawn as in the real book */
  cover.style.visibility=gloss.style.visibility=over?'visible':'hidden';
  cover.style.transform=gloss.style.transform=P+`rotateY(${Math.min(0,a-180)}deg)`;cover.style.filter=`brightness(${1-.22*sin})`;
  right.style.visibility=shut>=1?'hidden':'visible';under.style.opacity=shut>=1?0:sin;
  cast.style.left=50*(1-Math.max(0,cos))+'%'};
 return{box,set}}

const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,clamp=t=>Math.max(0,Math.min(1,t));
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
 const far=spread.offsetWidth*.56;let s1=false,s2=false;
 const draw=t=>{
  old.set(ease(clamp(t/CLOSE)));
  const k=ease(clamp((t-CLOSE)/SLIDE));
  old.box.style.translate=`${-d*far*k}px 0`;old.box.style.opacity=1-clamp(k*1.5-.35);
  next.box.style.translate=`${d*far*(1-k)}px 0`;next.box.style.opacity=clamp(k*1.5-.15);
  next.set(1-ease(clamp((t-CLOSE-SLIDE)/OPEN)))};
 swish(.06,1800,700,.35,0);
 await new Promise(done=>{let t=0,last=performance.now();const tick=now=>{
   if(hold===null)t+=Math.min(64,Math.max(0,now-last));else t=hold;last=now;draw(t);
   if(!s1&&t>CLOSE){s1=true;swish(.05,700,2100,.35,0)}
   if(!s2&&t>CLOSE+SLIDE){s2=true;swish(.07,700,2100,.45,0)}
   t<CLOSE+SLIDE+OPEN?requestAnimationFrame(tick):done()};requestAnimationFrame(tick)});
 spread.style.visibility='';old.box.remove();next.box.remove();busy=false;
 if(want!==i)readBook(want)}

readBook=i=>{i=(i+kit.length)%kit.length;
 const mark=()=>document.querySelectorAll('.chips button').forEach((b,n)=>b.setAttribute('aria-pressed',n==i));
 want=i;
 if(busy){mark();return}
 if(i==book)return;
 if(!seen||innerWidth<=900||quiet.matches||document.documentElement.dataset.world!='trail')return usual(i);
 mark();change(i)};
window.deskBook={hold:t=>hold=t,times:[CLOSE,SLIDE,OPEN]};
})();
