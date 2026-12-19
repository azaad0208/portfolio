/* Board 10: rigged Blender character, blocky question world. Concept only. */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';

const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement;
const css=n=>getComputedStyle(root).getPropertyValue(n).trim();
/* the character is only fetched when its stage is near the screen; in the public page that stage is hidden, so it never downloads */
const loadModel=()=>new GLTFLoader().loadAsync('assets/abhishek3.glb?v=2');
const whenNear=el=>new Promise(res=>{const o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){o.disconnect();res()}},{rootMargin:'900px'});o.observe(el)}).then(loadModel);

const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.7,...o});
function part(parent,geo,color,x=0,y=0,z=0,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,typeof color=='string'?std(color):color);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
const ball=r=>new THREE.SphereGeometry(r,24,18);
const pill=(r,l)=>new THREE.CapsuleGeometry(r,l,6,16);
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
/* the three elves from the top of the page (the Blender renders in assets/xmas): a still picture of one frame from a sheet, standing as a small figure. k = a (red hat, green tunic), t (green hat, red tunic) or h (blue tunic, arms up). */
function elfSprite(k,frame,h){const tex=new THREE.TextureLoader().load(`assets/xmas/elf-rx-${k}.webp?v=1`);tex.colorSpace=THREE.SRGBColorSpace; /* relaxed standing pose, same three elves as the hero ones (docs/concepts/blender/elf_relaxed.py) */
 const m=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false});const sp=new THREE.Sprite(m);sp.center.set(.5,1-542/624);sp.scale.set(h*448/624,h,1);return sp}
/* the Christmas elf (same look as the fly-by elves), built from simple faceted parts. Used for the rider on the map bike and for the elf standing by the camp. */
const elfMat=(c,o={})=>std(c,{flatShading:true,roughness:.75,...o}),elfLow=r=>new THREE.IcosahedronGeometry(r,1);
const elfLimb=(par,A,B,r,cols)=>{const n=cols.length,dir=new THREE.Vector3().subVectors(B,A),len=dir.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize());
 cols.forEach((c,i)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len/n+.002,8),elfMat(c));m.position.copy(A).addScaledVector(dir,(i+.5)/n);m.quaternion.copy(q);m.castShadow=true;par.add(m)})};
const ELF={G:'#2f9a55',R:'#d6262e',W:'#ffffff',SK:'#f2cfa6',BR:'#6b3f24',GO:'#f2b12a'};
function elfHead(parent,x,y,z){const {W,R,SK,GO}=ELF,F=elfMat,head=new THREE.Group();head.position.set(x,y,z);parent.add(head);
 part(head,elfLow(.105),F(SK),0,0,0);
 for(const sx of [-1,1]){part(head,new THREE.SphereGeometry(.014,8,6),'#1c1a2e',sx*.04,.012,.098);part(head,new THREE.SphereGeometry(.018,8,6),F('#f29a9a'),sx*.07,-.03,.082);const e=part(head,new THREE.ConeGeometry(.03,.07,5),F(SK),sx*.108,.005,0);e.rotation.z=-sx*1.2}
 part(head,elfLow(.02),F('#eaa98a'),0,-.01,.108);
 const hat=new THREE.Group();hat.position.set(0,.075,-.01);hat.rotation.x=-.28;head.add(hat);
 part(hat,new THREE.TorusGeometry(.098,.03,6,14),F(W),0,0,0).rotation.x=Math.PI/2;
 part(hat,new THREE.ConeGeometry(.095,.19,8),F(R),0,.09,0);
 const tip=new THREE.Group();tip.position.set(0,.17,0);tip.rotation.x=-1.75;hat.add(tip);part(tip,new THREE.ConeGeometry(.05,.15,8),F(R),0,.06,0);part(tip,elfLow(.03),F(GO),0,.14,0);
 return head}
const group=(parent,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};

/* ---------- the character: hands and feet are placed on targets, so grips and floor contact stay true ---------- */
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const LIMBS={armL:['upperArmL','foreArmL','handL'],armR:['upperArmR','foreArmR','handR'],legL:['thighL','shinL','footL'],legR:['thighR','shinR','footR']};
function rig(gltf){
 const model=cloneSkinned(gltf.scene),yaw=new THREE.Group(),me=new THREE.Group();yaw.add(model);me.add(yaw);me.updateMatrixWorld(true);
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});
 const B={},rest={},par={},at={};
 for(const n of ['hips','spine','chest','neck','head','upperArmL','upperArmR','foreArmL','foreArmR','handL','handR','thighL','thighR','shinL','shinR','footL','footR','eyeL','eyeR']){
  const b=B[n]=model.getObjectByName(n);rest[n]=b.quaternion.clone();par[n]=b.parent.getWorldQuaternion(new THREE.Quaternion());at[n]=b.getWorldPosition(v3())}
 const hipRest=B.hips.position.clone(),q=new THREE.Quaternion(),e=new THREE.Euler();
 const apply=(n,delta)=>B[n].quaternion.copy(par[n]).invert().multiply(delta).multiply(par[n]).multiply(rest[n]);
 const turn=(n,r)=>apply(n,q.setFromEuler(e.set(r.x,r.y,r.z,'ZXY')));
 /* how far everything above a bone has already turned, in the model's own space */
 const above=n=>{model.updateWorldMatrix(true,true);const m=model.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(B[n].parent.getWorldQuaternion(new THREE.Quaternion()));return m.multiply(par[n].clone().invert())};
 const where=n=>{B[n].updateWorldMatrix(true,false);return me.worldToLocal(B[n].getWorldPosition(v3()))};
 function reach(key,target,pole){
  const [u,l,end]=LIMBS[key];B[l].quaternion.copy(rest[l]);
  const d1=at[l].clone().sub(at[u]),d2=at[end].clone().sub(at[l]),l1=d1.length(),l2=d2.length();
  model.updateWorldMatrix(true,true);
  const root=model.worldToLocal(B[u].getWorldPosition(v3())),goal=model.worldToLocal(me.localToWorld(target.clone()));
  const inv=model.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(me.getWorldQuaternion(new THREE.Quaternion()));
  const to=goal.clone().sub(root),d=Math.min(l1+l2-.002,Math.max(Math.abs(l1-l2)+.02,to.length()));to.normalize();
  const side=pole.clone().applyQuaternion(inv);side.addScaledVector(to,-side.dot(to)).normalize();
  const a=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));
  const mid=root.clone().addScaledVector(to,Math.cos(a)*l1).addScaledVector(side,Math.sin(a)*l1);
  const A1=new THREE.Quaternion().setFromUnitVectors(d1.clone().normalize(),mid.clone().sub(root).normalize());
  apply(u,above(u).invert().multiply(A1));
  const A2=new THREE.Quaternion().setFromUnitVectors(d2.clone().normalize(),root.clone().addScaledVector(to,d).sub(mid).normalize());
  apply(l,A1.clone().invert().multiply(A2));
 }
 return{me,yaw,model,B,at,hipRest,turn,reach,where,apply};
}

/* ---------- what the character does in each tab ---------- */
const S=Math.sin,C=Math.cos;
function base(t){const w=S(t*.55),br=S(t*1.8);return{
 yaw:0,pitch:0,move:v3(),look:v3(0,1.02,0),dist:4.9,
 hips:v3(.028+w*.012,-.018,0),hipsR:v3(0,0,-.035-w*.008),spine:v3(0,0,.03),chest:v3(br*.012,0,.018),head:v3(.02+br*.006,S(t*.37)*.14,.02+S(t*.5)*.02),
 handL:v3(-.37,.99+br*.006,.06),handR:v3(.35,.97+br*.006,.03),elbowL:v3(-.5,0,-1),elbowR:v3(.5,0,-1),
 footL:v3(-.19,.11,.08),footR:v3(.13,.11,-.01),kneeL:v3(-.2,0,1),kneeR:v3(.05,0,1),legs:true,arms:true}}
const acts={
 idle:base,
 wave:t=>{const p=base(t),k=S(t*7);p.handR.set(.53+k*.09,1.72-Math.abs(k)*.015,.13);p.elbowR.set(1,-.6,-.1);p.head.set(-.03,.04,-.08);return p},
 story:t=>{const p=base(t),a=S(t*1.5),b=S(t*.9);p.handL.set(-.09,1.27,.31);p.elbowL.set(-1,-.4,-.2);p.handR.set(.28+.07*a,1.24+.09*S(t*2.1),.29);p.elbowR.set(.9,-.5,-.3);const read=(t%6)<2.4;p.head.set(read?.24:0,read?-.22:.08+b*.12,read?0:b*.04);p.chest.y=read?-.06:.05;return p},
 abilities:t=>{const p=base(t),dip=still?0:(1-C(t*3.1))/2;const el=Math.asin((.55-.3*dip)/1.55);
  p.yaw=-1.42;p.pitch=Math.PI/2-el;p.move.set(.8,.05,0);p.look.set(0,.42,0);p.dist=4.6;
  p.hips.set(0,0,0);p.hipsR.set(0,0,0);p.spine.set(0,0,0);p.chest.set(0,0,0);p.head.set(-.55,0,0);p.legs=false;
  p.handL.set(-.64,.06,-.3);p.handR.set(-.64,.06,.3);p.elbowL.set(1,.3,-.7);p.elbowR.set(1,.3,.7);return p},
 inventory:t=>{const p=base(t);p.yaw=.35;p.look.set(.05,.7,0);p.dist=4.5;
  p.hips.set(0,-.46,-.06);p.hipsR.set(.08,0,0);p.spine.set(.2,0,0);p.chest.set(.14,0,0);p.head.set(.22,.1,0);
  p.footR.set(.2,.11,.3);p.kneeR.set(.15,0,1);p.footL.set(-.15,.12,-.45);p.kneeL.set(-.1,-.5,1);
  const u=(t%2.6)/2.6,out=S(Math.min(1,u*1.25)*Math.PI);
  p.handL.set(-.22,.5,.42);p.elbowL.set(-1,.2,-.3);p.handR.set(.06+out*.4,.46+out*.22,.46-out*.06);p.elbowR.set(1,.2,-.4);return p},
 quests:(t,page)=>{const p=base(t),mode=page%3;p.yaw=.5;p.look.set(.08,.86,.1);p.dist=4.6;
  p.hips.set(0,-.43,-.18);p.hipsR.set(0,0,0);p.spine.set(0,0,0);p.chest.set(.03,0,0);
  p.footL.set(-.17,.11,.27);p.footR.set(.17,.11,.27);p.kneeL.set(-.15,.3,1);p.kneeR.set(.15,.3,1);p.elbowL.set(-1,-.5,-.3);p.elbowR.set(1,-.5,-.3);
  if(mode==0){p.spine.x=.07;p.head.set(.16,S(t*.7)*.08,0);p.handL.set(-.14,.9+Math.max(0,S(t*11))*.025,.3);p.handR.set(.14,.9+Math.max(0,S(t*13+2))*.025,.3)}
  if(mode==1){p.spine.x=.1;const j=S(t*5)*.02;p.head.set(.04,S(t*1.4)*.05,S(t*2)*.03);p.handL.set(-.09+j,1.06+j,.27);p.handR.set(.09+j,1.06-j,.27)}
  if(mode==2){p.spine.x=-.16;p.chest.x=-.04;const u=(t%4)/4,eat=u<.5?S(u*2*Math.PI):0;p.head.set(-.06,S(t*.4)*.05,0);p.handL.set(-.12,.9,.2);p.handR.set(.2-.17*Math.max(0,eat),.95+.52*Math.max(0,eat),.2-.03*eat)}
  return p}
};

/* ---------- things they hold or sit with ---------- */
function props(scene,r){
 const set=()=>{const g=new THREE.Group();g.scale.setScalar(.001);g.visible=false;r.me.add(g);return g};
 const glasses=new THREE.Group();{const eyes=['eyeL','eyeR'].map(n=>r.at[n]);const rim=std('#16161a',{roughness:.3,metalness:.4});
  eyes.forEach(p=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.031,.0045,8,32),rim);t.position.set(p.x,p.y,p.z+.036);t.scale.x=1.18;glasses.add(t)});
  const mx=(eyes[0].x+eyes[1].x)/2,y=eyes[0].y,z=eyes[0].z+.036;part(glasses,box(.04,.006,.006),rim,mx,y+.008,z);
  eyes.forEach(p=>part(glasses,box(.006,.006,.15),rim,p.x+Math.sign(p.x-mx)*.04,y+.006,z-.07));r.me.add(glasses);r.B.head.attach(glasses)}
 const note=set();part(note,box(.19,.25,.02),'#c9452c');part(note,box(.17,.23,.012),'#f6efe0',0,0,.014);for(let i=0;i<5;i++)part(note,box(.11,.007,.002),'#6b6f86',-.01,.07-i*.034,.022);part(note,box(.012,.26,.026),'#2b2d3c',-.07,0,.002);
 const bag=set();part(bag,box(.42,.36,.26),'#1f8d80',0,.18,0);part(bag,box(.4,.04,.24),'#0c2f2c',0,.362,0);part(bag,box(.3,.16,.05),'#166e63',0,.13,.15);part(bag,box(.2,.014,.012),'#ffc23d',0,.205,.18);const strap=part(bag,new THREE.TorusGeometry(.11,.02,10,30),'#0c2f2c',0,.38,-.11);
 const laptop=()=>{const g=set();part(g,box(.34,.022,.24),'#b9bdc9',0,0,0);part(g,box(.3,.004,.14),'#3a3d4a',0,.013,-.01);const lid=new THREE.Group();lid.position.set(0,.012,.12);lid.rotation.x=.32;g.add(lid);part(lid,box(.34,.23,.014),'#b9bdc9',0,.115,.004);part(lid,box(.31,.2,.004),std('#78f0c0',{emissive:'#2fa87f',emissiveIntensity:.9}),0,.115,-.006);return g};
 const bottle=set();part(bottle,new THREE.CylinderGeometry(.045,.045,.2,24),'#5a78ff',0,.1,0);part(bottle,new THREE.CylinderGeometry(.022,.03,.05,18),'#e9e9f2',0,.225,0);
 const charger=set();part(charger,box(.09,.05,.09),'#f2f2f5',0,.025,0);part(charger,new THREE.TorusGeometry(.07,.008,8,40),'#f2f2f5',.1,.012,0).rotation.x=Math.PI/2;part(charger,box(.04,.02,.025),'#2b2d3c',.17,.012,0);
 const out=[laptop(),bottle,charger];
 const chair=set();{const wood='#7a4b2b';part(chair,box(.5,.07,.44),'#c9452c',0,.5,0);part(chair,box(.48,.5,.07),'#c9452c',0,.84,-.22);for(const x of [-.2,.2])for(const z of [-.17,.17])part(chair,box(.055,.48,.055),wood,x,.24,z)}
 const table=set();{part(table,box(1.1,.055,.52),'#8a5a34',0,.82,0);for(const x of [-.5,.5])for(const z of [-.2,.2])part(table,box(.06,.8,.06),'#5d3a20',x,.4,z);part(table,new THREE.CylinderGeometry(.045,.04,.09,20),'#ff5a4d',-.42,.9,.05)}
 const work=laptop();
 const screen=set();part(screen,box(.62,.37,.035),'#16171f',0,.25,0);const glow=part(screen,box(.57,.32,.006),std('#223',{emissive:'#4a6bff',emissiveIntensity:1}),0,.25,-.022);part(screen,box(.07,.08,.05),'#2b2d3c',0,.04,0);part(screen,box(.24,.016,.13),'#2b2d3c',0,.008,0);
 const pad=set();part(pad,box(.17,.055,.085),'#5a78ff');for(const x of [-.085,.085])part(pad,ball(.045),'#5a78ff',x,-.012,-.012,1,.8,1.15);part(pad,box(.04,.012,.012),'#f3ead8',-.05,.034,0);part(pad,box(.012,.012,.04),'#f3ead8',-.05,.034,0);part(pad,ball(.012),'#ffc23d',.05,.034,.012);part(pad,ball(.012),'#ff5a4d',.068,.034,-.008);
 const corn=set();part(corn,new THREE.CylinderGeometry(.1,.07,.18,20),'#e8452c',0,.09,0);for(let i=0;i<16;i++)part(corn,ball(.028),'#fff0bd',Math.cos(i*2.4)*.065*(i%3)/2,.19+(i%4)*.012,Math.sin(i*2.4)*.065*(i%3)/2);
 const blend=(o,want,k)=>{const s=o.scale.x+(want-o.scale.x)*k;o.scale.setScalar(Math.max(.001,s));o.visible=s>.04};
 const tmp=v3();
 return(act,page,t,k,since)=>{
  const mode=page%3,q=act=='quests',inv=act=='inventory';
  glasses.scale.setScalar(1);glasses.visible=act=='story'||q;
  blend(note,act=='story'?1:0,k);if(note.visible){note.position.copy(r.where('handL')).add(tmp.set(.02,.07,.035));note.rotation.set(-.35,.25,.05)}
  blend(bag,inv?1:0,k);bag.position.set(-.08,0,.5);
  out.forEach((o,i)=>{const start=i*2.6,have=inv&&since>start;blend(o,have?1:0,k);if(!have)return;
   const u=Math.min(1,(since-start)/2.1),spot=[[.52,.015,.34],[.46,0,.02],[-.52,0,.36]][i];
   o.position.set(-.05+(spot[0]+.05)*u,spot[1]*u+.3*(1-u)+S(u*Math.PI)*.42,.46+(spot[2]-.46)*u);o.rotation.y=(1-u)*3+(i?0:-.5)});
  blend(chair,q?1:0,k);chair.position.set(0,0,-.2);
  blend(table,q?1:0,k);table.position.set(0,0,.55);
  blend(work,q&&mode==0?1:0,k);work.position.set(0,.862,.43);
  blend(screen,q&&mode>0?1:0,k);screen.position.set(mode==1?.12:.24,.85,.7);screen.rotation.y=mode==1?0:.25;
  glow.material.emissive.setHSL(((t*(mode==2?.11:.35))%1),mode==2?.55:.8,.42);
  blend(pad,q&&mode==1?1:0,k);if(pad.visible){pad.position.copy(r.where('handL')).add(r.where('handR')).multiplyScalar(.5);pad.position.y+=-.02;pad.position.z+=.05;pad.rotation.x=.5}
  blend(corn,q&&mode==2?1:0,k);corn.position.set(.34,.85,.38);
 };
}

/* a canvas that only draws while it is on screen */
const LITE=matchMedia('(max-width:760px),(pointer:coarse)').matches;
/* what each level is asked to draw */
const LEVEL=window.TIER||'full',Q={full:{fps:60,dpr:1.6,shelf:2.5,sun:2048,refl:[1024,512,2],grass:1700},lite:{fps:30,dpr:1.35,shelf:1.75,sun:1024,refl:[512,256,0],grass:800},min:{fps:15,dpr:1,shelf:1.25,sun:0,refl:[256,128,0],grass:300}}[LEVEL];
/* the bike model is sent packed (about a third of the size) and opened here; the plain file is the fallback */
const bikeFile=async()=>{try{if(!window.DecompressionStream)throw 0;const r=await fetch('assets/bike4.glb.gz?v=5');if(!r.ok)throw 0;let b=await r.arrayBuffer();const h=new Uint8Array(b,0,2);if(h[0]==31&&h[1]==139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return b}catch(e){return (await fetch('assets/bike4.glb?v=5')).arrayBuffer()}};
const loadBike=(done,_,fail)=>bikeFile().then(b=>new GLTFLoader().parse(b,'',done,fail)).catch(fail||console.error);
/* On laptops the shelf and the camp are built ahead of time, one after the other, in moments when the visitor is
   not scrolling, so the page does not stall as they arrive. Phones and slow links build them on the way, as before. */
const ahead=[];let moved=0;
for(const e of ['scroll','wheel','pointerdown','keydown'])addEventListener(e,()=>moved=performance.now(),{passive:true});
const nextAhead=()=>{if(!ahead.length)return;
 if(document.hidden||performance.now()-moved<700){setTimeout(nextAhead,500);return}
 ahead.shift()();setTimeout(nextAhead,1500)};
function quietly(job){
 if(LEVEL!='full'||LITE||window.SLOWNET)return;
 ahead.push(job);if(ahead.length>1)return;
 /* at Christmas, wait until the elves have finished their run */
 const later=()=>setTimeout(nextAhead,window.XMAS?7500:2500);
 if(document.readyState=='complete')later();else addEventListener('load',later,{once:true});
}
function stage(canvas,camera,setup){
 let built=false;const go=()=>{if(built)return;built=true;near.disconnect();build(canvas,camera,setup)};
 const near=new IntersectionObserver(es=>{if(es[es.length-1].isIntersecting)go()},{rootMargin:LEVEL=='min'?'300px':canvas.id=='campcanvas'?'1600px':'900px'});near.observe(canvas);
 if(canvas.id=='shelfcanvas'||canvas.id=='campcanvas')quietly(go);
}
function build(canvas,camera,setup){
 let renderer;try{renderer=new THREE.WebGLRenderer({canvas,antialias:LEVEL!='min',alpha:true})}catch(e){/* no 3D on this device: the page carries on without it */document.documentElement.classList.add('nogl');if(canvas.id=='campcanvas'){window.campReady=true;document.dispatchEvent(new CustomEvent('camp-ready'))}return}
 renderer.setPixelRatio(canvas.id=='shelfcanvas'?Math.min(Math.max(devicePixelRatio*1.4,LEVEL=='full'?2:1),Q.shelf):Math.min(devicePixelRatio,Q.dpr));renderer.shadowMap.enabled=Q.sun>0;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene();
 const update=setup(scene,camera,renderer);
 /* shelf and camp: let the graphics card prepare in the background, then draw once even if not on screen yet */
 const big=canvas.id=='shelfcanvas'||canvas.id=='campcanvas';let compiled=!big,drawn=!big;
 if(big)(renderer.compileAsync?renderer.compileAsync(scene,camera):Promise.resolve()).catch(()=>{}).then(()=>compiled=true);
 let seen=false,last=0,w=0,h=0,time=0,slow=0,count=0,skip=40;
 /* the road map keeps its smoothness on phones: it is a light scene and the bike is meant to glide */
 const cap=canvas.id=='ridemap'?(LEVEL=='min'?30:60):Q.fps;
 new IntersectionObserver(es=>seen=es[0].isIntersecting).observe(canvas);
 renderer.setAnimationLoop(now=>{const warm=canvas.id=='campcanvas'&&!window.campReady;if(!compiled||!(seen||warm||!drawn)||!canvas.clientWidth)return;drawn=true;
  const gap=now-last;if(gap<1000/cap-5)return;const dt=Math.min(.1,gap/1000);last=now;
  /* if the device cannot keep up, draw fewer pixels, a step at a time */
  if(seen&&gap<400){if(skip)skip--;else{slow+=gap;if(++count==60){const avg=slow/count;(window.FPSNOW||(window.FPSNOW={}))[canvas.id]=Math.round(1000/avg)+' fps';if(avg>1000/cap*1.6&&renderer.getPixelRatio()>1){renderer.setPixelRatio(Math.max(1,renderer.getPixelRatio()-.25));w=0}slow=count=0}}}
  if(canvas.clientWidth!=w||canvas.clientHeight!=h){w=canvas.clientWidth;h=canvas.clientHeight;renderer.setSize(w,h,false);if(camera.isPerspectiveCamera){camera.aspect=w/h;camera.updateProjectionMatrix()}}
  time+=dt;update(time,dt,w/h);renderer.render(scene,camera)});
}
function lights(scene,rim){
 scene.add(new THREE.HemisphereLight('#fff4e6','#454066',1.5));
 const sun=new THREE.DirectionalLight('#fff2e2',2.2);sun.position.set(2.5,5,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-3});scene.add(sun);
 if(rim){const back=new THREE.DirectionalLight('#fff',2.4);back.position.set(-3,2.5,-3);scene.add(back);return back}
}

/* ---------- about the player ---------- */
const hero=document.querySelector('#mestage');
if(hero)whenNear(hero).then(gltf=>stage(hero,new THREE.PerspectiveCamera(28,1,.1,60),(scene,camera)=>{
 const rim=lights(scene,true);const r=rig(gltf);scene.add(r.me);const doProps=props(scene,r);
 const disc=part(scene,new THREE.CylinderGeometry(1.08,1.2,.14,64),std('#222228',{roughness:.4}),0,-.075,0);disc.receiveShadow=true;
 const rings=[1.24,1.44].map((R,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(R,.012,8,100,i?Math.PI*1.4:Math.PI*2),new THREE.MeshBasicMaterial());m.rotation.x=Math.PI/2;m.position.y=-.1;scene.add(m);return m});
 const names=['story','abilities','inventory','quests'];
 let act='wave',until=0,start=0,spin=0,drag=null,look={x:0,y:0},clock=0,tab=0,page=0,first=true,cur=null;
 const go=a=>{act=a;start=clock};
 document.addEventListener('me-tab',e=>{tab=e.detail.i;page=0;if(e.detail.first){go('wave');until=clock+3}else{until=0;go(names[tab])}});
 document.addEventListener('me-page',e=>{if(page!=e.detail&&act=='quests')start=clock;page=e.detail});
 document.querySelector('#sayhi').onclick=()=>{go('wave');until=clock+2.8};
 hero.onpointerdown=e=>{drag=e.clientX;hero.setPointerCapture(e.pointerId)};
 hero.onpointermove=e=>{const b=hero.getBoundingClientRect();look={x:(e.clientX-b.left)/b.width-.5,y:(e.clientY-b.top)/b.height-.5};if(drag!=null){spin+=(e.clientX-drag)*.012;drag=e.clientX}};
 hero.onpointerup=hero.onpointercancel=()=>drag=null;hero.onpointerleave=()=>look={x:0,y:0};
 const mix=(a,b,k)=>{for(const key in b){const v=b[key];if(v&&v.isVector3)a[key].lerp(v,k);else if(typeof v=='number')a[key]+=(v-a[key])*k;else a[key]=v}};
 return(t,dt,aspect)=>{clock=t;
  if(first){first=false;until=t+3}
  if(until&&t>until){until=0;go(names[tab])}
  const mark=css('--mark');rim.color.set(mark);rings.forEach((m,i)=>{m.material.color.set(i?css('--line'):mark);m.rotation.z=t*(i?.5:0)});
  const since=still?9:t-start,want=acts[act](still?1:t-start+.01,page),k=still?1:1-Math.exp(-dt*6.5);
  if(!cur)cur=want;else mix(cur,want,k);
  const p=cur,turn=r.turn;
  r.yaw.rotation.y=p.yaw;r.yaw.position.copy(p.move);r.model.rotation.x=p.pitch;
  r.B.hips.position.set(r.hipRest.x+p.hips.x,r.hipRest.y+p.hips.y,r.hipRest.z+p.hips.z);
  turn('hips',p.hipsR);turn('spine',p.spine);turn('chest',p.chest);
  turn('head',v3(p.head.x+look.y*.18,p.head.y+look.x*.45,p.head.z));
  r.reach('armL',p.handL,p.elbowL);r.reach('armR',p.handR,p.elbowR);
  if(p.legs){r.reach('legL',p.footL,p.kneeL);r.reach('legR',p.footR,p.kneeR);for(const f of ['footL','footR']){r.B[f].parent.updateWorldMatrix(true,false)}}
  else for(const n of ['thighL','thighR','shinL','shinR'])turn(n,v3());
  const blink=(t%3.7)<.11?.12:1;for(const n of ['eyeL','eyeR'])r.B[n].scale.z=blink;
  if(drag==null)spin*=1-Math.min(1,dt*1.8);r.me.rotation.y=spin;
  doProps(act,page,t,still?1:Math.min(1,dt*5),since);
  const dist=Math.max(p.dist,3.5/aspect);camera.position.set(0,p.look.y+.42,dist);camera.lookAt(p.look)};
}));

