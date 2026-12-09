/* Christmas mode. It switches itself on from 15 Dec to 1 Jan and off again after that.
   To see it any time, add ?xmas=1 to the address. To hide it, add ?xmas=0. */
(()=>{
 const q=new URLSearchParams(location.search).get('xmas'),d=new Date(),m=d.getMonth(),day=d.getDate();
 const inSeason=(m==11&&day>=15)||(m==0&&day<=1);
 const on=q=='1'?true:q=='0'?false:inSeason;
 window.XMAS=on;if(!on)return;
 const root=document.documentElement;root.classList.add('xmas');
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

 /* a string of lights along the top of the page: a cable hung on small nails, glass bulbs that glow with a bright core and a soft halo */
 const lights=()=>{
  const top=document.getElementById('top');if(!top)return;
  const box=document.createElement('div');box.className='xm-lights';box.setAttribute('aria-hidden','true');top.append(box);
  const cols=[['#ff4a4a','#ffd6cf','#b81c27'],['#ffd23f','#fff7c9','#c99400'],['#3fd17f','#d8ffe8','#0f8f48'],['#4fa8ff','#d9eeff','#1766c9'],['#fff0c2','#ffffff','#d9b45a']];
  const defs=cols.map((c,i)=>`<radialGradient id="xh${i}"><stop offset="0" stop-color="${c[0]}" stop-opacity=".85"/><stop offset=".3" stop-color="${c[0]}" stop-opacity=".42"/><stop offset="1" stop-color="${c[0]}" stop-opacity="0"/></radialGradient>
   <radialGradient id="xg${i}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="${c[1]}"/><stop offset=".62" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`).join('')+
   `<linearGradient id="xnail" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9edf0"/><stop offset=".55" stop-color="#8d969c"/><stop offset="1" stop-color="#4d555b"/></linearGradient>`;
  const draw=()=>{
   const W=Math.round(top.clientWidth),pad=14,n=Math.max(2,Math.round((W-pad*2)/230)),sw=(W-pad*2)/n,sag=24,y0=7;
   let shadow='',wire='',gloss='',halos='',bulbs='',nails='',i=0;
   for(let k=0;k<=n;k++){const x=pad+k*sw;nails+=`<g transform="translate(${x.toFixed(1)} ${y0})"><circle r="6.5" fill="#000" opacity=".1" cy="2"/><circle r="4.4" fill="url(#xnail)"/><circle r="1.5" cx="-1.1" cy="-1.2" fill="#fff" opacity=".85"/></g>`}
   for(let k=0;k<n;k++){const x0=pad+k*sw,x1=x0+sw,xm=x0+sw/2,cy=y0+sag*2,d=`M${x0.toFixed(1)} ${y0}Q${xm.toFixed(1)} ${cy} ${x1.toFixed(1)} ${y0}`;
    shadow+=`<path d="${d}" transform="translate(0 4)"/>`;wire+=`<path d="${d}"/>`;gloss+=`<path d="${d}" transform="translate(0 -.8)"/>`;
    const cnt=Math.max(5,Math.round(sw/36));
    for(let j=1;j<cnt;j++){const t=j/cnt,u=1-t,x=u*u*x0+2*u*t*xm+t*t*x1,y=u*u*y0+2*u*t*cy+t*t*y0,dx=2*u*(xm-x0)+2*t*(x1-xm),dy=2*u*(cy-y0)+2*t*(y0-cy),ang=Math.atan2(dy,dx)*180/Math.PI,c=i%5,ph=((i*.53)%3).toFixed(2),dur=(1.9+(i%4)*.45).toFixed(2);
     halos+=`<circle class="xh" cx="${x.toFixed(1)}" cy="${(y+8).toFixed(1)}" r="21" fill="url(#xh${c})" style="animation-delay:-${ph}s;animation-duration:${dur}s"/>`;
     bulbs+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"><g transform="rotate(0)"><rect x="-2.6" y="-1" width="5.2" height="6" rx="1.2" fill="#1c3a28"/><rect x="-2.6" y="1.6" width="5.2" height=".9" fill="#0d2217" opacity=".6"/><path class="xg" d="M-2.6 5Q-6.2 9.4-4.6 13.4Q-3 17 0 17Q3 17 4.6 13.4Q6.2 9.4 2.6 5Z" fill="url(#xg${c})" style="animation-delay:-${ph}s;animation-duration:${dur}s"/><ellipse cx="-1.8" cy="9" rx="1" ry="2.4" fill="#fff" opacity=".8" transform="rotate(12 -1.8 9)"/></g></g>`;i++}}
   box.innerHTML=`<svg width="${W}" height="64" viewBox="0 0 ${W} 64"><defs>${defs}</defs>
    <g fill="none" stroke="#000" stroke-opacity=".13" stroke-width="3" stroke-linecap="round">${shadow}</g>
    <g fill="none" stroke="#173222" stroke-width="2.4" stroke-linecap="round">${wire}</g>
    <g fill="none" stroke="#5f9575" stroke-opacity=".7" stroke-width=".8" stroke-linecap="round">${gloss}</g>
    ${halos}${bulbs}${nails}</svg>`};
  draw();let w=top.clientWidth;new ResizeObserver(()=>{if(Math.abs(top.clientWidth-w)>2){w=top.clientWidth;draw()}}).observe(top);
  /* greeting: shows after the loading screen, stays about 6 seconds, then fades out and is removed */
  const note=document.createElement('p');note.className='xm-note';note.textContent='Happy holidays from Bengaluru';note.setAttribute('role','status');top.append(note);
  const show=()=>{requestAnimationFrame(()=>note.classList.add('in'));setTimeout(()=>{note.classList.remove('in');setTimeout(()=>note.remove(),900)},6200)};
  if(!root.classList.contains('booting'))setTimeout(show,900);
  else{const mo=new MutationObserver(()=>{if(!root.classList.contains('booting')){mo.disconnect();setTimeout(show,900)}});mo.observe(root,{attributes:true,attributeFilter:['class']});setTimeout(()=>{mo.disconnect()},20000)}
 };

 /* the pointer leaves a small trail of snowflakes (mouse only, never on touch screens) */
 const trail=()=>{
  if(calm||!matchMedia('(pointer: fine)').matches)return;
  /* snow crystal for the trail: six arms with side branches and a small tip, thin lines, ice-blue outline so it shows on light and dark pages */
  const arm='M16 16V3.4M16 11.8L11.9 7.7M16 11.8L20.1 7.7M16 7.9L13.5 5.4M16 7.9L18.5 5.4',rots=[0,60,120,180,240,300];
  const crystalBody=(ow,iw)=>{const arms=rots.map(r=>`<path transform="rotate(${r} 16 16)" d="${arm}"/>`).join(''),tips=rots.map(r=>`<circle transform="rotate(${r} 16 16)" cx="16" cy="3" r="1.3"/>`).join(''),hex='<polygon points="16,12.6 19,14.3 19,17.7 16,19.4 13,17.7 13,14.3"/>';
   return `<g fill="none" stroke="#3a78b8" stroke-width="${ow}" stroke-linecap="round" stroke-linejoin="round">${arms}${hex}</g><g fill="#3a78b8">${tips}</g><g fill="none" stroke="#fff" stroke-width="${iw}" stroke-linecap="round" stroke-linejoin="round">${arms}${hex}</g><g fill="#fff">${tips}</g>`};
  const svg=(size,inner,defs='')=>`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32"><defs>${defs}</defs>${inner}</svg>`;
  const flake=svg(32,crystalBody(2.7,1.2));
  root.style.setProperty('--xm-flake',`url("data:image/svg+xml,${encodeURIComponent(flake)}")`);
  let lx=-99,ly=-99,live=0,last=0;
  addEventListener('pointermove',e=>{
   if(e.pointerType!='mouse'||document.hidden)return;
   const now=performance.now(),dist=Math.hypot(e.clientX-lx,e.clientY-ly);
   if(dist<16||now-last<34||live>26)return;lx=e.clientX;ly=e.clientY;last=now;
   const f=document.createElement('i');f.className='xm-flake';const s=7+Math.random()*9;f.style.cssText=`left:${e.clientX-s/2}px;top:${e.clientY-s/2}px;width:${s}px;height:${s}px`;
   document.body.append(f);live++;
   const dx=(Math.random()-.5)*34,dy=18+Math.random()*34,r=(Math.random()-.5)*200,life=900+Math.random()*700;
   const a=f.animate([{transform:'translate(0,0) rotate(0deg) scale(.5)',opacity:0},{opacity:.95,offset:.16},{transform:`translate(${dx}px,${dy}px) rotate(${r}deg) scale(1)`,opacity:0}],{duration:life,easing:'cubic-bezier(.2,.6,.3,1)',fill:'forwards'});
   a.onfinish=()=>{f.remove();live--};
  },{passive:true});
 };

 const go=()=>{lights();trail()};
 document.readyState=='loading'?document.addEventListener('DOMContentLoaded',go):go();
})();
