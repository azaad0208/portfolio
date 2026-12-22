/* Christmas mode. It switches itself on from 15 Dec to 1 Jan and off again after that.
   To see it any time, add ?xmas=1 to the address. To hide it, add ?xmas=0. */
(()=>{
 const q=new URLSearchParams(location.search).get('xmas'),d=new Date(),m=d.getMonth(),day=d.getDate();
 const inSeason=(m==11&&day>=15)||(m==0&&day<=1);
 const on=q=='1'?true:q=='0'?false:inSeason;
 window.XMAS=on;if(!on)return;
 /* the lights along the top and the elves who carry them in come out on 25 Dec only. To see them any day, add ?xmas=1&elves=1 */
 const elfDay=new URLSearchParams(location.search).get('elves')=='1'||(m==11&&day==25);
 /* frost on the work cards */
 const fr=document.createElement('script');fr.src='home/frost.js?v=9';document.head.append(fr);
 /* snow on the buttons and the bookshelf, and a little falling */
 const sn=document.createElement('script');sn.src='home/snow.js?v=4';document.head.append(sn);
 const root=document.documentElement;root.classList.add('xmas');
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

 /* a string of lights along the top of the page: a cable hung on small nails, glass bulbs that glow with a bright core and a soft halo */
 const lights=()=>{
  const top=document.getElementById('top');if(!top)return;
  const box=document.createElement('div');box.className='xm-lights';box.setAttribute('aria-hidden','true');if(elfDay)top.append(box);
  const cols=[['#ff4a4a','#ffd6cf','#b81c27'],['#ffd23f','#fff7c9','#c99400'],['#3fd17f','#d8ffe8','#0f8f48'],['#4fa8ff','#d9eeff','#1766c9'],['#fff0c2','#ffffff','#d9b45a']];
  const defs=cols.map((c,i)=>`<radialGradient id="xh${i}"><stop offset="0" stop-color="${c[0]}" stop-opacity=".85"/><stop offset=".3" stop-color="${c[0]}" stop-opacity=".42"/><stop offset="1" stop-color="${c[0]}" stop-opacity="0"/></radialGradient>
   <radialGradient id="xg${i}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="${c[1]}"/><stop offset=".62" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`).join('')+
   `<linearGradient id="xnail" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9edf0"/><stop offset=".55" stop-color="#8d969c"/><stop offset="1" stop-color="#4d555b"/></linearGradient>`;
  /* rev: how much of the string is laid so far (null = all of it). Santa flies in first and lays it behind him. */
  let rev=calm?null:0;const geo={};
  const draw=()=>{
   const W=Math.round(top.clientWidth),pad=14,n=Math.max(2,Math.round((W-pad*2)/230)),sw=(W-pad*2)/n,sag=24,y0=7;Object.assign(geo,{W,pad,sw,sag,y0,bl:[]});
   let shadow='',wire='',gloss='',halos='',bulbs='',nails='',i=0;
   for(let k=0;k<=n;k++){const x=pad+k*sw;nails+=`<g transform="translate(${x.toFixed(1)} ${y0})"><circle r="6.5" fill="#000" opacity=".1" cy="2"/><circle r="4.4" fill="url(#xnail)"/><circle r="1.5" cx="-1.1" cy="-1.2" fill="#fff" opacity=".85"/></g>`}
   for(let k=0;k<n;k++){const x0=pad+k*sw,x1=x0+sw,xm=x0+sw/2,cy=y0+sag*2,d=`M${x0.toFixed(1)} ${y0}Q${xm.toFixed(1)} ${cy} ${x1.toFixed(1)} ${y0}`;
    shadow+=`<path d="${d}" transform="translate(0 4)"/>`;wire+=`<path d="${d}"/>`;gloss+=`<path d="${d}" transform="translate(0 -.8)"/>`;
    const cnt=Math.max(5,Math.round(sw/36));
    for(let j=1;j<cnt;j++){const t=j/cnt,u=1-t,x=u*u*x0+2*u*t*xm+t*t*x1,y=u*u*y0+2*u*t*cy+t*t*y0,dx=2*u*(xm-x0)+2*t*(x1-xm),dy=2*u*(cy-y0)+2*t*(y0-cy),ang=Math.atan2(dy,dx)*180/Math.PI,c=i%5,ph=((i*.53)%3).toFixed(2),dur=(1.9+(i%4)*.45).toFixed(2);
     geo.bl.push([x,y+8]);halos+=`<circle class="xh" cx="${x.toFixed(1)}" cy="${(y+8).toFixed(1)}" r="21" fill="url(#xh${c})" style="animation-delay:-${ph}s;animation-duration:${dur}s"/>`;
     bulbs+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"><g transform="rotate(0)"><rect x="-2.6" y="-1" width="5.2" height="6" rx="1.2" fill="#1c3a28"/><rect x="-2.6" y="1.6" width="5.2" height=".9" fill="#0d2217" opacity=".6"/><path class="xg" d="M-2.6 5Q-6.2 9.4-4.6 13.4Q-3 17 0 17Q3 17 4.6 13.4Q6.2 9.4 2.6 5Z" fill="url(#xg${c})" style="animation-delay:-${ph}s;animation-duration:${dur}s"/><ellipse cx="-1.8" cy="9" rx="1" ry="2.4" fill="#fff" opacity=".8" transform="rotate(12 -1.8 9)"/></g></g>`;i++}}
   box.innerHTML=`<svg width="${W}" height="64" viewBox="0 0 ${W} 64"><defs>${defs}<clipPath id="xrev"><rect id="xrevr" x="0" y="0" width="${rev===null?W:Math.max(0,rev)}" height="64"/></clipPath></defs><g${rev===null?'':' clip-path="url(#xrev)"'}>
    <g fill="none" stroke="#000" stroke-opacity=".13" stroke-width="3" stroke-linecap="round">${shadow}</g>
    <g fill="none" stroke="#173222" stroke-width="2.4" stroke-linecap="round">${wire}</g>
    <g fill="none" stroke="#5f9575" stroke-opacity=".7" stroke-width=".8" stroke-linecap="round">${gloss}</g>
    ${halos}${bulbs}${nails}</g></svg>`};
  /* Two elves run in from the left carrying the string of lights: the first one holds the cord that lays the lights, the second flicks pixie dust. A third elf hangs from the new wire by both hands and swings along behind them. They have soft shadows, puff a little dust when their boots land and leave a trail of sparkles, like the pointer does. All are Blender renders, 8 frame loops. */
  const EH={"a":[[[78,155],[146,167]],[[78,160],[146,172]],[[78,165],[146,176]],[[78,160],[146,172]],[[78,155],[146,167]],[[78,160],[146,172]],[[78,165],[146,176]],[[78,160],[146,172]]],"t":[[[78,155],[140,189]],[[78,160],[144,182]],[[78,165],[147,167]],[[78,160],[146,149]],[[78,155],[144,138]],[[78,160],[147,160]],[[78,165],[145,185]],[[78,160],[140,192]]],"h":[[[111,93],[113,101]],[[111,89],[112,105]],[[112,88],[112,106]],[[111,89],[112,105]],[[111,93],[113,101]],[[112,97],[113,97]],[[112,99],[112,95]],[[112,97],[113,97]]]};
  /* pixie dust: each speck is a four point star or a round glitter dot with its own soft glow, in gold, rose, sky and lilac */
  const GL=[['255,214,90','#e9a400','#ffd23f'],['255,150,205','#d9468f','#ff8ac8'],['130,210,255','#3a96e0','#7fd0ff'],['190,160,255','#7a56d6','#b9a0ff'],['255,236,160','#e9a400','#fff0a8']];
  const SPARK=GL.map(c=>[`url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M12 1 14.2 9.8 23 12 14.2 14.2 12 23 9.8 14.2 1 12 9.8 9.8Z' fill='${c[2].replace('#','%23')}' stroke='${c[1].replace('#','%23')}' stroke-width='1.1' stroke-linejoin='round'/></svg>")`,`url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='5.5' fill='${c[2].replace('#','%23')}' stroke='${c[1].replace('#','%23')}' stroke-width='1.1'/></svg>")`,c[0]]);
  const fly=()=>new Promise(done=>{
   const finish=()=>{rev=null;draw();done()};
   const imgs=['a','t','h'].map(k=>{const i=new Image();i.src=`assets/xmas/elf-lp-${k}.webp?v=1`;return i});
   Promise.all(imgs.map(i=>i.decode().catch(()=>0))).then(()=>{
    if(!imgs[0].naturalWidth)return finish();
    /* the elves stay in the strip above the headline, so they never cover any text: size and height come from where the headline starts */
    const hl=document.getElementById('headline'),avail=hl?hl.getBoundingClientRect().top-top.getBoundingClientRect().top:80,s=Math.max(.3,Math.min(.9,(avail-10)/114.5)),SW=112*s,SH=156*s,S=122*s,gw=S+SW,ty=3-44/312*SH,K=SW/224,KY=SH/312,floor=ty+273/312*SH;
    const hs=s*.85,SWh=112*hs,SHh=156*hs,Kh=SWh/224,KYh=SHh/312;
    const layer=document.createElement('div');layer.className='xm-fly';layer.setAttribute('aria-hidden','true');
    const defsE=[0,1,2,3].map(i=>`<radialGradient id="xeh${i}"><stop offset="0" stop-color="${cols[i][0]}" stop-opacity=".8"/><stop offset="1" stop-color="${cols[i][0]}" stop-opacity="0"/></radialGradient><radialGradient id="xeg${i}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${cols[i][1]}"/><stop offset=".62" stop-color="${cols[i][0]}"/><stop offset="1" stop-color="${cols[i][2]}"/></radialGradient>`).join('')+`<radialGradient id="xsh"><stop offset="0" stop-color="#1b1b4a" stop-opacity=".26"/><stop offset=".45" stop-color="#1b1b4a" stop-opacity=".12"/><stop offset="1" stop-color="#1b1b4a" stop-opacity="0"/></radialGradient>`;
    const bulb=i=>`<g class="eb"><circle class="xh" r="${14*s}" cy="${6*s}" fill="url(#xeh${i})" style="animation-delay:-${(i*.7).toFixed(1)}s"/><g transform="scale(${s*.8})"><rect x="-2.6" y="-1" width="5.2" height="6" rx="1.2" fill="#1c3a28"/><path class="xg" d="M-2.6 5Q-6.2 9.4-4.6 13.4Q-3 17 0 17Q3 17 4.6 13.4Q6.2 9.4 2.6 5Z" fill="url(#xeg${i})" style="animation-delay:-${(i*.7).toFixed(1)}s"/><ellipse cx="-1.8" cy="9" rx="1" ry="2.4" fill="#fff" opacity=".8"/></g></g>`;
    layer.innerHTML=`<svg class="xm-str" width="100%" height="190"><defs>${defsE}</defs><g class="shs"><ellipse class="sh0" rx="${SW*.4}" ry="${SW*.1}"/><ellipse class="sh1" rx="${SW*.4}" ry="${SW*.1}"/><ellipse class="sh2" rx="${SW*.3}" ry="${SW*.07}" opacity=".6"/></g><path class="cord" d="" fill="none" stroke="#173222" stroke-width="2.2" stroke-linecap="round"/><path class="car" d="" fill="none" stroke="#173222" stroke-width="2.2" stroke-linecap="round"/>${[0,1,2].map(j=>bulb((j+1)%4)).join('')}</svg>`+
     [['a',SW,SH],['t',SW,SH],['h',SWh,SHh]].map(([k,w,h])=>`<div class="xm-elf" style="width:${w}px;height:${h}px;background-image:url(assets/xmas/elf-lp-${k}.webp?v=1);background-size:${w*8}px ${h}px"></div>`).join('');
    top.append(layer);
    const els=[...layer.querySelectorAll('.xm-elf')],cord=layer.querySelector('.cord'),car=layer.querySelector('.car'),bs=[...layer.querySelectorAll('.eb')],shd=[0,1,2].map(i=>layer.querySelector('.sh'+i));
    const wy=x=>{const t=Math.min(1,Math.max(0,(x-geo.pad)/geo.sw%1||0));return x<geo.pad||x>geo.W-geo.pad?geo.y0:geo.y0+4*geo.sag*t*(1-t)};
    let live=0;const popped=[];
    /* pixie dust: fine glitter. Tiny glints (thin four point stars) and bright specks that flicker as they fall, in champagne gold, warm white, rose, sky and lilac. They drift down toward the viewer and are gone by the middle of the screen. Small on purpose: sparkle, not confetti. */
    const GP=[['#ffcb3d','#c98a00','255,203,61'],['#ffcb3d','#c98a00','255,203,61'],['#fff4c8','#d1a640','255,236,160'],['#ff8ac8','#d9468f','255,138,200'],['#7fd0ff','#3a96e0','127,208,255'],['#b9a0ff','#7a56d6','185,160,255']];
    const enc=c=>c.replace('#','%23');
    const GLINT=c=>`url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M12 0.5 13.1 10.9 23.5 12 13.1 13.1 12 23.5 10.9 13.1 0.5 12 10.9 10.9Z' fill='${enc(c[0])}' stroke='${enc(c[1])}' stroke-width='.9' stroke-linejoin='round'/><circle cx='12' cy='12' r='2.2' fill='%23fff'/></svg>")`;
    const DOT=c=>`url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='7' fill='${enc(c[0])}' stroke='${enc(c[1])}' stroke-width='2'/><circle cx='10' cy='10' r='2.6' fill='%23fff'/></svg>")`;
    const sf=.6+.5*s;
    const glit=(x,y,mode)=>{if(live>230)return;live++;const g=GP[Math.floor(Math.random()*GP.length)],r=Math.random(),kind=r<.5?0:1,sz=(kind?(5+Math.random()*7):(2.6+Math.random()*2.6))*sf,halo=sz*(kind?2.6:3.4),e=document.createElement('i');
     e.style.cssText=`left:${(x-halo/2).toFixed(1)}px;top:${(y-halo/2).toFixed(1)}px;width:${halo.toFixed(1)}px;height:${halo.toFixed(1)}px;background-image:${kind?GLINT(g):DOT(g)},radial-gradient(circle,rgba(${g[2]},.42) 0,rgba(${g[2]},.14) 38%,rgba(${g[2]},0) 70%);background-size:${(sz/halo*100).toFixed(0)}% ${(sz/halo*100).toFixed(0)}%,100% 100%;background-position:center,center;background-repeat:no-repeat`;layer.insertBefore(e,layer.querySelector('.xm-elf')||null);
     const D=Math.max(140,innerHeight*.5-(top.getBoundingClientRect().top+y)),reach=D*(.5+Math.random()*.5);
     const ang=mode=='pop'?Math.random()*6.283:-Math.PI*(.02+Math.random()*.34),sp=mode=='pop'?18+Math.random()*34:mode=='rain'?4:(mode=='burst'?34:12)+Math.random()*46,vx=Math.cos(ang)*sp*(mode=='pop'?1:.7)+(mode=='rain'?0:10),vy=Math.sin(ang)*sp,dur=(mode=='pop'?2200:3800)+Math.random()*2600,sway=5+Math.random()*9,ph=Math.random()*6.3,rot=(Math.random()-.5)*160,fq=1.6+Math.random()*1.6;
     const kf=[],N=26;for(let i=0;i<=N;i++){const t=i/N,tt=t*dur/1000;let px=vx*tt*(1-t*.55)-(mode=='rain'?0:t*t*20)+Math.sin(ph+t*7)*sway*t,py=vy*tt*(1-t*.6)+reach*Math.pow(t,1.5);py=Math.max(4-y,py);
      const tw=.25+.75*Math.abs(Math.sin(ph+t*dur/1000*fq*3.1+i*1.7)),depth=Math.max(0,Math.min(1,(D*.98-py)/(D*.5)));
      kf.push({transform:`translate(${px.toFixed(1)}px,${py.toFixed(1)}px) rotate(${(rot*t).toFixed(0)}deg) scale(${(i==0?.2:(.5+.6*tw)*(1+t*.6)).toFixed(2)})`,opacity:i==0||i==N?0:tw*(t<.88?1:(1-t)/.12)*depth*Math.max(0,Math.min(1,(x+px)/40,(geo.W-x-px)/40))})}
     e.animate(kf,{duration:dur,easing:'linear',fill:'forwards'}).onfinish=()=>{e.remove();live--}};
    const spark=(x,y,burst)=>glit(x,y,burst?'burst':'');
    /* a bulb pops with a flare of light and a ring of glitter as the new string reaches it */
    const FLARE=`url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><path d='M24 1 25.6 22.4 47 24 25.6 25.6 24 47 22.4 25.6 1 24 22.4 22.4Z' fill='%23fff' stroke='%23e0a526' stroke-width='1.2' stroke-linejoin='round'/></svg>")`;
    const pop=(x,y)=>{const sz=(26+Math.random()*8)*sf,e=document.createElement('i'),halo=sz*2.2;live++;
     e.style.cssText=`left:${(x-halo/2).toFixed(1)}px;top:${(y-halo/2).toFixed(1)}px;width:${halo.toFixed(1)}px;height:${halo.toFixed(1)}px;background-image:${FLARE},radial-gradient(circle,rgba(255,236,160,.8) 0,rgba(255,214,90,.3) 34%,rgba(255,214,90,0) 68%);background-size:${(sz/halo*100).toFixed(0)}% ${(sz/halo*100).toFixed(0)}%,100% 100%;background-position:center,center;background-repeat:no-repeat`;layer.append(e);
     e.animate([{transform:'scale(.15) rotate(0deg)',opacity:0},{transform:'scale(1) rotate(30deg)',opacity:1,offset:.28},{transform:'scale(.7) rotate(60deg)',opacity:0}],{duration:760,easing:'ease-out',fill:'forwards'}).onfinish=()=>{e.remove();live--};
     for(let q=0;q<5;q++)glit(x,y,'pop')};
    /* a small puff of dust where a boot lands */
    const puff=(x,y)=>{if(live>50)return;live++;const sz=11*s+4,e=document.createElement('i');e.className='xm-puff';e.style.cssText=`left:${(x-sz/2).toFixed(1)}px;top:${(y-sz/2).toFixed(1)}px;width:${sz}px;height:${sz*.7}px`;layer.append(e);
     e.animate([{transform:'translate(0,0) scale(.5)',opacity:.7},{transform:`translate(${-10*s-4}px,${-2*s}px) scale(1.9)`,opacity:0}],{duration:520,easing:'ease-out',fill:'forwards'}).onfinish=()=>{e.remove();live--}};
    const dist=geo.W+S+SW*1.2,dur=Math.min(5400,Math.max(3000,dist/.36)),t0=performance.now(),last=[-1,-1];
    const step=now=>{
     const p=Math.min(1,(now-t0)/dur),X=-S-SW*.85+p*dist,y=ty+Math.sin(p*Math.PI*3)*1.5,tm=now/1000;
     const k0=Math.floor((tm*15)%8),k1=Math.floor((tm*15+2.7)%8),k2=Math.floor((tm*11+5)%8),ks=[k0,k1];
     const xs=[X,X+S];
     const fd=c=>Math.max(0,Math.min(1,(c+SW*.1)/(SW*.8),(geo.W+SW*.1-c)/(SW*.8))),f=[fd(xs[0]+SW*.5),fd(xs[1]+SW*.5)];
     [0,1].forEach(i=>{els[i].style.opacity=f[i];shd[i].style.opacity=f[i];els[i].style.transform=`translate(${xs[i].toFixed(1)}px,${y.toFixed(1)}px)`;els[i].style.backgroundPositionX=-ks[i]*SW+'px';
      shd[i].setAttribute('cx',(xs[i]+SW*.5).toFixed(1));shd[i].setAttribute('cy',(floor+y-ty+1).toFixed(1));
      if(ks[i]!==last[i]){last[i]=ks[i];if((ks[i]==2||ks[i]==6)&&xs[i]>-SW&&xs[i]<geo.W)puff(xs[i]+SW*.44,floor+y-ty-1)}});
     const A=EH.a,T=EH.t,Hh=EH.h;
     const rb=[X+A[k0][0][0]*K,y+A[k0][0][1]*KY],rf=[X+A[k0][1][0]*K,y+A[k0][1][1]*KY];
     const tb=[X+S+T[k1][0][0]*K,y+T[k1][0][1]*KY],tf=[X+S+T[k1][1][0]*K,y+T[k1][1][1]*KY];
     /* the thrower flicks the dust when the near hand is up and forward */
     if(k1>=3&&k1<=5&&tf[0]>0&&tf[0]<geo.W)for(let q=0;q<(k1==4?4:2);q++)spark(tf[0]+6*K,tf[1]-2*KY,1);
     /* a light sprinkle all the time, so the dust keeps coming */
     else if(tf[0]>0&&tf[0]<geo.W&&Math.random()<.22)spark(tf[0]+6*K,tf[1]-2*KY);
     const rx=Math.max(0,rb[0]),wyv=wy(rx);
     if(geo.bl)geo.bl.forEach((b,i)=>{if(!popped[i]&&b[0]<rx-4&&b[0]>0&&b[0]<geo.W){popped[i]=1;pop(b[0],b[1])}});
     rev=rx;const r=document.getElementById('xrevr');if(r)r.setAttribute('width',rx.toFixed(1));
     cord.style.opacity=f[0];car.style.opacity=Math.min(f[0],f[1]);bs.forEach(b=>b.style.opacity=Math.min(f[0],f[1]));
     cord.setAttribute('d',rx>2&&rx<geo.W?`M${rb[0].toFixed(1)} ${rb[1].toFixed(1)}Q${(rb[0]-8).toFixed(1)} ${((rb[1]+wyv)/2).toFixed(1)} ${rx.toFixed(1)} ${wyv.toFixed(1)}`:'');
     const mx=(rf[0]+tb[0])/2,my=Math.max(rf[1],tb[1])+16*s;
     car.setAttribute('d',`M${rf[0].toFixed(1)} ${rf[1].toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${tb[0].toFixed(1)} ${tb[1].toFixed(1)}`);
     bs.forEach((b,j)=>{const t=(j+1)/4,u=1-t;b.setAttribute('transform',`translate(${(u*u*rf[0]+2*u*t*mx+t*t*tb[0]).toFixed(1)} ${(u*u*rf[1]+2*u*t*my+t*t*tb[1]).toFixed(1)})`)});
     /* the hanging elf holds the new wire with both hands and swings along behind */
     const gx=rb[0]-82*s,gy=wy(gx)+3*s,gs=[(Hh[k2][0][0]+Hh[k2][1][0])/2,(Hh[k2][0][1]+Hh[k2][1][1])/2];
     const fh=fd(gx);els[2].style.opacity=fh;shd[2].style.opacity=fh*.6;els[2].style.transform=`translate(${(gx-gs[0]*Kh).toFixed(1)}px,${(gy-gs[1]*KYh).toFixed(1)}px)`;els[2].style.backgroundPositionX=-k2*SWh+'px';
     shd[2].setAttribute('cx',(gx+Math.sin((k2/8)*Math.PI*2)*6*s).toFixed(1));shd[2].setAttribute('cy',(floor+1).toFixed(1));
     if(p<1)requestAnimationFrame(step);else{layer.querySelectorAll('.xm-elf,.xm-str').forEach(e=>e.remove());
      /* finale: when the elves have gone, the whole string flashes and a curtain of glitter sifts down across the full width */
      if(!calm)for(let i=0;i<64;i++)setTimeout(()=>{const x=geo.pad+Math.random()*(geo.W-geo.pad*2);glit(x,wy(x)+6+Math.random()*8,'rain')},i*32+Math.random()*60);
      setTimeout(()=>layer.remove(),9500);finish()}
    };
    requestAnimationFrame(step);
   });
  });
  if(elfDay){draw();let w=top.clientWidth;new ResizeObserver(()=>{if(Math.abs(top.clientWidth-w)>2){w=top.clientWidth;draw()}}).observe(top)}
  /* greeting: shows once Santa has gone, stays about 6 seconds, then fades out and is removed */
  const note=document.createElement('p');note.className='xm-note';note.textContent='Happy holidays from Bengaluru';note.setAttribute('role','status');top.append(note);
  const show=()=>{requestAnimationFrame(()=>note.classList.add('in'));setTimeout(()=>{note.classList.remove('in');setTimeout(()=>note.remove(),900)},6200)};
  const begin=()=>{if(calm||!elfDay)setTimeout(show,900);else setTimeout(()=>fly().then(()=>setTimeout(show,500)),150)};
  if(!root.classList.contains('booting'))begin();
  else{const mo=new MutationObserver(()=>{if(!root.classList.contains('booting')){mo.disconnect();begin()}});mo.observe(root,{attributes:true,attributeFilter:['class']});setTimeout(()=>{mo.disconnect()},20000)}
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