/* ---------- ask the player: a small blocky world you can walk and jump in ---------- */
const level=document.querySelector('#level');
if(level)stage(level,new THREE.PerspectiveCamera(30,1,.1,100),(scene,camera)=>{
 lights(scene);
 const cube=new THREE.BoxGeometry(1,1,1),cache={};
 const m=c=>cache[c]||(cache[c]=std(c,{roughness:.85}));
 const vox=(parent,x,y,z,sx,sy,sz,c)=>{const o=new THREE.Mesh(cube,m(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;parent.add(o);return o};
 /* the player, drawn pixel by pixel */
 const C={H:'#1e1512',S:'#d09068',D:'#b97a55',W:'#ffffff',K:'#20130f',M:'#2a1a14',T:'#f4f0e6',G:'#cfc8ba',J:'#2f4272',B:'#4a2e20'},PX=.085;
 const sprite=(rows,depth,front)=>{const g=new THREE.Group(),w=rows[0].length;rows.forEach((r,y)=>[...r].forEach((k,x)=>{if(k=='.')return;const px=(x-(w-1)/2)*PX,py=(rows.length-1-y)*PX,face=front&&'WKMD'.includes(k);
   vox(g,px,py,0,PX,PX,PX*depth,C[face?'S':k]);if(face)vox(g,px,py,PX*depth/2+PX*.12,PX,PX,PX*.35,C[k])}));return g};
 const me=new THREE.Group(),body=new THREE.Group();me.add(body);scene.add(me);
 const head=sprite(['..HHHHHHH..','.HHHHHHHHH.','HHHSSSSSHHH','HSSSSSSSSSH','HSHHSSSHHSH','SSWKSSSKWSS','SSSSSDSSSSS','.SSMMMMMSS.','.SSSWWWSSS.','..SSHHHSS..','...SSSSS...'],7,true);head.position.y=12*PX;body.add(head);
 const torso=sprite(['TTTGTTT','TTTGTTT','TTTGTTT','TTTGTTT','TTTGTTT','TTTGTTT','JJJJJJJ'],4,false);torso.position.y=5*PX;body.add(torso);
 const limbV=(x,y,rows,depth)=>{const pivot=new THREE.Group();pivot.position.set(x*PX,y*PX,0);const s=sprite(rows,depth,false);s.position.y=-(rows.length-1)*PX;pivot.add(s);body.add(pivot);return pivot};
 const armL=limbV(-4.6,11,['TT','TT','TT','TT','SS','SS'],3),armR=limbV(4.6,11,['TT','TT','TT','TT','SS','SS'],3);
 const legL=limbV(-1.9,4,['JJJ','JJJ','JJJ','BBB','BBB'],4),legR=limbV(1.9,4,['JJJ','JJJ','JJJ','BBB','BBB'],4);
 /* ground, bricks, pipes, hills, clouds */
 const W=26;for(let x=-W/2;x<=W/2;x++){vox(scene,x,-.15,0,.98,.3,2.2,(x%2)?'#58c05a':'#63cc62');vox(scene,x,-.8,0,.98,1,2.2,'#a85f38');vox(scene,x-.2,-.7,1.12,.22,.22,.05,'#8d4b2b');vox(scene,x+.25,-1.1,1.12,.18,.18,.05,'#c4774a')}
 const brick=(x,y)=>{const g=new THREE.Group();g.position.set(x,y,-.1);scene.add(g);vox(g,0,0,0,.78,.78,.7,'#c8673c');for(const [bx,by,bw] of [[0,.13,.8],[0,-.13,.8],[0,.26,.04],[.2,0,.04],[-.2,-.26,.04]])vox(g,bx,by,.355,bw,.035,.02,'#8f4426')};
 for(const x of [-3.2,-.2,.2,3.2])brick(x*1,3);
 for(const x of [-7.4,7.4]){vox(scene,x,.55,-.2,1,1.1,1,'#2f9e57');vox(scene,x,1.22,-.2,1.24,.28,1.24,'#37b563');vox(scene,x-.25,.55,.31,.14,1.05,.02,'#6fd790')}
 for(const [cx,n,c] of [[-8,5,'#3f9d6c'],[-2,3,'#4bb07a'],[5,6,'#3f9d6c'],[11,4,'#4bb07a']])for(let r=0;r<n;r++)vox(scene,cx,r*.5+.25,-3.4,(n-r)*1.1,.5,.6,c);
 const clouds=[[-6,5],[.5,5.6],[7,4.8]].map(([x,y])=>{const g=new THREE.Group();g.position.set(x,y,-3);scene.add(g);for(const [dx,dy,sx] of [[0,0,2.2],[0,.35,1.2],[-.9,-.1,.8],[.9,-.1,.8]])vox(g,dx,dy,0,sx,.45,.5,'#ffffff').castShadow=false;return g});
 /* question blocks */
 const qtex=(mark,bg)=>{const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,16,16);g.fillStyle='#7a4300';g.fillRect(0,15,16,1);g.fillRect(15,0,1,16);g.fillStyle='#fff2b0';g.fillRect(0,0,16,1);g.fillRect(0,0,1,16);g.fillStyle='#5c2f00';
  const art=mark=='?'?['.XXXX.','XX..XX','....XX','...XX.','..XX..','......','..XX..']:['......','.....X','....XX','X..XX.','XXXX..','.XX...','......'];art.forEach((r,y)=>[...r].forEach((k,x)=>{if(k=='X')g.fillRect(x+5,y+4,1,1)}));
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;return t};
 const fresh=qtex('?','#ffb428'),used=qtex('ok','#b98a58');
 const xs=[-4.4,-1.5,1.5,4.4];
 const blocks=xs.map((x,i)=>{const b=new THREE.Mesh(cube,new THREE.MeshStandardMaterial({map:fresh,roughness:.6}));b.position.set(x,2.55,0);b.scale.setScalar(.82);b.castShadow=true;b.userData={i,bump:0};scene.add(b);return b});
 const tags=[...document.querySelectorAll('.qtag')];
 const gold=std('#ffcc2e',{metalness:.65,roughness:.28,emissive:'#5a3a00'}),gold2=std('#ffe27a',{metalness:.6,roughness:.25,emissive:'#6b4a00'}),edge=std('#c98a00',{metalness:.7,roughness:.35});
 const makeCoin=()=>{const g=new THREE.Group(),face=new THREE.Group();face.rotation.x=Math.PI/2;g.add(face);
  part(face,new THREE.CylinderGeometry(.24,.24,.06,36),gold);part(face,new THREE.CylinderGeometry(.165,.165,.084,36),gold2);
  const rim=part(g,new THREE.TorusGeometry(.222,.03,10,40),edge);part(g,box(.05,.2,.098),edge);return g};
 const coins=[],loot=[-6,-3,0,3,6].map(x=>{const c=makeCoin();c.position.set(x,.58,0);scene.add(c);return c});
 const coin=(x,y)=>{const c=makeCoin();c.position.set(x,y,0);scene.add(c);coins.push({m:c,v:5})};
 let x=-5.8,y=0,vy=0,face=0,camx=0,auto=null,step=0,score=0;const keys={};
 const say=i=>document.dispatchEvent(new CustomEvent('level-hit',{detail:i}));
 const jump=()=>{if(y<=0)vy=8.4};
 document.addEventListener('level-ask',e=>{auto=e.detail;document.querySelectorAll('#asks button').forEach((b,k)=>b.setAttribute('aria-pressed',k==e.detail))});
 const map={ArrowLeft:'l',ArrowRight:'r',a:'l',d:'r'};
 level.tabIndex=0;
 level.onkeydown=e=>{if(map[e.key]){keys[map[e.key]]=true;auto=null;e.preventDefault()}if(e.key==' '||e.key=='ArrowUp'){jump();e.preventDefault()}};
 level.onkeyup=e=>{if(map[e.key])keys[map[e.key]]=false};level.onblur=()=>keys.l=keys.r=false;
 document.querySelectorAll('.pad button').forEach(b=>{const k=b.dataset.k;b.onpointerdown=()=>{if(k=='j')jump();else{keys[k]=true;auto=null}};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[k]=false});
 const ray=new THREE.Raycaster();
 level.onclick=e=>{level.focus({preventScroll:true});const r=level.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const h=ray.intersectObjects(blocks)[0];if(h)document.dispatchEvent(new CustomEvent('level-ask',{detail:h.object.userData.i}))};
 return(t,dt,aspect)=>{
  let dir=(keys.r?1:0)-(keys.l?1:0);
  if(auto!=null){const d=xs[auto]-x;if(Math.abs(d)>.1&&!still)dir=Math.sign(d);else if(y<=0){x=xs[auto];jump();auto=null}}
  x=Math.max(-6.6,Math.min(6.6,x+dir*dt*(keys.l||keys.r?4.6:5)));
  vy-=22*dt;const before=y;y+=vy*dt;
  /* head meets block from below: the top of the sprite is about 1.95 high */
  if(vy>0)for(const b of blocks)if(Math.abs(x-b.position.x)<.62&&before+1.95<2.14&&y+1.95>=2.14){y=2.14-1.95;vy=-1;b.userData.bump=1;b.material.map=used;coin(b.position.x,3.1);say(b.userData.i)}
  if(y<0){y=0;vy=0}
  face+=((dir*1.3)-face)*Math.min(1,dt*14);step+=Math.abs(dir)*dt*11;
  const swing=still?0:(dir?Math.sin(step)*.9:0),air=y>0;
  me.position.set(x,y,0);me.rotation.y=face;
  legL.rotation.x=air?-.7:swing;legR.rotation.x=air?.5:-swing;armL.rotation.x=air?0:-swing*.8;armR.rotation.x=air?-2.9:swing*.8;
  body.position.y=still||dir||air?0:Math.sin(t*2.4)*.025;
  blocks.forEach(b=>{b.userData.bump=Math.max(0,b.userData.bump-dt*4);b.position.y=2.55+Math.sin(b.userData.bump*Math.PI)*.3});
  loot.forEach((c,i)=>{c.rotation.y=still?0:t*3+i;if(c.visible&&Math.abs(c.position.x-x)<.35&&y<.9){c.visible=false;score++;document.querySelector('#coins').textContent=score;document.dispatchEvent(new CustomEvent('level-coin'))}});
  for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.v-=dt*12;c.m.position.y+=c.v*dt;c.m.rotation.y+=dt*14;if(c.v<-3){scene.remove(c.m);coins.splice(i,1)}}
  clouds.forEach((c,i)=>{if(!still){c.position.x+=dt*.18*(1+i*.3);if(c.position.x>13)c.position.x=-13}});
  const wide=aspect>1.7,dist=wide?Math.max(11,25/aspect):11.5;
  camx+=((wide?0:Math.max(-4,Math.min(4,x)))-camx)*Math.min(1,dt*5);
  const lift=aspect<1.2?.55:0;camera.position.set(camx,2.6+lift,dist);camera.lookAt(camx,1.7+lift,0);camera.updateMatrixWorld();
  tags.forEach((el,i)=>{const v=new THREE.Vector3(xs[i],3.45,0).project(camera);el.style.left=(v.x+1)*50+'%';el.style.top=(1-v.y)*50+'%';el.style.visibility=Math.abs(v.x)<.9?'visible':'hidden'})};
});

/* ---------- the map beside the road: the rider sits where the line on the left has reached ---------- */
const mapC=document.querySelector('#ridemap');
if(mapC)stage(mapC,new THREE.PerspectiveCamera(34,1,.1,90),(scene,camera)=>{
 scene.add(new THREE.HemisphereLight('#ffffff','#8fa97f',1.7));const sun=new THREE.DirectionalLight('#fff1d6',2);sun.position.set(5,9,4);sun.castShadow=true;sun.shadow.mapSize.setScalar(Math.max(512,Q.sun));sun.shadow.normalBias=.02;Object.assign(sun.shadow.camera,{left:-8,right:8,top:9,bottom:-9});scene.add(sun);
 const seed=n=>{const v=Math.sin(n*91.7)*43758.5;return v-Math.floor(v)};
 const mat=(c,o={})=>std(c,{roughness:.9,...o});
 const put=(p,geo,c,x,y,z)=>{const o=part(p,geo,typeof c=='string'?mat(c):c,x,y,z);o.receiveShadow=true;return o};
 const cyl=(a,b,h,s=16)=>new THREE.CylinderGeometry(a,b,h,s);
 /* the land, with a sandy shore at the bottom */
 put(scene,box(60,.3,34),'#cfe0b4',0,-.15,-12.7);put(scene,box(60,.27,.4),'#f0dcae',0,-.16,4.45);
 /* flowing water: the sea along the bottom and the river across the middle */
 const flowMat=(a,b,speed)=>new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uA:{value:new THREE.Color(a)},uB:{value:new THREE.Color(b)},uS:{value:speed}},
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float uTime,uS;uniform vec3 uA,uB;varying vec3 vW;
   void main(){float t=uTime*uS;vec2 p=vW.xz;
    float w=sin(p.x*3.1-t*2.+sin(p.y*4.+t))*.5+sin(p.x*1.7+p.y*5.3-t*1.4)*.5;
    float line=smoothstep(.55,.95,sin(p.y*9.+sin(p.x*2.2-t*1.6)*1.6))*smoothstep(.1,.8,sin(p.x*2.6-t*2.4+p.y*1.7));
    vec3 c=mix(uA,uB,w*.5+.5);c=mix(c,vec3(1.),line*.55);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`});
 const seaMat=flowMat('#56a9d9','#7fc8ea',1),riverMat=flowMat('#6fbbe6','#95d3f0',1.3);
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(60,24),seaMat);sea.rotation.x=-Math.PI/2;sea.position.set(0,-.06,16.65);scene.add(sea);
 const foam=Array.from({length:3},()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(60,.05),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;scene.add(m);return m});
 const river=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-14,0,-2.4],[-8,0,-.2],[-4.45,0,-.9],[-2.4,0,-.5],[-.4,0,.9],[1.6,0,1.5],[3,0,2.3],[4.45,0,2.2],[8,0,1.2],[14,0,2.8]].map(p=>new THREE.Vector3(...p))),320,.27,10),riverMat);river.scale.y=.08;scene.add(river);
 /* the road: newest stop at the top */
 const names=['Bengaluru','Noida','Lucknow','Navi Mumbai','Mumbai'];
 const spots=[[.5,0,-3.5],[-1.5,0,-1.75],[1.1,0,-.1],[-1.4,0,1.95],[.5,0,3.6]];
 const curve=new THREE.CatmullRomCurve3(spots.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.6);
 const road=new THREE.Mesh(new THREE.TubeGeometry(curve,240,.17,8,false),mat('#8d8a86'));road.scale.y=.12;road.position.y=.025;road.receiveShadow=true;scene.add(road);
 for(let i=0;i<70;i++){const p=curve.getPoint(i/70),t=curve.getTangent(i/70);put(scene,box(.03,.01,.09),'#fff6d8',p.x,.056,p.z).rotation.y=Math.atan2(t.x,t.z)}
 /* windows painted once, reused on every block */
 const glass=(wall,pane,cols,rows)=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.fillStyle=wall;g.fillRect(0,0,64,128);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){g.fillStyle=seed(x*7+y*13+cols)>.8?'#fff3b0':pane;g.fillRect(5+x*(56/cols),6+y*(118/rows),56/cols-3,118/rows-4)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
 const tower=(p,x,z,w,h,wall,pane,cols=4,rows=9)=>{const side=mat('#ffffff',{map:glass(wall,pane,cols,rows),roughness:.45}),top=mat(wall);const m=put(p,box(w,h,w),[side,side,top,top,side,side],x,h/2,z);put(p,box(w*.6,.05,w*.6),'#e9edf3',x,h+.025,z);return m};
 const tree=(p,x,z,s=1,c='#3f7d4c')=>{put(p,cyl(.03,.04,.16,6),'#7a5230',x,.08*s,z).scale.setScalar(s);put(p,new THREE.ConeGeometry(.17,.42,8),c,x,.36*s,z).scale.setScalar(s)};
 const palm=(p,x,z,s=1)=>{const g=group(p,x,0,z);g.scale.setScalar(s);put(g,cyl(.025,.045,.55,6),'#8a6238',0,.27,0).rotation.z=.08;for(let k=0;k<6;k++){const l=group(g,-.02,.55,0);l.rotation.y=k*Math.PI/3;put(l,new THREE.ConeGeometry(.055,.32,4),'#3f8f55',.14,-.02,0).rotation.z=-Math.PI/2-.25}};
 const plot=(x,z,r,c)=>put(scene,cyl(r,r,.04,36),c,x,.02,z);
 /* Bengaluru: the silicon city, glass towers among green trees */
 const blr=group(scene,2.35,0,-3.65);plot(2.35,-3.65,1.15,'#dfe3da');
 tower(blr,-.35,-.15,.42,1.35,'#2f6f9f','#bfe6ff',4,12);tower(blr,.18,-.4,.36,1.75,'#3a5f8f','#9fd4ff',3,15);tower(blr,.55,.05,.4,1,'#4f8f9a','#d2f4ff');tower(blr,0,.32,.34,.65,'#e8edf4','#6fa8d8',4,5);
 put(blr,cyl(.012,.012,.4,6),'#d4d9e2',.18,1.98,-.4);put(blr,ball(.035),mat('#ff5a5a',{emissive:'#ff3030',emissiveIntensity:1}),.18,2.2,-.4);
 for(const [x,z,s] of [[-.75,.35,1],[-.55,.65,.8],[.55,.55,.9],[.9,-.35,1.1],[-.85,-.4,.9]])tree(blr,x,z,s,'#5e9a52');
 /* Noida: office blocks and a metro line with its train */
 const noida=group(scene,-2.9,0,-2.45);plot(-2.9,-2.45,1,'#e4ded0');
 tower(noida,-.4,-.3,.44,.9,'#c9733f','#ffe9c9',4,7);tower(noida,.15,-.45,.38,1.2,'#e6e1d6','#5f86b8',4,10);tower(noida,.4,.05,.4,.6,'#b9524a','#ffe2d2',4,4);
 for(let x=-.8;x<=.81;x+=.4)put(noida,cyl(.035,.045,.28,8),'#b9bcc4',x,.14,.5);put(noida,box(1.9,.05,.17),'#cfd2da',0,.3,.5);
 const metro=group(noida,0,.39,.5);for(const x of [-.21,0,.21]){put(metro,box(.19,.12,.13),'#f4f6fa',x,0,0);put(metro,box(.15,.045,.135),'#2f6fd0',x,.012,0)}
 /* Lucknow: home */
 const hx=2.55,hz=-.2,home=group(scene,hx,0,hz);home.rotation.y=-.18;plot(hx,hz,1,'#8fc46b');
 put(home,box(.8,.5,.6),'#ffe7a8',0,.29,0);
 const gable=new THREE.Shape();gable.moveTo(-.5,0);gable.lineTo(0,.36);gable.lineTo(.5,0);gable.closePath();put(home,new THREE.ExtrudeGeometry(gable,{depth:.72,bevelEnabled:false}),'#d9523a',0,.53,-.36);
 put(home,box(.1,.26,.1),'#a8432f',.22,.84,-.12);
 put(home,box(.16,.28,.02),'#7a4a2a',0,.18,.31);put(home,ball(.017),'#ffd24d',.05,.18,.33);
 for(const x of [-.25,.25]){put(home,box(.17,.17,.02),'#ffffff',x,.34,.31);put(home,box(.13,.13,.02),mat('#ffd774',{emissive:'#ffb21f',emissiveIntensity:.7}),x,.34,.318);put(home,box(.015,.13,.02),'#ffffff',x,.34,.325)}
 put(home,box(.18,.02,.34),'#e8d5ac',0,.05,.5);
 for(let x=-.7;x<=.71;x+=.14){if(Math.abs(x)<.13)continue;put(home,box(.03,.14,.03),'#ffffff',x,.11,.68)}for(const x of [-.43,.43])put(home,box(.6,.025,.02),'#ffffff',x,.13,.68);
 tree(home,-.68,-.15,1.35,'#4f8f45');for(const [x,z,c] of [[-.55,.5,'#ff7aa8'],[-.4,.54,'#ffd23f'],[.45,.5,'#ff7aa8'],[.58,.42,'#ffffff']])put(home,ball(.05),c,x,.09,z);
 const smoke=Array.from({length:4},()=>{const s=new THREE.Mesh(ball(.07),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false}));home.add(s);return s});
 const heart=group(home,0,1.42,0);for(const x of [-.07,.07])put(heart,ball(.09),'#ff5a8a',x,.05,0);put(heart,new THREE.ConeGeometry(.15,.2,16),'#ff5a8a',0,-.08,0).rotation.z=Math.PI;
 /* Navi Mumbai: planned towers, palms and hills behind */
 const navi=group(scene,-2.9,0,1.7);plot(-2.9,1.7,1,'#e4e6d8');
 for(const [x,z,h] of [[-.45,-.15,1.05],[0,-.15,1.05],[.42,.15,.7]]){tower(navi,x,z,.3,h,'#f3e3c3','#6f8fb5',3,9);put(navi,new THREE.ConeGeometry(.23,.14,4),'#c9693f',x,h+.1,z).rotation.y=Math.PI/4}
 palm(navi,-.65,.5);palm(navi,.05,.55,.85);palm(navi,.75,-.3,.95);
 for(const [x,z,s] of [[-1.15,-.55,.8],[-1.05,.15,.6]])put(navi,ball(.45),'#7fae68',x,0,z).scale.set(s,s*.65,s);
 /* Mumbai: the Gateway of India by the sea */
 const gx=2.55,gz=3.55,gate=group(scene,gx,0,gz);gate.rotation.y=-.16;gate.scale.setScalar(1.08);
 put(gate,box(1.9,.08,.9),'#d9c9a4',0,.04,0);
 const stone=mat('#e6b866',{roughness:.8}),shade=mat('#c9964a'),dark=mat('#7a5528');
 const arched=(w,h,aw,ah,d)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,h);s.lineTo(w/2,h);s.lineTo(w/2,0);s.lineTo(aw/2,0);s.lineTo(aw/2,ah-aw/2);s.absarc(0,ah-aw/2,aw/2,0,Math.PI,false);s.lineTo(-aw/2,0);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:24})};
 put(gate,arched(.78,.95,.42,.74,.4),stone,0,.08,-.2);
 for(const s of [-1,1]){put(gate,arched(.42,.6,.18,.38,.34),stone,s*.62,.08,-.17);put(gate,box(.46,.05,.38),shade,s*.62,.705,0);put(gate,box(.16,.3,.02),dark,s*.62,.22,-.18)}
 put(gate,box(.86,.07,.46),shade,0,1.065,0);put(gate,box(.7,.1,.34),stone,0,1.15,0);
 for(const x of [-.4,.4])for(const z of [-.2,.2]){put(gate,cyl(.055,.065,1.16,8),stone,x,.66,z);put(gate,cyl(.08,.08,.04,8),shade,x,1.25,z);put(gate,new THREE.SphereGeometry(.07,16,10,0,Math.PI*2,0,Math.PI/2),shade,x,1.27,z);put(gate,cyl(.006,.006,.09,6),dark,x,1.37,z)}
 for(let x=-.27;x<=.28;x+=.09)put(gate,box(.04,.07,.04),stone,x,1.235,.15);
 palm(gate,-1.05,.1,.9);
 /* boats on the water */
 const boats=[[-2.4,5.5,1],[.2,5.95,-.8],[3.1,5.35,.6]].map(([x,z,d])=>{const g=group(scene,x,0,z);put(g,cyl(.16,.09,.11,6),'#8a4f2c',0,.02,0).scale.x=2;put(g,cyl(.01,.01,.36,6),'#4a3322',0,.24,0);const sail=new THREE.Shape();sail.moveTo(0,0);sail.lineTo(0,.28);sail.lineTo(.2,0);put(g,new THREE.ShapeGeometry(sail),mat('#fff6e4',{side:THREE.DoubleSide}),.02,.1,0);return {g,x,d}});
 [blr,noida,home,navi].forEach(g=>g.scale.setScalar(1.32));gate.scale.setScalar(1.45);
 /* hills and a scatter of trees, kept clear of road, river and towns */
 for(const [x,z,s] of [[-3.7,-4.5,1.3],[-2.8,-4.8,.9],[-.9,-4.85,1],[4,-1.9,.9],[-3.9,3.5,.8]]){put(scene,new THREE.ConeGeometry(.75,1.1,7),'#a9a49b',x,.55*s,z).scale.setScalar(s);put(scene,new THREE.ConeGeometry(.26,.38,7),'#ffffff',x,.92*s,z).scale.setScalar(s)}
 for(let i=0;i<14;i++){const s=i%2?1:-1,x=s*(5+seed(i+31)*5),z=-8+seed(i+57)*11;const f=put(scene,box(1.2+seed(i)*1.4,.02,.9+seed(i+3)),['#e3d98f','#b9d58a','#d9c58f'][i%3],x,.012,z);f.rotation.y=seed(i+8)-.5;f.castShadow=false}
 for(let i=0;i<22;i++){const x=seed(i+700)*22-11,z=-5.6-seed(i+800)*5,s=.8+seed(i+900);if(Math.abs(x)<3.4&&z>-6.6)continue;put(scene,new THREE.ConeGeometry(.9,1.2,7),i%2?'#a9a49b':'#8fae7a',x,.55*s,z).scale.setScalar(s)}
 const towns=[[2.35,-3.65,1.35],[-2.9,-2.45,1.2],[2.55,-.2,1.2],[-2.9,1.7,1.3],[2.55,3.55,1.6]],rv=river.geometry.parameters.path;
 for(let i=0;i<900;i++){const x=seed(i)*22-11,z=seed(i+400)*13.3-9.2;let near=towns.some(([a,b,r])=>Math.hypot(a-x,b-z)<r);for(let k=0;k<=200&&!near;k++){const p=curve.getPoint(Math.min(1,k/70)),q=rv.getPoint(k/200);if(Math.hypot(p.x-x,p.z-z)<.5||Math.hypot(q.x-x,q.z-z)<.52)near=true}if(!near)tree(scene,x,z,.55+seed(i+9)*.6,i%3?'#3f7d4c':'#5e9a52')}
 const flags=spots.map(p=>{const g=group(scene,p[0]+.32,0,p[2]);put(g,cyl(.02,.02,.55,8),'#4a3322',0,.27,0);return put(g,box(.3,.18,.02),mat('#8a93b8'),.15,.46,0)});
 /* the bike and its rider */
 const bike=group(scene),lean=group(bike),dk='#1d2430';
 const wheels=[-.3,.3].map(z=>{const w=group(lean,0,.17,z);part(w,new THREE.TorusGeometry(.13,.045,10,28),dk).rotation.y=Math.PI/2;for(let k=0;k<3;k++)part(w,box(.015,.25,.018),'#cfd3da').rotation.x=k*Math.PI/3;return w});
 part(lean,pill(.07,.2),std('#f4f5f2',{roughness:.2}),0,.33,.04).rotation.x=Math.PI/2;part(lean,box(.11,.05,.26),dk,0,.4,-.12);part(lean,box(.09,.1,.18),'#33363f',0,.22,0);
 for(const x of [-.05,.05])part(lean,box(.025,.34,.03),'#2b2e36',x,.31,.26).rotation.x=-.4;
 part(lean,box(.3,.025,.03),dk,0,.48,.19);part(lean,ball(.04),std('#fff2a8',{emissive:'#ffd24d',emissiveIntensity:1.4}),0,.42,.3);
 const rider=group(lean);
 if(!window.XMAS){
 part(lean,pill(.085,.15),'#f1ede4',0,.57,-.05).rotation.x=.45;
 part(lean,ball(.095),std('#e8452c',{roughness:.2}),0,.79,.05);part(lean,box(.15,.04,.03),std('#9fd8ff',{metalness:.5,roughness:.15}),0,.79,.14);
 for(const x of [-.07,.07]){part(lean,pill(.035,.15),'#27344f',x,.4,0).rotation.x=1.1;part(lean,pill(.03,.13),'#27344f',x,.31,.11).rotation.x=.25;part(lean,pill(.028,.17),'#f1ede4',x*1.6,.58,.09).rotation.x=1.2}
 }else{
 /* Christmas: the elf from the fly-by rides the bike, built in 3D from the same parts as the drawing: pointed red hat with a white brim and gold bobble, round peach head, green tunic with a belt, red and white striped legs, curly brown boots. Both hands hold the handlebar and both boots sit on the pedals. */
 const F=elfMat,low=elfLow,limb=elfLimb,{G,R,W,SK,BR,GO}=ELF;
 /* body leans forward over the bars */
 const body=group(lean,0,.52,-.06);body.rotation.x=.42;
 part(body,new THREE.CylinderGeometry(.075,.1,.2,8),F(G),0,.03,0);
 part(body,new THREE.CylinderGeometry(.103,.103,.025,8),F(W),0,-.07,0);
 part(body,new THREE.CylinderGeometry(.092,.092,.03,8),F('#2a2220'),0,-.015,0);
 part(body,box(.03,.034,.012),F(GO,{metalness:.4}),0,-.015,.093);
 part(body,new THREE.CylinderGeometry(.055,.075,.03,8),F(W),0,.14,0);
 elfHead(lean,0,.78,.06);
 /* arms: shoulder, elbow, hand on the grip */
 for(const x of [-1,1]){const sh=v3(x*.09,.6,-.03),el=v3(x*.13,.55,.1),hd=v3(x*.145,.485,.19);
  limb(lean,sh,el,.027,[G,G]);limb(lean,el,hd,.024,[G,G]);part(lean,low(.032),F(SK),hd.x,hd.y,hd.z);
  /* legs: hip, knee, boot on the pedal, with red and white stripes */
  const hp=v3(x*.06,.43,-.1),kn=v3(x*.085,.5,.06),ft=v3(x*.07,.2,.03);
  limb(lean,hp,kn,.03,[R,W,R,W,R]);limb(lean,kn,ft,.026,[W,R,W,R,W]);
  const bt=part(lean,low(.04),F(BR),x*.07,.17,.06,1,.8,1.5);part(lean,low(.016),F(GO),x*.07,.19,.115)}
 }
 bike.scale.setScalar(1.75);
 /* names sit above each town */
 const anchor=[[2.3,5,-3.65],[-2.9,2.2,-2.6],[2.55,2.35,-.2],[-2.9,2,1.6],[2.55,2.55,3.55]];
 const labels=document.querySelector('#cities');labels.innerHTML=names.map(n=>`<span>${n}</span>`).join('');const tags=[...labels.children];
 let u=Math.min(1,(window.rideAt||0)/4),goal=u,face=1,arrived=0,heading=null;
 /* Bengaluru is where I live now: a pin, spreading rings and a name tag that never leaves.
    On phones the road runs left to right, so all five cities stay on screen. */
 tags[0].textContent='Now in Bengaluru';tags[0].classList.add('blrhere');
 const bx=2.35,bz=-3.65,flat=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide});
 const floor=(geo,c,o,y)=>{const m=new THREE.Mesh(geo,flat(c,o));m.rotation.x=-Math.PI/2;m.position.set(bx,y,bz);scene.add(m);return m};
 floor(new THREE.CircleGeometry(1.25,40),'#ffd23f',.55,.062);
 const rings=[0,1,2].map(()=>floor(new THREE.RingGeometry(.84,1,56),'#e8452c',0,.09));
 const pin=group(scene,bx-.1,3.1,bz),red=std('#e8452c',{roughness:.35});part(pin,ball(.42),red,0,.55,0);part(pin,new THREE.ConeGeometry(.36,.7,24),red,0,.02,0).rotation.z=Math.PI;
 const eye=part(pin,ball(.17),'#ffffff',0,.57,.34);
 const turned=[blr,noida,home,navi,gate],phone=matchMedia('(max-width:760px)');let sideways=false;
 const layout=()=>{sideways=phone.matches;const q=sideways?-Math.PI/2:Math.PI/2;turned.forEach(g=>g.rotation.y+=q);flags.forEach(f=>f.parent.rotation.y=sideways?q:0);
  anchor[0]=sideways?[2.25,2.8,-3.65]:[2.3,5,-3.65];anchor[2]=sideways?[2.5,2.35,.95]:[2.55,2.35,-.2];pin.scale.setScalar(sideways?.65:1);if(sideways)eye.position.set(0,.76,.27);else eye.position.set(0,.57,.34)};
 if(phone.matches)layout();
 const here=T=>{rings.forEach((r,i)=>{const k=(T*.45+i/3)%1;r.scale.setScalar(.9+k*1.4);r.material.opacity=(1-k)*.95});
  pin.position.y=(sideways?1.9:3.1)+Math.sin(T*2.2)*.16;
  pin.rotation.y=sideways?Math.atan2(camera.position.x-pin.position.x,camera.position.z-pin.position.z)+Math.sin(T*.9)*.12:Math.sin(T*.9)*.4};
 return(t,dt,aspect)=>{
  /* two gentle steps after the scroll: a wheel notch becomes a smooth start and a smooth stop */
  const want=Math.min(1,Math.max(0,(window.rideAt||0)/4)),before=u,ease=still?1:1-Math.exp(-dt*8);goal+=(want-goal)*ease;u+=(goal-u)*ease;window.rideU=u;
  const speed=u-before,p=curve.getPoint(u),tan=curve.getTangent(u);bike.position.set(p.x,.04,p.z);
  if(Math.abs(speed)>dt*.02)face=Math.sign(speed);const aim=Math.atan2(tan.x*face,tan.z*face);if(heading==null||still)heading=aim;else heading+=Math.atan2(Math.sin(aim-heading),Math.cos(aim-heading))*(1-Math.exp(-dt*9));bike.rotation.y=heading;lean.rotation.z=still?0:Math.sin(t*2.2)*.03;
  wheels.forEach(w=>w.rotation.x+=Math.abs(speed)*160);
  const near=sideways?Math.floor(u*4+.02):Math.round(u*4);if(near!==arrived&&(sideways||Math.abs(u*4-near)<.2)){arrived=near;document.dispatchEvent(new CustomEvent('ride-arrive',{detail:near}))}
  const T=still?0:t;seaMat.uniforms.uTime.value=riverMat.uniforms.uTime.value=T;
  foam.forEach((f,i)=>{const k=(T*.22+i/3)%1;f.position.set(Math.sin(T*.5+i*2)*.1,-.045,5.5-k*.78);f.material.opacity=Math.sin(k*Math.PI)*.75});
  boats.forEach((b,i)=>{b.g.position.x=b.x+Math.sin(T*.18*b.d+i)*.7;b.g.position.y=Math.sin(T*1.7+i*2)*.018;b.g.rotation.z=Math.sin(T*1.3+i)*.06});
  metro.position.x=still?0:Math.sin(t*.5)*.55;
  smoke.forEach((s,i)=>{const k=(T*.28+i/4)%1;s.position.set(.22+k*.18,1+k*.5,-.12);s.scale.setScalar(.5+k);s.material.opacity=(1-k)*.7});
  heart.position.y=1.42+(still?0:Math.sin(t*2.4)*.08);heart.rotation.y=still?0:t*1.2;
  flags.forEach((f,i)=>{f.rotation.y=still?0:Math.sin(t*3+i)*.25;f.material.color.set(i==arrived?'#ff6a4d':'#8a93b8')});
  if(phone.matches!==sideways)layout();
  /* tall box: the whole country at once. Wide short box: follow the rider. Phones: the road lies sideways */
  const tn=Math.tan(camera.fov*Math.PI/360),wide=aspect>1.25,dist=wide?10.5:Math.max(5.6/tn,4.75/(tn*aspect)),cz=wide?p.z*.9:0;
  if(sideways){const d=Math.max(5/(tn*aspect),4.4/tn);camera.position.set(-d*.6,d*.8,.1);camera.lookAt(.85,0,.1)}else{camera.position.set(0,dist*.8,cz+dist*.6);camera.lookAt(0,0,cz)}camera.updateMatrixWorld();
  const W=mapC.clientWidth,H=mapC.clientHeight;tags.forEach((el,i)=>{const v=new THREE.Vector3(...anchor[i]).project(camera),hw=el.offsetWidth*.65+6,th=el.offsetHeight*1.25+6;el.style.left=Math.max(hw,Math.min(W-hw,(v.x+1)/2*W))+'px';el.style.top=Math.max(th,Math.min(H-6,(1-v.y)/2*H))+'px';el.style.visibility=i==arrived?'visible':'hidden';el.classList.toggle('on',i==arrived)});here(T)};
});

/* ---------- the camp: a living scene, in the spirit of an interactive sky header ---------- */
const campC=document.querySelector('#campcanvas');
if(campC)stage(campC,new THREE.PerspectiveCamera(36,1,.1,200),(scene,camera,renderer)=>{
 const wrap=document.querySelector('#campsite'),hour=document.querySelector('#hour'),seasonBtn=document.querySelector('#season');
 const hemi=new THREE.HemisphereLight('#ffffff','#5d6b4a',1.3);scene.add(hemi);
 const sunL=new THREE.DirectionalLight('#ffe2b8',1.8);sunL.position.set(5,7,4);sunL.castShadow=true;sunL.shadow.mapSize.setScalar(Math.max(512,Q.sun));sunL.shadow.radius=3;sunL.shadow.normalBias=.02;Object.assign(sunL.shadow.camera,{left:-9,right:9,top:8,bottom:-6});scene.add(sunL);
 const flat=(c,o={})=>std(c,{roughness:.92,flatShading:true,...o});
 const glow=(c,o={})=>new THREE.MeshBasicMaterial({color:c,fog:false,...o});
 const add=(p,geo,mat,x=0,y=0,z=0,k)=>{const m=part(p,geo,mat,x,y,z);if(k)m.userData.k=k;return m};
 const rnd=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
 const tagAll=(g,k)=>g.traverse(o=>{if(o.isMesh)o.userData.k=k});
 /* ground, lake, mountains */
 const ground=add(scene,new THREE.CircleGeometry(30,64),flat('#6f9350'),0,0,3);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;ground.castShadow=false;
 /* water: reflects the scene and the sky, with moving ripples, a boat wake, rain rings and a glitter path */
 const rip=Array.from({length:14},()=>new THREE.Vector3(0,0,9)),ripAt=rip.map(()=>-9);
 const lake=new Reflector(new THREE.CircleGeometry(1,96),{textureWidth:Q.refl[0],textureHeight:Q.refl[1],clipBias:.003,multisample:Q.refl[2],shader:{name:'lake',
  uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},uTime:{value:0},uTop:{value:new THREE.Color()},uBot:{value:new THREE.Color()},uNight:{value:0},uSunX:{value:0},uSunK:{value:1},uSunCol:{value:new THREE.Color()},uRain:{value:0},uIce:{value:0},uBoat:{value:new THREE.Vector3()},uWake:{value:1},uRip:{value:rip}},
  vertexShader:`uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vW;varying vec4 vClip;varying vec2 vL;
   void main(){vL=position.xy;vUv=textureMatrix*vec4(position,1.);vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);vClip=gl_Position;}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float uTime,uNight,uSunX,uSunK,uRain,uIce,uWake;uniform vec3 uTop,uBot,uSunCol,uBoat;uniform vec3 uRip[14];
   varying vec4 vUv;varying vec3 vW;varying vec4 vClip;varying vec2 vL;
   float h21(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
   float wave(vec2 p,float t){return sin(p.x*1.9+t*1.4+sin(p.y*1.3+t*.4))*.45+sin(p.y*4.3-t*1.9+p.x*.7)*.35+sin((p.x*.8+p.y)*7.1+t*2.7)*.2;}
   void main(){
    vec2 p=vW.xz;float calm=1.-uIce,t=uTime*(1.-uIce*.7)*(1.+uRain*.5);
    float w0=wave(p,t),nx=wave(p+vec2(.06,0.),t)-w0,nz=wave(p+vec2(0.,.06),t)-w0;
    float ring=0.;
    for(int i=0;i<14;i++){float a=uRip[i].z;if(a<0.||a>2.4)continue;float d=length((p-uRip[i].xy)*vec2(1.,1.5)),r=a*1.35;ring+=sin((d-r)*17.)*exp(-pow((d-r)*3.2,2.))*(1.-a/2.4);}
    if(uRain>.5){for(int k=0;k<2;k++){vec2 q=p*(1.7+float(k)*.9)+float(k)*7.3,id=floor(q);float h=h21(id),a=fract(uTime*(.7+h*.6)+h);vec2 c=vec2(h21(id+3.1),h21(id+9.7))*.5+.25;float d=length(fract(q)-c),r=a*.42;ring+=sin((d-r)*60.)*exp(-pow((d-r)*22.,2.))*(1.-a)*.8;}}
    float behind=(uBoat.x-p.x)*uBoat.z,wake=0.;
    if(behind>0.){float side=abs(abs(p.y-uBoat.y)-behind*.24-.08);wake=exp(-side*side*55.)*exp(-behind*.55)*(.65+.35*sin(behind*15.-uTime*7.));wake+=exp(-pow((p.y-uBoat.y)*7.,2.))*exp(-behind*1.4)*.5*(.6+.4*sin(behind*22.-uTime*9.));}
    float hull=length((p-uBoat.xy)*vec2(1.,2.));wake+=exp(-pow((hull-.55)*9.,2.))*(.35+.2*sin(uTime*3.));
    wake*=uWake;
    vec2 bend=(vec2(nx,nz)*.1*calm+vec2(ring*.5)+vec2(wake*.2));
    vec2 uv=vUv.xy/vUv.w+bend*vec2(.045,.09);
    vec4 tex=texture2D(tDiffuse,uv);
    float far=clamp((-vW.z-1.5)/8.,0.,1.);
    vec3 sky=mix(uTop,uBot,far);
    vec3 col=mix(sky,tex.rgb,clamp(tex.a,0.,1.));
    vec3 deep=mix(vec3(.012,.12,.2),vec3(.002,.008,.03),uNight);
    col=mix(col,deep,mix(.42,.14,far));
    float crest=smoothstep(.05,.2,nz)*(1.-uIce);
    col+=mix(uBot,vec3(1.),.35)*crest*(.16-uNight*.11);
    col-=col*smoothstep(.06,.22,-nz)*.16*calm;
    float sx=vClip.x/vClip.w,band=exp(-pow((sx-uSunX+bend.x*.5)/(.028+.06*(1.-far)),2.));
    float spark=smoothstep(.45,.95,wave(p*vec2(3.1,6.4),t*1.8))*smoothstep(-.2,.8,wave(p*vec2(7.7,3.3)+4.,t*2.3));
    col+=uSunCol*band*(spark*1.7+.16)*uSunK*(1.-uNight*.35);
    col+=vec3(.75,.85,1.)*(abs(ring)*.55+wake*.6)*(1.-uNight*.6);
    if(uIce>.001){vec2 q=p*.85,c0=floor(q),f0=fract(q);float d1=9.,d2=9.;
     for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 o=vec2(float(a),float(b)),r=o+vec2(h21(c0+o),h21(c0+o+7.3))-f0;float d=dot(r,r);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
     float crack=1.-smoothstep(.0,.045,sqrt(d2)-sqrt(d1));
     vec2 s=p*1.6;float fr=0.,amp=.5;for(int o=0;o<4;o++){vec2 i0=floor(s),u0=fract(s);u0=u0*u0*(3.-2.*u0);fr+=amp*mix(mix(h21(i0),h21(i0+vec2(1.,0.)),u0.x),mix(h21(i0+vec2(0.,1.)),h21(i0+1.),u0.x),u0.y);s*=2.3;amp*=.5;}
     vec3 ice=mix(vec3(.36,.52,.66),vec3(.78,.86,.92),smoothstep(.32,.72,fr));
     ice+=vec3(.16)*crack*smoothstep(.3,.6,fr+.1)+vec3(.12)*step(.985,h21(floor(p*38.)));
     col=mix(col,ice*(1.-uNight*.78),.78*uIce);}
    col=mix(col,vec3(.8,.86,.9)*(1.-uNight*.8),smoothstep(.955,.995,length(vL))*(.35+.15*sin(uTime*2.+vL.x*40.)));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}});
 lake.rotation.x=-Math.PI/2;lake.position.set(.5,.014,-5.6);lake.scale.set(10,3.9,1);lake.userData.k='lake';scene.add(lake);
 const water=lake.material;
 /* mountains: rounded ridges with gullies, forest at the foot and an uneven snow line */
 const lumps=(a,y,s)=>Math.sin(a*3+s)*.5+Math.sin(a*7+y*9+s*2)*.28+Math.sin(a*13-y*17+s*3)*.16+Math.sin(a*23+y*31)*.06;
 [[-14,-18,8,5,'#59648f'],[-5.5,-21,9,6.6,'#707aa8'],[6,-19.5,8,5.4,'#5f6a96'],[14.5,-17.5,8,5.8,'#6c76a2'],[0,-26,12,4.8,'#8b93bd'],[22,-19,8,4.4,'#59648f'],[-22,-19,9,4.4,'#6c76a2']].forEach(([x,z,r,h,c],n)=>{
  const geo=new THREE.ConeGeometry(r,h,96,36,true),pos=geo.attributes.position,col=new Float32Array(pos.count*3),base=new THREE.Color(c),dark=base.clone().multiplyScalar(.72),light=base.clone().lerp(new THREE.Color('#ffffff'),.14),snow=new THREE.Color('#eef2ff'),foot=new THREE.Color('#3f5f58'),out=new THREE.Color();
  for(let i=0;i<pos.count;i++){let px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i);const t=(py+h/2)/h,a=Math.atan2(pz,px),k=lumps(a,t,n*1.7);
   const swell=1+k*.3*(1-t*.35)+Math.sin(Math.PI*t)*.16;px*=swell;pz*=swell;
   py=-h/2+h*(t>.7?.7+(t-.7)*(1-(t-.7)*1.15):t)+k*h*.055*Math.sin(Math.PI*Math.min(1,t*1.05));
   pos.setXYZ(i,px,py,pz);
   const line=.66+lumps(a*2.3,t*2,n)*.1;out.copy(dark).lerp(light,Math.min(1,Math.max(0,.5+k*.9)));if(t<.3)out.lerp(foot,Math.min(1,(.3-t)*3.2));if(t>line)out.lerp(snow,Math.min(1,(t-line)*14));col.set([out.r,out.g,out.b],i*3)}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
  const peak=add(scene,geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true}),x,h/2-.4,z);peak.castShadow=false;peak.userData.peak=h});
 /* trees */
 const trees=[];for(let i=0;i<46;i++){const side=i%2?1:-1,x=side*(4.4+rnd(i)*9),z=-9.5+rnd(i+50)*10;if(Math.abs(x)<5.6&&z>-1)continue;const g=group(scene,x,0,z),s=.7+rnd(i+9)*.8;g.scale.setScalar(s);
  add(g,new THREE.CylinderGeometry(.09,.13,.5,7),flat('#6b4529'),0,.25,0);[[.62,1,.75],[.5,.85,1.25],[.34,.7,1.72]].forEach(([r,h,y],k)=>add(g,new THREE.ConeGeometry(r,h,8),flat(['#2f5b3c','#376a45','#43794e'][k]),0,y,0));tagAll(g,'tree');trees.push({g,shake:0})}
 /* a few more trees beside the tent */
 for(const [x,z,s] of [[-5.45,-1.35,1.12],[-6.35,-.15,.86],[-5.05,-2.3,.72],[-7.25,-1.75,1.3],[-6.15,-2.55,.95],[-8.3,-.7,1.05],[6.4,-1.3,.9],[7.4,-.3,1.12],[8.5,-1.8,1.25],[9.6,-.8,.95],[10.3,-2.7,1.1],[-9.5,-1.3,1.15],[-10.5,-3,1],[-8.2,-10,1.1],[8.8,-10.2,1.2],[11,-8.4,1]]){const g=group(scene,x,0,z);g.scale.setScalar(s);
  add(g,new THREE.CylinderGeometry(.09,.13,.5,7),flat('#6b4529'),0,.25,0);[[.62,1,.75],[.5,.85,1.25],[.34,.7,1.72]].forEach(([r,h,y],k)=>add(g,new THREE.ConeGeometry(r,h,8),flat(['#2f5b3c','#376a45','#43794e'][k]),0,y,0));tagAll(g,'tree');trees.push({g,shake:0})}
 trees.forEach((tr,i)=>{const p=tr.g.position,seen=p.x*16.5/(10.5-p.z);if(p.z>-7&&(Math.abs(seen+7.9)<1.5||Math.abs(seen-7.5)<1.5))p.z=-8.2-(i%4)*.4});
 /* grass tufts and stones */
 /* grass patches: tapered blades in clumps, some tall, some short */
 /* drawn grass: flat tapered blades with a darker foot, lit like the ground */
 const blade=(()=>{const g=new THREE.PlaneGeometry(.07,1,1,3);g.translate(0,.5,0);const p=g.attributes.position,n=g.attributes.normal,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)*(1-y*.96)+y*y*.05);n.setXYZ(i,0,1,0);const k=.62+y*.5;c.set([k,k,k],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g})();
 const NB=Q.grass,grass=new THREE.InstancedMesh(blade,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}),NB);grass.frustumCulled=false;scene.add(grass);
 const blades=[],dummy=new THREE.Object3D();
 for(let c=0;blades.length<NB&&c<700;c++){const cx=rnd(c+300)*18-9,cz=rnd(c+600)*7.4-1.9;if(Math.hypot(cx+.55,cz-.9)<.95||Math.hypot((cx+3.5)*.8,cz+.9)<1.3||(Math.abs(cx-2.65)<1.5&&Math.abs(cz-.55)<.45))continue;
  const high=rnd(c+41)>.82?.34:rnd(c+43)>.5?.2:.12;for(let b=0;b<9&&blades.length<NB;b++){const k=blades.length;blades.push({x:cx+(rnd(k+7)-.5)*.2,z:cz+(rnd(k+8)-.5)*.2,h:high*(.6+rnd(k+9)*.7),r:rnd(k+10)*6.28,lean:(rnd(k+11)-.5)*.7})}}
 grass.count=blades.length;
 const greens=[['#4f7f35','#6a9a43','#86ad52','#a3c264'],['#2f5f30','#3d7339','#4c8440','#5d9449'],['#c9d6e4','#e6edf6','#ffffff','#b9cbd9']];
 const paintGrass=s=>{const col=new THREE.Color();blades.forEach((b,k)=>grass.setColorAt(k,col.set(greens[s][k%4])));grass.instanceColor.needsUpdate=true};
 const layGrass=(t,s)=>{blades.forEach((b,k)=>{dummy.position.set(b.x,0,b.z);const wind=still?0:Math.sin(t*1.7+b.x*1.3+b.z)*(s==1?.2:.09);dummy.rotation.set(0,(b.r/6.28-.5)*.9,b.lean*.7+wind);dummy.scale.set(s==2?1.5:1,b.h*(s==2?.62:s==1?.88:1),1);dummy.updateMatrix();grass.setMatrixAt(k,dummy.matrix)});grass.instanceMatrix.needsUpdate=true};
 paintGrass(0);layGrass(0,0);
 for(let i=0;i<14;i++)add(scene,new THREE.DodecahedronGeometry(.08+rnd(i+80)*.14),flat('#9a968d'),rnd(i+90)*14-7,.05,rnd(i+120)*6-2.8);
 /* tent */
 const tent=group(scene,-3.5,0,-.5);tent.rotation.y=.5;
 const tri=(w,h)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);s.closePath();return s};
 add(tent,new THREE.ExtrudeGeometry(tri(2.5,1.65),{depth:1.9,bevelEnabled:false}),flat('#ef6a4c'),0,0,-1.9);
 const doorMat=std('#2a1d3a',{emissive:'#ffb347',emissiveIntensity:0,side:THREE.DoubleSide});add(tent,new THREE.ShapeGeometry(tri(1.15,1.2)),doorMat,0,0,.012);
 for(const x of [-.5,.5]){const f=add(tent,new THREE.ShapeGeometry(tri(.36,1.05)),flat('#c84b33',{side:THREE.DoubleSide}),x*.95,0,.05);f.rotation.z=x*.34}
 /* what you see through the door: walls running back, a floor, a sleeping bag, a hanging lamp */
 const room=on=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  const shape=(pts,a,b,from,to)=>{const gr=g.createLinearGradient(...from,...to);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  g.fillStyle=on?'#c9652f':'#3b2136';g.fillRect(0,0,512,512);
  shape([[0,512],[256,0],[256,170],[118,420]],on?'#f08a48':'#7a3a42',on?'#a3482a':'#3a1e34',[0,300],[256,300]);
  shape([[512,512],[256,0],[256,170],[394,420]],on?'#d9713a':'#5a2a3a',on?'#8a3a24':'#2c1630',[512,300],[256,300]);
  shape([[118,420],[256,170],[394,420]],on?'#ffd08a':'#241226',on?'#c9703a':'#160c1c',[256,170],[256,420]);
  shape([[0,512],[118,420],[394,420],[512,512]],on?'#b8693a':'#2e1a2c',on?'#e09a5a':'#5a3a48',[256,420],[256,512]);
  g.strokeStyle=on?'#7a3018aa':'#0d0714aa';g.lineWidth=4;g.beginPath();g.moveTo(0,512);g.lineTo(118,420);g.lineTo(394,420);g.lineTo(512,512);g.moveTo(118,420);g.lineTo(256,170);g.lineTo(394,420);g.moveTo(256,170);g.lineTo(256,0);g.stroke();
  shape([[150,505],[182,418],[252,418],[262,505]],on?'#4fb3c9':'#23495c',on?'#2b7f9c':'#16303f',[200,418],[200,505]);
  g.strokeStyle='#0000002e';g.lineWidth=3;for(const y of [446,468,488]){g.beginPath();g.moveTo(170,y);g.lineTo(258,y);g.stroke()}
  g.fillStyle=on?'#fff0d2':'#6b5870';g.beginPath();g.ellipse(216,424,38,15,0,0,7);g.fill();
  shape([[318,470],[322,408],[372,408],[388,470]],on?'#8aa04a':'#38432c',on?'#5d7032':'#222a1c',[350,408],[350,470]);g.fillStyle=on?'#f2c14e':'#6a5628';g.fillRect(336,428,30,9);
  g.strokeStyle='#1c1010';g.lineWidth=3;g.beginPath();g.moveTo(256,0);g.lineTo(256,196);g.stroke();
  if(on){const gr=g.createRadialGradient(256,228,6,256,228,200);gr.addColorStop(0,'#fff6c8');gr.addColorStop(.14,'#ffdf8acc');gr.addColorStop(1,'#ffb34700');g.fillStyle=gr;g.fillRect(0,0,512,512)}
  g.fillStyle='#4a2c18';g.fillRect(238,194,36,10);g.fillRect(238,252,36,9);g.fillStyle=on?'#fff8d8':'#8a8296';g.beginPath();g.ellipse(256,228,17,25,0,0,7);g.fill();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(1/1.15,1/1.2);t.offset.set(.5,0);t.anisotropy=4;return t};
 const inside=[room(false),room(true)].map((map,i)=>{const o=add(tent,new THREE.ShapeGeometry(tri(1.15,1.2)),new THREE.MeshBasicMaterial({map,transparent:true,opacity:i?0:1,depthWrite:!i}),0,0,.016+i*.002);o.castShadow=false;o.renderOrder=1+i;return o});
 const spillTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,1,32,32,31);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 const spill=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.5),new THREE.MeshBasicMaterial({map:spillTex,color:'#ffab45',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));spill.rotation.x=-Math.PI/2;spill.position.set(0,.028,.6);tent.add(spill);
 const lantern=new THREE.PointLight('#ffb347',0,4,1.5);lantern.position.set(0,.7,.5);tent.add(lantern);tagAll(tent,'tent');
 /* campfire */
 const fire=group(scene,-.55,0,.9);fire.renderOrder=10;/* flames paint over anything behind them (fish, ripples, ice cracks) */
 for(let i=0;i<11;i++){const a=i/11*Math.PI*2;add(fire,new THREE.DodecahedronGeometry(.13),flat('#8f8a82'),Math.cos(a)*.55,.07,Math.sin(a)*.55)}
 for(let i=0;i<4;i++){const l=add(fire,new THREE.CylinderGeometry(.075,.085,.85,8),flat('#6e4326'),0,.16,0);l.rotation.set(0,i*Math.PI/4,Math.PI/2-.18)}
 const flames=[['#ff5a1f',.3,.9,0,0],['#ff8a1f',.2,.72,.14,.06],['#ff9d2a',.18,.62,-.15,.02],['#ffc23d',.15,.6,.02,.1],['#fff0a8',.08,.36,0,.14]].map(([c,r,h,x,z])=>{const g=new THREE.ConeGeometry(r,h,9);g.translate(0,h/2,0);const m=new THREE.Mesh(g,glow(c,{transparent:true,opacity:.9}));m.position.set(x,.15,z);m.userData.k='fire';fire.add(m);return m});
 flames.forEach(f=>{f.material.opacity=.55;f.material.blending=THREE.AdditiveBlending;f.material.depthWrite=false});
 const tongue=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,31);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv)})();
 const licks=Array.from({length:46},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tongue,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.userData.k='fire';fire.add(s);return s});
 const hot=new THREE.Color('#ffe58a'),cool=new THREE.Color('#ff3d12');
 const floor=new THREE.Mesh(new THREE.CircleGeometry(2.4,48),new THREE.MeshBasicMaterial({map:tongue,color:'#ff7a1f',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));floor.rotation.x=-Math.PI/2;floor.position.y=.03;fire.add(floor);
 /* embers, smoke, and the melted patch a fire leaves in snow */
 const embers=Array.from({length:16},(_,i)=>{const e=new THREE.Mesh(new THREE.DodecahedronGeometry(.035+rnd(i+3)*.025),new THREE.MeshBasicMaterial({color:'#ff6a1f'}));e.position.set((rnd(i+61)-.5)*.5,.12+rnd(i+71)*.1,(rnd(i+81)-.5)*.45);e.userData.k='fire';fire.add(e);return e});
 const puffTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'#ffffffcc');gr.addColorStop(.55,'#ffffff55');gr.addColorStop(1,'#ffffff00');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv)})();
 const smoke=Array.from({length:26},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,transparent:true,depthWrite:false}));fire.add(s);return s});
 const melt=new THREE.Mesh(new THREE.CircleGeometry(1.05,40),new THREE.MeshBasicMaterial({color:'#4a463c',transparent:true,opacity:0,depthWrite:false}));melt.rotation.x=-Math.PI/2;melt.position.y=.02;fire.add(melt);
 let heat=.5;
 const sparkGeo=new THREE.BufferGeometry(),NS=70,sp=new Float32Array(NS*3);sparkGeo.setAttribute('position',new THREE.BufferAttribute(sp,3));
 sparkGeo.userData.mat=new THREE.PointsMaterial({color:'#ffcf5a',size:.05,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});fire.add(new THREE.Points(sparkGeo,sparkGeo.userData.mat));
 const coalTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'#ff7a1a');gr.addColorStop(.35,'#e81c00d0');gr.addColorStop(1,'#c0100000');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv)})();
const coals=[[.95,.42,.13,.36],[1.5,.8,.22,.1]].map(([w,h,y,z])=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:coalTex,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.scale.set(w,h,1);s.position.set(0,y,z);s.userData.k='fire';fire.add(s);return s});
const fireLight=new THREE.PointLight('#ff8a2a',6,9,1.6);fireLight.position.y=.8;fireLight.castShadow=!LITE&&LEVEL=='full';fireLight.shadow.mapSize.set(512,512);fireLight.shadow.bias=-.006;fireLight.shadow.camera.near=.2;fire.add(fireLight);
 const hit=add(fire,new THREE.CylinderGeometry(.62,.62,1.2,12),new THREE.MeshBasicMaterial({visible:false}),0,.6,0,'fire');hit.castShadow=false;
 /* a log to sit on, and a kettle */
 /* the motorcycle, modelled in Blender */
 const bike=group(scene,2.65,0,.55);bike.rotation.order='YXZ';bike.rotation.y=-.58;bike.rotation.x=-.1;bike.scale.setScalar(1.12);
 const lampMats=[],bikeEnv=new Set();let bikeModel=null;
 const fill=new THREE.PointLight('#cfe0ff',5,5,1.6);fill.position.set(1.5,1.6,1.9);scene.add(fill);
 loadBike(g=>{const pm=new THREE.PMREMGenerator(renderer),env=pm.fromScene(new RoomEnvironment(),.04).texture;bikeModel=g.scene;g.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;o.userData.k='bike';o.material.envMap=env;o.material.envMapIntensity=.9;bikeEnv.add(o.material);if(/^(black|leather|rubber)$/.test(o.material.name)&&!o.material.userData.lifted&&(o.material.userData.lifted=true))o.material.color.lerp(new THREE.Color('#5a6172'),.22);if(o.material.name=='lamp')lampMats.push(o.material);if(o.material.metalness>.9)o.material.roughness=.22;o.userData.rough=o.material.roughness});bike.add(g.scene)});
 const beam=new THREE.SpotLight('#fff1c4',0,10,.46,.95,1.1);beam.position.set(.92,1.16,0);beam.target.position.set(4,.2,0);bike.add(beam,beam.target);
 const cone=new THREE.ConeGeometry(.5,2.4,28,1,true);cone.translate(0,-1.2,0);const ray=new THREE.Mesh(cone,glow('#fff1c4',{transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));ray.position.set(.9,1.16,0);ray.rotation.z=Math.PI/2-.08;bike.add(ray);
 const bikeShadow=add(scene,new THREE.CircleGeometry(1,32),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.22,depthWrite:false}),2.68,.014,.56);bikeShadow.rotation.x=-Math.PI/2;bikeShadow.scale.set(1.5,.45,1);bikeShadow.castShadow=false;bikeShadow.visible=false;
 const puffs=Array.from({length:12},()=>{const p=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshBasicMaterial({color:'#e8e8ee',transparent:true,opacity:0,depthWrite:false}));scene.add(p);return p});
 /* camp things: guy ropes, a string of lights, a mug, flowers, a guitar */
 const dot=(c)=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,c);gr.addColorStop(.45,c+'aa');gr.addColorStop(1,c+'00');g.fillStyle=gr;g.fillRect(0,0,64,64);const x=new THREE.CanvasTexture(cv);x.colorSpace=THREE.SRGBColorSpace;return x};
 const sprite=tex=>new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
 const line=(a,b,c)=>{const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]),new THREE.LineBasicMaterial({color:c}));scene.add(l);return l};
 for(const z of [-.12,-1.78])for(const s of [-1,1]){const a=new THREE.Vector3(s*.58,.89,z),b=new THREE.Vector3(s*1.7,.03,z);tent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color:'#efe3c6'})));add(tent,new THREE.CylinderGeometry(.022,.012,.16,6),flat('#5a3b22'),s*1.7,.06,z,'tent').rotation.z=s*.35}
 const bulbs=[];
 /* Christmas (15 Dec to 1 Jan only): a string of lights on the tent and one decorated tree beside it, with ornaments and a star.
    They are real objects in the scene, so the hour, clouds, rain and snow change how they look: small baubles by day, glowing at dusk and night. */
 const xm={lights:[],star:null,starGlow:null};
 if(window.XMAS){
  const cols=['#ff4a4a','#ffd23f','#3fd17f','#4fa8ff','#fff0c2'],halo=cols.map(c=>dot(c)),core=dot('#ffffff');
  /* one bulb: a dark socket, a glass drop, a hot white centre and a soft coloured halo */
  const bulb=(p,x,y,z,i,{hang=0,r=.03,k=1}={})=>{const g=group(p,x,y,z),c=cols[i%5];
   if(hang){add(g,new THREE.CylinderGeometry(.007,.007,hang,5),new THREE.MeshBasicMaterial({color:'#12281a'}),0,-hang/2,0);g.position.y=y;}
   const by=-hang-r*.9;
   if(hang)add(g,new THREE.CylinderGeometry(r*.5,r*.55,r*.7,8),new THREE.MeshBasicMaterial({color:'#1c3a28'}),0,-hang+r*.1,0);
   const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),new THREE.MeshBasicMaterial({color:c}));m.scale.set(.82,1.18,.82);m.position.set(0,by-r*.3,0);g.add(m);
   const hs=sprite(halo[i%5]);hs.scale.setScalar(.24);hs.position.set(0,by-r*.3,.01);g.add(hs);
   const cs=sprite(core);cs.scale.setScalar(.075);cs.position.set(0,by-r*.3,.012);g.add(cs);
   xm.lights.push({g:hs,c:cs,k,ph:i*1.9+(i%5)*.8,sp:1.3+(i%4)*.5})};
  const cable=new THREE.LineBasicMaterial({color:'#12281a'}),nailMat=new THREE.MeshBasicMaterial({color:'#aab2b8'});
  const nail=(p,v)=>add(p,new THREE.SphereGeometry(.02,8,6),nailMat,v.x,v.y,v.z+.015);
  /* tent: each front edge of the roof is a cable hung from small nails, three gentle swags with bulbs hanging below */
  let n=0;
  for(const s of [-1,1]){const base=new THREE.Vector3(s*1.27,.06,.07),peak=new THREE.Vector3(s*.04,1.64,.07),pts=[],nails=[0,1/3,2/3,1].map(t=>base.clone().lerp(peak,t));
   for(const v of nails)nail(tent,v);
   for(let q=0;q<3;q++){const A=nails[q],B=nails[q+1];
    for(let k=0;k<=14;k++){const t=k/14,v=A.clone().lerp(B,t);v.y-=Math.sin(Math.PI*t)*.09;v.x+=s*Math.sin(Math.PI*t)*.012;pts.push(v)}
    for(let k=1;k<=3;k++){const t=k/4,v=A.clone().lerp(B,t);v.y-=Math.sin(Math.PI*t)*.09;bulb(tent,v.x,v.y,v.z+.01,n++,{hang:.035})}}
   tent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),cable))}
  /* one tree beside the tent is the Christmas tree: a spiral of lights, ornaments and a star on top */
  /* on a wide screen it stands in the open space beside the tent; on a phone there is no room there, so it moves back and stands in front of the big tree behind the tent */
  let back=null;for(const tr of trees){const p=tr.g.position;if(p.x<-4&&p.x>-8&&p.z>-9.6&&p.z<-3.5&&tr.g.scale.x>.85&&(!back||tr.g.scale.x>back.scale.x))back=tr.g}
  const deskPos=new THREE.Vector3(-5.85,0,-.3),pine=group(scene,deskPos.x,0,deskPos.z);pine.scale.setScalar(1.2);
  add(pine,new THREE.CylinderGeometry(.09,.13,.5,7),flat('#6b4529'),0,.25,0);[[.62,1,.75],[.5,.85,1.25],[.34,.7,1.72]].forEach(([r,h,y],k)=>add(pine,new THREE.ConeGeometry(r,h,8),flat(['#2f5b3c','#376a45','#43794e'][k]),0,y,0));
  tagAll(pine,'tree');trees.push({g:pine,shake:0});xm.tree={g:pine,back,deskPos,narrow:null};
  {
   /* a loose string of lights: one cable wound down the tree, a few big bulbs with clear shapes (small halo), and only a handful of baubles */
   const pts=[],tiers=[{base:.27,h:1,r:.62},{base:.84,h:.85,r:.5},{base:1.39,h:.7,r:.34}];
   const surf=y=>{let r=0;for(const t of tiers)if(y>=t.base&&y<=t.base+t.h)r=Math.max(r,t.r*(1-(y-t.base)/t.h));return r};
   const path=t=>{const y=.42+t*1.5,a=t*Math.PI*2*3.1+.6;return new THREE.Vector3(Math.cos(a)*(surf(y)+.03),y,Math.sin(a)*(surf(y)+.03))};
   for(let k=0;k<=160;k++)pts.push(path(k/160));
   pine.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),200,.01,5,false),new THREE.MeshBasicMaterial({color:'#12281a'})));
   for(let k=1;k<=17;k++){const v=path(k/18);bulb(pine,v.x,v.y,v.z,k,{hang:.03,r:.05,k:.55})}
   /* six baubles, hung from the front of the tree only, each with a gold cap and loop */
   [[0,.62,.5,.22,'#d6262e'],[1,.5,2.05,.2,'#f1c04a'],[0,.62,2.65,.2,'#d6262e'],[1,.5,1.15,.14,'#d6262e'],[2,.34,1.6,.1,'#f1c04a'],[0,.62,1.35,.21,'#f1c04a']].forEach(([ti,rad,a,dy,c])=>{const t=tiers[ti],rr=rad*(1-dy/t.h)+.07,x=Math.cos(a)*rr,z=Math.sin(a)*rr,y=t.base+dy+.02;
    add(pine,new THREE.CylinderGeometry(.014,.014,.05,6),new THREE.MeshBasicMaterial({color:'#e0b84c'}),x,y+.085,z);
    add(pine,ball(.07),std(c,{roughness:.25,metalness:.15}),x,y,z)});
   const st=new THREE.Shape();for(let k=0;k<10;k++){const a=Math.PI/2+k*Math.PI/5,r=k%2?.07:.17;k?st.lineTo(Math.cos(a)*r,Math.sin(a)*r):st.moveTo(Math.cos(a)*r,Math.sin(a)*r)}st.closePath();
   const star=new THREE.Mesh(new THREE.ExtrudeGeometry(st,{depth:.04,bevelEnabled:false}),new THREE.MeshBasicMaterial({color:'#ffd84d'}));star.position.set(0,2.1,-.02);pine.add(star);
   const sg=sprite(dot('#ffd84d'));sg.scale.setScalar(.6);sg.position.set(0,2.1,.05);pine.add(sg);xm.star=star;xm.starGlow=sg}
 }
 /* an acoustic guitar leaning by the tent: body, neck, frets, six strings, pegs */
 /* Christmas (15 Dec to 1 Jan only): the three elves from the top of the page stand still by the tent as small figures, in a little snow drift. They never move. */
 xm.elves=[];
 if(window.XMAS){
  const grp=group(scene,.7,0,.6);xm.elfGrp=grp;
  part(grp,ball(.4),std('#f4f8fc',{roughness:.9}),0,-.07,.05,1.3,.3,.7);
  [['a',0,-.26,.05],['t',0,0,.13],['h',3,.27,.02]].forEach(([k,fr,x,z])=>{const sp=elfSprite(k,fr,.85);sp.position.set(x,.03,z);grp.add(sp);xm.elves.push(sp.material)})}
 const guitar=group(scene,-2.05,.02,-.55);guitar.rotation.set(-.16,.3,.2);guitar.scale.setScalar(.72);
 {const body=new THREE.Shape();body.moveTo(0,0);body.bezierCurveTo(.2,0,.32,.1,.31,.25);body.bezierCurveTo(.3,.37,.2,.4,.2,.47);body.bezierCurveTo(.2,.53,.245,.57,.23,.65);body.bezierCurveTo(.21,.76,.1,.78,0,.78);body.bezierCurveTo(-.1,.78,-.21,.76,-.23,.65);body.bezierCurveTo(-.245,.57,-.2,.53,-.2,.47);body.bezierCurveTo(-.2,.4,-.3,.37,-.31,.25);body.bezierCurveTo(-.32,.1,-.2,0,0,0);
 const geo=new THREE.ExtrudeGeometry(body,{depth:.13,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:28});
 add(guitar,geo,[std('#d9a158',{roughness:.3}),std('#6b3a1c',{roughness:.35})],0,0,-.065);
 const face=.081,disc=(r,c,x,y,z)=>add(guitar,new THREE.CircleGeometry(r,32),std(c,{roughness:.4}),x,y,z);
 disc(.098,'#3a2012',0,.46,face);disc(.082,'#e8c27c',0,.46,face+.001);disc(.072,'#120a06',0,.46,face+.002);
 const guard=disc(.075,'#4a2412',.1,.37,face+.0015);guard.scale.set(.8,1.25,1);guard.rotation.z=-.5;
 add(guitar,box(.2,.04,.025),std('#2a170d'),0,.2,face+.008);add(guitar,box(.13,.012,.018),std('#f4ead2'),0,.212,face+.024);
 add(guitar,box(.082,.62,.045),std('#7a4a26',{roughness:.45}),0,1.06,.045);add(guitar,box(.074,.78,.012),std('#2b190e'),0,.97,face);
 for(let i=0;i<11;i++)add(guitar,box(.076,.006,.006),std('#cfd3da',{metalness:.9,roughness:.2}),0,.66+.62*(1-Math.pow(.9,i))/(1-Math.pow(.9,11)),face+.008);
 const head=add(guitar,box(.125,.2,.045),std('#3a2012',{roughness:.35}),0,1.46,.045);head.rotation.x=-.06;
 for(let i=0;i<6;i++){const side=i<3?-1:1,y=1.4+(i%3)*.06;add(guitar,new THREE.CylinderGeometry(.008,.008,.045,8),std('#dfe3ea',{metalness:.9,roughness:.2}),side*.082,y,.045).rotation.z=Math.PI/2;add(guitar,ball(.018),std('#f1f3f7',{metalness:.8,roughness:.25}),side*.11,y,.045)}
 const wire=new THREE.LineBasicMaterial({color:'#fdf6dc'});
 for(let i=0;i<6;i++){const x=(i-2.5)*.0115,pts=[new THREE.Vector3(x*1.35,.213,face+.036),new THREE.Vector3(x,1.35,face+.02),new THREE.Vector3((i<3?-1:1)*.045,1.4+(i%3)*.06,.075)];guitar.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),wire))}}
 tagAll(guitar,'guitar');let strum=0;
 const noteTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.font='54px serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.strokeStyle='#14204a';g.lineWidth=4;g.strokeText('\u266a',32,34);g.fillText('\u266a',32,34);return new THREE.CanvasTexture(cv)})();
 const tunes=Array.from({length:7},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:noteTex,transparent:true,depthWrite:false}));s.visible=false;s.scale.setScalar(.24);scene.add(s);return s});
 /* sky: sun, moon, stars, clouds, a plane, birds, a shooting star, a boat */
 const disc=(r,c)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),glow(c));scene.add(m);return m};
 const sun=disc(1.05,'#ffd36b'),moon=disc(.8,'#f2f4ff');sun.userData.k=moon.userData.k='orb';
 const halo=new THREE.Mesh(new THREE.SphereGeometry(1.8,24,18),glow('#ffd9a0',{transparent:true,opacity:.28,depthWrite:false}));scene.add(halo);
 for(const [x,y] of [[-.22,.18],[.2,-.14],[.05,.3]]){const c=new THREE.Mesh(new THREE.CircleGeometry(.12,16),glow('#cfd3ea'));c.position.set(x,y,.8);moon.add(c)}
 /* stars come in small groups, and each group twinkles on its own beat, so they blink one by one */
 const stars=(n,size,seed,groups)=>{const out=[];for(let q=0;q<groups;q++){const c=Math.floor(n/groups),p=new Float32Array(c*3);for(let i=0;i<c;i++){const j=q*c+i;p.set([rnd(j+seed)*70-35,4.5+rnd(j+seed+400)*15,-30-rnd(j+seed+800)*4],i*3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.PointsMaterial({color:'#ffffff',size:size*1.6,transparent:true,opacity:0,fog:false,depthWrite:false});const o=new THREE.Points(g,m);o.scale.setScalar(1.8);scene.add(o);m.userData={ph:q*2.399+seed,sp:1.3+(q%5)*.55};out.push(m)}return out};
 const starA=stars(260,.13,1,13),starB=stars(70,.28,2000,7);
 const cloudMat=new THREE.MeshStandardMaterial({fog:false,color:'#ffffff',roughness:1,emissive:'#93a3c4',emissiveIntensity:.35});
 const clouds=[[-12,9,-22],[3,11,-25],[13,8,-23],[-3,12.5,-27]].map(([x,y,z])=>{const g=group(scene,x,y,z);for(const [dx,dy,r] of [[0,0,.95],[.9,-.2,.68],[-.92,-.22,.66],[.4,.36,.66],[-.38,.26,.6],[1.55,-.36,.42],[-1.55,-.37,.4]]){const m=add(g,new THREE.SphereGeometry(r,28,20),cloudMat,dx,dy,0);m.castShadow=false;m.scale.z=.7}g.scale.y=.6;return g});
 const CLOUDS=[[.12,.72,.58,-25,1],[.73,.52,.86,-25,.85],[.34,.9,.64,-27,.75],[.95,.38,.9,-23,.6],[.05,.2,.4,-42,1.5],[.48,.27,.46,-44,1.3],[.8,.17,.36,-40,1.4],[.27,.1,.27,-15.5,.5],[.66,.06,.22,-16,.42]];  for(let i=clouds.length;i<CLOUDS.length;i++){const c=clouds[i%4].clone();scene.add(c);clouds.push(c)}  /* rain brings more of the same clouds: extra ones drift in from the side, and drift away when it clears */
 const extra=Array.from({length:18},(_,i)=>{const c=clouds[i%4].clone();c.visible=false;scene.add(c);return {c,on:false,x:0,y:0,size:1,v:0,z:0}});let nextCloud=0,sent=0;
 /* a small passenger plane with a soft vapour trail */
 const plane=group(scene,-18,10.5,-24),planeWhite=std('#f7f9fd',{roughness:.35,emissive:'#8d9ab5',emissiveIntensity:.3}),planeRed=std('#e0533a',{roughness:.4});
 add(plane,pill(.13,.95),planeWhite).rotation.z=Math.PI/2;add(plane,ball(.07),std('#33507a',{roughness:.15,metalness:.5}),.55,.045,0).scale.set(1.2,.8,1.3);
 for(let i=0;i<6;i++)add(plane,box(.05,.045,.28),std('#4a6a94'),.33-i*.13,.035,0);
 const planeShape=(pts,d)=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false})};
 for(const side of [-1,1]){const w=add(plane,planeShape([[.2,0],[-.16,.85*side],[-.32,.85*side],[-.14,0]],.025),planeRed,0,-.04,0);w.rotation.x=Math.PI/2;const tw=add(plane,planeShape([[-.4,0],[-.62,.32*side],[-.72,.32*side],[-.58,0]],.02),planeRed,0,.02,0);tw.rotation.x=Math.PI/2;add(plane,pill(.045,.13),planeWhite,0,-.1,side*.34).rotation.z=Math.PI/2}
 add(plane,planeShape([[-.38,.06],[-.66,.42],[-.76,.42],[-.64,.06]],.03),planeRed,0,0,-.015);
 const vapourTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,1,32,32,31);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv)})();
 /* vapour: puffs are left where the plane was, then swell, drift and thin out */
 const PUFFS=70,vapourStep=(f,dt)=>{if(!f.puffs){f.next=0;f.last=null;f.puffs=Array.from({length:PUFFS},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:vapourTex,transparent:true,opacity:0,depthWrite:false,fog:false}));s.visible=false;s.userData={age:99};scene.add(s);return s})}
  const size=f.o.scale.x,tail=f.o.position.clone();tail.x-=(f.o.rotation.y?-1:1)*.75*size;
  if(f.on&&!still){if(!f.last||f.last.distanceTo(tail)>3)f.last=tail.clone();const gap=.13*size;let n=0;
   while(f.last.distanceTo(tail)>gap&&n++<8){f.last.add(tail.clone().sub(f.last).setLength(gap));const s=f.puffs[f.next++%PUFFS],u=s.userData;s.position.copy(f.last);s.position.y+=(Math.random()-.5)*.06*size;
    u.age=0;u.s=size*(.8+Math.random()*.5);u.vx=(Math.random()-.5)*.05;u.vy=(Math.random()-.45)*.09;u.ph=Math.random()*6}}else f.last=null;
  for(const s of f.puffs){const u=s.userData;if(u.age>7){s.visible=false;continue}u.age+=dt;const k=u.age/7;s.visible=true;s.position.x+=u.vx*dt*u.s;s.position.y+=(u.vy+Math.sin(u.age*1.6+u.ph)*.03)*dt*u.s;
   s.scale.set((.22+k*.62)*u.s,(.16+k*.5)*u.s,1);s.material.opacity=Math.min(1,u.age*5)*(1-k)*(1-k)*.55}};
 const fleet=[{start:.62,speed:.022,dir:1,y:.72,tall:.6,z:-24,size:1},{start:.2,speed:.015,dir:-1,y:.88,tall:.72,z:-27,size:.72},{start:.86,speed:.018,dir:1,y:.6,tall:.5,z:-28,size:.55}].map((f,i)=>Object.assign(f,{o:i?plane.clone():plane,lap:-1,on:true}));fleet.slice(1).forEach(f=>scene.add(f.o));
 /* small birds: rounded body, head, beak, tail and two curved wings */
 let birdNo=0;const BIRDS=[['#34415f','#e8e4da','#46557a',1,0],['#2f7fd6','#f0a35c','#245fa8',.9,0],['#d63c32','#f08a6a','#9e2822',1.05,1],['#f4f4ef','#ffffff','#cfd6e0',1.4,0],['#f2c230','#fff0a6','#4a4326',.72,0]];const makeBird=()=>{const [c1,c2,c3,big,crest]=BIRDS[birdNo++%5],g=group(scene),coat=std(c1,{roughness:.7}),belly=std(c2,{roughness:.8});if(crest)add(g,new THREE.ConeGeometry(.022,.08,6),coat,.095,.09,0).rotation.z=.5;
  add(g,ball(.07),coat).scale.set(1.6,.85,.85);add(g,ball(.055),belly,.01,-.025,0).scale.set(1.5,.7,.8);add(g,ball(.047),coat,.11,.03,0);
  add(g,new THREE.ConeGeometry(.018,.06,8),std('#f2a53a'),.175,.025,0).rotation.z=-Math.PI/2;
  const tail=add(g,new THREE.ConeGeometry(.045,.13,3),coat,-.15,.005,0);tail.rotation.z=Math.PI/2;tail.scale.z=.3;
  const w=[-1,1].map(side=>{const p=group(g,0,.015,side*.04),s=new THREE.Shape();s.moveTo(.07,0);s.quadraticCurveTo(.06,.19,-.09,.27);s.quadraticCurveTo(-.05,.12,-.08,0);s.closePath();const m=add(p,new THREE.ShapeGeometry(s,10),std(c3,{side:THREE.DoubleSide,roughness:.8}));m.rotation.x=side*Math.PI/2;return p});
  g.scale.setScalar(.78*big);g.traverse(o=>o.castShadow=false);return {g,w}};
 const birds=Array.from({length:14},()=>{const b=makeBird();b.g.visible=false;return Object.assign(b,{from:new THREE.Vector3(),vel:new THREE.Vector3(),at:-1})});let nextBird=0;
 /* birds that wander the sky, and bees far off by the lake; both leave by flying away, never by fading */
 const roll=(a,b)=>a+Math.random()*(b-a);
 const passing=Array.from({length:8},()=>{const b=makeBird();b.g.visible=false;return Object.assign(b,{live:false,wait:roll(0,5),x:0,y:0,z:0,vx:0,vy:0,flap:roll(7,12),phase:roll(0,6),turn:0})});
 const bees=Array.from({length:6},()=>{const g=group(scene),yellow=std('#ffcc22',{roughness:.5,emissive:'#8a6400',emissiveIntensity:.35}),dark=std('#24190c');
  add(g,ball(.05),yellow).scale.set(1.35,1,1);for(const x of [-.018,.028])add(g,new THREE.TorusGeometry(.047,.01,8,18),dark,x,0,0).rotation.y=Math.PI/2;add(g,ball(.033),dark,.07,.006,0);
  const w=[-1,1].map(side=>{const p=group(g,-.005,.04,side*.015);const m=add(p,ball(.035),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.7,depthWrite:false}),0,.012,side*.032);m.scale.set(.8,.2,1.2);return p});g.traverse(o=>o.castShadow=false);g.visible=false;
  return {g,w,live:false,p:new THREE.Vector3(),v:new THREE.Vector3(),aim:new THREE.Vector3(),think:0}});
 const spot=v=>v.set(roll(-6,6),roll(.7,1.9),roll(-5,-2.2));
 const flyOut=(from,n)=>{for(let i=0;i<n;i++){const b=birds.find(o=>o.at<0);if(!b)return;const a=Math.random()*Math.PI*2;b.from.copy(from);b.vel.set(Math.cos(a)*(1.2+Math.random()*1.8),1.1+Math.random()*1.4,Math.sin(a)*.8+.2);b.at=clock+i*.07}};
 /* wish star: a tapered comet tail (thin and bright at the head, widening and fading behind), a glowing head with a twinkling cross flare, and a few sparkles that drift off the trail */
 const streakTex=(()=>{const cv=document.createElement('canvas');cv.width=512;cv.height=64;const g=cv.getContext('2d');
  for(let x=0;x<512;x++){const u=x/511,a=Math.pow(u,1.9),hh=2+Math.pow(u,1.25)*29,gr=g.createLinearGradient(0,32-hh,0,32+hh);
   gr.addColorStop(0,'rgba(210,228,255,0)');gr.addColorStop(.5,`rgba(${Math.round(225+30*u)},${Math.round(236+19*u)},255,${a})`);gr.addColorStop(1,'rgba(210,228,255,0)');g.fillStyle=gr;g.fillRect(x,32-hh,1,hh*2)}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t})();
 const flareTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.translate(64,64);
  const ray=(w,l,a)=>{const gr=g.createLinearGradient(-l,0,l,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,`rgba(255,255,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.ellipse(0,0,l,w,0,0,Math.PI*2);g.fill()};
  ray(2.2,62,.95);g.rotate(Math.PI/2);ray(2.2,62,.95);g.rotate(Math.PI/4);ray(1.4,34,.55);g.rotate(Math.PI/2);ray(1.4,34,.55);
  const rg=g.createRadialGradient(0,0,0,0,0,26);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(.3,'rgba(220,235,255,.55)');rg.addColorStop(1,'rgba(200,220,255,0)');g.fillStyle=rg;g.fillRect(-64,-64,128,128);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t})();
 const shoot=new THREE.Group();
 const mkTail=h=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,h),new THREE.MeshBasicMaterial({map:streakTex,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));return m};
 const tailSoft=mkTail(.75),tailCore=mkTail(.2),headGlow=sprite(dot('#cfe2ff')),flare=sprite(flareTex),headCore=sprite(dot('#ffffff'));
 headGlow.scale.setScalar(1.9);flare.scale.setScalar(2.6);headCore.scale.setScalar(.7);
 shoot.add(tailSoft,tailCore,headGlow,flare,headCore);scene.add(shoot);shoot.visible=false;
 const sparks=Array.from({length:14},(_,i)=>{const m=sprite(dot(i%3?'#ffffff':'#ffe9a8'));m.visible=false;scene.add(m);return m});
 let shootAt=-1;const shootFrom=new THREE.Vector3(),shootDir=new THREE.Vector3();
 const boat=group(scene,-3,.05,-6);add(boat,new THREE.CylinderGeometry(.22,.12,.18,6),flat('#7a4a2a'),0,.08,0).scale.x=2.2;add(boat,new THREE.CylinderGeometry(.012,.012,.8,6),flat('#4a3322'),0,.55,0);add(boat,new THREE.ShapeGeometry(tri(.5,.65)),flat('#fff6e4',{side:THREE.DoubleSide}),.18,.25,0);
 let nextRing=0;
 const ripple=p=>{for(let i=0;i<3;i++){const n=nextRing++%rip.length;rip[n].set(p.x,p.z,-1);ripAt[n]=clock+i*.28}};
 /* fireflies and seasons */
 const cloudOf=(n,color,size)=>{const base=Array.from({length:n},(_,i)=>[rnd(i+n)*16-8,rnd(i+n+99)*6,rnd(i+n+199)*8-4]);const p=new Float32Array(n*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.PointsMaterial({color,size,transparent:true,depthWrite:false});const o=new THREE.Points(g,m);o.frustumCulled=false;scene.add(o);return {base,p,g,m,o}};
 const flies=cloudOf(40,'#fff27a',.09);flies.m.blending=THREE.AdditiveBlending;
 const SEASONS=['Clear','Rain','Snow'];let season=0;
 const snowFall=cloudOf(420,'#ffffff',.09);snowFall.o.visible=false;
 const RN=420,rainPos=new Float32Array(RN*6),rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
 const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:'#cfe2ff',transparent:true,opacity:.55}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
 /* snow sitting on the trees */
 const white=flat('#f5f8ff');
 trees.forEach(tr=>{tr.caps=group(tr.g);[[.5,.42,1.07],[.41,.37,1.52],[.3,.36,1.96]].forEach(([r,h,y])=>{const c=add(tr.caps,new THREE.ConeGeometry(r,h,8),white,0,y,0,'tree');c.castShadow=false});tr.caps.visible=false;tr.bare=0});
 /* rain on the ground: beads on the blades, puddles, and drops that hit and bounce */
 const beadPos=new Float32Array(500*3);for(let i=0;i<500;i++){const b=blades[(i*5)%blades.length];beadPos.set([b.x,b.h*.82,b.z+b.h*.15],i*3)}
 const beadGeo=new THREE.BufferGeometry();beadGeo.setAttribute('position',new THREE.BufferAttribute(beadPos,3));
 const beads=new THREE.Points(beadGeo,new THREE.PointsMaterial({color:'#e6f6ff',size:.045,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));beads.visible=false;scene.add(beads);
 const puddles=[[1.1,1.7,.62],[-2.1,1.9,.45],[3.9,1.5,.5],[.4,-.5,.4],[-1.5,.3,.3]].map(([x,z,r])=>{const p=new THREE.Mesh(new THREE.CircleGeometry(r,36),new THREE.MeshStandardMaterial({color:'#8fb2d0',roughness:.2,metalness:.6,transparent:true,opacity:.8,depthWrite:false}));p.rotation.x=-Math.PI/2;p.scale.y=.62;p.position.set(x,.018,z);p.visible=false;scene.add(p);return p});
 const ringGeo=new THREE.RingGeometry(.8,1,28);
 const hits=Array.from({length:44},()=>{const r=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:'#eaf6ff',transparent:true,depthWrite:false}));r.rotation.x=-Math.PI/2;r.visible=false;scene.add(r);return {r,age:Math.random()*.5}});
 const BN=150,bouncePos=new Float32Array(BN*3).fill(-9),bounceGeo=new THREE.BufferGeometry();bounceGeo.setAttribute('position',new THREE.BufferAttribute(bouncePos,3));
 const bounceO=new THREE.Points(bounceGeo,new THREE.PointsMaterial({color:'#dff1ff',size:.06,transparent:true,depthWrite:false}));bounceO.frustumCulled=false;bounceO.visible=false;scene.add(bounceO);
 const bounce=Array.from({length:BN},()=>({p:new THREE.Vector3(0,-9,0),v:new THREE.Vector3()}));let nextB=0;
 const wetStep=(t,dt)=>{const wet=season==1;beads.visible=bounceO.visible=wet;puddles.forEach(p=>p.visible=wet);beads.material.opacity=.55+Math.sin(t*3)*.25;
  hits.forEach(h=>{h.age+=dt;if(h.age>.5){h.age=0;const pud=Math.random()<.4?puddles[Math.floor(Math.random()*puddles.length)]:null,x=pud?pud.position.x+(Math.random()-.5)*pud.geometry.parameters.radius:Math.random()*14-7,z=pud?pud.position.z+(Math.random()-.5)*.3:Math.random()*6-2;h.r.position.set(x,.03,z);
     if(wet)for(let i=0;i<3;i++){const d=bounce[nextB++%BN];d.p.set(x,.04,z);d.v.set((Math.random()-.5)*.8,.7+Math.random()*1.1,(Math.random()-.5)*.6)}}
   h.r.visible=wet&&!still;h.r.scale.setScalar(.03+h.age*.42);h.r.material.opacity=(1-h.age*2)*.65});
  bounce.forEach((d,i)=>{if(d.p.y>-1){d.v.y-=dt*7.5;d.p.addScaledVector(d.v,dt);if(d.p.y<.02&&d.v.y<0){if(d.v.y<-1.2){d.v.y*=-.35;d.p.y=.02}else d.p.y=-9}}bouncePos.set([d.p.x,d.p.y,d.p.z],i*3)});bounceGeo.attributes.position.needsUpdate=true};
 /* things knocked off a tree: water drops or snow */
 const DN=160,dropPos=new Float32Array(DN*3),drops=Array.from({length:DN},()=>({p:new THREE.Vector3(0,-9,0),v:new THREE.Vector3(),life:0}));const dropGeo=new THREE.BufferGeometry();dropGeo.setAttribute('position',new THREE.BufferAttribute(dropPos,3));
 const dropMat=new THREE.PointsMaterial({color:'#bfe0ff',size:.08,transparent:true,depthWrite:false});const dropsO=new THREE.Points(dropGeo,dropMat);dropsO.frustumCulled=false;scene.add(dropsO);let nextDrop=0;
 const shed=(tr,snow)=>{dropMat.color.set(snow?'#ffffff':'#bfe0ff');dropMat.size=snow?.16:.08;const s=tr.g.scale.x;for(let i=0;i<70;i++){const d=drops[nextDrop++%DN],a=Math.random()*7,r=Math.random()*.55*s;d.p.set(tr.g.position.x+Math.cos(a)*r,(.6+Math.random()*1.3)*s,tr.g.position.z+Math.sin(a)*r+.25);d.v.set((Math.random()-.5)*(snow?.5:.2),snow?Math.random()*.3:-Math.random(),(Math.random()-.5)*.3);d.life=2.2}};
 /* sky colour follows the hour */
 const KEYS=[[6,'#8fb0e8','#ffd3ae'],[9,'#6fb4f2','#d6efff'],[15,'#6aa9ee','#dcf0ff'],[18.25,'#8a86d8','#ffb48c'],[20,'#2c2f6e','#c4688c'],[22,'#0b1030','#27325f'],[27,'#080c26','#1b2450'],[29,'#4a5596','#e8a6a0']];
 const A=new THREE.Color(),B=new THREE.Color();let top='',bottom='',night=0;
 const mix=h=>{let i=0;while(i<KEYS.length-2&&h>KEYS[i+1][0])i++;const [h0,a0,b0]=KEYS[i],[h1,a1,b1]=KEYS[i+1],k=Math.min(1,Math.max(0,(h-h0)/(h1-h0)));
  top='#'+A.set(a0).lerp(B.set(a1),k).getHexString();bottom='#'+A.set(b0).lerp(B.set(b1),k).getHexString()};
 scene.fog=new THREE.Fog('#ffd3ae',22,60);
 const clockText=document.querySelector('#clocktext');let shown=null;
 let orbT=.5,rise=1;
 const ss=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
 hour.step='0.02';let hv=+hour.value;
 function sky(h){const key=h+':'+season;if(key===shown)return;shown=key;mix(h);if(season){const grey=season==1?'#7d8799':'#c3ccdd';top='#'+A.set(top).lerp(B.set(season==1?'#3d4658':'#8793ad'),.6).getHexString();bottom='#'+A.set(bottom).lerp(B.set(grey),.55).getHexString()}night=ss(18,21,h)*(1-ss(27.2,29,h));
  wrap.style.background=`linear-gradient(${top},${bottom} 62%)`;wrap.classList.toggle('night',h>=19.4&&h<28.2);scene.fog.color.set(bottom);
  hemi.intensity=1.35-night*.85;sunL.intensity=2-night*1.55;sunL.color.set('#fff3dc').lerp(B.set('#ffc58a'),ss(16,18.5,h)).lerp(B.set('#9db4ff'),ss(18.6,20.6,h)).lerp(B.set('#ffc58a'),ss(28,29,h));cloudMat.color.set('#ffffff').lerp(new THREE.Color(season?'#7f8899':'#3b4468'),season?.6:night);cloudMat.emissiveIntensity=.35*(1-night)*(season==1?.2:1);bikeEnv.forEach(mm=>mm.envMapIntensity=1.05-night*.7);fill.intensity=5-night*3;
  const day=(h-6)/13,nt=(h-19)/10;sun.visible=halo.visible=day>=0&&day<=1;moon.visible=!sun.visible;
  orbT=sun.visible?day:Math.min(1,Math.max(0,nt));rise=ss(0,.14,orbT)*ss(0,.14,1-orbT);
  water.uniforms.uTop.value.set(top);water.uniforms.uBot.value.set(bottom);water.uniforms.uNight.value=night;if(sun.visible)water.uniforms.uSunCol.value.set('#fff4c8').lerp(B.set('#ffb066'),Math.max(ss(15.5,17.5,h),1-ss(6.8,8.5,h)));else water.uniforms.uSunCol.value.set('#dbe6ff');water.uniforms.uSunK.value=(season?(season==1?0:.25):(sun.visible?1:.55))*rise;water.uniforms.uRain.value=season==1?1:0;water.uniforms.uIce.value=window.frost||0;
  const hh=Math.floor(h)%24,mm=Math.floor(h%1*60);clockText.textContent=`${hh%12||12}:${String(mm).padStart(2,'0')} ${hh<12?'am':'pm'}`}
 /* interactions */
 const say=k=>document.dispatchEvent(new CustomEvent('camp-hit',{detail:k}));
 let fireWet=0,clock=0,boost=0,engine=0,lit=0,lastZone=9,lastStar=9;
 /* a thrown stone, its splash, then the rings */
 const stone=add(scene,new THREE.DodecahedronGeometry(.14),flat('#55514c'));stone.visible=false;
 const shapes=[[new THREE.DodecahedronGeometry(.14),[1,.8,1]],[new THREE.IcosahedronGeometry(.14),[1.35,.55,1]],[new THREE.OctahedronGeometry(.15),[1,1.1,.8]],[new THREE.SphereGeometry(.14,7,5),[1.4,.42,1.15]],[new THREE.TetrahedronGeometry(.17,1),[.9,.9,1.2]]],rocks=['#55514c','#7a6a58','#3f4750','#8c8578','#6b4f42'];
 const newStone=()=>{const [geo,s]=shapes[Math.floor(Math.random()*5)],k=(campC.clientWidth<700?.68:1)*.5*(Math.random()<.16?1.35:.8+Math.random()*.35);stone.geometry=geo;stone.material.color.set(rocks[Math.floor(Math.random()*5)]);stone.scale.set(s[0]*k,s[1]*k,s[2]*k)};
 const SN=36,splashPos=new Float32Array(SN*3).fill(-9),splashGeo=new THREE.BufferGeometry();splashGeo.setAttribute('position',new THREE.BufferAttribute(splashPos,3));
 const splashO=new THREE.Points(splashGeo,new THREE.PointsMaterial({color:'#eef8ff',size:.1,transparent:true,depthWrite:false}));splashO.frustumCulled=false;scene.add(splashO);
 const drips=Array.from({length:SN},()=>({p:new THREE.Vector3(0,-9,0),v:new THREE.Vector3()}));let flight=null;
 const land=(p,kind)=>{ripple(p);drips.forEach((d,i)=>{const a=i/SN*Math.PI*2,r=.25+Math.random()*.7,tall=i%4==0;d.p.set(p.x,.05,p.z);d.v.set(Math.cos(a)*(tall?.15:r),tall?2.2+Math.random()*1.3:.8+Math.random()*1.1,Math.sin(a)*(tall?.15:r*.6))});say(kind||'plop')};
 const touch=p=>{ripple(p);drips.forEach((d,i)=>{if(i%3)return;const a=i/SN*Math.PI*2;d.p.set(p.x,.05,p.z);d.v.set(Math.cos(a)*.6,.7+Math.random()*.8,Math.sin(a)*.4)})};
 const flatTex=draw=>{const c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'));const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;return x};
 const webTex=()=>flatTex(g=>{g.translate(128,128);g.lineCap='round';const n=9+Math.floor(Math.random()*4),arms=[];
  for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.3,len=70+Math.random()*55,pts=[[0,0]];for(let k=1;k<=5;k++){const r=len*k/5,j=a+(Math.random()-.5)*.28;pts.push([Math.cos(j)*r,Math.sin(j)*r])}arms.push(pts);
   for(const [col,lw] of [['#173a5c',7],['#ffffff',2.5]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();pts.forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(0,0));g.stroke()}}
  for(let ring=1;ring<=3;ring++)arms.forEach((p,i)=>{if(Math.random()<.28)return;const q=arms[(i+1)%n];g.strokeStyle='#1d4266';g.lineWidth=3.5;g.beginPath();g.moveTo(p[ring][0],p[ring][1]);g.lineTo(q[ring][0],q[ring][1]);g.stroke()});
  g.fillStyle='#ffffffcc';g.beginPath();g.arc(0,0,9,0,7);g.fill()});
 const holeTex=()=>flatTex(g=>{g.translate(128,128);const edge=(r,j)=>{g.beginPath();for(let i=0;i<=16;i++){const a=i/16*6.283,k=r+(i%16?(Math.random()-.5)*j:0);i?g.lineTo(Math.cos(a)*k,Math.sin(a)*k):g.moveTo(Math.cos(a)*k,Math.sin(a)*k)}g.closePath()};
  g.strokeStyle='#ffffffcc';g.lineWidth=2;for(let i=0;i<7;i++){const a=Math.random()*6.283;g.beginPath();g.moveTo(Math.cos(a)*50,Math.sin(a)*50);g.lineTo(Math.cos(a+.1)*(80+Math.random()*30),Math.sin(a+.1)*(80+Math.random()*30));g.stroke()}
  edge(62,30);g.fillStyle='#eef7ff';g.fill();edge(46,22);g.fillStyle='#0b2236';g.fill()});
 const marks=[],rested=[],shards=[];
 const decal=(map,p,size)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}));o.rotation.set(-Math.PI/2,0,Math.random()*6.283);o.position.set(p.x,.04+marks.length*.001,p.z);o.renderOrder=3;scene.add(o);marks.push(o);if(marks.length>6)scene.remove(marks.shift())};
 const chips=p=>{for(let i=0;i<7;i++){const o=new THREE.Mesh(new THREE.TetrahedronGeometry(.035+Math.random()*.045),new THREE.MeshStandardMaterial({color:'#e3f1fb',flatShading:true,roughness:.4}));o.scale.y=.35;o.position.set(p.x,.04,p.z);const a=Math.random()*6.283,r=.4+Math.random()*.9;o.userData.v=new THREE.Vector3(Math.cos(a)*r,.8+Math.random()*1.2,Math.sin(a)*r*.5);scene.add(o);shards.push(o)}};
 const clearIce=()=>{[...marks,...rested,...shards].forEach(o=>scene.remove(o));marks.length=rested.length=shards.length=0;if(flight&&flight.ice){flight=null;stone.visible=false}};
 const ice=(k,v)=>document.dispatchEvent(new CustomEvent('camp-ice',{detail:{k,v}}));
 const leave=p=>{const o=stone.clone();o.material=stone.material.clone();o.position.set(p.x,.07*stone.scale.y,p.z);o.visible=true;scene.add(o);rested.push(o);if(rested.length>6)scene.remove(rested.shift());stone.visible=false};
 let lastIce='';
 window.iceInfo=()=>[...marks,...rested].map(o=>{const v=o.position.clone().project(camera);return [o.geometry.type[0],Math.round((v.x+1)/2*campC.clientWidth),Math.round((1-v.y)/2*campC.clientHeight),+o.position.x.toFixed(1),+o.position.z.toFixed(1),campC.clientWidth,campC.clientHeight]});
 const throwIce=p=>{newStone();const phone=campC.clientWidth<700,small=phone?.5:1;p=p.clone();
  /* land where the tent and the bike do not hide the ice */
  if(!phone&&(p.x<-2.2||p.x>1.2))p.x=-2+Math.random()*3;
  const dir=p.x<-.5?1:-1;
  let kind;do kind=['thin','med','thick'][Math.floor(Math.random()*3)];while(kind==lastIce&&Math.random()<.7);lastIce=kind;
  flight={ice:true,kind,dir,small,phase:'air',from:new THREE.Vector3(p.x-dir*(.5+Math.random()*1.4),1.5+Math.random(),3.5),to:p.clone().setY(.05),at:clock,dur:.65,high:1.4,hop:0,hops:kind=='med'?2:kind=='thick'?1+Math.floor(Math.random()*2):0};
  if(still){flight.from.copy(flight.to);flight.dur=.001;flight.hops=0}hiss(.35,.05,500,1500,'bandpass')};
 const iceStep=(t,dt)=>{{const want=season==2&&(still||boatState=='moored')?1:0,now_=window.frost||0;
   window.frost=still?want:want>now_?Math.min(1,now_+dt/3.5):season==2?now_:Math.max(0,now_-dt/4.5);water.uniforms.uIce.value=window.frost;
   if(season!=2){marks.forEach(o=>o.material.opacity=window.frost);if(window.frost<.35&&(marks.length||rested.length||(flight&&flight.ice)))clearIce()}}for(let i=shards.length-1;i>=0;i--){const o=shards[i],v=o.userData.v;if(!v)continue;v.y-=dt*6;o.position.addScaledVector(v,dt);o.rotation.x+=dt*8;if(o.position.y<.03&&v.y<0){o.position.y=.03;o.rotation.x=0;o.userData.v=null}}
  const f=flight;if(!f||!f.ice)return;stone.visible=true;
  if(f.phase=='air'){const k=Math.min(1,(t-f.at)/f.dur);stone.position.lerpVectors(f.from,f.to,k);stone.position.y+=Math.sin(Math.PI*k)*f.high;stone.rotation.x+=dt*9;stone.rotation.z+=dt*6;if(k<1)return;
   if(f.kind=='thin'){ice('break');decal(holeTex(),f.to,1.5*f.small+.35);chips(f.to);drips.forEach((d,i)=>{if(i%3)return;const a=i/SN*6.283;d.p.set(f.to.x,.05,f.to.z);d.v.set(Math.cos(a)*.35,.8+Math.random()*.9,Math.sin(a)*.25)});stone.visible=false;flight=null;say('icethin');return}
   if(!f.hop){if(f.kind=='med'){ice('crack');decal(webTex(),f.to,2.4*f.small+.5)}else ice('tap',1)}else ice('tap',Math.pow(.7,f.hop));
   if(f.hop<f.hops){const reach=(f.kind=='med'?.55:1.05)*Math.pow(.65,f.hop)*f.small;f.from.copy(f.to);f.to.set(f.to.x+f.dir*reach,.05,f.to.z-.12);f.high=(f.kind=='med'?.5:.28)*Math.pow(.55,f.hop);f.dur=(f.kind=='med'?.38:.3)*Math.pow(.8,f.hop);f.at=t;f.hop++;return}
   f.phase='slide';const v=still?0:(f.kind=='med'?.5:2.6+Math.random()*1.2)*f.small;f.v=new THREE.Vector3(f.dir*v,0,-v*(.1+Math.random()*.25));f.spin=v*5;f.pos=f.to.clone();f.tick=0;f.drag=f.kind=='med'?1.4:1.15+Math.random()*.4;if(v>1)ice('scrape',v/f.drag*.8);return}
  const speed=f.v.length(),next=Math.max(0,speed-f.drag*f.small*dt);f.v.setLength(next);f.pos.addScaledVector(f.v,dt);
  if(Math.abs(f.pos.x)>7){f.v.x*=-.4;f.pos.x=Math.sign(f.pos.x)*7}if(f.pos.z<-8)f.v.z=Math.abs(f.v.z)*.4;
  stone.position.copy(f.pos).setY(.07*stone.scale.y);stone.rotation.set(0,stone.rotation.y+f.spin*dt*next/Math.max(speed,.001),0);f.spin*=Math.exp(-dt*1.2);
  f.tick-=next*dt;if(f.tick<=0&&next>.35){f.tick=.22+Math.random()*.2;ice('tap',.16+next*.05)}
  if(next<=.02){leave(f.pos);flight=null;say(f.kind=='med'?'icemed':'icethick')}};
 const throwStone=p=>{if((window.frost||0)>.8)return throwIce(p);if(still)return land(p,'plop');newStone();const n=[0,0,1,2,2,3,3,4,4,5,5,6,7][Math.floor(Math.random()*13)],dir=p.x<-.4?1:p.x>.4?-1:Math.random()<.5?1:-1,hop=campC.clientWidth<700?.55:1,pts=[p.clone()];
  for(let i=0;i<n;i++){const q=pts[i].clone();q.x+=dir*hop*1.2*Math.pow(.82,i);q.z-=.16;pts.push(q)}
  flight={pts,i:0,n,from:new THREE.Vector3(p.x-dir*(.4+Math.random()*1.8),1.5+Math.random()*1.1,3.5),at:clock};hiss(.35,.05,500,1500,'bandpass')};
 /* ---------- round 18: life on the water, weather on the bike, storms ---------- */
 const hourNow=()=>+hour.value;
 const darkness=()=>night;
 /* one pool of water or snow bits that fall under gravity */
 const pool=(n,color,size)=>{const pos=new Float32Array(n*3).fill(-9),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const mat=new THREE.PointsMaterial({color,size,transparent:true,opacity:.9,depthWrite:false});const o=new THREE.Points(g,mat);o.frustumCulled=false;scene.add(o);
  const bits=Array.from({length:n},()=>({p:new THREE.Vector3(0,-9,0),v:new THREE.Vector3(),floor:.02,pull:6.5}));let next=0;
  return {spawn(x,y,z,vx,vy,vz,floor=.02,pull=6.5){const b=bits[next++%n];b.p.set(x,y,z);b.v.set(vx,vy,vz);b.floor=floor;b.pull=pull},
   step(dt){bits.forEach((b,i)=>{if(b.p.y>-1){b.v.y-=dt*b.pull;b.p.addScaledVector(b.v,dt);if(b.v.y<0&&b.p.y<b.floor)b.p.y=-9}pos.set([b.p.x,b.p.y,b.p.z],i*3)});g.attributes.position.needsUpdate=true}}};
 const spray=pool(260,'#e8f6ff',.055),bikeWet=pool(160,'#dcefff',.032),bikeSnow=pool(120,'#ffffff',.05);
 const ring1=(x,z,delay=0)=>{const n=nextRing++%rip.length;rip[n].set(x,z,-1);ripAt[n]=clock+delay};
 const splash=(x,z,k)=>{for(let i=0;i<16*k;i++){const a=Math.random()*6.28,r=.12+Math.random()*.45;spray.spawn(x,.04,z,Math.cos(a)*r,.5+Math.random()*1.5*k,Math.sin(a)*r*.6)}ring1(x,z);ring1(x,z,.22)};
 /* fish: soft shapes just under the skin of the water, which now and then leap */
 const fishShape=(()=>{const s=new THREE.Shape();s.moveTo(.22,0);s.quadraticCurveTo(.08,.085,-.1,.025);s.lineTo(-.22,.085);s.quadraticCurveTo(-.17,0,-.22,-.085);s.lineTo(-.1,-.025);s.quadraticCurveTo(.08,-.085,.22,0);return new THREE.ShapeGeometry(s,10)})();
 const reach=()=>campC.clientWidth<700?2:4.6;
 const fishes=Array.from({length:11},(_,i)=>{const swim=new THREE.Mesh(fishShape.clone(),new THREE.MeshBasicMaterial({color:['#0c2733','#8a4a22','#23361a','#10305e'][i%4],transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide}));
  swim.rotation.order='YXZ';swim.renderOrder=2;scene.add(swim);
  /* four kinds of fish: silver, koi, striped perch, slim blue */
  const kind=i%4,[body_,fin_,mark_,long,tall_]=[['#a9c6d4','#7b9fb3','#5d8296',2.1,.85],['#f08a3c','#fff1de','#fff6ea',2,1],['#7f9a45','#d98a35','#33451f',1.8,1.15],['#4f86d6','#2d4f9a','#bfe0ff',2.6,.6]][kind];
  const leap=group(scene),skin=std(body_,{roughness:.22,metalness:.45,emissive:body_,emissiveIntensity:.16}),fin=std(fin_,{roughness:.4,side:THREE.DoubleSide}),mark=std(mark_,{roughness:.35});
  add(leap,ball(.07),skin).scale.set(long,tall_,.55);const tail=add(leap,new THREE.ConeGeometry(.065,.12,3),fin,-.07*long-.04,0,0);tail.rotation.z=-Math.PI/2;tail.scale.z=.25;
  const dorsal=add(leap,new THREE.ConeGeometry(.045,.07,3),fin,-.01,.07*tall_,0);dorsal.scale.z=.2;dorsal.rotation.z=.3;
  if(kind==1)for(const [x,y] of [[.05,.025],[-.06,-.005]])add(leap,ball(.034),mark,x,y,.012).scale.set(1.3,.9,1);
  if(kind==2)for(const x of [-.055,-.005,.045])add(leap,box(.016,.12*tall_,.081),mark,x,.004,0);
  if(kind==3)add(leap,box(.24,.012,.08),mark,-.01,.004,0);
  add(leap,ball(.012),std('#101820'),.045*long,.015,.036);leap.visible=false;

  const home=((i*.618)%1)*2-1;
  return {swim,leap,tail,x:home*3,z:-2.6-((i*.37)%1)*3,head:i*1.9,turn:1+i*.3,speed:.18+((i*.53)%1)*.22,size:[.5,1.55,.8,1.25,.42,1.85,1,.6,1.4,.7,1.1][i],jump:null,wake:Math.random()*3,base:swim.geometry.attributes.position.array.slice()}});
 let nextJump=1.5;
 const leapNow=f=>{const dir=Math.cos(f.head)>=0?1:-1,big=.8+Math.random()*.5;f.jump={at:clock,x:f.x,z:f.z,vx:dir*(.55+Math.random()*.5),vy:1.9*big,dir};splash(f.x,f.z,.8*f.size);document.dispatchEvent(new CustomEvent('camp-fish',{detail:'up'}))};
 const fishStep=(t,dt)=>{const frozen=(window.frost||0)>.5,h=hourNow(),lively=h<11?1:h>=19?.6:.35,wide=reach();
  nextJump-=dt;if(nextJump<=0&&!still){nextJump=(h<11?1.6:h>=19?3.2:5)+Math.random()*2.6;if(!frozen){const free=fishes.filter(f=>!f.jump&&Math.abs(f.x)<wide);if(free.length){leapNow(free[Math.floor(Math.random()*free.length)]);if(h<11&&Math.random()<.35&&free.length>1)leapNow(free.find(f=>!f.jump)||free[0])}}}
  fishes.forEach((f,i)=>{
   if(f.jump){const j=f.jump,k=t-j.at,y=j.vy*k-3.1*k*k;
    if(y<0&&k>.1){f.x=j.x+j.vx*k;f.jump=null;f.leap.visible=false;splash(f.x,j.z,1.15*f.size);document.dispatchEvent(new CustomEvent('camp-fish',{detail:'down'}))}
    else{f.leap.visible=true;f.leap.position.set(j.x+j.vx*k,y+.02,j.z);f.leap.scale.setScalar(f.size*1.15);f.leap.rotation.set(0,j.dir>0?0:Math.PI,Math.atan2(j.vy-6.2*k,Math.abs(j.vx)));f.tail.rotation.y=Math.sin(t*28)*.5;f.swim.visible=false;return}}
   f.swim.visible=!frozen;if(frozen)return;
   const step=still?0:dt*(.6+lively*.7);f.turn-=step;if(f.turn<=0){f.turn=.8+Math.random()*2.4;f.want=f.head+(Math.random()-.5)*2.2}
   if(f.want!=null)f.head+=(f.want-f.head)*Math.min(1,step*1.5);
   if(Math.abs(f.x)>wide&&Math.sign(Math.cos(f.head))==Math.sign(f.x))f.want=f.head=Math.PI-f.head;
   if((f.z>-2.3&&Math.sin(f.head)<0)||(f.z<-6&&Math.sin(f.head)>0))f.want=f.head=-f.head;
   f.x+=Math.cos(f.head)*f.speed*step;f.z-=Math.sin(f.head)*f.speed*step;
   const p=f.swim.geometry.attributes.position;for(let v=0;v<p.count;v++){const x=f.base[v*3];p.setY(v,f.base[v*3+1]+Math.sin(t*(5+f.speed*12)+x*14+i)*.045*Math.max(0,.1-x)*3)}p.needsUpdate=true;
   f.swim.position.set(f.x,.024,f.z);f.swim.rotation.set(-Math.PI/2,f.head,0);f.swim.rotation.order='YXZ';f.swim.rotation.set(0,f.head,0);f.swim.rotateX(-Math.PI/2);f.swim.scale.set(f.size*1.45,f.size*2.1,f.size*1.45);f.swim.material.opacity=.72-darkness()*.25;
   f.wake-=step;if(f.wake<=0){f.wake=2.5+Math.random()*(5-lively*2);ring1(f.x+Math.cos(f.head)*.2,f.z-Math.sin(f.head)*.2)}});
  spray.step(dt)};
 /* weather on the bike: find where its tops and undersides are, once */
 let tops=null,unders=null,snowCaps=null,cover=0,dripT=0;
 const survey=()=>{if(!bikeModel)return;bike.updateMatrixWorld(true);unders=[];const high=new Map(),A_=new THREE.Vector3(),B_=new THREE.Vector3(),C_=new THREE.Vector3(),N_=new THREE.Vector3(),P_=new THREE.Vector3(),E_=new THREE.Vector3();
  bikeModel.traverse(o=>{if(!o.isMesh)return;const pos=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:pos.count;
   for(let i=0;i<n;i+=3){[A_,B_,C_].forEach((v,j)=>v.fromBufferAttribute(pos,ix?ix.getX(i+j):i+j).applyMatrix4(o.matrixWorld));N_.subVectors(C_,B_).cross(E_.subVectors(A_,B_));const area=N_.length()/2;if(!area)continue;const up=N_.y/(area*2);
    if(up<-.6&&unders.length<220&&A_.y>.22&&Math.random()<.04)unders.push(A_.clone());
    if(up<.6)continue;for(let k=0,m_=Math.min(40,Math.ceil(area/.0006));k<m_;k++){let u=Math.random(),v=Math.random();if(u+v>1){u=1-u;v=1-v}P_.copy(A_).multiplyScalar(1-u-v).addScaledVector(B_,u).addScaledVector(C_,v);if(P_.y<.22)continue;const key=Math.round(P_.x/.036)+','+Math.round(P_.z/.036),had=high.get(key);if(!had||had.y<P_.y)high.set(key,P_.clone())}}});
  tops=[...high.values()].map(p=>bike.worldToLocal(p));
  tops=tops.filter(a=>tops.filter(b=>a!==b&&Math.abs(a.x-b.x)<.065&&Math.abs(a.z-b.z)<.065&&Math.abs(a.y-b.y)<.045).length>=3);
  tops.sort(()=>Math.random()-.5);
  snowCaps=new THREE.InstancedMesh(new THREE.SphereGeometry(.052,12,9),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.75,emissive:'#c3d6f2',emissiveIntensity:.6}),tops.length);snowCaps.castShadow=false;snowCaps.receiveShadow=true;snowCaps.frustumCulled=false;snowCaps.userData.k='bike';bike.add(snowCaps)};
 const lump=new THREE.Object3D(),spot_=new THREE.Vector3();
 const bikeStep=(t,dt)=>{if(!tops){if(!season)return;const t0=performance.now();survey();window.surveyMs=performance.now()-t0;if(!tops)return}if(!tops.length)return;
  const snowing=season==2,run=engine>0;
  const was=cover;cover=Math.max(0,Math.min(1,cover+(snowing?(still?1:dt/(darkness()>.5?16:26)+(cover<.18?dt*.2:0)):-dt*(season==1?.5:.25))));
  if(snowing&&run&&cover>.2){cover=Math.max(.05,cover-dt*.3);for(let i=0;i<4;i++){const p=bike.localToWorld(spot_.copy(tops[Math.floor(Math.random()*tops.length)]));bikeSnow.spawn(p.x,p.y,p.z,(Math.random()-.5)*.9,.2+Math.random()*.5,(Math.random()-.2)*.7,.03,4)}}
  snowCaps.visible=cover>.01;snowCaps.material.emissiveIntensity=.6-darkness()*.42;if(snowCaps.visible&&(was!==cover||run)){tops.forEach((p,i)=>{const k=Math.max(0,Math.min(1,(cover*1.5-(i/tops.length))*2));lump.position.copy(p);lump.position.y+=(.006+cover*.016)*k;lump.scale.set(k*(1+(i%3)*.14),k*(.5+cover*.4),k*(1+(i%4)*.1));lump.updateMatrix();snowCaps.setMatrixAt(i,lump.matrix)});snowCaps.instanceMatrix.needsUpdate=true}
  if(snowing&&!still&&Math.random()<dt*14){const p=bike.localToWorld(spot_.copy(tops[Math.floor(Math.random()*tops.length)]));bikeSnow.spawn(p.x+(Math.random()-.5)*.06,p.y+.9,p.z,0,-.45,0,p.y,.05)}
  if(season==1&&!still){const rate=darkness()>.5?90:55;for(let i=0,n=Math.floor(rate*dt+Math.random());i<n;i++){const p=bike.localToWorld(spot_.copy(tops[Math.floor(Math.random()*tops.length)]));for(let j=0;j<2;j++)bikeWet.spawn(p.x,p.y+.01,p.z,(Math.random()-.5)*.7,.35+Math.random()*.55,(Math.random()-.5)*.5,p.y-.12,6)}
   dripT-=dt;if(dripT<=0&&unders.length){dripT=.07+Math.random()*.12;const p=unders[Math.floor(Math.random()*unders.length)];bikeWet.spawn(p.x,p.y-.02,p.z,0,0,0,.02,5)}}
  bikeWet.step(dt);bikeSnow.step(dt);
  bikeModel.traverse(o=>{if(o.isMesh&&o.userData.rough!=null)o.material.roughness=o.userData.rough*(season==1?.45:1)})};
 /* lightning in the rain: one or two soft flashes, a bolt, then thunder after a pause */
 const sheet_=document.createElement('div');sheet_.className='flash';wrap.appendChild(sheet_);
 const boltGeo=new THREE.BufferGeometry(),bolt=new THREE.Line(boltGeo,new THREE.LineBasicMaterial({color:'#f4f8ff',transparent:true,fog:false}));bolt.frustumCulled=false;bolt.visible=false;scene.add(bolt);
 let nextStrike=2.5,strikeAt=-9,power_=0,near_=1,strokes=[],glowEnd=0;
 /* each strike gets a made-up distance: the flash is instant, the thunder follows after distance / 343 m/s (never more than 11 s) */
 const strike=()=>{strikeAt=clock;const dist=150+3850*Math.pow(Math.random(),1.2),nr=1-(dist-150)/3850; /* nr: 1 very close, 0 far away */
  near_=nr;power_=(.35+darkness()*.65)*(.3+.7*nr);
  /* 2 to 4 uneven strokes inside 0.2 to 0.45 s */
  const span=.2+Math.random()*.25,n=2+Math.floor(Math.random()*3);strokes=[];
  for(let i=0;i<n;i++){const at=i?span*(i/n)*(.7+Math.random()*.5)*(1-.15/n):0,len=.045+Math.random()*.05;strokes.push({at:Math.min(at,span-.05),len,amp:i?.3+Math.random()*.7:.65+Math.random()*.35})}
  strokes.sort((a,b)=>a.at-b.at);glowEnd=span+.12;
  const nx=(Math.random()*1.5-.75),pts=[];let x=nx,y=1.05;
  for(let i=0;i<9;i++){const v=new THREE.Vector3(x,y,.5).unproject(camera).sub(camera.position);pts.push(camera.position.clone().addScaledVector(v,(-24-camera.position.z)/v.z));x+=(Math.random()-.5)*.11;y-=.07+Math.random()*.03}
  boltGeo.setFromPoints(pts);document.dispatchEvent(new CustomEvent('camp-thunder',{detail:{power:power_,wait:Math.min(11,dist/343),dist,near:nr,pan:nx}}))};
 const stormStep=(t,dt)=>{if(season!=1||still){sheet_.style.opacity=0;bolt.visible=false;nextStrike=2.5;return}
  nextStrike-=dt;if(nextStrike<=0){const dark=darkness();nextStrike=(dark>.5?6:13)+Math.random()*(dark>.5?6:11);strike()}
  const k=t-strikeAt;let f=0,sharp=0;
  for(const s of strokes){const q=k-s.at;if(q>=0&&q<s.len){const v=s.amp*(1-q/s.len);if(v>f)f=v;sharp=1}}
  if(k>0&&k<glowEnd){f=Math.max(f,.22*(1-k/glowEnd))} /* soft afterglow between and after the strokes */
  sheet_.style.opacity=(f*power_*.5).toFixed(3);bolt.visible=sharp>0&&f>.05;bolt.material.opacity=(.2+.8*near_)*(.5+.5*power_);hemi.intensity=1.35-night*.85+f*power_*2.4};
 /* light that travels with the sun or moon, so shadows swing and stretch through the day */
 const lightStep=()=>{const arc=Math.sin(Math.PI*orbT);sunL.position.set((-8+16*orbT)*rise,2.6+6.4*arc,4.2)};
 /* the boat: in rain or snow it picks up speed, eases into the shore and stays moored */
 let boatX=-3,boatDir=1,boatState='sail',boatClock=0,boatV=0,dockX=0,chop=0; /* chop: how rough the water is, 0 calm to 1 in rain */
 const shore=side=>{if(camera.aspect<.8)return side<0?-2.1:.3;const half=Math.tan(camera.fov*Math.PI/360)*camera.aspect*(camera.position.z+6);return side<0?Math.max(-7.9,camX-half+.9):Math.min(7.5,camX+half-.9)};
 const glide=(to,dt,top)=>{const gap=to-boatX;if(Math.abs(gap)<.015){boatX=to;boatV=0;return true}boatDir=Math.sign(gap);boatV=Math.min(boatV+dt*.4,top,Math.sqrt(1.2*Math.abs(gap))+.05);boatX+=boatDir*Math.min(Math.abs(gap),boatV*dt);return false};
 const boatStep=(t,dt)=>{
  /* the boat also rests at night, from 10 pm to 5 am */
  const h_=+hour.value,rest=season||(h_>=22&&h_<28.95);
  if(!still){
   if(rest&&(boatState=='sail'||boatState=='leave')){if(boatState=='sail')boatV=Math.abs(.48*Math.cos(boatClock*.12));boatState='dock';dockX=shore(boatDir)}
   else if(!rest&&(window.frost||0)<.15&&(boatState=='dock'||boatState=='moored')){boatState='leave';boatV=0;dockX=dockX>-3?1:-7}
   if(boatState=='sail'){boatClock+=dt;boatX=-3+Math.sin(boatClock*.12)*4;boatDir=Math.cos(boatClock*.12)>0?1:-1;boatV=Math.abs(.48*Math.cos(boatClock*.12))}
   else if(boatState=='dock'){if(glide(dockX,dt,2.2))boatState='moored'}
   else if(boatState=='leave'){if(glide(dockX,dt,1.4)){boatState='sail';boatClock=(dockX>-3?Math.PI/2:Math.PI*1.5)/.12}}}
  window.boatInfo={state:boatState,x:+boatX.toFixed(2),v:+boatV.toFixed(2)};
  /* on a tall phone screen the near edge is hidden by the tent and bike, so moor on the far bank */
  const berth=(boatState=='dock'||boatState=='moored')&&camera.aspect<.8?-8.6:-6;boat.position.z+=(berth-boat.position.z)*Math.min(1,dt*.7);
  /* frozen water holds the boat still: no bob, rock or wake */
  const loose=1-(window.frost||0);chop+=((season==1?.3+.7*ss(6,22,hourNow()):0)-chop)*Math.min(1,dt*.6); /* rain stirs the water up over a couple of seconds, and it settles after; it is gentlest in the morning, grows through the day and is roughest at night (10 pm to 5 am) */
  const bob=.02+.045*chop,roll=(boatState=='moored'?.025:.04)+.07*chop;
  boat.position.x=boatX+(boatState=='moored'?Math.sin(t*.9)*.03*chop*loose:0);boat.position.y=.05+(Math.sin(t*1.6)*bob+Math.sin(t*3.1+1)*.014*chop)*loose;boat.rotation.z=(Math.sin(t*1.2)*roll+Math.sin(t*2.3)*.02*chop)*loose-boatDir*Math.min(.06,boatV*.028);boat.rotation.x=Math.sin(t*1.9+1)*.04*chop*loose;
  window.boatInfo.chop=+chop.toFixed(2);window.boatInfo.y=+boat.position.y.toFixed(3);window.boatInfo.rz=+boat.rotation.z.toFixed(3);window.boatInfo.rx=+boat.rotation.x.toFixed(3);
  water.uniforms.uWake.value=boatState=='moored'?(.12+.3*chop)*loose:Math.min(1.5,.35+boatV)};
 /* leaves and dust shaken out of a tree on a clear day */
 const leafShape=(()=>{const s=new THREE.Shape();s.moveTo(0,.07);s.quadraticCurveTo(.055,0,0,-.07);s.quadraticCurveTo(-.055,0,0,.07);return new THREE.ShapeGeometry(s,6)})();
 const leaves=Array.from({length:60},(_,i)=>{const o=new THREE.Mesh(leafShape,new THREE.MeshLambertMaterial({color:['#8fbf4a','#c9b13e','#5f9a45','#d98a35'][i%4],side:THREE.DoubleSide}));o.visible=false;scene.add(o);return {o,v:new THREE.Vector3(),age:9,seed:Math.random()*6}});
 const dusts=Array.from({length:18},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:'#e4d3ae',transparent:true,opacity:0,depthWrite:false}));s.visible=false;scene.add(s);return {s,v:new THREE.Vector3(),age:9}});
 let nextLeaf=0,nextDust=0;
 const rustle=tr=>{const s=tr.g.scale.x,p=tr.g.position;
  for(let i=0,n=7+Math.random()*14;i<n;i++){const l=leaves[nextLeaf++%leaves.length];l.o.position.set(p.x+(Math.random()-.5)*.9*s,(.7+Math.random()*1.1)*s,p.z+.4+Math.random()*.3);l.v.set((Math.random()-.5)*.6,Math.random()*.4,(Math.random()-.5)*.3);l.age=0;l.o.scale.setScalar(.8+Math.random()*.7)}
  for(let i=0,n=4+Math.random()*4;i<n;i++){const d=dusts[nextDust++%dusts.length];d.s.position.set(p.x+(Math.random()-.5)*.7*s,(.6+Math.random()*.9)*s,p.z+.5);d.v.set((Math.random()-.5)*.35,-.12-Math.random()*.2,0);d.age=-Math.random()*.25}};
 const rustleStep=(t,dt)=>{
  leaves.forEach(l=>{l.age+=dt;l.o.visible=l.age<4;if(!l.o.visible||l.o.position.y<=.04)return;
   l.v.y=Math.max(-.55,l.v.y-dt*1.6);l.v.x*=1-dt*.8;l.o.position.addScaledVector(l.v,dt);l.o.position.x+=Math.sin(t*3.4+l.seed)*dt*.45;l.o.rotation.set(Math.sin(t*5+l.seed)*1.1,t*2+l.seed,Math.cos(t*3.4+l.seed)*.9);if(l.o.position.y<=.04){l.o.position.y=.04;l.o.rotation.set(-Math.PI/2,0,l.seed)}});
  dusts.forEach(d=>{d.age+=dt;d.s.visible=d.age>0&&d.age<1.7;if(!d.s.visible)return;d.s.position.addScaledVector(d.v,dt);d.v.x*=1-dt;const k=d.age/1.7;d.s.scale.setScalar(.2+k*.9);d.s.material.opacity=.6*Math.sin(Math.PI*Math.min(1,k*1.3))*(1-k*.5)})};
 /* the headlamp: a bright lens, haze that has no edges, and a pool of light on the ground */
 const soft=color=>new THREE.SpriteMaterial({map:spillTex,color,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
 const lens=new THREE.Sprite(soft('#fff0bd'));lens.position.set(.95,1.16,.02);bike.add(lens);
 const haze=Array.from({length:12},(_,i)=>{const k=(i+1)/12,s=new THREE.Sprite(soft('#ffe9ad'));s.position.set(.92+k*2.2,1.16-k*.82,0);s.scale.setScalar(.2+k*1.05);bike.add(s);return {s,k}});
 const pool_=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.5),new THREE.MeshBasicMaterial({map:spillTex,color:'#ffdf92',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));pool_.rotation.x=-Math.PI/2;pool_.position.set(3,.03,0);bike.add(pool_);
 /* the exhaust: thumps of smoke that rush out, slow, rise, spread and thin away */
 const smokeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(const [x,y,r] of [[64,66,40],[42,56,26],[86,52,28],[52,86,24],[84,82,22],[64,40,24]]){const gr=g.createRadialGradient(x,y,r*.35,x,y,r);gr.addColorStop(0,'#ffffffd0');gr.addColorStop(1,'#ffffff00');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}return new THREE.CanvasTexture(c)})();
 const fumes=Array.from({length:60},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,transparent:true,opacity:0,depthWrite:false}));s.visible=false;scene.add(s);return {s,v:new THREE.Vector3(),age:9,life:1,spin:0,big:1}});
 let nextFume=0,thump=0,lampK=0,wasRunning=false;
 const tip=new THREE.Vector3(),back=new THREE.Vector3();
 const puffOut=power=>{bike.updateMatrixWorld();tip.set(-1.37,.35,.255);bike.localToWorld(tip);back.set(-2.37,.37,.255);bike.localToWorld(back).sub(tip).normalize();
  const f=fumes[nextFume++%fumes.length];f.s.position.copy(tip);f.v.copy(back).multiplyScalar((1.1+Math.random()*.7)*power);f.v.y+=.04+Math.random()*.12;f.v.z+=(Math.random()-.5)*.2;f.age=0;f.life=1.3+Math.random()*.9;f.spin=(Math.random()-.5)*1.6;f.big=.75+Math.random()*.5;f.s.material.rotation=Math.random()*6};
 const rideStep=(t,dt)=>{const run=engine>0;
  lampK+=((run?1:0)-lampK)*Math.min(1,dt*(run?14:8));const dark=darkness();
  lens.material.opacity=lampK*(.55+dark*.4);lens.scale.setScalar(.55+dark*.35);
  haze.forEach(({s,k})=>s.material.opacity=lampK*(.018+dark*.075)*(1-k*.75));pool_.material.opacity=lampK*(.12+dark*.5);
  if(run&&!still){if(!wasRunning)for(let i=0;i<6;i++)puffOut(.7+i*.14);thump-=dt;if(thump<=0){thump=.085+Math.random()*.03;puffOut(1)}}wasRunning=run;
  fumes.forEach(f=>{f.age+=dt;f.s.visible=f.age<f.life;if(!f.s.visible)return;const k=f.age/f.life,drag=Math.exp(-dt*2.4);
   f.v.x*=drag;f.v.z*=drag;f.v.y=f.v.y*drag+dt*.55;f.v.x+=Math.sin(t*2.3+f.life*9)*dt*.18;f.s.position.addScaledVector(f.v,dt);
   f.s.scale.setScalar((.1+Math.pow(k,.6)*.75)*f.big);f.s.material.rotation+=f.spin*dt;f.s.material.opacity=.62*Math.min(1,k*9)*Math.pow(1-k,1.4);f.s.material.color.set('#dfe3ec').lerp(B.set('#8d96b4'),dark)})};
 /* tent: the lamp inside comes up and spills out of the door */
 const tentStep=()=>{const dim=.25*darkness(),k=Math.max(0,Math.min(1,(doorMat.emissiveIntensity-dim)/(1.3-dim)));inside[1].material.opacity=k;inside[0].material.color.set('#ffffff').lerp(B.set('#6b6a9e'),darkness()*.6);spill.material.opacity=k*(.07+darkness()*.14)};
 /* toads and frogs: small modelled animals that live all round the lake */
 const kinds=[['#5f9e3d','#d9e08a','#34631f'],['#8a6a3c','#d8c193','#523c1e'],['#8fae2f','#f0e38a','#56701a']];
 /* cut like the stones and the mountains: few faces, flat shaded */
 const gem=(r,d=0)=>new THREE.IcosahedronGeometry(r,d),rough=c=>new THREE.MeshStandardMaterial({color:c,roughness:.95,flatShading:true,emissive:c,emissiveIntensity:.14});
 const makeFrog=k=>{const [skin,belly,spot]=kinds[k],g=group(scene),body=group(g),mat=rough(skin),pale=rough(belly),dot=rough(spot);
  add(body,gem(.1),mat,-.01,.085,0).scale.set(1.3,.78,1);add(body,gem(.085),pale,.02,.062,0).scale.set(1.15,.6,.94);add(body,gem(.078),mat,.092,.118,0).scale.set(1.05,.74,1.06);
  for(const z of [-.046,.046]){add(body,gem(.032),mat,.108,.17,z);add(body,gem(.019),rough('#e8c24a'),.128,.176,z*1.15);add(body,gem(.01),rough('#141a0e'),.144,.177,z*1.2)}
  for(const [x,y,z,r] of [[-.06,.148,.035,.026],[-.1,.128,-.04,.022],[.0,.155,-.025,.018]]){const s=add(body,gem(r),dot,x,y,z);s.scale.set(1,.4,1);s.rotation.y=x*30}
  const legs=[],arms=[];for(const side of [-1,1]){const hip=group(g,-.06,.075,side*.078);add(hip,new THREE.CylinderGeometry(.02,.042,.15,5),mat,.02,-.012,side*.018).rotation.z=Math.PI/2-.35;const shin=group(hip,.07,-.02,side*.032);add(shin,new THREE.CylinderGeometry(.016,.026,.13,5),mat,-.045,-.022,0).rotation.z=Math.PI/2+.2;add(shin,gem(.03),mat,-.095,-.045,side*.008).scale.set(1.5,.32,1);legs.push(hip);
   const arm=group(g,.07,.07,side*.065);add(arm,new THREE.CylinderGeometry(.015,.022,.1,4),mat,.012,-.03,side*.008).rotation.z=.35;add(arm,gem(.022),mat,.036,-.064,side*.01).scale.set(1.4,.32,1.1);arms.push(arm)}
  g.traverse(o=>{o.castShadow=false});g.visible=false;return {g,body,legs,arms}};
 const toads=Array.from({length:15},(_,i)=>({...makeFrog(i%3),state:'under',wait:.3+i*.45,at:0,from:new THREE.Vector3(),to:new THREE.Vector3(),dur:1,high:.5,hops:0,size:.7+((i*.37)%1)*.5,ang:0}));
 /* a place on the water's edge: mostly the far bank and the sides, only now and then near the camp */
 const wide_=()=>campC.clientWidth<700?3:7;
 const bankAt=(ang,out)=>{const x=.5+Math.cos(ang)*(10+out),z=-5.6+Math.sin(ang)*(3.9+out);return {x,z}};
 const pickBank=()=>{for(let n=0;n<30;n++){const far=Math.random()<.55,ang=(far?-1:1)*(.25+Math.random()*(Math.PI-.5)),p=bankAt(ang,0);if(Math.abs(p.x)<wide_()&&(far||(p.x>-1.5&&p.x<1.1)||p.x>4.4||wide_()<3))return ang}return -Math.PI/2};
 const face=(f,dx,dz)=>f.g.rotation.y=Math.atan2(-dz,dx);
 const pose=(f,k)=>{f.legs.forEach(l=>l.rotation.z=-k*1.5);f.arms.forEach(a=>a.rotation.z=k*.8)};
 const jumpTo=(f,p,y,high,dur,state)=>{f.from.copy(f.g.position);f.to.set(p.x,y,p.z);f.high=high;f.dur=dur;f.at=0;f.state=state;face(f,p.x-f.from.x,p.z-f.from.z)};
 const frogStep=(t,dt)=>{const h=hourNow(),wet=season==1,dusk=h>=18.3&&h<28.8,out=season!=2&&(wet||dusk),peak=h>=20&&h<28.8,most=out?(wet?(peak?15:dusk?11:7):(peak?4:2)):0;
  let up=toads.filter(f=>f.state!='under').length;
  toads.forEach(f=>{const p=f.g.position,far=Math.max(0,Math.min(1,(-p.z-2)/7)),size=f.size*(1.2-far*.85);
   if(season==2){if(f.state=='under'){f.g.visible=false;return}if(f.state!='dive'){f.hops=0;jumpTo(f,bankAt(f.ang,-.55),-.06,.25+Math.random()*.2,.5+Math.random()*.9,'dive')}}
   if(f.state=='under'){f.g.visible=false;f.wait-=still?9:dt;if(f.wait>0||up>=most)return;up++;
    f.ang=pickBank();const wet_=bankAt(f.ang,-.5),dry=bankAt(f.ang,.3+Math.random()*.4);p.set(wet_.x,-.06,wet_.z);f.g.visible=true;splash(wet_.x,wet_.z,.5);f.hops=1+Math.floor(Math.random()*3);jumpTo(f,dry,.02,.28,.6,'hop');document.dispatchEvent(new CustomEvent('camp-fish',{detail:'up'}));
    if(still){p.copy(f.to);f.state='sit';f.wait=1e9}f.g.scale.setScalar(size);return}
   f.g.scale.setScalar(size);
   if(f.state=='sit'){pose(f,0);f.wait-=dt;p.y=.02;f.body.scale.y=still?1:1+Math.max(0,Math.sin(t*6+f.size*9))*.07;if(f.wait>0&&out)return;
    if(f.hops>0&&out){f.hops--;f.ang+=(Math.random()<.5?-1:1)*(.03+Math.random()*.05);jumpTo(f,bankAt(f.ang,.25+Math.random()*.5),.02,.16,.42,'hop')}
    else jumpTo(f,bankAt(f.ang,-.55),-.06,.28,.55,'dive');return}
   f.at+=dt;const k=Math.min(1,f.at/f.dur);p.lerpVectors(f.from,f.to,k);p.y+=Math.sin(Math.PI*k)*f.high;pose(f,Math.sin(Math.PI*Math.min(1,k*1.15)));f.g.rotation.z=(.5-k)*.7;
   if(k<1)return;f.g.rotation.z=0;pose(f,0);
   if(f.state=='dive'){f.state='under';f.g.visible=false;splash(f.to.x,f.to.z,.6);f.wait=(wet?1.5:5)+Math.random()*(wet?4:9);document.dispatchEvent(new CustomEvent('camp-fish',{detail:'down'}))}
   else{f.state='sit';f.wait=1.5+Math.random()*(wet?2.5:4.5);face(f,(Math.random()-.5),1)}})};
 window.toadInfo=()=>toads.map(f=>[f.state,+f.g.position.x.toFixed(2),+f.g.position.z.toFixed(2)]);
 window.assetBag=Object.assign(window.assetBag||{},{camp:{models:{tent,guitar,boat,campfire:fire,'pine-tree':trees[0].g,plane,bird:birds[0].g,bee:bees[0].g,'frog-green':toads[0].g,'toad-brown':toads[1].g,'frog-olive':toads[2].g,'bird-blue':birds[1].g,'bird-red':birds[2].g,'bird-white':birds[3].g,'bird-yellow':birds[4].g,'fish-silver':fishes[0].leap,'fish-koi':fishes[1].leap,'fish-perch':fishes[2].leap,'fish-blue':fishes[3].leap},art:{'tent-inside-dark':inside[0].material.map.image,'tent-inside-lit':inside[1].material.map.image,'exhaust-smoke':smokeTex.image,'soft-glow':spillTex.image}}});
 /* a rainbow: only in or just after rain, with the sun low; it stands across the sky from the sun */
 const bowMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uA:{value:0}},
  vertexShader:`varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uA;varying vec2 vP;
   vec3 band(float k){vec3 c[6];c[0]=vec3(.55,.36,.82);c[1]=vec3(.3,.5,.95);c[2]=vec3(.32,.8,.56);c[3]=vec3(1.,.9,.35);c[4]=vec3(1.,.6,.24);c[5]=vec3(.94,.3,.3);
    float f=clamp(k,0.,1.)*5.;int i=int(floor(min(f,4.999)));vec3 a=c[0],b=c[1];for(int n=0;n<5;n++)if(n==i){a=c[n];b=c[n+1];}return mix(a,b,f-float(i));}
   void main(){float r=length(vP),k=(r-.82)/.18;if(k<-.25||k>1.25||vP.y<0.)discard;
    float soft=smoothstep(-.25,.2,k)*(1.-smoothstep(.8,1.25,k)),ends=smoothstep(0.,.45,vP.y);
    gl_FragColor=vec4(band(k),soft*ends*uA);}`});
 const bow=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.3).translate(0,.62,0),bowMat);bow.renderOrder=-1;bow.visible=false;scene.add(bow);
 let wetness=0;
 const rainbowStep=(t,dt,aspect)=>{wetness=season==1?1:Math.max(0,wetness-dt/9);
  const h=hourNow(),sm=(a,b,x)=>ss(a,b,x),low=sm(6,7.5,h)*(1-sm(7.7,9.9,h))+sm(15.5,17.25,h)*(1-sm(17.6,19,h)),a=.35*low*wetness;
  bowMat.uniforms.uA.value+=(a-bowMat.uniforms.uA.value)*Math.min(1,dt*1.5);bow.visible=bowMat.uniforms.uA.value>.004;window.bowInfo={a:+bowMat.uniforms.uA.value.toFixed(3),x:0,top:0};if(!bow.visible)return;
  const tall=aspect<.8,sunX=tall?-.7+1.4*orbT:-.86+1.72*orbT,x=Math.max(-.62,Math.min(.62,-sunX)),elev=Math.sin(Math.PI*orbT),top=(tall?.66:.94)-(tall?.34:.5)*elev;
  const z=-44,depth=camera.position.z-z,halfH=Math.tan(camera.fov*Math.PI/360)*depth,R=Math.min(halfH*1.05,halfH*camera.aspect*.95);
  const v=new THREE.Vector3(x,top,.5).unproject(camera).sub(camera.position);bow.position.copy(camera.position).addScaledVector(v,(z-camera.position.z)/v.z);
  bow.quaternion.copy(camera.quaternion);bow.position.addScaledVector(new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion),-R);bow.scale.setScalar(R);window.bowInfo.x=+x.toFixed(2);window.bowInfo.top=+top.toFixed(2)};
 const perch=Array.from({length:5},(_,i)=>{const b=makeBird();b.g.visible=false;return Object.assign(b,{state:'gone',wait:1+i*3,at:0,dur:1,from:new THREE.Vector3(),to:new THREE.Vector3(),tree:null})});
 const crownOf=tr=>tr.g.position.clone().add(new THREE.Vector3((Math.random()-.5)*.3,2.05*tr.g.scale.x,.25));
 const freeTree=()=>{const ok=trees.filter(t=>{const v=crownOf(t).project(camera);return Math.abs(v.x)<.9&&v.y<.9&&!perch.some(p=>p.tree===t)});return ok[Math.floor(Math.random()*ok.length)]};
 const heart=tr=>tr.g.position.clone().add(new THREE.Vector3((Math.random()-.5)*.25,(1.05+Math.random()*.35)*tr.g.scale.x,.08));
 /* a bird brushing a branch sheds what a shake sheds, only less: leaves and dust, rain drops, or snow */
 const puff=p=>{if(season==0){for(let i=0;i<5;i++){const l=leaves[nextLeaf++%leaves.length];l.o.position.set(p.x+(Math.random()-.5)*.55,p.y+(Math.random()-.5)*.4,p.z+.4+Math.random()*.2);l.v.set((Math.random()-.5)*.6,Math.random()*.4,(Math.random()-.5)*.3);l.age=0;l.o.scale.setScalar(.8+Math.random()*.6)}
   for(let i=0;i<2;i++){const d=dusts[nextDust++%dusts.length];d.s.position.set(p.x+(Math.random()-.5)*.4,p.y,p.z+.5);d.v.set((Math.random()-.5)*.35,-.12-Math.random()*.2,0);d.age=-Math.random()*.25}return}
  const snow=season==2;dropMat.color.set(snow?'#ffffff':'#bfe0ff');dropMat.size=snow?.16:.08;for(let i=0;i<22;i++){const d=drops[nextDrop++%DN];d.p.set(p.x+(Math.random()-.5)*.6,p.y+(Math.random()-.5)*.5,p.z+.45);d.v.set((Math.random()-.5)*(snow?.5:.2),snow?Math.random()*.3:-Math.random(),(Math.random()-.5)*.3);d.life=2.2}};
 const offScreen=b=>edge(b.from.z);
 /* a point just past the side of the picture, at a given depth: the only door into or out of the sky */
 const edge=z=>{const v=new THREE.Vector3((Math.random()<.5?-1:1)*1.22,.4+Math.random()*.45,.5).unproject(camera).sub(camera.position);return camera.position.clone().addScaledVector(v,(z-camera.position.z)/v.z)};
 const perchStep=(t,dt)=>{const h=hourNow(),awake=h>=5.5&&h<18;
  perch.forEach(b=>{
   if(!b.size)b.size=b.g.scale.x;
   const fly=(from,to,tree)=>{b.from.copy(from);b.to.copy(to);b.tree=tree;b.at=0;b.dur=Math.max(1.3,b.from.distanceTo(b.to)/2.6);b.state='fly';b.g.position.copy(b.from);b.g.scale.setScalar(b.size);b.g.visible=true};
   const leave=from=>{b.from.copy(from);fly(from,offScreen(b),null)};
   if(b.state=='gone'){b.g.visible=false;if(!awake)return;b.wait-=still?9:dt;if(b.wait>0||still)return;const tr=freeTree();if(tr)fly(edge(tr.g.position.z+.5),heart(tr),tr);return}
   if(b.state=='inside'){b.g.visible=false;if(!awake)return;b.wait-=dt;if(b.wait>0)return;const from=b.to.clone();puff(from);
    if(Math.random()<.35)return leave(from);const next=freeTree();if(!next){b.wait=3;return}fly(from,heart(next),next);return}
   /* dusk: whoever is still in the air either heads home or slips into a tree */
   if(!awake&&!b.dusk){b.dusk=true;if(b.tree&&Math.random()<.5)leave(b.g.position.clone());else if(!b.tree){const tr=freeTree();if(tr&&Math.random()<.5)fly(b.g.position.clone(),heart(tr),tr)}}
   if(awake)b.dusk=false;
   b.at+=dt;const k=Math.min(1,b.at/b.dur);b.g.position.lerpVectors(b.from,b.to,k*k*(3-2*k));b.g.position.y+=Math.sin(Math.PI*k)*.7;b.g.rotation.y=-Math.atan2(b.to.z-b.from.z,b.to.x-b.from.x);b.g.scale.setScalar(b.size*(b.tree?1-.9*Math.max(0,(k-.84)/.16):1));const f=Math.sin(t*22+b.from.x)*.8;b.w[0].rotation.x=f;b.w[1].rotation.x=-f;
   if(k<1)return;b.g.visible=false;if(!b.tree){b.state='gone';b.wait=4+Math.random()*10;return}puff(b.to);b.tree.shake=Math.max(b.tree.shake,.22);b.state='inside';b.wait=4+Math.random()*10})};
 window.perchInfo=()=>perch.map(b=>b.state);
 window.birdAudit=()=>[...perch,...passing,...birds].map(b=>{const v=b.g.position.clone().project(camera);return [b.g.visible?1:0,+v.x.toFixed(2),+v.y.toFixed(2),b.state||'']});
 const lifeStep=(t,dt,aspect)=>{if(!window.campReady&&bikeModel&&(window.campFrames=(window.campFrames||0)+1)>4){window.campReady=1;requestAnimationFrame(()=>document.dispatchEvent(new Event('camp-ready')))}perchStep(t,dt);window.campSeason=season;wrap.classList.toggle('snowy',season==2);lightStep();fishStep(t,dt);bikeStep(t,dt);rustleStep(t,dt);rideStep(t,dt);tentStep();frogStep(t,dt);rainbowStep(t,dt,aspect);stormStep(t,dt)};
 const act={
  guitar(){strum=2.2;say('guitar')},
  fire(){boost=Math.min(2,boost+(season==1?.8:1));say(season==1?'firerain':season==2?'firesnow':'fire')},
  bike(){engine=8.5;say('bike')},
  star(at){if(night<.6)hour.value=22;const hills=scene.children.filter(o=>o.userData.peak),depth=-48,world=p=>{ray3.setFromCamera(p,camera);return ray3.ray.origin.clone().addScaledVector(ray3.ray.direction,(depth-ray3.ray.origin.z)/ray3.ray.direction.z)};
   const open=v=>{const q=v.clone().project(camera);ray3.setFromCamera(new THREE.Vector2(q.x,q.y),camera);return !ray3.intersectObjects(hills,false).length};
   /* pick a start whose whole trail crosses open sky */
   let p,from,dir,ok=false;
   for(let n=0;n<24&&!ok;n++){p=at?new THREE.Vector2(at.x,Math.min(.96,Math.max(.3,at.y)+n*.03)):new THREE.Vector2((Math.random()-.5)*1.5,.55+Math.random()*.4);
    from=world(p);dir=new THREE.Vector3(p.x>.2?-1:p.x<-.2?1:Math.random()<.5?1:-1,-(.12+Math.random()*.3)*Math.max(0,1-n/20),0).normalize();
    ok=[0,.2,.4,.6,.8,1].every(k=>open(from.clone().addScaledVector(dir,k*17)))}
   shootFrom.copy(from);shootDir.copy(dir);shootAt=clock;say('star')},
  tent(){lit=lit?0:1;say('tent')},
  tree(g){const seen=trees.filter(t=>{const v=t.g.position.clone();v.y=1;v.project(camera);return Math.abs(v.x)<.95}),from_=seen.length?seen:trees;const tr=trees.find(t=>t.g===g)||from_[Math.floor(Math.random()*from_.length)];tr.shake=1;
   const crown=tr.g.position.clone().add(new THREE.Vector3(0,1.5*tr.g.scale.x,.5));
   if(season==0){const n=[0,0,2,2,3,5,6][Math.floor(Math.random()*7)];if(n)flyOut(crown,n);rustle(tr);say(n?'tree':'treedust')}else if(season==1){shed(tr,false);say('treerain')}else{const n=[0,0,0,1,2,3,5,6][Math.floor(Math.random()*8)];shed(tr,true);tr.bare=7;if(n)flyOut(crown,n);say(n?'treesnow':'treesnowonly')}},
  lake(p){if(!flight)throwStone(p?p.clone():new THREE.Vector3(-2.4+Math.random()*1.4,.02,-4))},stone(){if(flight)return;let z;do z=Math.floor(Math.random()*3)-1;while(z===lastZone);lastZone=z;const wide=campC.clientWidth<700?1.25:3.2;throwStone(new THREE.Vector3(camX+z*wide+(Math.random()-.5)*.8,.02,-3-Math.random()*2.2))},
  season(){setSeason((season+1)%3);say('season'+season)}
 };
 function setSeason(n){season=n;seasonBtn.textContent='Season: '+SEASONS[season];window.campRain=season==1;rain.visible=season==1;snowFall.o.visible=season==2;
   trees.forEach(t=>t.caps.visible=season==2);ground.material.color.set(season==2?'#f4f8fd':season==1?'#3f6138':'#6f9350');ground.material.roughness=season==1?.78:.92;ground.material.metalness=season==1?.04:0;ground.material.needsUpdate=true;paintGrass(season);flies.o.visible=!season}
 /* Christmas weeks open in snow; the Season button still changes it. No say(), so nothing counts as found */
 if(window.XMAS)setSeason(2);
 document.addEventListener('camp-do',e=>act[e.detail]&&act[e.detail]());
 const ray3=new THREE.Raycaster(),ptr=new THREE.Vector2();
 const pick=e=>{const r=campC.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray3.setFromCamera(ptr,camera);
  const solid=ray3.intersectObjects(scene.children,true).find(h=>h.object.visible&&(h.object.userData.k||h.object.userData.peak||h.object===ground));
  if(solid&&solid.object.userData.k){let o=solid.object;if(o.userData.k=='tree')while(o.parent&&!trees.some(t=>t.g===o))o=o.parent;return {k:solid.object.userData.k,o,p:solid.point,at:ptr.clone()}}
  if(solid){/* a hillside or the grass: skip a stone on the water below that spot */
   const z=-3-Math.random()*2.2,v=new THREE.Vector3(ptr.x,0,.5).unproject(camera).sub(camera.position),x=camera.position.x+v.x*(z-camera.position.z)/v.z;
   return {k:'lake',hill:true,p:new THREE.Vector3(Math.max(-7,Math.min(8,x)),.02,z),at:ptr.clone()}}
  return {k:'sky',at:ptr.clone()}};
 let drag=null,look=0,tilted=false;
 const onTilt=e=>{if(e.gamma==null||still)return;tilted=true;look=Math.max(-.9,Math.min(.9,e.gamma/28))};
 const askTilt=()=>{const D=window.DeviceOrientationEvent;if(!D)return;if(D.requestPermission)D.requestPermission().then(r=>r=='granted'&&addEventListener('deviceorientation',onTilt)).catch(()=>{});else addEventListener('deviceorientation',onTilt)};
 if(matchMedia('(pointer:coarse)').matches)wrap.addEventListener('click',askTilt,{once:true});
 campC.addEventListener('pointerdown',e=>{const h=pick(e);drag={x:e.clientX,h:+hour.value,hit:h,moved:false,look};campC.setPointerCapture(e.pointerId)});
 campC.addEventListener('pointermove',e=>{const r=campC.getBoundingClientRect(),touch_=e.pointerType=='touch';if(!touch_)look=(e.clientX-r.left)/r.width-.5;else if(drag&&!tilted&&!(drag.hit&&(drag.hit.k=='sky'||drag.hit.k=='orb'||drag.hit.hill)))look=Math.max(-.9,Math.min(.9,drag.look-(e.clientX-drag.x)/r.width*1.6));
  if(drag){const dx=e.clientX-drag.x;if(Math.abs(dx)>6)drag.moved=true;if(drag.moved&&drag.hit&&(drag.hit.k=='sky'||drag.hit.k=='orb'||drag.hit.hill))hour.value=Math.min(29,Math.max(6,drag.h+dx/r.width*20));return}
  const h=pick(e);campC.classList.toggle('point',!!h&&h.k!='sky')});
 campC.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.moved||!d.hit)return;const {k,o,p,at}=d.hit;
  if(k=='sky'||k=='orb')act.star(at);else if(k=='tree')act.tree(o);else if(k=='lake')act.lake(p);else act[k]()});
 campC.addEventListener('pointercancel',()=>drag=null);
 let camX=0,lowered=null,viewKey='';const peaks=scene.children.filter(o=>o.userData.peak);
 const ridge=()=>Math.max(...peaks.map(o=>new THREE.Vector3(o.position.x,o.position.y+o.userData.peak*o.scale.y*.4,o.position.z).project(camera).y)); /* highest mountain top on screen */
 return(t,dt,aspect)=>{clock=t;if(hv-+hour.value>20)hv=+hour.value;hv+=(+hour.value-hv)*(still?1:Math.min(1,dt*3));sky(Math.round(hv*100)/100);if(lowered!==(aspect<.8)){lowered=aspect<.8;const k=lowered?.62:1;peaks.forEach(o=>{o.scale.y=k;o.position.y=o.userData.peak*k/2-.4})}
  const dist=Math.max(10.5,14.8/Math.max(.5,aspect));camX+=((still?0:look*(aspect<.8?3.6:1.4))-camX)*.05;camera.position.set(camX,2.5+(dist-10.5)*.12,dist);camera.lookAt(0,aspect<.8?.05:1.22,0);camera.updateMatrixWorld();
  /* on a phone the buttons can sit over the bottom of the picture: slide the picture up just enough that the fire, tent and bike stay clear above them */
  {const cw=wrap.clientWidth,ch=wrap.clientHeight,btn=wrap.querySelector('.campbtns'),key=aspect<.8?cw+'x'+ch+'x'+(btn?btn.offsetHeight:0):'wide'; /* worked out again only when the size changes */
   if(key!==viewKey){viewKey=key;let shift=0;
    if(aspect<.8&&btn){camera.clearViewOffset();camera.updateProjectionMatrix();const fy=(1-fire.position.clone().project(camera).y)/2*ch,top=btn.getBoundingClientRect().top-wrap.getBoundingClientRect().top;shift=Math.max(0,Math.round(fy+44-top))}
    if(shift>0)camera.setViewOffset(cw,ch,0,shift,cw,ch);else if(camera.view&&camera.view.enabled){camera.clearViewOffset();camera.updateProjectionMatrix()}
    /* short phones: lower the peaks until there is a strip of open sky under the heading for the sun and moon */
    if(aspect<.8){let k=.62;const fit=()=>peaks.forEach(o=>{o.scale.y=k;o.position.y=o.userData.peak*k/2-.4});fit();
     while(k>.36&&(1-ridge())/2*ch<108){k-=.02;fit()}}}}
  scene.fog.near=dist+12;scene.fog.far=dist+52;
  /* how big the fire wants to be: small by day, fuller in the evening, nearly out in rain */
  const hh=hv,base=hh<17?.42:hh<20?.42+(hh-17)/3*.58:hh<27?1:Math.max(.42,1-(hh-27)*.29);
  boost=Math.max(0,boost-dt*(season==1?.55:.2));
  heat+=(base*[1,.22,.78][season]+boost*[.46,.07,.4][season]-heat)*Math.min(1,dt*3);
  const sputter=still?1:season==1?.78+Math.max(0,Math.sin(t*23)*Math.sin(t*7.3))*.5:season==2?.9+Math.sin(t*19)*.1:1;
  const power=heat*sputter;window.firePower=heat;
  embers.forEach((e,i)=>{const k=.55+Math.sin(t*(2+rnd(i)*4)+i)*.45;e.material.color.setRGB(1,.12+k*.28,.02).multiplyScalar(season==1?.35+boost*.4:.7+k*.5)});
  const smoky=season==1?.52+boost*.18:season==2?.26+boost*.1:.07+boost*.14;
  smoke.forEach((s,i)=>{const k=((still?0:t*(.16+rnd(i+5)*.09))+i/26)%1;s.position.set((rnd(i+9)-.5)*.3+k*k*.75+Math.sin(t*.8+i)*.12*k,.45+heat*.5+k*2.5,(rnd(i+12)-.5)*.3);s.scale.setScalar(.22+k*.95);s.material.opacity=smoky*Math.sin(Math.PI*Math.min(1,k*1.1));s.material.color.set(season==2?'#ffffff':season==1?'#b8bfcb':'#9a9aa2')});
  melt.material.opacity+=((season==2?.55:0)-melt.material.opacity)*.05;
  flames.forEach((f,i)=>{const w=still?0:Math.sin(t*(7+i*1.7)+i)*.14+Math.sin(t*13+i*3)*.07;f.scale.set(power*(1-w*.4),power*(1+w)*(1+boost*.12),power*(1-w*.4));f.rotation.z=still?0:Math.sin(t*4+i*2)*.08});
  fireLight.intensity=(1.6+night*6.8)*(season==1?.5:1)*power+(still?0:Math.sin(t*17)*.5);if(!still){fireLight.position.set(Math.sin(t*9)*.06,.8+Math.sin(t*13)*.05,Math.cos(t*11)*.05);layGrass(t,season)}wetStep(t,dt);
  fireWet+=((season==1?1:0)-fireWet)*Math.min(1,dt*.9);const low=Math.max(0,1-fireWet*(.58-Math.min(1,boost)*.1));
  const red=(c,to)=>{c.material.userData.dry||(c.material.userData.dry=c.material.color.clone());c.material.color.copy(c.material.userData.dry).lerp(B.set(to),fireWet)};flames.forEach((f,i)=>red(f,['#c41400','#e02a02','#e83a04','#f25208','#ff6a12'][i]));coals.forEach((s,i)=>s.material.color.set('#ffffff').lerp(B.set(i?'#ff4a30':'#ff7050'),fireWet));sparkGeo.userData.mat.color.set('#ffcf5a').lerp(B.set('#ff4a10'),fireWet);
  {const beat=.78+Math.sin(t*2.1)*.12+Math.sin(t*5.3+1)*.07;coals.forEach((s,i)=>{s.material.opacity=fireWet*(i?.5:.95)*beat*(1+boost*.3)});}flames.forEach(f=>f.scale.multiplyScalar(low));if(fireWet>.02)embers.forEach((e,i)=>{const k=.5+Math.sin(t*(.8+rnd(i)*1.2)+i)*.5;e.material.color.lerp(B.set('#c01805').multiplyScalar(.7+k*.6),fireWet)});fireLight.intensity*=1-.2*fireWet;fireLight.color.set('#ff8a2a').lerp(B.set('#ff3a0a'),fireWet);
  licks.forEach((s,i)=>{const life=((still?0:t*(.7+rnd(i+40)*.7))+rnd(i+11))%1,w=.3*(1-life);s.position.set((rnd(i+1)-.5)*w*1.7+Math.sin(t*3+i)*.07*life,.22+life*1.05*power,(rnd(i+2)-.5)*w);const z=(.46-life*.34)*power;s.scale.set(z,z*1.5,1);s.material.color.copy(hot).lerp(cool,Math.min(1,life*1.5));s.material.color.lerp(B.set(life<.3?'#ff4a08':'#b81000'),fireWet);s.material.opacity=Math.sin(Math.PI*Math.min(1,life*1.15))*.8*low});
  floor.material.opacity=(.07+night*.24)*power*(1-fireWet)+fireWet*(.34+Math.sin(t*2.1)*.07);floor.material.color.set('#ff7a1f').lerp(B.set('#e02a05'),fireWet);
  {const count=Math.min(NS,(season==1?18:14)*heat+boost*(season==1?3:34));for(let i=0;i<NS;i++){const life=(t*(.3+rnd(i)*.45+boost*.25)+rnd(i+7))%1,show=i<count&&rnd(i+Math.floor(t*6))>.12;
   sp[i*3]=Math.sin(i*12.9+t*2.6+life*5)*.3*life+(rnd(i+3)-.5)*.25+life*life*.5;sp[i*3+1]=show?.3+life*(.9+heat*.8+boost*1.3):-5;sp[i*3+2]=(rnd(i+5)-.5)*.3+Math.cos(i*7+t*2)*.12*life}sparkGeo.attributes.position.needsUpdate=true}
  engine=Math.max(0,engine-dt);const run=engine>0,wind=Math.min(1,engine/2.5); /* runs 6 s, then winds down slowly over 2.5 s */
  bike.position.y=run&&!still?Math.sin(t*(40+30*wind))*.006*wind:0;lampMats.forEach(l=>l.emissiveIntensity=run?(.4+night*.5)+(4-.4-night*.5)*wind:.4+night*.5);beam.intensity=run?20*wind:0;ray.visible=false;puffs.forEach(p=>p.visible=false);
  lantern.intensity+=((lit?1.7:night*.4)-lantern.intensity)*.12;doorMat.emissiveIntensity+=((lit?1.3:night*.25)-doorMat.emissiveIntensity)*.12;
  /* the elves stand on the tent's right-hand side (the side away from the guitar). On a narrow screen that side is cut off, so they stand as far over as the screen shows, still in front of the tent, and are never out of sight */
  if(xm.elfGrp){const vis=Math.tan(camera.fov*Math.PI/360)*camera.aspect*(camera.position.z+.3);const k=camera.aspect<1.2?1.5:1;xm.elfGrp.scale.setScalar(k);xm.elfGrp.position.set(Math.max(-4.3,-vis+.7*k),0,.5)}
  if(xm.tree){const tt=xm.tree,half=Math.tan(camera.fov*Math.PI/360)*camera.aspect*(camera.position.z+.3),left=-half, /* measured with the camera in the middle: the mouse, tilt or drag moving the camera must never move a tree, only the screen size may */ room=tt.room===undefined?left<=-6.4:tt.room?left<=-6.1:left<=-6.4,key=room?'d'+((left-4.75)/2).toFixed(2):'b'; /* room: is there open ground between the screen edge and the tent? (it needs a little more space to leave than to enter, so it never flickers at the edge) */
   if(tt.key!==key){const first=tt.key===undefined,modeChange=!first&&tt.room!==room;tt.key=key;tt.room=room;if(modeChange)tt.slow=1.6; /* the scene changing shape (a phone toolbar hiding, a window resized) must never make trees jump: every tree glides to its new spot */
    if(room){tt.tp=new THREE.Vector3((left-4.75)/2,0,-.3);tt.ts=1.2}else if(tt.back){tt.tp=new THREE.Vector3(tt.back.position.x+.35,0,tt.back.position.z+.7);tt.ts=tt.back.scale.x}else{tt.tp=tt.deskPos.clone();tt.ts=1.2}
    /* no tree may overlap the Christmas tree: every other tree aims for its start spot, then is pushed away if its trunk circle touches this one */
    const me=tt.tp,mr=.66*tt.ts;
    for(const o of trees){if(o.g===tt.g)continue;if(!o.home)o.home=o.g.position.clone();o.tp=o.home.clone();const p=o.tp,dx=p.x-me.x,dz=p.z-me.z,d=Math.hypot(dx,dz),need=mr+.66*o.g.scale.x+.25;
     if(d<need){const k=d<.01?1:need/d,ux=d<.01?-1:dx*k,uz=d<.01?0:dz*k;p.x=me.x+ux;p.z=me.z+uz}}
    if(first||still){tt.g.position.copy(tt.tp);tt.g.scale.setScalar(tt.ts);for(const o of trees)if(o.tp)o.g.position.copy(o.tp)}}
   window.xmasTreeInfo=()=>({x:+tt.g.position.x.toFixed(3),z:+tt.g.position.z.toFixed(3),room:tt.room,left:+left.toFixed(2),others:trees.filter(o=>o!==tt).slice(0,60).map(o=>o.g.position.x)});
   tt.slow=Math.max(0,(tt.slow||0)-dt);const e=still?1:1-Math.exp(-dt*(tt.slow>0?3.2:14));
   if(tt.tp){tt.g.position.lerp(tt.tp,e);tt.g.scale.setScalar(tt.g.scale.x+(tt.ts-tt.g.scale.x)*e);for(const o of trees)if(o.tp&&o.g!==tt.g)o.g.position.lerp(o.tp,e)}}
  xm.elves.forEach(m=>m.color.setScalar(.4+.6*(1-night)));
  if(xm.lights.length){const dk=night,sky_=season==1?.82:1;xm.lights.forEach(l=>{const tw=still?1:.6+.4*Math.sin(t*l.sp+l.ph);l.g.material.opacity=(.16+.84*dk)*sky_*tw*(l.k<1?.7:1);l.g.scale.setScalar((.15+.13*dk)*l.k);if(l.c){l.c.material.opacity=(.3+.7*dk)*tw;l.c.scale.setScalar((.05+.04*dk)*l.k)}});if(xm.star){xm.starGlow.material.opacity=(.3+.7*dk)*sky_*(still?1:.8+.2*Math.sin(t*2.2));xm.star.rotation.y=still?0:Math.sin(t*.9)*.35}}
  bulbs.forEach((b,i)=>{b.material.opacity=.2+night*.8;b.scale.setScalar(.34+(still?0:Math.sin(t*2+i)*.03))});starA.forEach(m=>{m.opacity=(season?0:1)*night*(still?1:.25+.75*(.5+.5*Math.sin(t*m.userData.sp+m.userData.ph)))});starB.forEach(m=>{m.opacity=night*(still?1:.2+.8*(.5+.5*Math.sin(t*m.userData.sp*1.4+m.userData.ph)))});
   {const tall=aspect<.8;
  const place=(o,nx,ny,z)=>{const v=new THREE.Vector3(nx,ny,.5).unproject(camera).sub(camera.position);o.position.copy(camera.position).addScaledVector(v,(z-camera.position.z)/v.z)};
  const arc=Math.sin(Math.PI*orbT),nx=tall?-.36+.98*orbT:-.86+1.72*orbT,
  /* phones: the sun and moon travel above the peaks all the way, clear of the hint on the left, and only fade at each end */
  floor_=tall?Math.min(.66,ridge()+.055):0,
  ny=tall?floor_+Math.max(.03,.7-floor_)*arc:.04+(.33+.4*arc-.04)*rise;
  const seen_=Math.min(1,rise*(tall?6:1.8));[sun,moon,...moon.children].forEach(o=>{o.material.transparent=true;o.material.opacity=seen_});halo.material.opacity=.28*rise;
  place(sun,nx,ny,-52);place(moon,nx,ny,-52);halo.position.copy(sun.position);
  const small=(tall?.6:1)*(camera.position.z+52)/(camera.position.z+27);sun.scale.setScalar(small);moon.scale.setScalar(small);halo.scale.setScalar(small);water.uniforms.uSunX.value=nx;
  clouds.forEach((c,i)=>{const [ph,yt0,yw0,z0,sz]=CLOUDS[i],z=-46-(i%4)*1.5,yt=Math.max(yt0,.3),yw=Math.max(yw0,.36),x=((ph+(still?0:t*(.004+(i%4)*.0017)))%1)*2.8-1.4;place(c,x,tall?yt:yw,z);const far_=(camera.position.z-z)/(camera.position.z+25)*sz*(tall?1.05:1);c.scale.set(far_,.6*far_,far_)});
  nextCloud-=dt;if(season!=1)nextCloud=0;else if(nextCloud<=0&&!still){const e=extra.find(e=>!e.on);if(e){const n=sent++;e.on=true;e.x=-1.28;e.y=[.84,.62,.95,.72,.52,.9,.67][n%7];e.size=[.9,.62,1.05,.75,.55][n%5];e.v=.075+(n%3)*.008;e.z=-46-(n%4)*1.5}nextCloud=2}
  extra.forEach((e,i)=>{if(still){e.on=season==1&&i<10;e.x=-1+i*.22;e.y=[.84,.62,.95,.72,.52][i%5];e.size=.8;e.z=-46-(i%4)*1.5}else if(e.on){e.x+=e.v*dt;if(e.x>1.4)e.on=false}
   e.c.visible=e.on;if(!e.on)return;place(e.c,e.x,tall?Math.max(e.y,.5):e.y,e.z);const f=(camera.position.z-e.z)/(camera.position.z+25)*e.size*(tall?1.05:1);e.c.scale.set(f,.6*f,f)});
  {const h=+hour.value,want=h<12?3:h<18.5?2:1;fleet.forEach((f,i)=>{const u=(still?f.start:t*f.speed+f.start),lap=Math.floor(u),k=u-lap;if(lap!==f.lap){f.lap=lap;f.on=i<want&&(season!=2||(!i&&Math.random()<.2))}if(season!=2&&i<want&&(k<.06||k>.94))f.on=true;
    f.o.visible=f.on;const x=k*2.7-1.35;place(f.o,f.dir>0?x:-x,tall?f.tall:f.y,-44);f.o.rotation.y=f.dir>0?0:Math.PI;f.o.scale.setScalar((tall?1:1.35)*f.size*(camera.position.z+44)/(camera.position.z-f.z));vapourStep(f,dt)})}}

  boatStep(t,dt);
  for(const tr of trees){tr.shake*=.95;tr.g.rotation.z=still?0:Math.sin(t*1.3+tr.g.position.x)*.012+Math.sin(t*22)*tr.shake*.09;if(season==2){tr.bare=Math.max(0,tr.bare-dt);tr.caps.visible=tr.bare<=0}}
  birds.forEach(b=>{const k=b.at<0?9:t-b.at;b.g.visible=b.at>=0&&k>=0;if(!b.g.visible)return;b.g.position.copy(b.from).addScaledVector(b.vel,k);b.g.position.y+=k*k*.18;{const v=b.g.position.clone().project(camera);if(Math.abs(v.x)>1.12||v.y>1.12||v.z>1){b.at=-1;b.g.visible=false;return}}b.g.rotation.y=-Math.atan2(b.vel.z,b.vel.x);const f=Math.sin(t*20+b.from.x+b.vel.x*9)*.8;b.w[0].rotation.x=f;b.w[1].rotation.x=-f});
  {const D=1.0,s=shootAt<0?9:(t-shootAt)/D;shoot.visible=s>=0&&s<1;
   if(shoot.visible){const run=u=>17*(1-Math.pow(1-u,1.45)),r0=run(s),fadeIn=Math.min(1,s/.07),fadeOut=1-Math.pow(Math.max(0,(s-.55)/.45),1.6),o=fadeIn*fadeOut,len=Math.min(8.5,r0+.2)*(.45+.55*fadeOut);
    shoot.position.copy(shootFrom).addScaledVector(shootDir,r0);shoot.rotation.z=Math.atan2(shootDir.y,shootDir.x);
    tailSoft.scale.set(len,1,1);tailSoft.position.x=-len/2;tailCore.scale.set(len*.7,1,1);tailCore.position.x=-len*.35;
    tailSoft.material.opacity=o*.55;tailCore.material.opacity=o;
    const tw=still?1:.85+.15*Math.sin(t*38);headGlow.material.opacity=o*.8;flare.material.opacity=o*tw;flare.material.rotation=still?0:t*.6;headCore.material.opacity=o;
    flare.scale.setScalar((2.4+.5*Math.sin(t*22))*(.5+.5*fadeOut));
    sparks.forEach((m,i)=>{const age=(s-.03*(i+1)-.02);if(age<0||age>.5){m.visible=false;return}const k=age/.5,u=Math.max(0,s-.03*(i+1)),px=Math.sin(i*7.3)*.3,py=Math.cos(i*5.1)*.22;
     m.visible=true;m.position.copy(shootFrom).addScaledVector(shootDir,run(u));m.position.x+=px*(.4+k);m.position.y+=py-k*k*.9;m.scale.setScalar((.2+.16*((i*5)%3)/2)*(1-k*.6));m.material.opacity=(1-k)*o*(still?1:.6+.4*Math.sin(t*30+i*2))})}
   else sparks.forEach(m=>m.visible=false)}
  rip.forEach((v,i)=>v.z=ripAt[i]<0?9:t-ripAt[i]);
  water.uniforms.uTime.value=still?0:t;water.uniforms.uBoat.value.set(boat.visible?boat.position.x:99,boat.position.z,boatDir);
  let n=0;for(const d of drops){if(d.life>0){d.life-=dt;d.v.y-=dt*(season==2?1.4:5);d.p.addScaledVector(d.v,dt);if(d.p.y<.04){d.p.y=.04;d.v.set(0,0,0)}if(d.life<=0)d.p.y=-9}dropPos.set([d.p.x,d.p.y,d.p.z],n);n+=3}dropGeo.attributes.position.needsUpdate=true;
  if(season==1){for(let i=0;i<RN;i++){const x=rnd(i)*18-9,z=rnd(i+500)*9-4,y=7-((rnd(i+900)*7+t*(7+rnd(i+3)*3))%7);rainPos.set([x,y,z,x-.03,y+.28,z],i*6)}rainGeo.attributes.position.needsUpdate=true}
  if(season==2){snowFall.base.forEach((b,i)=>{const y=6-((b[1]+t*.55*(.8+rnd(i)*.4))%6);snowFall.p.set([((i*.618)%1)*18-9+Math.sin(t+i)*.3,y,b[2]],i*3)});snowFall.g.attributes.position.needsUpdate=true}
  {const h=+hour.value,tall=aspect<.8,birdTime=(!season&&h<18.4)||(season==2&&h<12),beeTime=!season&&h<11.3,step=still?0:dt;
   passing.forEach((b,i)=>{
    if(!b.live){b.g.visible=false;b.wait-=step;if(birdTime&&i<(season==2?1:tall?5:8)&&(b.wait<=0||still)){b.live=true;const dir=Math.random()<.5?1:-1;b.x=still?roll(-.8,.8):-dir*roll(1.15,1.5);b.y=roll(tall?.15:.4,tall?.5:.9);b.z=roll(-9,-5);b.vx=dir*roll(.035,.09);b.vy=roll(-.02,.02)}else return}
    b.turn-=step;if(b.turn<=0){b.turn=roll(.6,2.4);b.vy=roll(-.05,.05);b.vx=Math.sign(b.vx)*roll(.03,.1)}
    const away=!birdTime;b.x+=b.vx*step*(away?6:1);b.y+=(away?.22:b.vy)*step;if(!away&&(b.y<(tall?.12:.34)||b.y>.93))b.vy*=-1;
    if(Math.abs(b.x)>1.55||b.y>1.15){b.live=false;b.wait=season==2?roll(14,30):roll(.5,7);return}
    const v=new THREE.Vector3(b.x,b.y,.5).unproject(camera).sub(camera.position);b.g.position.copy(camera.position).addScaledVector(v,(b.z-camera.position.z)/v.z);b.g.visible=true;
    b.g.rotation.set(0,b.vx>0?0:Math.PI,(away?.35:b.vy*3));const glide=!away&&Math.sin(t*.9+b.phase)>.55,f=glide?.15:Math.sin(t*b.flap*(away?1.6:1)+b.phase)*.8;b.w[0].rotation.x=f;b.w[1].rotation.x=-f});
   bees.forEach((b,i)=>{
    if(!b.live){b.g.visible=false;if(!beeTime)return;b.live=true;if(still)spot(b.p);else b.p.set((i%2?1:-1)*roll(9,12),roll(1,2.5),roll(-5,-2.5));spot(b.aim);b.v.set(0,0,0)}
    b.think-=step;if(!beeTime)b.aim.set(b.p.x<0?-16:16,4,-3.5);else if(b.think<=0||b.p.distanceTo(b.aim)<.4){b.think=roll(.8,3);spot(b.aim)}
    const pull=b.aim.clone().sub(b.p).normalize().multiplyScalar(step*(beeTime?2.4:7));b.v.add(pull).add(new THREE.Vector3(roll(-1,1),roll(-1,1),roll(-1,1)).multiplyScalar(step*3.5));b.v.clampLength(0,beeTime?1:3.6);b.p.addScaledVector(b.v,step);
    if(!beeTime&&Math.abs(b.p.x)>12){b.live=false;return}
    b.g.visible=true;b.g.position.copy(b.p);b.g.rotation.y=b.v.x>=0?0:Math.PI;b.g.scale.setScalar(.8);const f=Math.sin(t*60+i)*.8;b.w[0].rotation.x=f;b.w[1].rotation.x=-f})}
  iceStep(t,dt);if(flight&&!flight.ice){const f=flight,first=!f.i,dur=first?.65:.36*Math.pow(.86,f.i-1),k=(t-f.at)/dur,a=first?f.from:f.pts[f.i-1],b=f.pts[f.i];stone.visible=k<1;
   if(k<1){stone.position.lerpVectors(a,b,k);stone.position.y+=Math.sin(Math.PI*k)*(first?1.4:.62*Math.pow(.76,f.i-1));stone.rotation.x+=dt*9;stone.rotation.z+=dt*6}
   else if(f.i<f.pts.length-1){touch(b);document.dispatchEvent(new CustomEvent('camp-skip',{detail:f.i}));f.i++;f.at=t}
   else{flight=null;land(b,f.n?'skip'+f.n:'plop')}}
  drips.forEach((d,i)=>{if(d.p.y>-1){d.v.y-=dt*6.5;d.p.addScaledVector(d.v,dt);if(d.p.y<.02&&d.v.y<0)d.p.y=-9}splashPos.set([d.p.x,d.p.y,d.p.z],i*3)});splashGeo.attributes.position.needsUpdate=true;
  strum=Math.max(0,strum-dt);guitar.rotation.z=.2+(still?0:Math.sin(t*34)*.035*Math.min(1,strum));
  tunes.forEach((s,i)=>{const k=(2.2-strum)*.8-i*.13;s.visible=strum>0&&k>0&&k<1;if(s.visible){s.position.set(-2.05+Math.sin(k*5+i*2)*.3+(i-3)*.09,1+k*1.2,-.2);s.material.opacity=Math.sin(Math.PI*k)}});
  lifeStep(t,dt,aspect);
  flies.m.opacity=night;flies.base.forEach((b,i)=>flies.p.set([b[0]+Math.sin(t*.5+i)*.5,.3+b[1]*.28+Math.sin(t*.9+i*2)*.2,b[2]+Math.cos(t*.4+i)*.4],i*3));flies.g.attributes.position.needsUpdate=true;
};
});

/* ---------- the bookcase: hardcover books and little toy figures ---------- */
const shelfC=document.querySelector('#shelfcanvas');
if(shelfC)stage(shelfC,new THREE.PerspectiveCamera(28,1,.1,60),(scene,camera)=>{
 scene.add(new THREE.HemisphereLight('#fff7ea','#5b4636',1.5));
 const key=new THREE.DirectionalLight('#fff0d8',2.1);key.position.set(2.5,4,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.02;Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4});scene.add(key);
 const fill=new THREE.DirectionalLight('#cfe0ff',.6);fill.position.set(-4,1,3);scene.add(fill);
 const rnd=n=>{const v=Math.sin(n*78.23)*43758.5453;return v-Math.floor(v)};
 const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 const wood=(base,dark)=>tex(512,128,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.strokeStyle=dark;g.globalAlpha=.12+rnd(i)*.25;g.lineWidth=.6+rnd(i+1)*2.4;const y=rnd(i+2)*h;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=32)g.lineTo(x,y+Math.sin(x*.02+i)*3);g.stroke()}});
 const woodMat=std('#ffffff',{map:wood('#a8713f','#4a2a12'),roughness:.55}),backMat=std('#ffffff',{map:wood('#6e4526','#2b170a'),roughness:.8});
 const block=(p,w,h,d,m,x,y,z)=>{const o=part(p,box(w,h,d),m,x,y,z);o.receiveShadow=true;return o};
 /* the case: a wooden bookcase with a crown, a plinth, a planked back and a warm light under each shelf */
 const W=4.7,trim=std('#ffffff',{map:wood('#8a5530','#331a0a'),roughness:.45}),brass=std('#d9b25a',{metalness:.7,roughness:.3});
 for(let i=0;i<9;i++)block(scene,W/9-.02,4.5,.08,std('#ffffff',{map:wood(i%2?'#74492a':'#6a4124','#2b170a'),roughness:.8}),-W/2+(i+.5)*W/9,0,-.66);
 block(scene,W,4.5,.02,backMat,0,0,-.72);
 for(const y of [-2.2,0,2.2]){block(scene,W+.1,.14,1.4,woodMat,0,y,0);block(scene,W+.1,.075,.07,trim,0,y-.06,.72);block(scene,W+.1,.018,.02,brass,0,y-.018,.762)}
 for(const x of [-W/2-.09,W/2+.09]){block(scene,.2,4.54,1.42,woodMat,x,0,0);for(const dx of [-.045,.045])part(scene,new THREE.CylinderGeometry(.024,.024,4.3,10),trim,x+dx,0,.725)
  for(const y of [-2.16,0,2.16])part(scene,ball(.05),brass,x,y,.74)}
 block(scene,W+.52,.16,1.56,trim,0,2.37,.03);block(scene,W+.72,.09,1.68,woodMat,0,2.49,.05);block(scene,W+.5,.17,1.52,trim,0,-2.37,.02);
 const glowTex=tex(64,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ffd98ab0');gr.addColorStop(1,'#ffd98a00');g.fillStyle=gr;g.fillRect(0,0,w,h)});
 for(const y of [1.65,-.55]){const lamp_=new THREE.Mesh(new THREE.PlaneGeometry(W-.1,.95),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,opacity:.5,blending:THREE.AdditiveBlending}));lamp_.position.set(0,y,-.61);scene.add(lamp_);
  block(scene,W-.5,.025,.06,new THREE.MeshBasicMaterial({color:'#fff1c2'}),0,y+.465,-.55).castShadow=false}
 /* cloth-covered boards with gold tooling */
 const gold='#e7c46a';
 const cloth=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){g.fillStyle=y%6?'#ffffff12':'#0000001f';g.fillRect(0,y,w,1)}for(let x=0;x<w;x+=3){g.fillStyle=x%6?'#ffffff0d':'#00000018';g.fillRect(x,0,1,h)}
  for(let i=0;i<900;i++){g.fillStyle=i%2?'#ffffff10':'#00000014';g.fillRect(rnd(i+w)*w,rnd(i+h+9)*h,2,2)}};
 const mark=(g,name,x,y,s,redraw)=>{g.save();g.fillStyle='#fffaf0';g.beginPath();g.arc(x,y,s*.72,0,7);g.fill();g.restore();window.logoImg(name).then(im=>{const r=im.naturalWidth/im.naturalHeight||1,iw=r>1?s:s*r,ih=r>1?s/r:s;g.drawImage(im,x-iw/2,y-ih/2,iw,ih);redraw()}).catch(()=>{})};
 const spineTex=(name,c)=>{const t=tex(320,1280,(g)=>{const w=160,h=640;g.scale(2,2);cloth(g,w,h,c);g.fillStyle=gold;for(const y of [34,48,h-60,h-44])g.fillRect(0,y,w,y%2?3:6);
   g.save();g.translate(w/2,h*.56);g.rotate(Math.PI/2);g.fillStyle=gold;g.textAlign='center';g.textBaseline='middle';let fs=50;g.font=`600 ${fs}px Georgia,serif`;while(g.measureText(name).width>h*.52){fs-=2;g.font=`600 ${fs}px Georgia,serif`}g.shadowColor='#0008';g.shadowBlur=4;g.fillText(name,0,0);g.restore()});
  mark(t.image.getContext('2d'),name,80,112,56,()=>t.needsUpdate=true);return t};
 const coverTex=(name,sub,c)=>{const t=tex(880,1280,(g,w,h)=>window.coverArt(g,w,h,name,()=>{t.needsUpdate=true}));return t};
 const paper=tex(64,256,(g,w,h)=>{g.fillStyle='#f6efdc';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=2){g.fillStyle=rnd(x)>.5?'#d9cfb4':'#fffaf0';g.fillRect(x,0,1,h)}});
 const tall=[1.74,1.62,1.68,1.56,1.7,1.5,1.58,1.66],thick=[.42,.38,.4,.34,.44,.36,.34,.42],D=1.02;
 const art=(w,h,i,fn)=>tex(Math.round(w),Math.round(h),(g,a,b)=>{let t;setTimeout(()=>0);window[fn](g,a,b,kit[i][0],()=>{if(made.has(g.canvas))made.get(g.canvas).needsUpdate=true})});
 const made=new Map(),keep=t=>(made.set(t.image,t),t),bright=(map,r=.6)=>std('#ffffff',{map,roughness:r,metalness:0,emissive:'#ffffff',emissiveMap:map,emissiveIntensity:.16});
 const list=kit.map((k,i)=>{const h=tall[i],w=thick[i],c=books[i],g=new THREE.Group();scene.add(g);
  const board=std(c,{roughness:.75}),front=bright(keep(art(D*620,h*620,i,'coverArt')));
  const side=(x,face)=>{const m=[board,board,board,board,board,board];m[face]=front;const o=new THREE.Mesh(box(.045,h,D),m);o.position.set(x,0,0);o.castShadow=o.receiveShadow=true;g.add(o)};
  side(w/2-.0225,0);side(-w/2+.0225,1);
  block(g,w-.09,h-.08,D-.07,std('#ffffff',{map:paper,roughness:.9}),0,0,-.01);
  const back_=bright(keep(art(w*720,h*720,i,'spineArt')),.5),spine=new THREE.Mesh(box(w,h,.08),[board,board,board,board,back_,board]);spine.position.z=D/2+.012;spine.castShadow=spine.receiveShadow=true;g.add(spine);
  g.traverse(o=>o.userData.i=i);
  const row=i<4?0:1,n=i%4,before=thick.slice(row*4,row*4+n).reduce((a,b)=>a+b+.05,0);
  const home=new THREE.Vector3((row?-.7:-1.92)+before+w/2,(row?-2.13:.07)+h/2,-.02);g.position.copy(home);
  return {g,home,h,w,face:back_.map.image,k:0}});
 /* toy figures: big heads, small bodies, with necks, hands and boots */
 const eyes=(head,y=0,c='#16181f',glow)=>{for(const x of [-.085,.085]){part(head,ball(.038),std(c,{roughness:.15,emissive:glow||'#000000',emissiveIntensity:glow?1.4:0}),x,y,.212);part(head,ball(.012),'#ffffff',x+.012,y+.014,.246)}};
 const blush=h=>{for(const x of [-.15,.15])part(h,ball(.03),std('#ff9a9a',{roughness:.8}),x,-.08,.18,1,.6,.4)};
 const toys=[];
 const toy=(x,y,turn,o)=>{const g=group(scene,x,y,.22);g.rotation.y=turn;part(g,new THREE.CylinderGeometry(.24,.265,.05,32),std('#2d2f38',{roughness:.35,metalness:.3}),0,.025,0);
  const body=group(g,0,.05,0);
  for(const s of [-.075,.075]){part(body,pill(.048,.07),o.legs,s,.11,0);part(body,ball(.062),o.boots,s,.045,.022,1,.75,1.3)}
  part(body,new THREE.CylinderGeometry(.095,.13,.22,24),o.body,0,.27,0);part(body,ball(.095),o.body,0,.37,0,1,.7,1);
  part(body,new THREE.CylinderGeometry(.128,.132,.04,24),o.belt||o.boots,0,.19,0);
  const arms=[-1,1].map(s=>{const a=group(body,s*.12,.37,0);part(a,pill(.034,.11),o.body,s*.035,-.085,0).rotation.z=s*.4;part(a,ball(.043),o.hand||o.skin,s*.07,-.175,.005);return a});
  const head=group(body,0,.62,0);part(head,ball(.22),o.skin,0,0,0,1,.96,.97);o.extra(head,body,arms);
  const t={g,body,head,arms,base:y,hit:0};g.traverse(m=>m.userData.toy=toys.length);toys.push(t);return t};
 /* astronaut */
 toy(.66,.07,-.3,{legs:'#e9edf5',boots:'#9aa3b5',body:'#f4f6fb',belt:'#e0533a',hand:'#9aa3b5',skin:'#f2c29a',extra:(h,b)=>{part(h,new THREE.SphereGeometry(.272,40,30),std('#f4f6fb',{roughness:.28,metalness:.08}),0,.005,0);part(h,new THREE.SphereGeometry(.277,40,24,Math.PI/2-1.02,2.04,Math.PI*.3,Math.PI*.4),std('#16233f',{roughness:.06,metalness:.55,emissive:'#1b3566',emissiveIntensity:.35}),0,.005,0);for(const [x,y,r] of [[-.085,.075,.026],[-.045,.1,.012]])part(h,ball(r),new THREE.MeshBasicMaterial({color:'#dff0ff'}),x,y,.255,1.2,.75,.25);for(const s of [-1,1])part(h,new THREE.CylinderGeometry(.075,.075,.055,24),'#c8cfdc',s*.265,0,0).rotation.z=Math.PI/2;part(h,box(.09,.02,.12),'#e0533a',0,.272,-.01);part(h,new THREE.TorusGeometry(.195,.035,12,32),'#f4f6fb',0,-.215,0).rotation.x=Math.PI/2;part(b,box(.11,.08,.04),'#e0533a',0,.31,.12);part(b,box(.2,.2,.08),'#c8cfdc',0,.3,-.14)}});
 /* a caped bat hero */
 const cowl=std('#1b1d26',{roughness:.5,metalness:.15});
 toy(1.56,.07,-.22,{legs:'#4a4f5e',boots:'#15161d',body:'#4a4f5e',belt:'#f2b92e',hand:'#15161d',skin:'#f2c29a',extra:(h,b)=>{
  part(h,new THREE.SphereGeometry(.232,32,24,0,Math.PI*2,0,Math.PI*.58),cowl,0,.006,-.004);part(h,new THREE.SphereGeometry(.232,32,24,Math.PI*.82,Math.PI*1.36,Math.PI*.55,Math.PI*.25),cowl,0,.006,-.004);
  for(const s of [-1,1]){part(h,new THREE.ConeGeometry(.055,.2,14),cowl,s*.13,.25,0).rotation.z=-s*.17;part(h,ball(.034),std('#ffffff',{emissive:'#cfe6ff',emissiveIntensity:.6}),s*.082,.008,.215,1.2,.55,.5)}
  part(h,box(.07,.012,.012),'#a8644c',0,-.115,.19);
  const cape=part(b,new THREE.CylinderGeometry(.11,.27,.36,28,1,true,Math.PI*.55,Math.PI*.9),std('#14151d',{side:THREE.DoubleSide,roughness:.8}),0,.23,-.005);cape.scale.z=1.1}});
 /* a little green elder in a robe */
 /* Christmas (15 Dec to 1 Jan only): the green elder is replaced by one of the Christmas elves, built like the other toys (round head, small body, boots) with the same colours as the elf in the hero: red hat with fur brim and bell, green tunic, striped legs */
 const elfOpts={legs:'#e9e1d4',boots:'#7a3b1d',body:'#2f9a5e',belt:'#3b2517',hand:'#f2c4a2',skin:'#f2c4a2',extra:(h,b)=>{
  eyes(h,-.01,'#1d1630');for(const s of [-1,1]){const ear=part(h,new THREE.ConeGeometry(.06,.2,10),'#f2c4a2',s*.22,.02,-.01);ear.rotation.z=-s*(Math.PI/2-.35);ear.scale.z=.45;part(h,ball(.03),'#ee8f86',s*.14,-.065,.19,1.1,.7,.4)}
  part(h,ball(.032),'#e99a85',0,-.045,.215);part(h,box(.08,.01,.01),'#9c4a45',0,-.115,.2);
  part(h,new THREE.CylinderGeometry(.235,.245,.07,28),'#f8f4ea',0,.15,-.005);
  const hat=part(h,new THREE.ConeGeometry(.2,.46,20),'#d43a3f',0,.4,-.02);hat.rotation.x=-.22;hat.rotation.z=.12;
  part(h,ball(.04),'#e8b53a',-.09,.6,-.12);
  part(b,new THREE.CylinderGeometry(.13,.135,.04,24),'#f8f4ea',0,.095,0);part(b,box(.055,.04,.02),'#e8b53a',0,.19,.13);
  for(const s of [-1,1])for(let i=0;i<3;i++)part(b,new THREE.CylinderGeometry(.05,.05,.014,14),'#d43a3f',s*.075,.075+i*.04,0)}};
 toy(-1.88,-2.13,.32,window.XMAS?elfOpts:{legs:'#8a6b45',boots:'#5d4529',body:'#c2a26e',belt:'#6d4c2c',hand:'#8fbb62',skin:'#8fbb62',extra:(h,b)=>{
  eyes(h,-.01,'#2a1c10');for(const s of [-1,1]){const ear=part(h,new THREE.ConeGeometry(.075,.3,16),'#8fbb62',s*.32,.035,-.02);ear.rotation.z=-s*(Math.PI/2-.2);ear.scale.z=.35;const in_=part(h,new THREE.ConeGeometry(.045,.22,12),'#e8b4a0',s*.3,.03,.008);in_.rotation.z=ear.rotation.z;in_.scale.z=.2}
  part(h,ball(.028),'#7fa956',0,-.055,.215,1.4,.8,1);part(h,box(.08,.01,.01),'#4d6b34',0,-.115,.19);for(let i=0;i<9;i++)part(h,ball(.008),'#e8e4d4',(i-4)*.03,.2-Math.abs(i-4)*.008,.07);
  part(b,new THREE.CylinderGeometry(.13,.19,.2,24),'#9c7c4e',0,.13,0);const stick=part(b,new THREE.CylinderGeometry(.013,.018,.46,8),'#6b4a2a',.23,.24,.05);stick.rotation.z=.08}});
 /* a shadow hunter: long coat, dark spiked hair, blue eyes */
 toy(-1.14,-2.13,.1,{legs:'#22232e',boots:'#101118',body:'#1c1d2a',belt:'#3a3f5c',hand:'#f0c4a0',skin:'#f0c4a0',extra:(h,b,arms)=>{
  eyes(h,-.015,'#2f8dff','#2f7bff');const hair=std('#14131c',{roughness:.55});part(h,new THREE.SphereGeometry(.235,28,18,0,Math.PI*2,0,Math.PI*.4),hair,0,.01,-.02).rotation.x=-.28;
  for(let i=0;i<13;i++){const a=i/13*Math.PI*2,s=part(h,new THREE.ConeGeometry(.055,.17,6),hair,Math.cos(a)*.15,.175+(i%3)*.018,Math.sin(a)*.13-.025);s.rotation.set(Math.sin(a)*.8,0,-Math.cos(a)*.8)}
  for(const [x,z] of [[-.1,-.5],[-.02,.15],[.08,.45]]){const f=part(h,new THREE.ConeGeometry(.045,.15,6),hair,x,.13,.19);f.rotation.set(0,0,Math.PI+z*.6)}
  part(b,new THREE.CylinderGeometry(.13,.2,.24,24,1,true),std('#1c1d2a',{side:THREE.DoubleSide}),0,.17,0);for(const s of [-1,1])part(b,box(.03,.2,.02),'#4a52a8',s*.045,.27,.12).rotation.z=s*.14;
  part(arms[1],new THREE.ConeGeometry(.022,.2,4),std('#9fd0ff',{emissive:'#3a8dff',emissiveIntensity:1.1,metalness:.6,roughness:.2}),.1,-.28,.02).rotation.z=Math.PI+.3;
  const aura=part(b,new THREE.SphereGeometry(.34,24,18),new THREE.MeshBasicMaterial({color:'#6a4cff',transparent:true,opacity:.1,depthWrite:false,blending:THREE.AdditiveBlending}),0,.34,-.05);aura.castShadow=false;aura.scale.set(1,1.35,.6)}});
 /* Christmas (15 Dec to 1 Jan only): one of the elves from the top of the page takes the place of the green elder toy. It sits on the same base and hops when poked like the other toys. */
 /* a toy motorcycle, and a plant */
 const mini=group(scene,.2,.07,.25);mini.rotation.y=-.35;
 {for(const x of [-.17,.17]){part(mini,new THREE.TorusGeometry(.085,.032,12,28),'#17181d',x,.115,0);part(mini,new THREE.CylinderGeometry(.04,.04,.05,16),std('#c9ced8',{metalness:.9,roughness:.2}),x,.115,0).rotation.x=Math.PI/2}
  part(mini,pill(.055,.1),std('#f4f5f2',{roughness:.15}),.03,.23,0).rotation.z=Math.PI/2+.15;part(mini,pill(.032,.13),'#15161b',-.1,.2,0).rotation.z=Math.PI/2;part(mini,box(.13,.08,.07),'#22242c',0,.15,0);
  for(const z of [-.035,.035])part(mini,new THREE.CylinderGeometry(.012,.012,.24,8),'#22242c',.14,.21,z).rotation.z=.42;
  part(mini,new THREE.CylinderGeometry(.01,.01,.17,8),'#22242c',.09,.32,0).rotation.x=Math.PI/2;part(mini,ball(.034),std('#fff2b8',{emissive:'#ffd24d',emissiveIntensity:.8}),.14,.28,0);
  part(mini,new THREE.CylinderGeometry(.022,.022,.25,10),'#33353f',-.08,.1,.07).rotation.z=Math.PI/2+.08;mini.traverse(m=>m.userData.toy=4);toys.push({g:mini,base:.07,hit:0,bike:true})}
 /* a big round fish bowl, standing clear of the books */
 const jar=group(scene,1.76,-2.13,.16);jar.scale.setScalar(1.3);
 const clear=(c,o,extra={})=>new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:o,roughness:.05,metalness:.2,depthWrite:false,...extra});
 const arcPts=(r,from,to,n=24)=>Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return new THREE.Vector2(Math.cos(a)*r,.34+Math.sin(a)*r)});
 const glass=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,.015),...arcPts(.36,-1.23,1.02),new THREE.Vector2(.205,.69)],48),clear('#e4f6ff',.18,{side:THREE.DoubleSide}));glass.renderOrder=3;jar.add(glass);
 const water_=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,.03),...arcPts(.345,-1.2,.62),new THREE.Vector2(0,.54)],40),clear('#63c4ea',.3));water_.renderOrder=2;jar.add(water_);
 part(jar,new THREE.CylinderGeometry(.281,.281,.006,40),clear('#d8f6ff',.55),0,.54,0).castShadow=false;
 part(jar,new THREE.TorusGeometry(.21,.02,10,44),clear('#e9fbff',.75),0,.69,0).rotation.x=Math.PI/2;
 for(const [r,from,to,o] of [[.362,2.5,3.5,.6],[.362,2.15,2.35,.4],[.362,-.45,.15,.35]]){const shine=new THREE.Mesh(new THREE.TorusGeometry(r*.9,.008,6,30,to-from),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:o,depthWrite:false}));shine.position.set(0,.34,.2);shine.rotation.z=from;shine.renderOrder=4;jar.add(shine)}
 for(let i=0;i<34;i++)part(jar,ball(.022+rnd(i)*.018),['#d9b98a','#8d7a68','#efe0c2','#6f8f9c'][i%4],Math.cos(i*2.4)*rnd(i+3)*.19,.03+rnd(i+7)*.025,Math.sin(i*2.4)*rnd(i+3)*.17);
 const weed=[-1,0,1].map(i=>{const g=group(jar,-.1+i*.05,.05,-.11);part(g,ball(.03),'#3f9a55',0,.12+i*i*.03,0,.45,4,.3).castShadow=false;return g});
 const betta=(()=>{const c=document.createElement('canvas');c.width=512;c.height=384;const g=c.getContext('2d');
  const fin=(path,a,b)=>{const gr=g.createRadialGradient(300,190,20,220,200,230);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.beginPath();path();g.closePath();g.fill()};
  fin(()=>{g.moveTo(290,175);g.bezierCurveTo(180,20,40,40,20,150);g.bezierCurveTo(60,190,10,250,40,330);g.bezierCurveTo(150,370,230,260,290,210)},'#e0364f','#7a1fa0');
  fin(()=>{g.moveTo(350,160);g.bezierCurveTo(300,40,200,40,170,90);g.bezierCurveTo(230,110,250,150,280,170)},'#ef4a5c','#8b28a8');
  fin(()=>{g.moveTo(370,220);g.bezierCurveTo(330,360,220,370,170,350);g.bezierCurveTo(230,300,260,240,300,215)},'#ef4a5c','#8b28a8');
  g.strokeStyle='#ffffff40';g.lineWidth=3;for(let i=0;i<11;i++){g.beginPath();g.moveTo(290,192);g.quadraticCurveTo(190,100+i*18,45,70+i*26);g.stroke()}
  const body=g.createLinearGradient(0,140,0,250);body.addColorStop(0,'#2a3fb8');body.addColorStop(.5,'#2f86d8');body.addColorStop(1,'#c9306a');g.fillStyle=body;
  g.beginPath();g.moveTo(480,192);g.bezierCurveTo(450,130,340,140,270,180);g.lineTo(270,205);g.bezierCurveTo(340,250,450,255,480,192);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(436,178,15,0,7);g.fill();g.fillStyle='#10132e';g.beginPath();g.arc(440,178,9,0,7);g.fill();
  g.strokeStyle='#10132e66';g.lineWidth=4;g.beginPath();g.arc(405,195,34,-1,1.1);g.stroke();
  fin(()=>{g.moveTo(390,215);g.bezierCurveTo(370,290,330,300,320,290);g.bezierCurveTo(350,250,360,225,370,212)},'#ff7a8a','#c9306a');
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
 const fishGeo=new THREE.PlaneGeometry(.3,.225,18,4),flat0=fishGeo.attributes.position.array.slice();
 const pet=new THREE.Mesh(fishGeo,new THREE.MeshBasicMaterial({map:betta,transparent:true,alphaTest:.08,side:THREE.DoubleSide,toneMapped:false}));pet.renderOrder=1;jar.add(pet);
 const blips=Array.from({length:6},(_,i)=>part(jar,ball(.008+rnd(i)*.007),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.65,depthWrite:false}),0,0,0));blips.forEach(b=>b.castShadow=false);
 const rippleMat=()=>new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false,depthTest:false,side:THREE.DoubleSide});
 const rings=Array.from({length:8},(_,i)=>{const o=new THREE.Mesh(new THREE.RingGeometry(.86,1,40),rippleMat());o.renderOrder=5;o.castShadow=false;o.visible=false;if(i>=4)o.rotation.x=-Math.PI/2;jar.add(o);return o});
 const tapAt=new THREE.Vector2(0,.34);
 const rippleStep=k=>rings.forEach((o,i)=>{const top=i>=4,a=(k-(i%4)*.17)/1.05,live=a>0&&a<1&&!still;o.visible=live;if(!live)return;
  if(top){o.position.set(0,.546+Math.sin(a*14)*.006*(1-a),0);o.scale.setScalar(.03+a*.25)}else{o.position.set(tapAt.x,tapAt.y,.375);o.scale.setScalar(.012+a*.15)}
  o.material.opacity=(1-a)*(top?.9:.75)});
 let swimT=0,face=1,taps=0,fishAt=null,trick=null;
 const bowlSay=(lines,wait)=>setTimeout(()=>{const v=jar.localToWorld(new THREE.Vector3(0,.78,0)).project(camera);document.dispatchEvent(new CustomEvent('bowl-say',{detail:{text:lines[Math.floor(Math.random()*lines.length)],x:(v.x+1)/2,y:(1-v.y)/2}}))},wait);
 const food=[0,1].map(()=>{const o=part(jar,ball(.019),std('#b5651d',{roughness:.7}),0,0,0);o.visible=false;o.castShadow=false;return {o,age:0,wet:false}});
 const feed=()=>(bowlSay(['Thanks for feeding my fish 🐠','Yum! Snack time 🐟','You are the fish’s favourite now 🐠'],2300),food).forEach((f,i)=>{f.o.visible=true;f.age=-i*.18;f.wet=false;f.o.position.set(i?.09:-.07,.665,.04+i*.02)});
 const foodStep=dt=>food.forEach((f,i)=>{if(!f.o.visible)return;f.age+=dt;if(f.age<0)return;const p=f.o.position;if(!f.wet){p.y-=dt*(.18+f.age*.9);if(p.y<=.535){p.y=.535;f.wet=true;f.age=0;tone(900-i*120,.07,.05,1500,'sine')}}else if(p.y>.4-i*.06)p.y-=dt*.045;if(f.age>9)f.o.visible=false});
 const swimStep=(t,dt,hurry)=>{swimT+=still?0:dt*(.55+hurry*2.2);
  const x=Math.sin(swimT)*.085,going=Math.cos(swimT)>0?1:-1;face+=(going-face)*Math.min(1,dt*5);
  const home=new THREE.Vector3(x*1.5,.31+Math.sin(swimT*1.7)*.08,Math.cos(swimT)*.07);if(!fishAt)fishAt=home.clone();foodStep(dt);
  const bite=food.find(f=>f.o.visible&&f.wet);let way=going,tilt=Math.cos(swimT*1.7)*.12;
  if(bite){const b=bite.o.position;way=b.x>=fishAt.x?1:-1;const goal=new THREE.Vector3(Math.max(-.13,Math.min(.13,b.x-way*.12)),Math.min(.46,b.y-.015),b.z),d=goal.clone().sub(fishAt),n=d.length();tilt=Math.max(-.5,Math.min(.5,d.y*4))*way;
   fishAt.addScaledVector(d,Math.min(1,dt*.3/Math.max(n,.001)));if(n<.04){bite.o.visible=false;tone(240,.05,.07,150,'sine');tone(320,.04,.04,200,'sine',.09)}}
  else fishAt.lerp(home,Math.min(1,dt*2.2));
  face+=(way-going)*Math.min(1,dt*7);pet.position.copy(fishAt);pet.scale.set((Math.abs(face)<.12?.12*way:Math.max(-1,Math.min(1,face)))*1.18,1.18,1);pet.rotation.z=tilt*face;
  /* a tap: either it comes to the glass and wiggles, or it leaps out and drops back in */
  if(trick){trick.k+=dt/trick.len;const k=Math.min(1,trick.k);
   if(trick.kind=='look'){const near=Math.min(1,Math.min(k,1-k)*4),s=near*near*(3-2*near);pet.position.lerp(new THREE.Vector3(0,.34,.24),s);pet.scale.x*=1-.35*s;pet.scale.multiplyScalar(1+.22*s);pet.rotation.z=pet.rotation.z*(1-s)+Math.sin(trick.k*38)*.2*s}
   else{const x=-.11+.22*k,y=.42+1.7*k*(1-k),o=Math.min(1,Math.min(k,1-k)*7);pet.position.lerp(new THREE.Vector3(x,y,.05),o);pet.scale.set(1.18,1.18,1);pet.rotation.z=Math.atan2(1.7*(1-2*k),.22)*.8*o;
    if(!trick.back&&k>.85){trick.back=true;tapAt.set(.08,.46);const bowl=toys.find(q=>q.jar);if(bowl)bowl.hit=now||.01;tone(260,.12,.08,120,'sine')}}
   if(trick.k>=1)trick=null}
  const p=fishGeo.attributes.position;for(let v=0;v<p.count;v++){const u=flat0[v*3],loose=Math.max(0,.06-u)/.21;p.setZ(v,Math.sin(t*(5+hurry*6)+u*28)*.035*loose);p.setY(v,flat0[v*3+1]+Math.sin(t*3+u*20)*.008*loose)}p.needsUpdate=true;
  weed.forEach((g,i)=>g.rotation.z=Math.sin(t*1.1+i*1.8)*.12);
  blips.forEach((b,i)=>{const k=(t*(.18+rnd(i+4)*.14)+rnd(i+9))%1;b.position.set(.15+Math.sin(t*2+i)*.02,.08+k*.45,.06)})};
 jar.traverse(m=>m.userData.toy=toys.length);toys.push({g:jar,base:-2.13,hit:0,jar:true});
 window.assetBag=Object.assign(window.assetBag||{},{shelf:{models:{'toy-astronaut':toys[0].g,'toy-bat-hero':toys[1].g,'toy-green-elder':toys[2].g,'toy-hunter':toys[3].g,'toy-motorcycle':toys[4].g,'fish-bowl':jar,'bookcase-full':scene},art:{'fighter-fish':betta.image}}});
 let sel=window.bookAt||0,hover=-1,now=0,over=-1;
/* phones open books in book-phone.js; it asks here where each spine sits and hides the one that is out */
 const narrow=matchMedia('(max-width:760px)');let outBook=-1;
 window.shelfBook={face:i=>list[i].face,out:i=>{outBook=i},
  rect:i=>{const b=list[i],z=b.home.z+.563,at=(x,y)=>{const v=new THREE.Vector3(x,y,z).project(camera);return {x:(v.x+1)/2*shelfC.clientWidth,y:(1-v.y)/2*shelfC.clientHeight}};
   const a=at(b.home.x-b.w/2,b.home.y+b.h/2),c=at(b.home.x+b.w/2,b.home.y-b.h/2);return {x:a.x,y:a.y,w:c.x-a.x,h:c.y-a.y}}};
 const poke=i=>{const o=toys[i];if(!o||now-o.hit<.5&&o.hit)return;o.hit=now||.01;if(o.bike){tone(80,.18,.12,55,'sawtooth');tone(95,.14,.08,60,'sawtooth',.12)}else{tone(520+i*90,.09,.05,880+i*60,'sine');tone(700+i*60,.07,.03,500,'sine',.09)}};
 document.addEventListener('book-show',e=>{sel=e.detail;poke(Math.floor(Math.random()*4))});
 const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();
 const find=e=>{const r=shelfC.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,camera);
  const h=ray.intersectObjects([...list.map(b=>b.g),...toys.map(o=>o.g)],true)[0];return h?h.object.userData:{}};
 let look=0;
 shelfC.addEventListener('pointermove',e=>{const r=shelfC.getBoundingClientRect();look=(e.clientX-r.left)/r.width-.5;const d=find(e),i=d.i??-1,toy=d.toy??-1;
  if(i!=hover){hover=i;if(i>=0)hiss(.05,.1,1500,700)}if(toy!=over){over=toy;if(toy>=0&&!toys[toy].jar)poke(toy)}shelfC.style.cursor=i>=0||toy>=0?'pointer':'default'});
 shelfC.addEventListener('pointerleave',()=>{hover=over=-1;look=0});
 shelfC.addEventListener('click',e=>{const d=find(e);if(d.toy!=null){const o=toys[d.toy];if(o.jar){if(++taps%3==0&&!still){feed();return}o.hit=now||.01;if(!still&&!trick){const jump=taps%3==2;trick={kind:jump?'jump':'look',k:0,len:jump?1.1:1.8};bowlSay(taps==1?['Oh, you noticed!']:jump?['Ta-da!','Did you see that jump?','Splash!']:['Oh, you noticed!','Hi there 👋','Blub blub','Yes? I’m listening'],jump?1200:1900)}const at=ray.intersectObject(o.g,true)[0];if(at){const v=o.g.worldToLocal(at.point.clone());tapAt.set(Math.max(-.19,Math.min(.19,v.x)),Math.max(.17,Math.min(.46,v.y)))}for(const [w,v] of [[0,1],[.17,.7]]){tone(2350,.16,.07*v,2300,'sine',w);tone(3870,.09,.035*v,3820,'sine',w);hiss(.012,.07*v,5200,4200,'bandpass',w,6)}}else poke(d.toy)}else if(d.i!=null){if(narrow.matches)document.dispatchEvent(new CustomEvent('book-phone',{detail:d.i}));else document.dispatchEvent(new CustomEvent(d.i==sel?'book-open':'book-pick',{detail:d.i}))}});
 let cx=0;
 return(t,dt,aspect)=>{now=t;
  const tan=Math.tan(camera.fov*Math.PI/360),dist=Math.max(2.68/tan,2.72/(tan*aspect))+.7;cx+=((still?0:look*.7)-cx)*.06;camera.position.set(cx,.25,dist);camera.lookAt(0,0,0);
  /* Christmas: tell snow.js where the two top front corners of the case are on the screen */
  if(window.xmShelf){camera.updateMatrixWorld();const a=new THREE.Vector3(-2.71,2.535,.89).project(camera),b=new THREE.Vector3(2.71,2.535,.89).project(camera),w=shelfC.clientWidth,h=shelfC.clientHeight;xmShelf((a.x+1)/2*w,(b.x+1)/2*w,(1-(a.y+b.y)/2)/2*h)}
  /* the picked book leaves the shelf, comes to the front and shows its whole cover */
  list.forEach((b,i)=>{const want=i==sel&&!narrow.matches?1:0;b.g.visible=!(narrow.matches&&i==outBook);b.k+=(want-b.k)*(still?1:Math.min(1,dt*4.2));const k=b.k,out=Math.min(1,k*2),fly=Math.max(0,(k-.2)/.8),f=fly*fly*(3-2*fly),lift=i==hover&&i!=sel?1:0;
   b.g.position.set(b.home.x,b.home.y+k*.09,b.home.z+k*.78+lift*.18);
   b.g.rotation.set(-lift*.1,0,0);b.g.scale.setScalar(1+k*.045)});
  /* stiff pop toys: they hop and rock in one piece */
  toys.forEach(o=>{const k=o.hit?t-o.hit:9,live=k<1.4&&!still,d=live?Math.exp(-k*3.2):0;
   if(o.jar){swimStep(t,dt,d);rippleStep(k);return}
   o.g.position.y=o.base+(live&&k<.5?Math.sin(k/.5*Math.PI)*(o.bike?.05:.11):0);o.g.rotation.z=live?Math.sin(k*15)*.09*d:0})};

});
