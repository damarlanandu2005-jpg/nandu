/* YOUR vehicle library, unchanged. export VEHICLES, makeVehicle(name) */
import * as K0 from '../00_core/ricks_style_kit.js';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import '../00_core/fonts.js';
const T=K0.T,K={...K0,RoundedBoxGeometry};
const VEH={},MC={};
const col=h=>new T.Color(h),tex=K.tex,V=(x,y,z)=>new T.Vector3(x,y,z);
/* old paint(colour, gloss, alpha) mapped onto the approved Ricks materials */
function paint(c,gl=0,alpha=1){const k=c+'|'+gl+'|'+alpha;if(MC[k])return MC[k];if(alpha<1)return MC[k]=K.mat.glass();
  const h={};new T.Color(c).getHSL(h,T.SRGBColorSpace);
  if(gl>=.5&&h.s>.45&&h.l>.2&&h.l<.8)return MC[k]=K.mat.paint(c);
  if(gl>=.95&&h.s<.3&&h.l>.55)return MC[k]=K.mat.metal(c);
  if(h.l<.2&&gl<.4)return MC[k]=K.mat.matte(c,{side:T.DoubleSide});
  return MC[k]=new T.MeshStandardMaterial({color:c,roughness:Math.max(.2,.9-gl*.7),envMapIntensity:.55,side:T.DoubleSide})}
/* ====================== vehicle kit ====================== */
/* metres. +x is the front, y is up, z is across. Every vehicle is built from these parts. */
const RED='#d8262f',YEL='#f7bd12',BLU='#1f63c4',WHT='#eef0f4',GRN='#1f8a4f',BLK='#1d1c24',ORG='#f07c1c',GRY='#8b8f99',SIL='#dfe6ee',WOOD='#9a6334',GLS='#a9d4f2',SEAT='#8a4a34';
let G,Wh,Lm,Rd,Parts;   // current group, wheels, lamps, riders
const pb=(c,gl=.55)=>paint(c,gl);
function M_(g,c,gl,x=0,y=0,z=0,p=G){const o=new T.Mesh(g,typeof c==='string'?pb(c,gl):c);o.position.set(x,y,z);p.add(o);return o}
/* rounded box */
function box(c,x,y,z,w,h,d,r=.04,gl,p){r=Math.min(r,w/2-.002,h/2-.002,d/2-.002);return M_(r>.006?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,gl,x,y,z,p)}
function cyl(c,x,y,z,r,h,ax='y',gl,p,r2=r,n=18){const g=new T.CylinderGeometry(r2,r,h,n);if(ax==='z')g.rotateX(Math.PI/2);if(ax==='x')g.rotateZ(-Math.PI/2);return M_(g,c,gl,x,y,z,p)}
function ball(c,x,y,z,a,b,d,gl,p){const g=new T.SphereGeometry(1,18,12);g.scale(a,b,d);return M_(g,c,gl,x,y,z,p)}
function tube(c,pts,r=.02,gl,p){const curve=pts.length<3?new T.LineCurve3(new T.Vector3(...pts[0]),new T.Vector3(...pts[1])):new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)),false,'centripetal');return M_(new T.TubeGeometry(curve,pts.length<3?1:pts.length*6,r,7),c,gl,0,0,0,p)}
const bar=(c,a,b,r=.02,gl)=>tube(c,[a,b],r,gl);
/* curved shell: a side outline pushed out to a width with rounded edges, then narrowed by fn(x,y) */
function shell(c,pts,width,{bev=.09,taper,z=0,gl}={}){
  const s=new T.Shape();const P=pts.map(p=>({x:p[0],y:p[1],r:p[2]??.08}));const n=P.length;
  for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],d=P[(i+1)%n],l1=Math.hypot(a.x-b.x,a.y-b.y),l2=Math.hypot(d.x-b.x,d.y-b.y),r=Math.min(b.r,l1*.48,l2*.48);
    const p0=[b.x+(a.x-b.x)/l1*r,b.y+(a.y-b.y)/l1*r],p1=[b.x+(d.x-b.x)/l2*r,b.y+(d.y-b.y)/l2*r];i?s.lineTo(...p0):s.moveTo(...p0);s.quadraticCurveTo(b.x,b.y,...p1)}
  s.closePath();
  bev=Math.min(bev,width*.3);
  const g=new T.ExtrudeGeometry(s,{depth:width-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.8,bevelOffset:-bev*.8,bevelSegments:4,curveSegments:10});
  g.translate(0,0,-(width-2*bev)/2);
  if(taper){const q=g.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,q.getZ(i)*taper(q.getX(i),q.getY(i)));g.computeVertexNormals()}
  return M_(g,c,gl,0,0,z);
}
/* flat panel on both sides of a body (window, stripe, door) following the same narrowing */
function side(c,pts,width,{taper,out=.008,gl=1,one,open}={}){
  const res=[];
  for(const d of one?[one]:[-1,1]){const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));
    const g=new T.ShapeGeometry(s);const q=g.attributes.position;
    for(let i=0;i<q.count;i++)q.setZ(i,d*(width/2*(taper?taper(q.getX(i),q.getY(i)):1)+out));
    g.computeVertexNormals();res.push(M_(g,c,gl))}
  return res;
}
const seam=(x,y0,y1,width,taper)=>{for(const d of[-1,1]){const pts=[0,.25,.5,.75,1].map(t=>{const y=y0+(y1-y0)*t;return[x,y,d*(width/2*(taper?taper(x,y):1)+.006)]});tube('#17121a',pts,.007,0)}};
/* ---- wheels ---- */
function wheel(x,z,r,o={}){
  const{w=r*.55,type='car',rim=SIL}=o,g=new T.Group();g.position.set(x,r,z);G.add(g);Wh.push({g,r});const s=z<0?-1:1;
  const tr=Math.min(w*.5,r*.3);
  if(type==='spoke'){M_(new T.TorusGeometry(r-tr*.55,tr*.55,8,36),BLK,.15,0,0,0,g);M_(new T.TorusGeometry(r-tr*1.25,.012,6,36),rim,1,0,0,0,g);
    for(let i=0;i<9;i++){const b=cyl(rim,0,0,0,.006,(r-tr*1.2)*2,'y',1,g);b.rotation.z=i*Math.PI/9}cyl(GRY,0,0,0,r*.13,w*.9,'z',.6,g);return g}
  if(type==='wood'){M_(new T.TorusGeometry(r-.05,.05,6,32),WOOD,.1,0,0,0,g);for(let i=0;i<6;i++){const b=box(WOOD,0,0,0,.06,(r-.07)*2,.05,.01,.1,g);b.rotation.z=i*Math.PI/6}cyl(BLK,0,0,0,r*.14,w*.6,'z',.2,g);return g}
  if(type==='track')return g;
  const prof=[[r*.66,-w/2],[r*.9,-w/2],[r,-w*.32],[r,w*.32],[r*.9,w/2],[r*.66,w/2]].map(([a,b])=>new T.Vector2(a,b));
  const ty=new T.LatheGeometry(prof,32);ty.rotateX(Math.PI/2);M_(ty,'#27262f',.12,0,0,0,g);
  cyl(type==='tractor'?rim:'#55545f',0,0,s*w*.22,r*.67,w*.45,'z',.4,g);
  M_(new T.TorusGeometry(r*.62,r*.055,8,32),rim,1,0,0,s*w*.46,g);
  if(type==='tractor'){for(let i=0;i<18;i++){const a=i*Math.PI/9;for(const d of[-1,1]){const l=box('#27262f',Math.cos(a)*r*.98,Math.sin(a)*r*.98,d*w*.2,r*.09,r*.17,w*.52,.02,.1,g);l.rotation.set(d*.5,0,a,'ZXY')}}
    cyl(rim,0,0,s*w*.5,r*.3,w*.2,'z',.6,g);return g}
  if(type==='truck'){cyl(rim,0,0,s*w*.48,r*.5,w*.1,'z',.5,g);cyl(BLK,0,0,s*w*.55,r*.2,w*.12,'z',.4,g);for(let i=0;i<8;i++){const a=i*Math.PI/4;cyl(SIL,Math.cos(a)*r*.35,Math.sin(a)*r*.35,s*w*.55,r*.045,w*.08,'z',1,g)}return g}
  for(let i=0;i<5;i++){const a=i*Math.PI*.4,sp=box(rim,-Math.sin(a)*r*.32,Math.cos(a)*r*.32,s*w*.46,r*.13,r*.55,w*.1,.02,1,g);sp.rotation.z=a}
  ball(rim,0,0,s*w*.5,r*.16,r*.16,w*.12,1,g);return g;
}
const axle=(x,half,r,o)=>{for(const d of[-1,1])wheel(x,d*half,r,o)};
function arch(x,r,half,c=BLK,t=.035){for(const d of[-1,1]){const pts=[];for(let a=0;a<=Math.PI+.01;a+=Math.PI/10)pts.push([x+Math.cos(a)*r,r*.8+Math.sin(a)*r*.98-.01,d*half]);tube(c,pts,t,.2)}}
/* ---- lamps: kind head / tail / ind / beacon ---- */
function lamp(kind,x,y,z,a,b,c){
  const col={head:'#eaf4ff',tail:'#a3121b',ind:'#c97a1c',red:'#c8161f',blue:'#1a4fd0'}[kind];
  const m=new T.MeshBasicMaterial({color:col});let o;
  if(c===undefined){const g=new T.SphereGeometry(1,16,10);g.scale(a*.6,a,a);o=M_(g,m,0,x,y,z);if(kind==='head'){const t=new T.TorusGeometry(a,a*.16,6,20);t.rotateY(Math.PI/2);M_(t,SIL,1,x,y,z)}}
  else o=box(m,x,y,z,a,b,c,Math.min(a,b,c)*.4);
  Lm.push({o,kind,x,y,z});return o;
}
const lamps2=(kind,x,y,z,a,b,c)=>{for(const d of[-1,1])lamp(kind,x,y,d*z,a,b,c)};
function mirrors(x,y,half,c=BLK,len=.18){for(const d of[-1,1]){bar(BLK,[x-.02,y-.06,d*half],[x,y,d*(half+len)],.014);ball(c,x,y+.02,d*(half+len+.04),.05,.09,.07,.6);ball('#9fc6e8',x-.04,y+.02,d*(half+len+.04),.014,.07,.055,1)}}
function plate(x,y,dir,text='TS 09 MU 2026',yellow){const t=tex(256,64,g=>{g.fillStyle=yellow?'#ffd21f':'#fff';g.fillRect(0,0,256,64);g.lineWidth=6;g.strokeStyle='#17121a';g.strokeRect(3,3,250,58);g.fillStyle='#17121a';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText(text,128,43)});
  const o=M_(new T.PlaneGeometry(.46,.115),new T.MeshBasicMaterial({map:t}),0,x,y,0);o.rotation.y=dir*Math.PI/2}
/* painted words on both sides or one end */
function words(text,x,y,z,w,h,{bg='#0000',fg='#17121a',rot}={}){const c=tex(512,Math.round(512*h/w),g=>{g.fillStyle=bg;g.fillRect(0,0,512,512);g.fillStyle=fg;let s=Math.round(512*h/w*.68);g.font=`bold ${s}px sans-serif`;while(g.measureText(text).width>490){s-=2;g.font=`bold ${s}px sans-serif`}g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,512*h/w/2+2)});
  const m=new T.MeshBasicMaterial({map:c,transparent:true,alphaTest:.3});
  if(rot!==undefined){const o=M_(new T.PlaneGeometry(w,h),m,0,x,y,z);o.rotation.y=rot;return}
  for(const d of[-1,1]){const o=M_(new T.PlaneGeometry(w,h),m,0,x,y,d*z);o.rotation.y=d<0?Math.PI:0}}
function seat(x,y,z,c='#5a4436',back=1){box(c,x,y,z,.42,.12,.42,.05,.2);if(back)box(c,x-.22,y+.3,z,.12,.55,.42,.05,.2)}
function steering(x,y,z){const t=new T.TorusGeometry(.16,.025,8,22);t.rotateY(Math.PI/2);t.rotateZ(.4);M_(t,BLK,.2,x,y,z);bar(BLK,[x,y,z],[x+.25,y-.2,z],.02)}
const LOOKS=[['#e88a1f','#27303f','man'],['#2f7fd6','#2b3550','man'],['#d94a6a','#8a2f8f','woman'],['#2f9e6b','#333a4d','tache'],['#efe6d2','#8d2f4a','old']];
/* stick person in or on a vehicle. y = seat (hip) height */
function rider(x,y,z,{look=0,h=Math.PI/2,sit=1,s=.66,face=0,open=0}={}){Rd.push({x,y,z,look:LOOKS[look],h,sit,s,face,open})}

/* a moving part: built inside fn, hinged at (px,py,pz). move = rotation rx/ry/rz, slide dx/dy/dz, stretch sy when fully open */
function part(px,py,pz,move,fn){const g=new T.Group(),inner=new T.Group();g.position.set(px,py,pz);inner.position.set(-px,-py,-pz);g.add(inner);G.add(g);const old=G;G=inner;fn();G=old;Parts.push({g,inner,move,base:g.position.clone()})}
const pane=(x,y,z,w,h,d,lean=0)=>{const o=M_(new T.BoxGeometry(w,h,d),paint(GLS,1,.16),1,x,y,z);o.rotation.z=lean;return o};
/* ---------- shared pieces for the detailed vehicles ---------- */
let BODY,NEAR,FAR,ROOFG,INNER,SETS,STEER;
const newG=p=>{const g=new T.Group();p.add(g);return g};
/* a named set of moving parts gets its own button */
function on(a,b){return Parts=(SETS[a]||(SETS[a]={b,list:[]})).list}
function smooth(pts){return x=>{let i=0;while(i<pts.length-2&&x>pts[i+1][0])i++;const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(pts.length-1,i+2)],h=c[0]-b[0],t=Math.min(1,Math.max(0,(x-b[0])/h));
  const lim=(m,p,q)=>p*q<=0?0:m,m1=lim((c[1]-a[1])/(c[0]-a[0]||1),b[1]-a[1]||c[1]-b[1],c[1]-b[1])*h,m2=lim((d[1]-b[1])/(d[0]-b[0]||1),c[1]-b[1],d[1]-c[1]||c[1]-b[1])*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[1]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*c[1]+(t3-t2)*m2}}
/* a smooth skin through rows of 3D points (all rows the same length) */
function loft(c,rows,gl=.5){const n=rows[0].length,pos=[],ix=[];for(const r of rows)for(const p of r)pos.push(...p);
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j;ix.push(a,a+n,a+1,a+n,a+n+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return M_(g.toNonIndexed(),c,gl)}
const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
/* road wheel. style: 'alloy' (5 twin spokes) 'alloy10' 'mesh' 'cover' 'dish' 'steel' (truck/van/auto by size) 'sport' 'offroad'
   tread: 'rib' | 'lug' | 'block' | 'zig' (chosen from the style when not given) */
function roadWheel(x,z,r,w,{rim='#cfd6de',style='cover',front,tread}={}){const g=new T.Group(),s=Math.sign(z)||1;g.position.set(x,r,z);G.add(g);const rec={g,r,front};Wh.push(rec);if(front)g.rotation.order='YZX';
  const truck=style==='steel'&&r>=.42,van=style==='steel'&&!truck&&r>=.25,auto=style==='steel'&&r<.25;
  tread=tread||(truck?'lug':style==='offroad'?'block':auto?'zig':style==='sport'?'zig':'rib');
  const rr=r*(style==='sport'?.74:style==='offroad'?.55:truck?.6:auto?.55:.64),TY='#24232b';
  const prof=[[rr,-w*.42],[r*.8,-w*.52],[r*.91,-w*.5],[r*.965,-w*.4],[r*.975,-w*.2],[r*.975,w*.2],[r*.965,w*.4],[r*.91,w*.5],[r*.8,w*.52],[rr,w*.42]].map(([a,b])=>new T.Vector2(a,b));
  const ty=new T.LatheGeometry(prof,36);ty.rotateX(Math.PI/2);M_(ty,TY,.1,0,0,0,g);
  /* tread */
  const blk=(a,zz,tw,tl,tilt=0)=>{const b=box(TY,Math.cos(a)*r*.978,Math.sin(a)*r*.978,zz,r*.045,tl,tw,.004,.06,g);b.rotation.set(tilt,0,a,'ZXY')};
  if(tread==='rib')for(const q of[-.27,-.09,.09,.27])M_(new T.TorusGeometry(r*.977,Math.min(r*.022,w*.05),5,40),TY,.06,0,0,q*w,g);
  else if(tread==='lug')for(let i=0;i<22;i++){const a=i*Math.PI/11;blk(a,-w*.21,w*.36,r*.17,.45);blk(a+Math.PI/22,w*.21,w*.36,r*.17,-.45)}
  else if(tread==='block')for(let i=0;i<18;i++){const a=i*Math.PI/9;blk(a,-w*.3,w*.3,r*.2);blk(a+Math.PI/18,0,w*.24,r*.16);blk(a,w*.3,w*.3,r*.2)}
  else for(let i=0;i<20;i++){const a=i*Math.PI/10;blk(a,-w*.16,w*.3,r*.09,.7);blk(a,w*.16,w*.3,r*.09,-.7)}
  /* sidewall rings */
  M_(new T.TorusGeometry((r+rr)*.5,r*.011,6,40),'#3d3b46',.25,0,0,s*w*.525,g);M_(new T.TorusGeometry(r*.86,r*.008,5,40),'#3d3b46',.25,0,0,s*w*.52,g);
  const disc=(c,zz,rad,d,gl=.6)=>cyl(c,0,0,s*zz*w,rad,d*w,'z',gl,g,rad,28),ring_=(c,zz,rad,t,gl=1)=>M_(new T.TorusGeometry(rad,t,8,36),c,gl,0,0,s*zz*w,g);
  const around=(n,rad,fn,off=0)=>{for(let i=0;i<n;i++){const a=i*Math.PI*2/n+off;fn(Math.cos(a)*rad,Math.sin(a)*rad,a)}};
  const spoke=(c,a,r0,r1,wd,zz)=>{const m=(r0+r1)/2,b=box(c,Math.cos(a)*m,Math.sin(a)*m,s*zz*w,r1-r0,wd,w*.06,.006,1,g);b.rotation.z=a};
  disc('#3c3b45',.16,rr*.99,.5,.3);ring_(rim,.43,rr*.95,r*.028);
  if(truck){disc(rim,.30,rr*.92,.1);ring_(rim,.37,rr*.72,r*.035,.7);disc('#8d949e',.36,rr*.6,.08);around(8,rr*.74,(a,b)=>cyl('#1c1b22',a,b,s*w*.36,rr*.11,w*.04,'z',.1,g));
    disc('#5a5f6a',.45,rr*.36,.16);disc(rim,.55,rr*.2,.12,.9);around(10,rr*.29,(a,b)=>cyl(SIL,a,b,s*w*.54,rr*.04,w*.07,'z',1,g))}
  else if(auto){disc(rim,.36,rr*.9,.1);ring_('#8d949e',.43,rr*.6,r*.02,.5);around(4,rr*.62,(a,b)=>cyl('#1c1b22',a,b,s*w*.42,rr*.15,w*.03,'z',.1,g),.78);disc(rim,.48,rr*.32,.1,.9);around(4,rr*.2,(a,b)=>cyl('#33323c',a,b,s*w*.55,rr*.05,w*.04,'z',.4,g))}
  else if(van){disc(rim,.36,rr*.9,.1);around(6,rr*.63,(a,b)=>cyl('#1c1b22',a,b,s*w*.42,rr*.13,w*.03,'z',.1,g));disc('#8d949e',.46,rr*.36,.08);disc(rim,.53,rr*.18,.1,.9);around(5,rr*.27,(a,b)=>cyl('#33323c',a,b,s*w*.52,rr*.045,w*.05,'z',.4,g))}
  else if(style==='alloy'){for(let i=0;i<5;i++){const a=i*Math.PI*.4+Math.PI/2;for(const e of[-.13,.13])spoke(rim,a+e,rr*.15,rr*.93,rr*.11,.42)}disc(rim,.45,rr*.24,.1,.9);disc('#22212a',.52,rr*.09,.04)}
  else if(style==='alloy10'){around(10,0,(u,v,a)=>spoke(rim,a,rr*.18,rr*.93,rr*.08,.42));disc(rim,.45,rr*.26,.1,.9);around(5,rr*.16,(a,b)=>cyl('#33323c',a,b,s*w*.52,rr*.035,w*.04,'z',.4,g))}
  else if(style==='mesh'){around(9,0,(u,v,a)=>{for(const e of[-1,1]){const p=[Math.cos(a)*rr*.2,Math.sin(a)*rr*.2,s*w*.43],q=[Math.cos(a+e*.45)*rr*.92,Math.sin(a+e*.45)*rr*.92,s*w*.43];tube(rim,[p,q],rr*.03,1,g)}});disc(rim,.45,rr*.26,.1,.9)}
  else if(style==='sport'){disc('#c8201c',.26,rr*.55,.02,.5);around(5,0,(u,v,a)=>{spoke('#3a3944',a,rr*.14,rr*.94,rr*.17,.42);spoke(rim,a,rr*.2,rr*.9,rr*.045,.46)});disc(rim,.47,rr*.2,.08,.9);ring_(rim,.47,rr*.97,r*.018)}
  else if(style==='offroad'){disc(rim,.34,rr*.9,.1);around(6,rr*.62,(a,b)=>cyl('#1c1b22',a,b,s*w*.40,rr*.16,w*.03,'z',.1,g));disc('#22212a',.46,rr*.32,.14,.3);disc(rim,.56,rr*.15,.1,.9);around(6,rr*.24,(a,b)=>cyl(SIL,a,b,s*w*.54,rr*.05,w*.06,'z',1,g));ring_('#22212a',.46,rr*.88,r*.03,.3)}
  else if(style==='dish'){disc(rim,.36,rr*.9,.1);ring_('#8d949e',.43,rr*.66,r*.022,.6);disc(SIL,.46,rr*.45,.08,1);disc(rim,.51,rr*.2,.08,1)}
  else{disc(rim,.38,rr*.9,.08);around(8,rr*.62,(a,b)=>cyl('#2b2a33',a,b,s*w*.43,rr*.11,w*.02,'z',.2,g));disc(rim,.45,rr*.34,.08,.9);around(4,rr*.22,(a,b)=>cyl('#3a3944',a,b,s*w*.5,rr*.04,w*.04,'z',.5,g))}
  return rec}
/* flat fender flare over a wheel: a band from radius r to r+t, centred on (x,cy), lying on the side wall at z */
function fender(c,x,cy,r,z,{t=.07,w=.07,a0=0,a1=Math.PI,gl=.25}={}){const s=new T.Shape();s.absarc(0,0,r+t,a0,a1,false);s.absarc(0,0,r,a1,a0,true);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelOffset:-.008,bevelSegments:2,curveSegments:24});g.translate(0,0,-w/2);return M_(g,c,gl,x,cy,z)}
/* dark inside of a wheel arch: put it just inside the wall so no sky shows round the tyre */
function well(x,cy,r,z,d=.3){const g=new T.CylinderGeometry(r,r,d,28,1,true,Math.PI/2,Math.PI);g.rotateX(Math.PI/2);M_(g,'#1b1a21',0,x,cy,z-Math.sign(z)*d/2);const c=new T.CircleGeometry(r,28,0,Math.PI);M_(c,'#15141a',0,x,cy,z-Math.sign(z)*d)}
function sign(t,x,y,z,w,h,{bg='#fff',fg='#17121a',ry=0,px=1024}={}){const H=Math.round(px*h/w),c=tex(px,H,g=>{g.fillStyle=bg;g.fillRect(0,0,px,H);g.fillStyle=fg;let s=Math.round(H*.72);g.font=`bold ${s}px sans-serif`;while(g.measureText(t).width>px*.95){s-=2;g.font=`bold ${s}px sans-serif`}g.textAlign='center';g.textBaseline='middle';g.fillText(t,px/2,H/2+2)});
  const o=M_(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:c}),0,x,y,z);o.rotation.y=ry;return o}
function numberPlate(t,x,y,z,ry,yellow){sign(t,x,y,z,.44,.11,{bg:yellow?'#ffd21f':'#fff',ry,px:256})}
const INK='#17121a';
function drawMan({g,t},p){const LOOK={shoe:'#e8e4da',...p.look};g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,512,800);g.setTransform(2,0,0,2,0,0);g.lineCap=g.lineJoin='round';
  const{side=0,walk=0,amp=0,sit=0,face=0,handR,handL,blink=0,lean=0,hy0=0,dir=1}=p;
  if(dir<0){g.translate(256,0);g.scale(-1,1)}
  const cx=128,bob=-Math.abs(Math.sin(walk))*7*amp+hy0;
  const line=(pts,w,col=INK)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);pts.length===3?g.quadraticCurveTo(...pts[1],...pts[2]):g.lineTo(...pts[1]);g.stroke()};
  const dot=(x,y,rx,ry,f,s=0,rot=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fillStyle=f;g.fill();if(s){g.lineWidth=s;g.strokeStyle=INK;g.stroke()}};
  const leg=d=>{const hip=[cx+d*(side?5:18),290+bob],ph=walk+(d>0?0:Math.PI);let foot=[cx+(side?Math.sin(ph)*48*amp:d*27),378-Math.max(0,Math.cos(ph))*30*amp],knee=[(hip[0]+foot[0])/2+(side?14+Math.max(0,Math.cos(ph))*18*amp:d*15),338+bob*.5];
    if(sit){knee=[hip[0]+54,300];foot=[hip[0]+62,370]}
    line([hip,knee,foot],19);line([hip,knee,foot],9,LOOK.pants);dot(foot[0]+(side?10:d*5),foot[1]+4,18,10,LOOK.shoe,7)};
  const arm=(d,target)=>{const s=[cx+(side?d*6:d*34),238+bob],ph=walk+(d>0?Math.PI:0);let h=[cx+(side?Math.sin(ph)*44*amp:d*66),300+bob-(side?0:Math.sin(ph)*10*amp)];if(target)h=target;
    const mid=[(s[0]+h[0])/2+(side?-8:d*20),(s[1]+h[1])/2+(target?16:6)];line([s,mid,h],18);line([s,mid,h],8,'#fff');dot(h[0],h[1],13,13,'#fff',7)};
  leg(-1);arm(-1,handL);leg(1);
  const w=side?31:44,y=214+bob;const tor=()=>{g.beginPath();g.moveTo(cx-w*.6,y);g.bezierCurveTo(cx-w*1.25,y+25,cx-w*1.15,y+86,cx,y+86);g.bezierCurveTo(cx+w*1.15,y+86,cx+w*1.25,y+25,cx+w*.6,y);g.closePath()};
  tor();g.fillStyle=LOOK.shirt;g.fill();g.save();tor();g.clip();g.fillStyle=LOOK.pants;g.fillRect(0,y+60,256,60);g.fillStyle='#ffffff45';g.fillRect(cx+w*.25,y,w,60);g.fillStyle='#00000030';g.fillRect(cx-w*1.3,y,w*.75,100);g.restore();tor();g.lineWidth=10;g.strokeStyle=INK;g.stroke();
  const hx=cx+lean,hy=122+bob;
  dot(hx,hy,100,96,'#fff');g.save();g.beginPath();g.ellipse(hx,hy,100,96,0,0,7);g.clip();
  const sh=g.createRadialGradient(hx+35,hy-25,30,hx,hy,125);sh.addColorStop(0,'#ffffff');sh.addColorStop(.7,'#fdf6f0');sh.addColorStop(1,'#c9c6e0');g.fillStyle=sh;g.fillRect(0,0,256,400);
  g.fillStyle=INK;g.beginPath();g.moveTo(0,0);g.lineTo(256,0);
  if(p.back){g.lineTo(256,400);g.lineTo(0,400)}else if(side){g.lineTo(256,hy-62);g.bezierCurveTo(hx+20,hy-52,hx,hy-30,hx-6,hy+14);g.bezierCurveTo(hx-12,hy+60,hx-46,hy+80,hx-76,hy+96);g.lineTo(0,400)}
  else{g.lineTo(256,hy+6);g.bezierCurveTo(hx+86,hy-52,hx+50,hy-56,hx+20,hy-66);g.bezierCurveTo(hx-20,hy-50,hx-84,hy-60,hx-90,hy+6);g.lineTo(0,hy+6)}
  g.fill();g.strokeStyle='#5b5470';g.lineWidth=7;g.beginPath();g.arc(hx+4,hy,82,-2.15,-1.35);g.stroke();g.restore();
  g.beginPath();g.ellipse(hx,hy,100,96,0,0,7);g.lineWidth=12;g.strokeStyle=INK;g.stroke();
  if(p.back){for(const q of[-1,1])dot(hx+q*97,hy+24,12,17,'#fff',7);arm(1,handR);t.needsUpdate=true;return}
  if(side)dot(hx-18,hy+24,15,19,'#fff',7);
  const eyes=side?[hx+28,hx+74]:[hx-34,hx+34],mx=side?hx+52:hx,ey=hy+2,my=hy+46;
  eyes.forEach((x,i)=>{const s=i?-1:1;
    if(blink)line([[x-13,ey],[x+13,ey]],8);
    else if(face===1)line([[x-14,ey+6],[x,ey-16],[x+14,ey+6]],9);
    else if(face===2){dot(x,ey,side&&i?16:19,23,'#fff',6);dot(x,ey+2,6,7,INK)}
    else{dot(x,ey+2,10,14,INK);dot(x+3,ey-3,3.8,3.8,'#fff')}
    if(face===3)line([[x-19*s,ey-40],[x,ey-30],[x+19*s,ey-17]],11);else line([[x-17,ey-(face===2?38:25)],[x,ey-(face===2?52:35)],[x+17,ey-(face===2?38:25)]],9)});
  dot(mx+(side?-34:62),hy+30,13,8,'#ff9c94');
  if(face===1){g.beginPath();g.moveTo(mx-29,my-10);g.quadraticCurveTo(mx,my-3,mx+29,my-10);g.bezierCurveTo(mx+24,my+38,mx-24,my+38,mx-29,my-10);g.fillStyle='#7c1f26';g.fill();g.lineWidth=7;g.strokeStyle=INK;g.stroke();dot(mx,my+17,12,6,'#f07c78')}
  else if(face===2)dot(mx,my+10,17,23,'#7c1f26',7);
  else if(face===3)line([[mx-24,my+16],[mx,my-10],[mx+24,my+16]],9);
  else line([[mx-18,my+2],[mx,my+18],[mx+18,my+2]],9);
  arm(1,handR);t.needsUpdate=true}

const PUP={};
/* ICF sleeper coach. metres; x = along the train, y = up from rail top, z = across. Body 21.34 x 3.25, roof top 4.02, floor 1.31 */
const BL=21.34,H2=BL/2,HW=1.6225,FL=1.31,SB=1.16,CANT=3.42,TOP=4.02;
const NAVY='#1d3f86',SKY='#8fc4ee',ROOF='#aeb4bd',CREAM='#efe7d2',LAM='#d9cfae',REX='#2767b4',STEEL='#c4ccd6',DARK='#24232c',RUB='#1b1a20';
const BAY=1.8,B0=-8.1,WT=2.72,WB=2.06,DX=9.55,DW=.82;
let COACH_D,COACH_B;
function rr(s,x0,y0,x1,y1,r){s.moveTo(x0+r,y0);s.lineTo(x1-r,y0);s.quadraticCurveTo(x1,y0,x1,y0+r);s.lineTo(x1,y1-r);s.quadraticCurveTo(x1,y1,x1-r,y1);s.lineTo(x0+r,y1);s.quadraticCurveTo(x0,y1,x0,y1-r);s.lineTo(x0,y0+r);s.quadraticCurveTo(x0,y0,x0+r,y0);return s}
/* flat sheet in the x-y plane with real openings, thickness t, centred on z */
function sheet(c,x0,x1,y0,y1,holes,z,t,gl=.3){const s=new T.Shape();s.moveTo(x0,y0);s.lineTo(x1,y0);s.lineTo(x1,y1);s.lineTo(x0,y1);s.closePath();
  for(const h of holes)s.holes.push(rr(new T.Path(),...h));const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:6});g.translate(0,0,-t/2);return M_(g,c,gl,0,0,z)}
function ring(c,x0,y0,x1,y1,r,w,z,t=.02,gl=.6){const s=rr(new T.Shape(),x0-w,y0-w,x1+w,y1+w,r+w);s.holes.push(rr(new T.Path(),x0,y0,x1,y1,r));const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:6});g.translate(0,0,-t/2);return M_(g,c,gl,0,0,z)}
/* a cross-section (z,y outline) pushed along x */
function along(c,pts,x0,x1,gl=.3){const s=new T.Shape();pts.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));const g=new T.ExtrudeGeometry(s,{depth:x1-x0,bevelEnabled:false,curveSegments:4});g.rotateY(Math.PI/2);g.scale(1,1,1);const m=M_(g,c,gl,x0,0,0);return m}
/* rotateY(90) sends shape x to -z, so outlines are given mirrored where it matters (they are symmetric) */
const arc=(hw,y0,top,n=24)=>Array.from({length:n+1},(_,i)=>{const a=Math.PI*i/n,c=Math.cos(a),s=Math.sin(a);return[hw*Math.sign(c)*Math.pow(Math.abs(c),.78),y0+(top-y0)*Math.pow(s,.82)]});
const windowsX=()=>{const w=[];for(let i=0;i<9;i++){const a=B0+i*BAY;w.push([a+.14,a+.86],[a+.94,a+1.66])}return w};

/* ---------- body shell ---------- */
function sideWall(d,G0){G=G0;const near=d>0,z=d*(HW-.035),wx=windowsX();
  const holes=wx.map(([a,b])=>[a,WB,b,WT,.09]);
  const small=[[-10.45,2.3,-10.05,2.72,.08],[10.05,2.3,10.45,2.72,.08]];
  const doorH=[-DX,DX].map(x=>[x-DW/2,FL+.01,x+DW/2,3.2,.06]);
  sheet(NAVY,-H2,H2,SB+.16,CANT,[...holes,...small,...doorH],z,.07,.45);
  /* turn-under: the side curves inward at the bottom; broken at the doors */
  for(const[a,b]of[[-H2,-DX-DW/2],[-DX+DW/2,DX-DW/2],[DX+DW/2,H2]]){
    const p=[[HW,SB+.17],[HW-.012,SB+.09],[HW-.045,SB+.03],[HW-.1,SB],[HW-.1,SB+.05],[HW-.07,SB+.17]].map(([u,y])=>[-d*u,y]);along(NAVY,p,a,b,.45)}
  /* light blue window band */
  const zb=d*(HW+.004);sheet(SKY,-DX+DW/2+.1,DX-DW/2-.1,1.93,2.88,holes,zb,.008,.45);
  for(const y of[1.9,2.91])box(STEEL,0,y,d*(HW+.008),2*DX-DW-.2,.022,.012,.004,.8);
  box(STEEL,0,CANT-.02,d*(HW+.01),BL,.04,.03,.006,.8);box(DARK,0,SB+.02,d*(HW-.09),BL,.09,.1,.01,.1);
  wx.forEach(([a,b],i)=>{ring(STEEL,a,WB,b,WT,.09,.035,d*(HW+.012),.025,.8);
    for(let k=1;k<=3;k++){const y=WB+k*(WT-WB)/4;bar(STEEL,[a+.01,y,d*(HW+.022)],[b-.01,y,d*(HW+.022)],.009,1)}
    const half=i%5===2;pane((a+b)/2,half?WT-.17:(WB+WT)/2,d*(HW-.055),b-a-.02,half?.32:WT-WB-.02,.008);if(half)box(STEEL,(a+b)/2,WT-.33,d*(HW-.055),b-a,.03,.02,.004,.8);
    box(STEEL,(a+b)/2,WB-.03,d*(HW+.02),b-a+.08,.02,.05,.004,.8)});
  for(const h of small){ring(STEEL,h[0],h[1],h[2],h[3],h[4],.03,d*(HW+.012),.025,.8);box('#c9d4dc',(h[0]+h[2])/2,(h[1]+h[3])/2,z,h[2]-h[0],h[3]-h[1],.012,.003,.8)}
  for(const x of[-DX,DX]){ring(STEEL,x-DW/2,FL+.01,x+DW/2,3.2,.06,.04,d*(HW+.01),.03,.8);
    for(const e of[-1,1]){const hx=x+e*(DW/2+.13);tube('#f2c230',[[hx,1.45,d*(HW+.02)],[hx,1.5,d*(HW+.11)],[hx,2.75,d*(HW+.11)],[hx,2.8,d*(HW+.02)]],.022,.8)}
    for(const[y,w]of[[1.0,.8],[.68,.7]]){box(DARK,x,y,d*(HW-.04),w,.045,.26,.008,.2);for(const e of[-1,1])bar(DARK,[x+e*w/2,y,d*(HW-.14)],[x+e*.36,SB+.05,d*(HW-.2)],.016)}}
  /* boards */
  board2('SLEEPER CLASS  ·  शयनयान',-2.7,1.66,d,2.5,.2,'#f4f1e2','#1d3f86');
  board2('HYDERABAD ⇄ VISAKHAPATNAM',.9,3.07,d,3.4,.22,'#ffd21f','#17121a');
  for(const x of[-8.35,8.35])board2('S4',x,3.08,d,.6,.3,'#ffd21f','#17121a');
  board2('SCR  98213 / SL',5.6,1.55,d,1.9,.2,'#1d3f86','#ffffff');board2('72',-7.7,1.55,d,.5,.2,'#1d3f86','#ffffff');
}
function board2(t,x,y,d,w,h,bg,fg){const c=tex(1024,Math.round(1024*h/w),g=>{const H=Math.round(1024*h/w);g.fillStyle=bg;g.fillRect(0,0,1024,H);g.fillStyle=fg;let s=Math.round(H*.72);g.font=`bold ${s}px sans-serif`;while(g.measureText(t).width>990){s-=2;g.font=`bold ${s}px sans-serif`}g.textAlign='center';g.textBaseline='middle';g.fillText(t,512,H/2+2)});
  const o=M_(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:c}),0,x,y,d*(HW+.018));if(d<0)o.rotation.y=Math.PI}
function roof(){G=ROOFG;
  const out=arc(HW+.02,CANT,TOP),inn=arc(HW-.06,CANT,TOP-.09).reverse();along(ROOF,[...out,...inn],-H2,H2,.5);
  const cin=arc(HW-.07,CANT-.02,TOP-.12),cin2=arc(HW-.1,CANT-.04,TOP-.16).reverse();along(CREAM,[...cin,...cin2],-H2+.05,H2-.05,.05);
  for(let x=-H2+.5;x<H2;x+=1.18){tube(STEEL,arc(HW+.025,CANT,TOP+.004,20).map(([z,y])=>[x,y,z]),.012,.6)}
  for(let x=-8.4;x<=8.5;x+=2.1)for(const d of[-.55,.55]){cyl(ROOF,x,TOP-.05,d,.17,.09,'y',.5);ball('#8d939d',x,TOP,d,.2,.07,.2,.6)}
  for(const d of[-1,1])box(STEEL,0,CANT+.015,d*(HW+.015),BL,.035,.05,.008,.8);
  for(const x of[-H2+1.1,H2-1.1])box('#8d939d',x,TOP-.02,0,1.1,.16,1.4,.06,.5);
}
function endWall(d){G=BODY;const x=d*(H2-.03),out=arc(HW,CANT,TOP);
  const s=new T.Shape();s.moveTo(-HW,SB+.05);s.lineTo(HW,SB+.05);s.lineTo(HW,CANT);out.forEach(([z,y])=>s.lineTo(z,y));s.lineTo(-HW,SB+.05);
  s.holes.push(rr(new T.Path(),-.45,FL+.02,.45,3.2,.08));const g=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false});g.translate(0,0,-.03);g.rotateY(Math.PI/2);M_(g,NAVY,.4,x,0,0);
  /* vestibule: rubber bellows folds around the gangway */
  for(let k=0;k<4;k++){const g2=ring(k%2?'#2c2b33':RUB,-.52-(k%2)*.02,FL,.52+(k%2)*.02,3.28+(k%2)*.02,.12,.1,0,.07,.1);g2.rotation.y=Math.PI/2;g2.position.x=d*(H2+.04+k*.075)}
  box(STEEL,d*(H2+.17),FL-.04,0,.42,.05,1.0,.008,.7);
  for(const z of[-.98,.98]){cyl(DARK,d*(H2+.17),1.1,z,.11,.34,'x',.3);cyl(STEEL,d*(H2+.4),1.1,z,.075,.14,'x',.8);cyl(DARK,d*(H2+.5),1.1,z,.23,.06,'x',.4);cyl('#f2c230',d*(H2+.535),1.1,z,.07,.01,'x',.3)}
  box(DARK,d*(H2+.25),1.02,0,.5,.16,.14,.03,.2);const hk=new T.TorusGeometry(.11,.04,8,14,4.4);M_(hk,DARK,.3,d*(H2+.53),1.02,0);box(NAVY,d*(H2-.04),SB+.04,0,.12,.22,2.9,.02,.3);
  for(const z of[-.75,.75]){tube('#c8362e',[[d*H2,1.1,z*.45],[d*(H2+.3),.82,z*.5],[d*(H2+.36),.95,z*.55]],.035,.4)}
  for(const z of[.95,1.3])bar(STEEL,[d*(H2+.05),1.35,z*d],[d*(H2+.05),3.6,z*d],.02,.8);for(let y=1.55;y<3.6;y+=.3)bar(STEEL,[d*(H2+.05),y,.95*d],[d*(H2+.05),y,1.3*d],.016,.8);
  for(const z of[-1,1])for(const e of[0,.0])bar('#f2c230',[d*(H2+.06),1.6,z*.66],[d*(H2+.06),2.8,z*.66],.02,.8);
  lamp('tail',d*(H2+.04),2.35,-1.25*d,.09);ring(STEEL,-1.36,2.55,-.8,3.0,.06,.02,0,.02,.6).geometry.translate(0,0,0);G.children.at(-1).rotation.y=Math.PI/2;G.children.at(-1).position.x=d*(H2+.012);
}
function doors(){for(const d of[-1,1])for(const x of[-DX,DX]){const grp=d>0?NEAR:FAR;G=grp;Parts=COACH_D;const e=x<0?1:-1,hx=x-e*DW/2,z=d*(HW-.07);
  part(hx,FL,z,{ry:d*e*1.75},()=>{sheet(NAVY,x-DW/2+.01,x+DW/2-.01,FL+.02,3.18,[[x-.24,2.2,x+.24,2.82,.1]],z,.05,.45);
    for(const s of[-1,1]){ring(STEEL,x-.24,2.2,x+.24,2.82,.1,.03,z+s*.03,.012,.8);box(STEEL,x+e*.27,2.0,z+s*.045,.14,.035,.035,.012,1)}
    pane(x,2.51,z,.46,.6,.008);for(const k of[-.12,.12])bar(STEEL,[x+k,2.2,z+d*.02],[x+k,2.82,z+d*.02],.008,1)})}}

/* ---------- ICF bogie ---------- */
function helix(x,y0,y1,z,r,turns,w){const p=[];const n=turns*10;for(let i=0;i<=n;i++){const a=i/10*Math.PI*2;p.push([x+Math.cos(a)*r,y0+(y1-y0)*i/n,z+Math.sin(a)*r])}const c=new T.CatmullRomCurve3(p.map(a=>V(...a)));M_(new T.TubeGeometry(c,n*3,w,6),'#e3b21e',.7)}
function railWheel(x,z){const g=new T.Group(),r=.457,s=Math.sign(z);g.position.set(x,r,z);G.add(g);Wh.push({g,r});
  cyl('#6d7280',0,0,0,r,.12,'z',.7,g);cyl('#565b66',0,0,-s*.075,r+.035,.035,'z',.5,g);cyl('#3b3f49',0,0,s*.063,r*.8,.012,'z',.3,g);cyl('#7b808c',0,0,s*.075,r*.36,.04,'z',.7,g);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;cyl('#2a2d35',Math.cos(a)*r*.57,Math.sin(a)*r*.57,s*.07,.045,.02,'z',.2,g)}}
function bogie(cx){G=BODY;
  for(const ax of[-1.45,1.45]){const x=cx+ax;cyl('#555a66',x,.457,0,.075,2.2,'z',.6);
    for(const d of[-1,1]){railWheel(x,d*.86);
      box(DARK,x,.457,d*1.09,.26,.26,.17,.05,.3);cyl(STEEL,x,.457,d*1.19,.1,.05,'z',.8);for(let i=0;i<4;i++){const a=i*1.571+.785;cyl(DARK,x+Math.cos(a)*.065,.457+Math.sin(a)*.065,d*1.22,.014,.015,'z',.3)}
      box(DARK,x,.36,d*1.09,.68,.06,.15,.015,.2);
      for(const e of[-.25,.25]){helix(x+e,.39,.74,d*1.09,.075,4,.022);cyl(STEEL,x+e,.56,d*1.09,.025,.36,'y',.8)}
      for(const e of[-.53,.53]){box('#34323c',x+e*.99,.5,d*.86,.09,.3,.13,.03,.2);bar(DARK,[x+e,.6,d*.86],[x+e*.8,.86,d*.95],.02)}}}
  for(const d of[-1,1]){const z=d*1.09;shell(DARK,[[cx-2.0,.74],[cx-.9,.74,.1],[cx-.62,.56,.1],[cx+.62,.56,.1],[cx+.9,.74,.1],[cx+2.0,.74],[cx+2.0,.93],[cx+1.0,.95,.1],[cx+.6,.8,.1],[cx-.6,.8,.1],[cx-1.0,.95,.1],[cx-2.0,.93]],.13,{bev:.02,z,gl:.3});
    for(const e of[-.26,.26]){helix(cx+e,.56,.93,d*1.2,.12,4,.03);cyl(STEEL,cx+e,.74,d*1.2,.035,.34,'y',.6)}
    box('#34323c',cx,.51,d*1.2,.9,.06,.26,.015,.3);for(const e of[-.55,.55])bar(STEEL,[cx+e,.51,d*1.22],[cx+e*.75,.88,d*1.1],.022,.7)}
  box('#34323c',cx,.9,0,.6,.18,2.3,.05,.3);cyl(DARK,cx,1.05,0,.28,.14,'y',.3);for(const e of[-2,2])box(DARK,cx+e,.84,0,.1,.16,2.18,.02,.2);
}
function under(){G=BODY;box(DARK,0,SB-.09,0,BL-.2,.14,2.4,.02,.15);
  for(const d of[-1,1])box('#34323c',0,SB-.11,d*1.28,BL-.4,.17,.09,.012,.2);
  for(const[x,w]of[[-3.6,1.5],[-1.9,1.5],[2.2,1.2]])for(const d of[-1,1]){box('#3e3c47',x,.74,d*1.12,w,.5,.55,.05,.3);for(let i=0;i<3;i++)box(STEEL,x-w/3+i*w/3,.74,d*1.402,.04,.3,.012,.003,.8);for(const e of[-w/3,w/3])bar(DARK,[x+e,.95,d*1.12],[x+e,1.1,d*1.12],.025)}
  for(const d of[-1,1]){cyl('#566078',.45,.72,d*.82,.32,1.9,'x',.6);for(const e of[-.7,.7]){const t=new T.TorusGeometry(.33,.025,6,24);t.rotateY(Math.PI/2);M_(t,DARK,.3,.45+e,.72,d*.82)}}
  cyl('#44424d',4.1,.74,.5,.24,.8,'x',.5);cyl('#44424d',4.1,.74,-.5,.24,.8,'x',.5);
  for(const d of[-.3,.3])tube('#b8423a',[[-H2,1.0,d],[-9.3,1.02,d],[-5,.98,d],[0,1.02,d],[5,.98,d],[9.3,1.02,d],[H2,1.0,d]],.028,.4)}
function track(){G=BODY;for(const z of[-.838,.838]){box('#8d93a0',0,-.03,z,BL+7,.06,.075,.012,.8);box('#5e626c',0,-.1,z,BL+7,.09,.04,.006,.3);box('#5e626c',0,-.155,z,BL+7,.03,.15,.006,.3)}
  for(let x=-H2-3.4;x<H2+3.4;x+=.62)box('#8a847a',x,-.21,0,.27,.09,2.75,.02,.05)}

/* ---------- interior ---------- */
function cushion(x,y,z,w,h,l,c=REX){box(c,x,y,z,w,h,l,.04,.25);}
function chain(a,b){bar(STEEL,a,b,.012,1)}
function fan(x,z){const y=3.42;for(const k of[0,.07]){const t=new T.TorusGeometry(.19,.008,5,24);t.rotateX(Math.PI/2);M_(t,STEEL,1,x,y-k,z)}
  for(let i=0;i<8;i++){const a=i*Math.PI/4;bar(STEEL,[x,y-.08,z],[x+Math.cos(a)*.19,y-.07,z+Math.sin(a)*.19],.006,1);bar(STEEL,[x+Math.cos(a)*.19,y-.07,z+Math.sin(a)*.19],[x+Math.cos(a)*.19,y,z+Math.sin(a)*.19],.006,1)}
  for(let i=0;i<3;i++){const b=box('#8c97a8',x+Math.cos(i*2.09)*.08,y-.035,z+Math.sin(i*2.09)*.08,.15,.012,.07,.004,.6);b.rotation.y=-i*2.09}cyl(DARK,x,y-.04,z,.04,.07,'y',.3);cyl(STEEL,x,y+.09,z,.015,.2,'y',.8)}
function interior(){G=INNER;Parts=COACH_B;
  box('#8f8a80',0,FL-.04,0,BL-.1,.08,3.07,.01,.05);for(let x=-8;x<8.2;x+=.45)box('#7f7a72',x,FL+.002,.64,.012,.004,.5,.001,0);
  for(let i=0;i<=9;i++){const x=B0+i*BAY;
    /* partition with rounded top corner beside the aisle */
    shell(LAM,[[x-.025,FL],[x+.025,FL],[x+.025,3.44,.01],[x-.025,3.44,.01]],1.9,{bev:.008,z:-.58,gl:.15});bar(STEEL,[x,FL,.39],[x,3.44,.39],.02,.9);
    for(const s of[-1,1]){if((i===0&&s<0)||(i===9&&s>0))continue;const bx=x+s*.32;
      /* lower, middle (folds), upper */
      cushion(bx,FL+.4,-.57,.58,.13,1.88);box(DARK,bx,FL+.31,-.57,.56,.05,1.86,.01,.2);for(const z of[-1.35,.22])bar(STEEL,[bx+s*.2,FL,z],[bx+s*.2,FL+.3,z],.022,.8);
      const hy=2.36,hx=x+s*.085;
      part(hx,hy,0,{rz:s*Math.PI/2},()=>{cushion(hx,hy-.29,-.57,.09,.56,1.86);box(STEEL,hx,hy-.57,-.57,.1,.025,1.86,.006,.8)});
      part(hx,hy,.36,{},()=>{});
      cushion(bx,2.99,-.57,.58,.11,1.88);box(STEEL,bx+s*.29,3.0,-.57,.022,.08,1.86,.005,.8);
      for(const z of[.3,-1.42]){chain([bx+s*.27,3.02,z],[bx+s*.27,3.44,z])}
      cushion(x+s*.2,3.09,-1.3,.28,.09,.36,'#f4f1e6')}
    /* ladder to the upper berth */
    if(i%2===1){for(const e of[-.17,.17])bar(STEEL,[x+e,1.55,.45],[x+e,3.0,.45],.016,1);for(let y=1.75;y<3;y+=.32)bar(STEEL,[x-.17,y,.45],[x+.17,y,.45],.015,1)}
  }
  for(let i=0;i<9;i++){const a=B0+i*BAY,m=a+BAY/2;
    /* side lower (two seats by day) and side upper */
    for(const s of[-1,1]){cushion(m+s*.45,FL+.4,1.21,.88,.13,.6);cushion(m+s*.86,FL+.78,1.21,.1,.62,.6)}
    box(DARK,m,FL+.31,1.21,1.76,.05,.58,.01,.2);
    cushion(m,2.99,1.21,1.74,.11,.6);box(STEEL,m,3.0,.9,1.74,.08,.022,.005,.8);for(const s of[-.8,.8])chain([m+s,3.02,.93],[m+s,3.42,.93]);
    /* window table, shelf, luggage */
    box('#8a5a34',m,2.0,-1.38,.34,.035,.32,.012,.3);bar(STEEL,[m,1.95,-1.3],[m,1.8,-1.5],.012,1);
    for(const[z,c,w]of[[-1.1,'#8a2f3a',.62],[-.4,'#2f6b4f',.5]])box(c,m-.35,FL+.14,z,w*.7,.26,w,.06,.2);if(i%2)box('#c9772e',m+.3,FL+.13,1.2,.5,.24,.4,.06,.2);
    fan(a+.55,-.55);fan(a+1.25,-.55);
    box('#fffbe8',m,3.52,.66,.9,.035,.09,.012,.9);box(STEEL,m,3.545,.66,.96,.02,.12,.005,.8);
    box('#f4f1e6',a+.06,2.6,-1.48,.03,.2,.14,.008,.3);
  }
  /* inside window surrounds */
  for(const d of[-1,1]){G=d>0?NEAR:FAR;sheet(LAM,B0-.02,B0+9*BAY+.02,FL,3.42,windowsX().map(([a,b])=>[a,WB,b,WT,.09]),d*(HW-.1),.012,.1)}G=INNER;
  /* ends: toilets, basin, extinguisher */
  for(const e of[-1,1]){const x0=e*9.05,x1=e*10.05;
    for(const d of[-1,1]){const zc=d*1.02;box(LAM,e*10.07,2.37,d*1.05,.05,2.1,1.0,.008,.15);box(LAM,e*10.33,2.37,d*.55,.52,2.1,.045,.008,.15);
      box('#b7c2cc',e*10.4,2.3,d*.522,.46,1.75,.012,.004,.5);box(STEEL,e*10.55,2.3,d*.505,.03,.14,.03,.008,1);
      cyl('#f4f6f8',e*10.38,FL+.24,d*1.18,.17,.42,'y',.8);cyl('#cfd6de',e*10.38,FL+.47,d*1.18,.2,.05,'y',.8);box('#f4f6f8',e*10.45,FL+.66,d*1.4,.34,.42,.12,.05,.8);
      board2in(d>0?'TOILET':'शौचालय',e*10.38,3.12,d*.515,d)}
    box(STEEL,e*9.0,2.1,-1.28,.34,.1,.38,.05,.9);cyl(STEEL,e*9.0,1.7,-1.28,.04,.7,'y',.8);box('#cfe6f2',e*9.0,2.75,-1.49,.4,.55,.02,.005,1);bar(STEEL,[e*9,2.18,-1.42],[e*9,2.34,-1.3],.016,1);
    cyl('#c8201c',e*8.3,1.62,.5,.075,.42,'y',.6);cyl(DARK,e*8.3,1.86,.5,.03,.07,'y',.3);
  }
}
function board2in(t,x,y,z,d){const c=tex(256,80,g=>{g.fillStyle='#1d3f86';g.fillRect(0,0,256,80);g.fillStyle='#fff';g.font='bold 44px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,42)});const o=M_(new T.PlaneGeometry(.4,.125),new T.MeshBasicMaterial({map:c}),0,x,y,z);if(d>0)o.rotation.y=Math.PI}
function seatPeople(){
  const a=i=>B0+i*BAY;
  rider(a(0)+.45,1.78,-.5,{look:0});rider(a(1)-.36,1.78,-.8,{look:2});rider(a(2)+.45,1.78,-.35,{look:4});
  rider(a(3)+1.35,1.78,1.21,{look:3});rider(a(4)+.45,3.05,-.6,{look:1,s:.55});rider(a(5)+.45,1.78,-.6,{look:2});
  rider(a(6)+1.0,3.05,1.21,{look:0,s:.55});rider(a(7)-.36,1.78,-.5,{look:4});rider(a(8)+.45,1.78,-.7,{look:1});
  rider(a(5)-.2,FL,.64,{look:3,sit:0,s:1.0,h:0});
}
function buildCoach(){const DOORS=on('Doors ▲','Doors ▼'),BERTHS=on('Night berths','Day seats');COACH_D=DOORS;COACH_B=BERTHS;Parts=DOORS;
  sideWall(1,NEAR);sideWall(-1,FAR);roof();endWall(1);endWall(-1);doors();bogie(-7.39);bogie(7.39);under();track();interior();seatPeople();RC.glow(B0,B0+9*BAY,WB,WT,HW)}
VEH['Sleeper coach']={build:buildCoach,len:22,wid:4,floor:-.27,start:'Full',views:{
 'Full':{t:[0,1.9,0],y:.62,p:.2,w:22},'Side':{t:[0,1.9,0],y:0,p:.04,w:23},'End':{t:[10.6,2,0],y:Math.PI/2-.35,p:.1,w:5},'Bogie':{t:[7.4,.7,0],y:.35,p:.12,w:4.6},'Door':{t:[9.5,2.1,1.2],y:.42,p:.08,w:3.6},
 'Cutaway':{t:[0,2,0],y:0,p:.42,w:22,cut:1},'Berths':{t:[-4.5,2.2,0],y:.22,p:.2,w:5,cut:1},'Toilet end':{t:[9.6,2.1,0],y:-.45,p:.4,w:4,cut:1},'Inside':{inside:[-7.6,2.72,.66],look:Math.PI/2,range:[-8.4,8.4]}}};

/* Passenger auto: 2.635 long, 1.30 wide, 1.70 high, wheelbase 2.0. +x front, +z right */
function buildAuto(){
  const Y='#f7bd12',K='#24232b',GR='#1f8a4f',SEAT='#8a2f2a',ST='#cfd6de';
  G=BODY;
  /* floor pan, side sills, step */
  box('#34323b',-.08,.33,0,2.1,.07,1.1,.02,.2);
  for(let x=-.3;x<.55;x+=.09)box('#4b4954',x,.37,0,.03,.012,.98,.004,.2);
  for(const d of[-1,1]){box(Y,.12,.34,d*.6,.95,.12,.07,.03);box(ST,.12,.285,d*.62,.95,.035,.08,.012,.8)}
  /* rounded front apron */
  const xf=smooth([[.3,1.05],[.5,1.19],[.72,1.24],[.92,1.17],[1.06,1.04]]),hw=smooth([[.3,.2],[.5,.42],[.72,.54],[.92,.58],[1.06,.6]]),back=smooth([[.3,.82],[.5,.72],[.72,.68],[1.06,.72]]);
  const rows=range(.42,1.06,18).map(y=>range(-1,1,28).map(u=>{const z=u*hw(y),x=back(y)+(xf(y)-back(y))*Math.pow(1-Math.pow(Math.abs(u),2.6),.55);return[x,y,z]}));
  loft(Y,rows,.7);
  tube(ST,rows.at(-1),.018,.9);tube(K,rows[0],.022,.2);
  /* headlamp, indicators, horn grille, badge strip */
  lamp('head',1.255,.77,0,.095);for(const d of[-1,1]){lamp('ind',1.12,.9,d*.4,.05);lamp('head',1.17,.62,d*.2,.028)}
  for(let i=0;i<3;i++)box(K,1.245-i*.004,.55-i*.035,0,.012,.014,.22-i*.04,.004);
  sign('TS 09 UB 4132',1.262,.645,0,.34,.085,{bg:'#ffd21f',ry:Math.PI/2,px:256});
  /* front mudguard, fork and wheel */
  const guard=range(.35,2.75,14).map(a=>range(-1,1,8).map(u=>{const r=.285-.035*u*u;return[1.0+Math.cos(a)*r,.21+Math.sin(a)*r,u*.13]}));loft(Y,guard,.6);
  roadWheel(1.0,.001,.21,.11,{rim:ST,style:'steel',front:true});
  for(const d of[-1,1]){bar(ST,[1.0,.21,d*.085],[.94,.56,d*.1],.022,.9);bar(K,[1.0,.24,d*.1],[.95,.48,d*.12],.035,.3)}
  /* dashboard, handlebar, meter, levers */
  box(K,.84,.96,0,.14,.13,1.06,.03);cyl(ST,.79,1.04,0,.055,.03,'y',.9);cyl('#f4f6f8',.79,1.06,0,.045,.008,'y',.5);
  tube(K,[[.62,1.05,-.34],[.7,1.04,-.2],[.74,1.02,0],[.7,1.04,.2],[.62,1.05,.34]],.016,.4);bar(ST,[.74,1.02,0],[.88,.86,0],.025,.8);
  for(const d of[-1,1]){cyl('#111',.61,1.05,d*.37,.026,.11,'z',.1);tube(ST,[[.64,1.07,d*.28],[.69,1.09,d*.34],[.66,1.09,d*.41]],.007,1)}
  box('#c8201c',.78,.93,-.3,.02,.04,.06,.006,.6);box(K,.75,.62,.3,.2,.28,.22,.04);bar(ST,[.72,.36,.2],[.66,.5,.2],.014,.8);bar(ST,[.72,.36,-.2],[.66,.46,-.2],.014,.8);
  /* windscreen with frame and wiper */
  const top=[.86,1.6],bot=[1.03,1.07];
  for(const d of[-1,1]){bar(K,[bot[0],bot[1],d*.6],[top[0],top[1],d*.57],.03);mirror(d)}
  tube(K,[[bot[0],bot[1],-.6],[bot[0]+.015,bot[1],0],[bot[0],bot[1],.6]],.022);bar(K,[top[0],top[1],-.57],[top[0],top[1],.57],.03);
  pane((top[0]+bot[0])/2,(top[1]+bot[1])/2,0,.01,.56,1.15,Math.atan2(bot[0]-top[0],top[1]-bot[1]));
  bar(K,[1.045,1.1,.02],[.95,1.4,.2],.007);bar(K,[.97,1.3,.2],[.93,1.46,.2],.012);
  function mirror(d){tube(ST,[[.98,1.2,d*.6],[1.06,1.22,d*.68],[1.07,1.3,d*.71]],.01,1);box(K,1.07,1.36,d*.71,.04,.14,.1,.02);pane(1.045,1.36,d*.71,.006,.11,.075)}
  /* driver seat on its box */
  box(Y,.2,.5,0,.34,.3,.42,.05);box(SEAT,.22,.7,0,.36,.1,.46,.045,.25);
  /* partition with grab rail */
  box(Y,-.07,.72,0,.06,.74,1.14,.02);box(K,-.07,1.11,0,.08,.05,1.16,.015);
  for(const d of[-.56,.56])bar(ST,[-.07,1.1,d],[-.05,1.55,d],.018,.9);bar(ST,[-.05,1.33,-.56],[-.05,1.33,.56],.016,.9);
  box(K,-.11,.8,-.25,.02,.22,.34,.006);sign('METER',-.125,.98,.25,.24,.07,{ry:-Math.PI/2,px:256});
  /* passenger bench */
  box('#3a3944',-.82,.54,0,.5,.3,1.08,.03);box(SEAT,-.8,.74,0,.48,.13,1.08,.055,.25);
  const bk=box(SEAT,-1.04,1.07,0,.11,.52,1.08,.05,.25);bk.rotation.z=.08;
  for(let z=-.36;z<=.37;z+=.36){box('#6f231f',-.8,.808,z,.46,.01,.012,.003,.2);box('#6f231f',-.983,1.07,z,.012,.48,.012,.003,.2)}
  /* rear body: curved side panels around the wheels */
  for(const d of[-1,1]){
    const arch=[];for(let i=0;i<=24;i++){const a=Math.PI-i*Math.PI/24;arch.push([-1.0+Math.cos(a)*.27,.21+Math.sin(a)*.27,.001])}
    fender(K,-1.0,.21,.262,d*.652,{t:.042,w:.03,a0:.1,a1:Math.PI-.1});well(-1.0,.21,.268,d*.6,.12);
    shell(Y,[[-1.33,.34,.1],...arch,[-.62,.33],[-.42,.34],[-.42,.56,.05],[-.6,.72,.12],[-.92,.86,.1],[-1.08,.98,.08],[-1.3,1.0,.12]],.06,{bev:.022,z:d*.62});
    tube(GR,[[-1.3,.62,d*.66],[-.9,.64,d*.66],[-.6,.55,d*.66],[-.44,.46,d*.66]],.022,.6);
    tube(ST,[[-.62,.74,d*.63],[-.9,.99,d*.63],[-1.02,1.05,d*.63]],.016,.9)}
  G=NEAR;for(const d of[1]){bar(ST,[.62,.4,d*.6],[.66,1.05,d*.6],.018,.9);bar(ST,[-.07,.78,.6],[.66,.62,.6],.018,.9)}G=BODY;
  /* rear: parcel shelf, engine lid that opens, lamps, bumper */
  box(Y,-1.3,.9,0,.08,.2,1.24,.03);box(K,-1.17,.99,0,.24,.03,1.14,.01);box('#2b6fb0',-1.17,1.08,-.26,.2,.14,.34,.04,.3);
  box('#19181f',-1.27,.57,0,.02,.42,.82,.004,0);cyl('#7b808c',-1.2,.52,-.14,.13,.3,'z',.6);for(let i=0;i<5;i++)box('#9aa0aa',-1.2,.44+i*.045,-.14,.3,.012,.24,.004,.8);cyl('#c8423b',-1.2,.6,.22,.07,.34,'z',.5);
  on('Engine lid ▲','Engine lid ▼');
  part(-1.34,.8,0,{rz:-1.25},()=>{box(Y,-1.345,.57,0,.05,.46,.86,.02);for(let i=0;i<5;i++)box(K,-1.374,.45+i*.045,0,.008,.016,.5,.004);box(ST,-1.378,.72,0,.012,.025,.14,.004,1);sign('AUTO',-1.374,.68,0,.3,.06,{bg:'#1f8a4f',fg:'#fff',ry:-Math.PI/2,px:256})});
  for(const d of[-1,1]){box(K,-1.33,.66,d*.54,.06,.3,.14,.03);lamp('tail',-1.365,.72,d*.54,.02,.08,.09);lamp('ind',-1.365,.62,d*.54,.02,.06,.09);box('#c8201c',-1.362,.54,d*.54,.012,.035,.08,.004,.6)}
  box(K,-1.36,.36,0,.09,.09,1.3,.03);numberPlate('TS 09 UB 4132',-1.41,.36,0,-Math.PI/2,1);cyl(ST,-1.3,.28,.4,.035,.16,'x',1);
  for(const d of[-.6,.6]){roadWheel(-1.0,d,.21,.13,{rim:ST,style:'steel'});G=BODY;bar(K,[-1.0,.21,d*.6],[-.7,.3,d*.3],.035)}
  bar(K,[-1.0,.21,-.55],[-1.0,.21,.55],.03);
  /* canvas hood with rear window and side flaps */
  G=ROOFG;
  const th=smooth([[-1.34,1.6],[-1.15,1.71],[-.4,1.72],[.5,1.7],[.93,1.63]]);
  const hood=range(-1.3,.93,30).map(x=>range(0,Math.PI,24).map(a=>{const c=Math.cos(a),s=Math.sin(a);return[x,1.44+(th(x)-1.44)*Math.pow(s,.55),.65*Math.sign(c)*Math.pow(Math.abs(c),.45)]}));
  loft(K,hood,.25);
  for(const x of[-.9,-.05,.55])tube('#3a3944',range(0,Math.PI,20).map(a=>{const c=Math.cos(a);return[x,1.445+(th(x)-1.44)*Math.pow(Math.sin(a),.55),.655*Math.sign(c)*Math.pow(Math.abs(c),.45)]}),.008,.2);
  for(const d of[-1,1])tube(Y,[[-1.3,1.45,d*.655],[-.4,1.45,d*.657],[.91,1.45,d*.655]],.014,.5);
  /* back wall of the hood: three panels round a window */
  box(K,-1.31,1.12,0,.035,.26,1.28,.012);for(const d of[-.47,.47])box(K,-1.31,1.36,d,.035,.24,.34,.012);box(K,-1.31,1.52,0,.035,.1,1.28,.012);
  pane(-1.31,1.36,0,.008,.24,.6);ring(ST,-.3,1.25,.3,1.47,.05,.018,0,.02,.8).rotation.y=Math.PI/2;G.children.at(-1).position.x=-1.33;
  for(const d of[-1,1]){shell(K,[[-1.32,.98],[-1.08,.98],[-.98,1.2,.1],[-.93,1.46],[-1.32,1.46]],.035,{bev:.012,z:d*.64,gl:.2});cyl('#5a5866',-.3,1.41,d*.64,.035,.9,'x',.2);for(const x of[-.55,-.05])box(ST,x,1.41,d*.64,.04,.085,.085,.012,.8)}
  G=INNER;driver(.24,.74,0,{look:0,s:.62},.61,1.05,.34);rider(-.8,.8,.26,{look:2,s:.62});rider(-.8,.8,-.26,{look:4,s:.62});G=BODY;
}
VEH['Passenger auto']={build:buildAuto,len:2.9,wid:1.7,start:'Full',views:{
 'Full':{t:[0,.85,0],y:.75,p:.2,w:3.4},'Side':{t:[0,.85,0],y:0,p:.03,w:3.2},'Front':{t:[.6,.9,0],y:Math.PI/2,p:.08,w:2},'Back':{t:[-.6,.9,0],y:-Math.PI/2+.25,p:.15,w:2},
 'Seats':{t:[-.4,.9,0],y:.1,p:.3,w:2.2,cut:1},'Wheel':{t:[1,.35,0],y:.6,p:.15,w:1},'Inside':{inside:[-.62,1.36,0],look:Math.PI/2}}};

/* City bus: 11.4 long, 2.6 wide, 3.16 high, wheelbase 5.8. +x front, +z right (driver), doors on the left */
function buildBus(){
  const RED_='#c3272b',CRM='#ffe9a8',DK='#23222a',ST='#c9d1da',SEAT_='#2f62a8',FLR=1.02,HW=1.3,X0=-5.55,X1=5.35,fx=3.45,rx=-2.35,r=.5;
  const doors=[[3.98,5.0],[-.75,.35]];
  const skin=(d,G0)=>{G=G0;const z=d*(HW-.035),isDoor=d<0;
    const cuts=isDoor?doors:[];
    /* lower panel with wheel arches, broken at the doors */
    let segs=[[X0,X1]];for(const[a,b]of cuts)segs=segs.flatMap(([p,q])=>a>p&&b<q?[[p,a],[b,q]]:[[p,q]]);
    for(const[a,b]of segs){const s=new T.Shape();s.moveTo(a,.48);for(const w of[rx,fx])if(w-.62<b&&w+.62>a){s.lineTo(w-.6,.48);s.absarc(w,.5,.6,Math.PI,0,true);s.lineTo(w+.6,.48)}
      s.lineTo(b,.48);s.lineTo(b,1.55);s.lineTo(a,1.55);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false,curveSegments:14});g.translate(0,0,-.035);M_(g,RED_,.6,0,0,z);
      box(CRM,(a+b)/2,1.34,d*(HW+.004),b-a-.02,.2,.012,.003,.6);box(ST,(a+b)/2,1.56,d*(HW+.008),b-a,.035,.016,.006,.9)}
    /* window band with real openings */
    const wins=[];for(let x=-5.3;x<4.9;x+=1.02){const a=x,b=x+.9;if(!cuts.some(([p,q])=>a<q+.06&&b>p-.06))wins.push([a,1.68,b,2.5,.1])}
    let up=[[X0,X1]];for(const[a,b]of cuts)up=up.flatMap(([p,q])=>a>p&&b<q?[[p,a],[b,q]]:[[p,q]]);
    for(const[a,b]of up){const here=wins.filter(w=>w[0]>a&&w[2]<b);sheet(CRM,a,b,1.55,2.82,here,z,.07,.5);
      for(const[x0,y0,x1,y1]of here){ring(DK,x0,y0,x1,y1,.1,.025,d*(HW+.006),.012,.2);pane((x0+x1)/2,(y0+y1)/2,d*(HW-.04),x1-x0,y1-y0,.008);
        box(ST,(x0+x1)/2,2.24,d*(HW-.015),x1-x0,.028,.02,.006,.9);box(ST,(x0+x1)/2,1.9,d*(HW-.02),.03,.42,.015,.004,.9)}}
    box(RED_,(X0+X1)/2,2.72,d*(HW+.006),X1-X0,.17,.012,.004,.6);
    sign('STICKMAN CITY TRANSPORT',1.0,1.1,d*(HW+.012),2.7,.2,{bg:RED_,fg:'#fff',ry:d>0?0:Math.PI});
    for(const w of[rx,fx]){fender(DK,w,.5,.58,d*(HW+.004),{t:.07,w:.02});well(w,.5,.6,d*(HW-.07),.34)}
    for(const x of[X0+.15,1.9,X1-.15])lamp('ind',x,.95,d*(HW+.012),.11,.05,.02);
    box(DK,.55,.46,d*(HW-.06),4.5,.08,.06,.02,.2)};
  skin(1,NEAR);skin(-1,FAR);
  /* rounded nose and tail */
  const cap=(x,dir,c,y0,y1,bulge,G0=BODY)=>{G=G0;const rows=range(y0,y1,8).map(y=>range(-1,1,24).map(u=>[x+dir*bulge*Math.pow(1-Math.pow(Math.abs(u),4),.5),y,u*HW]));loft(c,rows,.6)};
  for(const[x,dir]of[[X1,1],[X0,-1]]){cap(x,dir,RED_,.48,1.55,.25);cap(x,dir,CRM,2.62,2.82,.22);
    G=BODY;for(const d of[-1,1])box(CRM,x+dir*.02,2.1,d*(HW-.07),.12,1.12,.14,.05,.5);
    box(DK,x+dir*.27,.56,0,.16,.2,2.5,.06,.2);numberPlate('TS 09 Z 7025',x+dir*.36,.58,0,dir*Math.PI/2,1)}
  /* windscreen: two panes, frame, wipers */
  G=BODY;for(const d of[-1,1]){pane(X1+.14,2.09,d*.58,.012,1.04,1.12);const fr=range(0,1,1);
    tube(DK,[[X1+.16,1.56,d*.02],[X1+.16,1.56,d*1.15],[X1+.1,2.62,d*1.15],[X1+.16,2.62,d*.02],[X1+.16,1.56,d*.02]],.026,.2);
    bar(DK,[X1+.2,1.58,d*.5],[X1+.19,2.05,d*.85],.012);bar(DK,[X1+.19,1.82,d*.73],[X1+.18,2.24,d*.95],.018);
    bar(DK,[X1,2.55,d*1.28],[X1+.45,2.45,d*1.5],.02);box(DK,X1+.47,2.24,d*1.52,.09,.42,.2,.05,.3);pane(X1+.418,2.24,d*1.52,.008,.34,.15);
    lamp('head',X1+.245,1.06,d*.88,.11);lamp('head',X1+.265,1.06,d*.62,.07);lamp('ind',X1+.21,1.06,d*1.12,.065);
    lamp('tail',X0-.235,1.12,d*.95,.02,.2,.16);lamp('ind',X0-.235,.9,d*.95,.02,.12,.16);box('#f4f6f8',X0-.235,1.3,d*.95,.015,.07,.14,.004,.8)}
  for(let i=0;i<5;i++)box(DK,X1+.262,.88+i*.06,0,.012,.022,.8,.005);
  sign('49M  SECUNDERABAD - KOTI',X1+.245,2.72,0,1.9,.19,{bg:'#10101a',fg:'#ffb12e',ry:Math.PI/2});
  sign('49M',X0-.25,2.72,0,.55,.2,{bg:'#10101a',fg:'#ffb12e',ry:-Math.PI/2,px:256});
  /* rear window and emergency door lines */
  pane(X0-.04,2.1,0,.012,.95,2.36);tube(DK,[[X0-.07,1.62,-1.18],[X0-.07,1.62,1.18],[X0-.07,2.58,1.18],[X0-.07,2.58,-1.18],[X0-.07,1.62,-1.18]],.025,.2);
  for(const z of[-.6,0,.6])bar(ST,[X0-.09,1.62,z],[X0-.09,2.58,z],.012,.9);
  for(let i=0;i<6;i++)box(DK,X0-.262,.82+i*.055,0,.012,.02,1.0,.004);
  for(const z of[.48,.82])bar(ST,[X0-.3,.75,z],[X0-.14,2.95,z],.022,.9);for(let y=.9;y<2.9;y+=.24)bar(ST,[X0-.27,y,.48],[X0-.27,y,.82],.014,.9);
  /* roof with vents and carrier rails */
  G=ROOFG;const roofPts=(w,h)=>range(0,Math.PI,24).map(a=>{const c=Math.cos(a),s=Math.sin(a);return[x=>0,w*Math.sign(c)*Math.pow(Math.abs(c),.55),2.82+h*Math.pow(s,.7)]});
  const rrows=range(X0-.18,X1+.18,40).map(x=>{const e=Math.max(0,(Math.abs(x-(X0+X1)/2)-(X1-X0)/2+.25)/.43),k=Math.sqrt(Math.max(.05,1-e*e));return roofPts(HW*(1-.04*(1-k)),.34*k).map(([,z,y])=>[x,y,z])});
  loft(CRM,rrows,.5);for(const x of[-3.6,-.2,3.0]){box(ST,x,3.18,0,.7,.07,.6,.03,.6);box(DK,x,3.225,0,.5,.02,.4,.008,.3)}
  for(const d of[-1,1]){tube(ST,[[-4.8,3.16,d*.8],[4.6,3.16,d*.8]],.022,.8);for(let x=-4.8;x<=4.7;x+=1.175)bar(ST,[x,3.04,d*.8],[x,3.16,d*.8],.018,.8)}
  /* floor, step wells, wheel boxes */
  G=INNER;box('#6e6a72',-.1,FLR-.04,.32,X1-X0-.2,.08,1.9,.01,.15);
  for(const[a,b]of[[X0+.1,-.78],[.38,3.95]])box('#6e6a72',(a+b)/2,FLR-.04,-.95,b-a,.08,.66,.01,.15);
  for(const[a,b]of doors){const m=(a+b)/2,w=b-a;box(ST,m,.72,-.98,w,.05,.3,.01,.7);box(ST,m,.44,-1.2,w,.05,.3,.01,.7);box('#f7bd12',m,.75,-1.11,w,.02,.04,.004,.4);box('#f7bd12',m,.47,-1.33,w,.02,.04,.004,.4);box(DK,m,.6,-.83,w,.3,.04,.01,.1);
    for(const x of[a+.05,b-.05])tube(ST,[[x,.7,-1.12],[x,1.5,-1.15],[x,2.2,-1.2]],.022,.9)}
  for(const w of[rx,fx])for(const d of[-1,1]){if(w===fx&&d<0)continue;box('#55525c',w,1.13,d*.95,1.25,.22,.56,.1,.2)}
  /* passenger seats: two on each side of the aisle */
  const bench=(x,z,c=SEAT_)=>{box(c,x,1.5,z,.4,.1,.8,.045,.2);const b=box(c,x-.22,1.84,z,.09,.58,.8,.04,.2);b.rotation.z=.08;for(const e of[-.2,.2]){const k=box('#24508c',x-.17,1.86,z+e,.015,.36,.3,.005,.2);k.rotation.z=.08}
    box('#44414c',x,1.25,z,.08,.44,.6,.02,.2);tube(ST,[[x-.27,2.05,z-.38],[x-.3,2.2,z-.3],[x-.3,2.2,z+.3],[x-.27,2.05,z+.38]],.016,.9)};
  for(let x=-4.0;x<=3.0;x+=.84){bench(x,.82);if(x<-1.1||x>.75)bench(x,-.82,x>1.5?'#8a2f6a':SEAT_)}
  bench(-4.84,.82);bench(-4.84,-.82);box(SEAT_,-5.2,1.55,0,.45,.1,.84,.045,.2);box(SEAT_,-5.42,1.9,0,.1,.6,2.4,.04,.2);
  for(const d of[-.42,.42]){tube(ST,[[-4.8,2.72,d],[3.9,2.72,d]],.022,.9);for(let x=-4.2;x<4;x+=1.68)bar(ST,[x,FLR,d],[x,2.82,d],.022,.9);
    for(let x=-4.5;x<3.8;x+=.52){bar(DK,[x,2.72,d],[x,2.58,d],.008);const t=new T.TorusGeometry(.055,.012,8,16);M_(t,'#f7bd12',.5,x,2.52,d)}}
  sign('LADIES ONLY',2.4,2.68,-1.22,1.0,.14,{bg:'#8a2f6a',fg:'#fff'});for(const x of[-3,0,3])box('#fff7d8',x,2.86,0,.9,.03,.14,.01,1);
  box('#c8201c',1.0,2.68,1.22,.3,.16,.05,.02,.6);cyl('#c8201c',4.95,1.4,.15,.08,.4,'y',.6);box('#f4f6f8',4.3,2.7,1.22,.3,.2,.06,.02,.6);box('#c8201c',4.3,2.7,1.185,.05,.14,.01,.002,.4);box('#c8201c',4.3,2.7,1.185,.14,.05,.012,.002,.4);
  /* driver's cab */
  box('#55525c',4.2,1.2,.78,.45,.34,.5,.05,.2);box(DK,4.2,1.44,.78,.48,.13,.52,.05,.2);const bk=box(DK,3.94,1.82,.78,.12,.68,.5,.05,.2);bk.rotation.z=.1;
  shell(DK,[[4.95,1.3],[5.3,1.3],[5.32,1.62,.12],[5.02,1.7,.1],[4.88,1.55]],1.1,{z:.68,bev:.05,gl:.3});
  for(const z of[.62,.78,.94]){cyl('#f4f6f8',4.93,1.6,z,.06,.02,'x',.6);bar('#e8453c',[4.915,1.6,z],[4.915,1.635,z+.028],.005)}
  const sw=new T.TorusGeometry(.25,.028,10,32);sw.rotateX(Math.PI/2);sw.rotateZ(-.45);M_(sw,DK,.3,4.7,1.7,.78);for(const a of[0,2.1,4.2])bar(DK,[4.7,1.7,.78],[4.7+Math.cos(a)*.22,1.7+Math.cos(a)*.106,.78+Math.sin(a)*.23],.018,.3);bar(DK,[4.72,1.66,.78],[5.02,1.2,.78],.04,.3);
  bar(ST,[4.55,1.06,.35],[4.62,1.55,.3],.022,.9);ball(DK,4.63,1.6,.29,.05,.055,.05,.5);for(const z of[.62,.78,.95]){const p=box(DK,5.05,1.1,z,.04,.2,.09,.01,.2);p.rotation.z=-.5}
  box('#19181f',4.55,1.05,0,1.0,.05,.62,.01,.1);box('#8b909b',4.55,1.2,0,.7,.22,.36,.05,.6);for(let i=0;i<5;i++)cyl(ST,4.3+i*.12,1.34,0,.045,.05,'y',1);tube('#111',[[4.3,1.36,.1],[4.6,1.42,.16],[4.9,1.28,.12]],.035,.2);
  on('Engine cover ▲','Engine cover ▼');part(3.98,1.42,0,{rz:1.15},()=>{box('#55525c',4.52,1.45,0,1.08,.09,.7,.04,.3);for(const d of[-.34,.34])box('#55525c',4.52,1.24,d,1.08,.4,.04,.015,.3);box(DK,5.02,1.45,0,.04,.1,.2,.01,.2)});
  for(const y of[1.55,2.05])bar(ST,[3.72,y,.35],[3.72,y,1.2],.018,.9);bar(ST,[3.72,FLR,.35],[3.72,2.82,.35],.022,.9);
  /* wheels: single in front, twin at the back */
  for(const d of[-1,1]){roadWheel(fx,d*1.1,r,.3,{rim:'#b9c0ca',style:'steel',tread:'rib',front:true});roadWheel(rx,d*1.14,r,.27,{rim:'#b9c0ca',style:'steel',tread:'rib'});roadWheel(rx,d*.85,r,.25,{rim:'#8b919b',style:'steel'})}
  G=BODY;for(const x of[fx,rx])bar('#3a3944',[x,r,-1.0],[x,r,1.0],.07);ball('#3a3944',rx,r,0,.22,.2,.2,.4);bar('#3a3944',[rx,r,0],[1.6,.7,0],.05);box('#19181f',-.3,.66,0,7.6,.2,.9,.03,.1);
  cyl(ST,.95,.62,.9,.24,1.0,'x',.8);cyl(DK,-4.6,.5,.75,.07,1.6,'x',.3);box('#19181f',-.9,.62,.9,.7,.36,.5,.04,.2);
  /* folding doors */
  G=BODY;on('Doors ▲','Doors ▼');for(const[a,b]of doors){const m=(a+b)/2;
    G=FAR;for(const e of[a,b])box(DK,e,1.61,-HW+.015,.034,2.22,.04,.01,.2);box(DK,m,2.73,-HW+.015,b-a+.03,.03,.04,.01,.2);
    for(const[h,x0,x1,ry]of[[a,a+.02,m-.01,-1.45],[b,m+.01,b-.02,1.45]]){G=FAR;part(h,1.5,-HW+.04,{ry},()=>{const z=-HW+.04,cx=(x0+x1)/2;
      sheet(RED_,x0,x1,.5,1.55,[],z,.04,.6);sheet(CRM,x0,x1,1.55,2.72,[[x0+.07,1.66,x1-.07,2.52,.08]],z,.04,.5);pane(cx,2.09,z,x1-x0-.14,.86,.008);ring(DK,x0+.07,1.66,x1-.07,2.52,.08,.018,z-.022,.008,.2);
      box(CRM,cx,1.34,z-.022,x1-x0-.02,.2,.008,.002,.5);box(ST,cx,1.56,z-.026,x1-x0,.032,.012,.004,.9);for(const e of[x0+.006,x1-.006])box(DK,e,1.61,z-.002,.014,2.2,.05,.004,.2);bar(ST,[cx,1.0,z+.05],[cx,2.2,z+.05],.016,.9);box(DK,cx,.53,z-.022,x1-x0,.05,.01,.002,.2)})}}
  G=INNER;rider(4.2,1.5,.78,{look:3,h:Math.PI/2,s:.8});rider(2.16,1.55,-1.0,{look:2,s:.8});rider(.48,1.55,.64,{look:0,s:.8});rider(-2.04,1.55,1.0,{look:4,s:.8});rider(-3.72,1.55,-.64,{look:1,s:.8});
  rider(-1.6,FLR,0,{look:1,sit:0,s:1,h:Math.PI/2});rider(1.9,FLR,-.1,{look:3,sit:0,s:.98,h:-Math.PI/2});G=BODY;
}
VEH['City bus']={build:buildBus,len:11.6,wid:2.8,start:'Full',views:{
 'Full':{t:[0,1.7,0],y:2.45,p:.18,w:13.5},'Side':{t:[0,1.7,0],y:Math.PI,p:.03,w:12.4},'Front':{t:[5.4,1.7,0],y:Math.PI/2,p:.08,w:4},'Back':{t:[-5.5,1.7,0],y:-Math.PI/2,p:.1,w:4},
 'Door':{t:[4.4,1.5,-1.3],y:2.75,p:.1,w:3},'Wheel':{t:[-2.35,.6,1.2],y:.45,p:.1,w:2.2},'Cutaway':{t:[0,1.6,0],y:0,p:.55,w:11.8,cut:1},'Driver':{t:[4.4,1.6,.5],y:-.35,p:.6,w:3,cut:1},
 'Inside':{inside:[-3.4,2.6,0],look:Math.PI/2,range:[-4.4,3.4]}}};

/* Hatchback: 3.86 long, 1.735 wide, 1.52 high, wheelbase 2.45. +x front, +z right (driver) */
function buildCar(){
  const C='#d8262f',L=3.86,W=1.735,h=L/2,r=.3,ar=.37,fx=1.225,rx=-1.225,TRIM='#25242c',ST='#cfd6de',SEAT='#4a4652',SEAT2='#c9824f';
  const topC=smooth([[-h,.98],[-1.87,1.08],[-1.72,1.3],[-1.5,1.44],[-1.15,1.505],[-.45,1.52],[.05,1.495],[.34,1.41],[.66,1.2],[.95,.99],[1.4,.92],[1.72,.83],[1.88,.74],[h,.66]]);
  const beltC=smooth([[-h,.93],[-1.6,1.01],[-.6,.96],[.4,.94],[.95,.93],[1.4,.855],[1.72,.77],[h,.62]]);
  const widC=smooth([[-h,.7],[-1.78,.8],[-1.4,.855],[rx,.8675],[0,.855],[fx,.8675],[1.55,.84],[1.8,.76],[h,.64]]);
  const floorC=smooth([[-h,.46],[-1.7,.34],[-1.3,.28],[1.4,.28],[1.75,.31],[h,.38]]);
  /* one half cross-section, from the floor middle up to the roof middle */
  const half=x=>{const w=widC(x),f=floorC(x),top=topC(x),be=Math.min(beltC(x),top-.02),gh=Math.max(0,top-be),rw=w*(.93-.19*Math.min(1,gh/.5));
    let low=0;for(const cx of[rx,fx]){const d=Math.abs(x-cx);if(d<ar)low=Math.max(low,Math.min(be-.09,r+Math.sqrt(ar*ar-d*d)))}
    const p=low>f+.06?[[0,f],[w*.6,f],[w*.66,low],[w*.995,low+.012]]:[[0,f],[w*.82,f],[w*.955,f+.035],[w*.985,f+.13]];
    const y3=p[3][1];p.push([w,y3+(be-y3)*.55],[w*.985,be-.07],[w*.95,be-.012],[w*.925,be+.015],[rw,Math.max(be+.025,top-.085)],[rw*.9,Math.max(be+.03,top-.022)],[rw*.55,top+.008],[0,top+.018]);return p};
  const K=4,NS=11*K;
  const ring_=x=>{const p=half(x),out=[];for(let i=0;i<11;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(11,i+2)],soft=i>=3&&i!==6&&i!==7;
    for(let j=0;j<K;j++){const t=j/K,t2=t*t,t3=t2*t;out.push([0,1].map(q=>{const m1=soft&&i!==3?(c[q]-a[q])/2:c[q]-b[q],m2=soft&&i!==5&&i!==6?(d[q]-b[q])/2:c[q]-b[q];return(2*t3-3*t2+1)*b[q]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*c[q]+(t3-t2)*m2}))}}out.push(p[11]);return out};
  /* cut lines: front door, back door, bonnet, hatch */
  const DF0=.98,DF1=-.14,DR1=-1.02,COWL=.97,HATCH=-1.32;
  const xs=range(-h,h,150);xs.push(DF0,DF1,DR1,COWL,HATCH,DF1-.04,DF1+.04,-1.42,.34,-1.76);xs.sort((a,b)=>a-b);
  const rows=xs.map(x=>{const q=ring_(x),full=q.concat(q.slice(1,-1).reverse().map(([z,y])=>[-z,y]));return full.map(([z,y])=>[x,y,z])});
  const M=rows[0].length,pos=rows.flat(2),bins={},add=(n,a,b,c,d)=>(bins[n]||(bins[n]=[])).push(a,b,d,b,c,d);
  for(let i=0;i<rows.length-1;i++){const x=(xs[i]+xs[i+1])/2,tall=topC(x)-beltC(x)>.14;
    for(let j=0;j<M;j++){const k=(j+1)%M,right=j<NS,hj=right?j:M-1-j,seg=Math.floor(hj/K),side=right?'R':'L';
      let who='body',mat='paint';
      if(seg<3)mat='trim';
      else if(seg===7&&tall&&x>-1.3&&x<.9){mat=Math.abs(x-DF1)<.045||(x>DR1-.04&&x<DR1+.04)?'trim':'glass'}
      else if(seg>=8&&x>.34&&x<.95)mat='glass';
      else if(seg>=8&&x>-1.76&&x<-1.42)mat='glass';
      if(seg>=3&&seg<=7&&x<DF0&&x>DR1){who=(x>DF1?'door1':'door2')+side}
      else if(seg>=7&&x>COWL&&x<1.86)who='bonnet';
      else if(seg>=(x<-1.6?5:8)&&x<HATCH)who='hatch';
      add(who+'|'+mat,i*M+j,(i+1)*M+j,(i+1)*M+k,i*M+k)}}
  const whole=new T.BufferGeometry();whole.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  const all=()=>Object.values(bins).flat();whole.setIndex(all());whole.computeVertexNormals();
  if(whole.attributes.normal.getY(Math.floor(xs.length/2)*M+NS)<0){for(const q of Object.values(bins))for(let t=0;t<q.length;t+=3){const u=q[t+1];q[t+1]=q[t+2];q[t+2]=u}whole.setIndex(all());whole.computeVertexNormals()}
  const emit=who=>{for(const mat of['paint','trim','glass']){const ix=bins[who+'|'+mat];if(!ix)continue;const q=new T.BufferGeometry();q.setAttribute('position',whole.attributes.position);q.setAttribute('normal',whole.attributes.normal);q.setIndex(ix);
    M_(q.toNonIndexed(),mat==='paint'?C:mat==='trim'?TRIM:paint('#a9d4f2',1,.15),mat==='paint'?.8:.2)}};
  const edge=(x,j0,j1,sgn,out=.004,rad=.006,col='#2a0f14')=>{const q=ring_(x),p=[];for(let j=j0*K;j<=j1*K;j+=2)p.push([x,q[j][1],sgn*(q[j][0]+out)]);tube(col,p,rad,0)};
  G=BODY;emit('body');
  /* rounded nose and tail caps */
  for(const[x,dir,q]of[[h,1,rows.at(-1)],[-h,-1,rows[0]]]){const cy=q.reduce((a,v)=>a+v[1],0)/M,steps=[[1,0],[.96,.028],[.85,.05],[.55,.064],[0,.068]];
    loft(C,steps.map(([k,o])=>[...q,q[0]].map(v=>[x+dir*o,cy+(v[1]-cy)*k,v[2]*k])),.8)}
  for(const d of[-1,1]){
    for(const x of[DF0,DF1,DR1])edge(x,3,7,d);
    for(const cx of[rx,fx]){const band=(rad,out)=>range(0,Math.PI,48).map(a=>{const x=cx+Math.cos(a)*rad,y=r+Math.sin(a)*rad;return[x,Math.min(y,beltC(x)-.07+(rad-ar)),d*(widC(x)+out)]});
        loft(TRIM,[band(ar-.012,-.02),band(ar-.008,.014),band(ar+.058,.012),band(ar+.066,-.006)],.25);well(cx,r,ar-.004,d*(widC(cx)-.035),.22)}
    box(TRIM,0,.29,d*.835,1.68,.09,.06,.025,.2);
  }
  /* roof pillars frame the glass */
  for(const d of[-1,1])tube(C,range(HATCH,.96,30).map(x=>{const p=half(x);return[x,p[8][1],d*p[8][0]]}),.03,.8);
  /* face: grille, headlamps, fog lamps, bumper */
  box(TRIM,h+.055,.55,0,.04,.14,.62,.04);for(let i=0;i<4;i++)box(ST,h+.078,.5+i*.034,0,.006,.008,.54-Math.abs(i-1.5)*.04,.003,1);cyl(ST,h+.085,.55,0,.045,.012,'x',1);
  for(const d of[-1,1]){const eye=(y,z,x)=>[x,y,d*z];
    loft(paint('#eef6ff',1,.95),[[eye(.66,.33,h+.066),eye(.665,.47,h+.04),eye(.69,.58,h-.03)],[eye(.585,.36,h+.075),eye(.575,.5,h+.05),eye(.61,.6,h-.02)]],1);
    tube(ST,[eye(.665,.33,h+.07),eye(.67,.47,h+.045),eye(.695,.59,h-.025),eye(.61,.61,h-.015),eye(.568,.5,h+.055),eye(.58,.35,h+.08),eye(.665,.33,h+.07)],.011,1);
    lamp('head',h+.062,.625,d*.43,.05);lamp('ind',h+.04,.625,d*.54,.032);
    cyl(TRIM,h+.045,.4,d*.47,.065,.04,'x',.2);lamp('head',h+.07,.4,d*.47,.036);
    /* tail lamps */
    box('#8f0f16',-h-.045,.83,d*.6,.07,.27,.13,.04,.8);lamp('tail',-h-.085,.89,d*.6,.012,.09,.09);lamp('ind',-h-.085,.79,d*.6,.012,.055,.09);box('#f4f6f8',-h-.082,.725,d*.6,.008,.035,.08,.003,.8)}
  box(TRIM,h+.02,.4,0,.1,.13,.66,.04);box(TRIM,-h-.03,.44,0,.11,.2,1.25,.05);
  numberPlate('TS 09 EZ 2026',h+.09,.44,0,Math.PI/2);numberPlate('TS 09 EZ 2026',-h-.092,.62,0,-Math.PI/2);cyl(ST,-h-.02,.33,.45,.035,.14,'x',1);
  bar(TRIM,[-.95,1.52,0],[-1.22,1.72,0],.009);
  /* wheels and the dark wells behind them */
  for(const[x,front]of[[fx,true],[rx,false]])for(const d of[-1,1]){G=BODY;roadWheel(x,d*.755,r,.19,{style:'alloy',front})}
  G=BODY;for(const x of[fx,rx])bar('#3a3944',[x,r,-.7],[x,r,.7],.035);
  /* doors: skin, glass, trim panel, handle, mirror - each swings on its front edge */
  on('Doors ▲','Doors ▼');
  for(const[side,d]of[['R',1],['L',-1]])for(const[n,x0,x1]of[['door1',DF1,DF0],['door2',DR1,DF1]]){G=BODY;
    part(x1,.6,d*.83,{ry:d*(n==='door1'?1.05:.95)},()=>{emit(n+side);const mid=(x0+x1)/2,z=d*.775,len=x1-x0-.12;
      box(TRIM,mid,.64,z,len,.52,.035,.015,.15);box('#8a6a52',mid,.74,z-d*.028,len*.7,.14,.03,.012,.2);box(ST,x1-.3,.84,z-d*.03,.1,.025,.03,.008,1);box(TRIM,mid,.62,z-d*.045,len*.55,.05,.07,.02,.3);cyl('#17161d',x1-.2,.5,z-d*.03,.09,.02,'z',.2);
      const q=half(x0+.16);box(ST,x0+.16,q[5][1]-.035,d*(q[5][0]+.014),.16,.035,.03,.012,1);
      tube(ST,range(x0+.03,x1-.04,8).map(x=>{const p=half(x);return[x,p[7][1],d*(p[7][0]+.008)]}),.012,1);
      {const at=(x,j)=>{const p=half(x);return[x,p[j][1],d*(p[j][0]+.004)]},a=x0+.025,b=x1-.025;
        tube(C,[at(a,7),...range(a,b,14).map(x=>at(x,8)),at(b,7)],.018,.8)}
      if(n==='door1'){bar(TRIM,[.9,1.0,d*.8],[.92,1.04,d*.95],.025);box(C,.91,1.07,d*.99,.11,.12,.2,.045,.8);pane(.855,1.07,d*.99,.006,.09,.17)}})}
  /* bonnet and engine */
  G=BODY;box('#19181f',1.4,.55,0,.78,.05,1.3,.01,0);
  box('#8b909b',1.34,.68,.1,.42,.2,.46,.05,.6);box('#2b2a33',1.34,.8,.1,.34,.06,.36,.03,.4);for(let i=0;i<3;i++)cyl(ST,1.22+i*.12,.84,.1,.032,.02,'y',1);
  box('#2b2a33',1.2,.7,-.42,.24,.19,.3,.02,.3);for(const e of[-.07,.07])cyl(e<0?'#c8201c':'#2b4f9e',1.2,.815,-.42+e,.022,.04,'y',.6);
  box('#f1f3f6',1.14,.73,.48,.16,.14,.16,.05,.5);cyl('#2b6fd0',1.14,.815,.48,.025,.03,'y',.4);box('#3a3944',1.68,.6,0,.08,.26,.9,.02,.3);for(let i=-6;i<=6;i++)box('#6d7280',1.725,.6,i*.065,.008,.22,.012,.003,.5);
  tube('#17161d',[[1.66,.72,.2],[1.55,.8,.2],[1.46,.76,.14]],.03,.3);tube('#c8201c',[[1.2,.83,-.49],[1.35,.86,-.3],[1.4,.82,-.05]],.01,.3);
  on('Bonnet ▲','Bonnet ▼');part(COWL,topC(COWL)-.01,0,{rz:.85},()=>{emit('bonnet');for(const d of[-1,1])tube('#2a0f14',range(COWL,1.84,10).map(x=>{const p=half(x);return[x,p[8][1]+.012,d*p[8][0]*.93]}),.005,0)});
  /* hatch and boot */
  G=BODY;box('#2b2a33',-1.55,.56,0,.55,.04,1.3,.01,.1);box('#19181f',-1.82,.7,0,.03,.26,1.24,.006,0);box('#2b6fb0',-1.55,.69,-.3,.42,.22,.36,.06,.3);box('#8a5a34',-1.58,.67,.24,.38,.18,.44,.05,.3);
  on('Boot ▲','Boot ▼');part(HATCH,topC(HATCH)-.01,0,{rz:-1.15},()=>{emit('hatch');for(const d of[-1,1])tube(C,range(-1.76,HATCH,10).map(x=>{const p=half(x);return[x,p[8][1],d*p[8][0]]}),.03,.8);box(TRIM,-1.62,1.45,0,.2,.03,.9,.01);bar(TRIM,[-1.73,1.27,0],[-1.85,1.12,.3],.008)});
  /* cabin */
  G=INNER;box('#33313a',-.3,.34,0,2.2,.05,1.5,.015,.1);box('#3a3944',-.1,.42,0,1.3,.13,.2,.04,.2);
  bar(ST,[.3,.45,0],[.36,.66,0],.018,1);ball(TRIM,.36,.69,0,.04,.045,.04,.5);bar(TRIM,[-.05,.47,0],[.1,.58,0],.022,.3);
  /* dashboard with cluster, screen, vents, steering wheel */
  shell('#2b2a33',[[.72,.72,.06],[.96,.72],[.98,.94,.1],[.78,.98,.08],[.66,.9,.06]],1.5,{bev:.04,gl:.25});box('#8a6a52',.665,.83,-.3,.015,.05,.7,.006,.3);
  box('#10101a',.66,.87,0,.02,.14,.24,.008,.8);box('#4fb4dc',.646,.87,0,.004,.1,.2,.002,1);for(const z of[-.68,-.17,.17,.68]){cyl(ST,.668,.9,z,.045,.02,'x',1);cyl('#17161d',.656,.9,z,.034,.008,'x',.1)}
  for(const z of[.31,.47]){cyl('#10101a',.66,.95,z,.05,.015,'x',.4);bar('#e8453c',[.648,.95,z],[.648,.975,z+.022],.004)}
  const sw=new T.TorusGeometry(.17,.022,10,32);sw.rotateY(Math.PI/2);sw.rotateZ(.38);M_(sw,TRIM,.3,.56,.9,.4);for(const a of[0,2.1,-2.1])bar(TRIM,[.56,.9,.4],[.56-Math.sin(a)*0,.9+Math.cos(a)*.155,.4+Math.sin(a)*.155],.016,.3);cyl(TRIM,.56,.9,.4,.05,.04,'x',.4);bar(TRIM,[.58,.89,.4],[.74,.82,.4],.03);
  /* seats */
  const chair=(x,z)=>{box(SEAT,x,.55,z,.46,.14,.5,.06,.2);box(SEAT2,x,.628,z,.36,.025,.3,.012,.2);const b=box(SEAT,x-.27,.88,z,.13,.62,.48,.06,.2);b.rotation.z=.17;const c=box(SEAT2,x-.205,.87,z,.02,.46,.28,.01,.2);c.rotation.z=.17;for(const e of[-.06,.06])bar(ST,[x-.33,1.17,z+e],[x-.35,1.26,z+e],.008,1);box(SEAT,x-.355,1.29,z,.1,.14,.26,.05,.2);box('#24232b',x,.43,z,.42,.1,.44,.02,.2)};
  chair(.04,.4);chair(.04,-.4);
  box(SEAT,-.82,.56,0,.46,.15,1.42,.06,.2);const rb=box(SEAT,-1.11,.88,0,.14,.6,1.42,.06,.2);rb.rotation.z=.2;for(const z of[-.42,.42]){box(SEAT2,-.81,.642,z,.34,.022,.34,.01,.2);box(SEAT,-1.22,1.23,z,.09,.12,.24,.04,.2)}
  box('#33313a',-1.36,1.0,0,.34,.035,1.34,.012,.15);box('#8a5a34',-.1,1.43,0,.05,.05,.2,.02,.3);
  box('#24232b',.36,1.37,0,.03,.07,.2,.012,.6);
  rider(-.02,.66,.4,{look:0,s:.56});rider(-.82,.66,-.42,{look:2,s:.54});G=BODY;
  for(const d of[.42,-.18])bar(TRIM,[.97,1.0,d],[.8,1.12,d+.34],.01);
}
VEH['Hatchback car']={build:buildCar,len:4.1,wid:2.1,start:'Full',views:{
 'Full':{t:[0,.75,0],y:.75,p:.22,w:4.6},'Side':{t:[0,.75,0],y:0,p:.02,w:4.3},'Front':{t:[1,.7,0],y:Math.PI/2,p:.1,w:2.3},'Back':{t:[-1,.8,0],y:-Math.PI/2+.3,p:.2,w:2.4},
 'Engine':{t:[1.3,.8,0],y:1.0,p:.65,w:2.2},'Cabin':{t:[-.2,.8,0],y:.35,p:.6,w:2.8,cut:1},'Wheel':{t:[1.225,.3,.8],y:.3,p:.1,w:1},'Inside':{inside:[-.6,1.22,-.05],look:Math.PI/2+.1}}};

/* shared smooth fuselage skin with real openings, for worker C aircraft */
const AIR=(()=>{
/* ring(x) gives a closed list of [z,y]; pick(x,y,z) returns [part name, material] */
function skin(xs,ring_,pick,mats){
  const rows=xs.map(x=>ring_(x).map(([z,y])=>[x,y,z])),n=rows[0].length,pos=rows.flat(2),bins={};
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  const all=[];for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n,a=i*n+j,b=(i+1)*n+j,c=(i+1)*n+k,d=i*n+k;
    const m=[0,1,2].map(t=>(rows[i][j][t]+rows[i+1][k][t])/2),[who,mat]=pick(...m),cell=[a,b,d,b,c,d];all.push(...cell);(bins[who+'|'+mat]||(bins[who+'|'+mat]=[])).push(...cell)}
  q.setIndex(all);q.computeVertexNormals();
  return who=>{for(const[mat,m]of Object.entries(mats)){const ix=bins[who+'|'+mat];if(!ix)continue;const p=new T.BufferGeometry();p.setAttribute('position',q.attributes.position);p.setAttribute('normal',q.attributes.normal);p.setIndex(ix);M_(p.toNonIndexed(),m[0],m[1])}}}
const glass=()=>[paint('#a9d4f2',1,.16),1];
/* a rotor or fan: spins about the group's own z when Drive is on */
function spinner(x,y,z,rx,ry,speedR,fn){const o=new T.Group(),g=new T.Group();o.position.set(x,y,z);o.rotation.set(rx,ry,0,'YXZ');o.add(g);G.add(o);Wh.push({g,r:speedR});const old=G;G=g;fn(g);G=old;return g}
return{skin,glass,spinner}})();

/* shared rail pieces for worker C vehicles (rail top at y=0) */
const RC=(()=>{
const DK='#24232c',ST='#c4ccd6',RUB='#1b1a20';
/* slides are made as turns about a very distant hinge */
const slide=(dx,fn)=>part(0,-2000,0,{rz:-dx/2002},fn);
function track(len){G=BODY;for(const z of[-.838,.838]){box('#8d93a0',0,-.03,z,len,.06,.075,.012,.8);box('#5e626c',0,-.1,z,len,.09,.04,.006,.3);box('#5e626c',0,-.155,z,len,.03,.15,.006,.3)}
  for(let x=-len/2+.2;x<len/2;x+=.62)box('#8a847a',x,-.21,0,.27,.09,2.75,.02,.05)}
/* side wall with real window openings and glass; doors are [a,b,top] spans left open */
function wall(d,o){const{x0,x1,y0,cant,hw,col,fl,holes=[],doors=[],bands=[],trim=ST,inner,grille}=o;G=d>0?NEAR:FAR;
  const dh=doors.map(([a,b,top])=>[a,fl+.01,b,top,.05]);
  sheet(col,x0,x1,y0,cant,[...holes,...dh],d*(hw-.035),.07,.45);
  for(const[by0,by1,c]of bands){let seg=[[x0+.02,x1-.02]];for(const[a,b]of doors)seg=seg.flatMap(([p,q])=>a>p&&b<q?[[p,a-.05],[b+.05,q]]:[[p,q]]);
    for(const[a,b]of seg){const hs=holes.filter(h=>h[0]>a&&h[2]<b&&h[1]<by1&&h[3]>by0);if(hs.every(h=>h[1]>by0&&h[3]<by1))sheet(c,a,b,by0,by1,hs,d*(hw+.004),.008,.45);else box(c,(a+b)/2,(by0+by1)/2,d*(hw+.003),b-a,by1-by0,.008,.002,.45)}}
  for(const[a,b,c_,e,r]of holes){ring(trim,a,b,c_,e,r,.035,d*(hw+.012),.022,.8);pane((a+c_)/2,(b+e)/2,d*(hw-.05),c_-a-.02,e-b-.02,.008)}
  for(const[a,b,top]of doors)ring(trim,a,fl+.01,b,top,.05,.035,d*(hw+.01),.026,.8);
  if(inner)sheet(inner,x0+.08,x1-.08,fl,cant-.02,[...holes,...dh.map(h=>[h[0],fl+.01,h[2],h[3],h[4]])],d*(hw-.11),.012,.1);
  box(trim,(x0+x1)/2,cant-.02,d*(hw+.012),x1-x0,.035,.028,.006,.8);box(DK,(x0+x1)/2,y0+.02,d*(hw-.08),x1-x0,.08,.1,.01,.1)}
function roof(x0,x1,hw,cant,top,col,lining='#efe7d2'){G=ROOFG;
  const out=arc(hw+.02,cant,top),inn=arc(hw-.06,cant,top-.09).reverse();along(col,[...out,...inn],x0,x1,.5);
  if(lining){const a=arc(hw-.07,cant-.02,top-.12),b=arc(hw-.1,cant-.04,top-.16).reverse();along(lining,[...a,...b],x0+.05,x1-.05,.05)}
  for(let x=x0+.6;x<x1;x+=1.2)tube(ST,arc(hw+.025,cant,top+.004,20).map(([z,y])=>[x,y,z]),.012,.6)}
/* flat end with the rounded roof outline and an optional gangway hole */
function end(x,hw,y0,cant,top,col,door){G=BODY;const s=new T.Shape();s.moveTo(-hw,y0);s.lineTo(hw,y0);s.lineTo(hw,cant);arc(hw,cant,top).forEach(([z,y])=>s.lineTo(z,y));s.lineTo(-hw,y0);
  if(door)s.holes.push(rr(new T.Path(),-door[0],door[1],door[0],door[2],.08));const g=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false});g.translate(0,0,-.03);g.rotateY(Math.PI/2);M_(g,col,.4,x,0,0)}
function gangway(x,d,fl){G=BODY;for(let k=0;k<4;k++){const g=ring(k%2?'#2c2b33':RUB,-.52-(k%2)*.02,fl,.52+(k%2)*.02,fl+1.98,.12,.1,0,.07,.1);g.rotation.y=Math.PI/2;g.position.x=x+d*(.07+k*.075)}
  box(ST,x+d*.2,fl-.04,0,.42,.05,1.0,.008,.7)}
function buffers(x,d,{col='#c8362e',beam}={}){G=BODY;if(beam)box(beam,x-d*.08,1.1,0,.14,.3,2.95,.02,.4);
  for(const z of[-.98,.98]){cyl(DK,x+d*.15,1.1,z,.11,.34,'x',.3);cyl(ST,x+d*.38,1.1,z,.075,.14,'x',.8);cyl(DK,x+d*.48,1.1,z,.23,.06,'x',.4);cyl('#f2c230',x+d*.515,1.1,z,.07,.01,'x',.3)}
  box(DK,x+d*.22,1.02,0,.5,.16,.14,.03,.2);const hk=new T.TorusGeometry(.11,.04,8,14,4.4);M_(hk,DK,.3,x+d*.5,1.02,0);
  for(const z of[-.6,.6])tube(col,[[x,1.1,z*.7],[x+d*.28,.8,z*.8],[x+d*.36,.95,z*.9]],.035,.4)}
/* three-axle loco bogie */
function bogie3(cx){G=BODY;for(const ax of[-1.75,0,1.75]){const x=cx+ax;cyl('#555a66',x,.457,0,.085,2.2,'z',.6);cyl('#3f434e',x,.5,0,.3,.9,'z',.3);
    for(const d of[-1,1]){railWheel(x,d*.86);box(DK,x,.457,d*1.1,.3,.3,.18,.05,.3);cyl(ST,x,.457,d*1.21,.11,.05,'z',.8);
      for(const e of[-.27,.27]){helix(x+e,.43,.8,d*1.1,.08,4,.025)}box(DK,x,.39,d*1.1,.72,.07,.16,.015,.2);
      for(const e of[-.56,.56])box('#34323c',x+e,.52,d*.86,.09,.3,.13,.03,.2)}}
  for(const d of[-1,1]){box('#2f2e38',cx,.93,d*1.1,5.0,.24,.16,.05,.3);for(const e of[-.88,.88]){cyl(DK,cx+e,.9,d*1.22,.15,.42,'y',.3);cyl('#8a909b',cx+e,1.13,d*1.22,.11,.05,'y',.8)}
    for(const e of[-2.3,2.3])cyl('#6b6f7a',cx+e,.74,d*1.22,.13,.3,'y',.5);tube('#b8423a',[[cx-2.4,1.0,d*1.15],[cx,.72,d*1.2],[cx+2.4,1.0,d*1.15]],.022,.4)}
  for(const e of[-2.45,2.45])box('#2f2e38',cx+e,.85,0,.16,.2,2.3,.04,.3);box('#2f2e38',cx,1.02,0,.7,.14,2.3,.05,.3)}
/* rounded nose: rows of cross points; xf(y) gives how far the face reaches */
function nose(c,x,dir,hw,ys,xf,round=4){const rows=ys.map(y=>range(-1,1,24).map(u=>[x+dir*xf(y)*Math.pow(1-Math.pow(Math.abs(u),round),.5),y,u*hw]));return loft(c,rows,.55)}
/* roof pantograph, folded; base at (x,y) */
function pantograph(x,y,dir){G=BODY;box(DK,x,y+.03,0,.9,.06,1.0,.02,.3);for(const d of[-.4,.4]){cyl('#b5473a',x-.35,y+.1,d,.05,.12,'y',.5);cyl('#b5473a',x+.35,y+.1,d,.05,.12,'y',.5)}
  const b=y+.18,px=x-dir*.55,ex=x+dir*.6;
  part(px,b,0,{rz:dir*.62},()=>{bar('#c8362e',[px,b,-.25],[ex,b+.07,0],.028,.6);bar('#c8362e',[px,b,.25],[ex,b+.07,0],.028,.6);
    part(ex,b+.07,0,{rz:-dir*1.3},()=>{bar('#c8362e',[ex,b+.07,0],[px,b+.17,0],.022,.6);
      for(const e of[-.16,.16]){bar(ST,[px+e,b+.22,-.8],[px+e,b+.22,.8],.022,.9);for(const d of[-1,1])tube(ST,[[px+e,b+.22,d*.8],[px+e,b+.18,d*.92],[px+e,b+.1,d*.98]],.018,.9)}bar(DK,[px-.16,b+.2,0],[px+.16,b+.2,0],.02)})})}
/* warm cabin light behind the windows, only seen at night (transparent, so the viewer does not merge it) */
function glow(x0,x1,y0,y1,hw){for(const d of[-1,1]){G=d>0?NEAR:FAR;const m=new T.MeshBasicMaterial({color:'#ffa21f',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  const o=M_(new T.PlaneGeometry(x1-x0,y1-y0),m,0,(x0+x1)/2,(y0+y1)/2,d*(hw-.04));o.onBeforeRender=()=>{m.opacity=night?.8:0}}}
return{glow,slide,track,wall,roof,end,gangway,buffers,bogie3,nose,pantograph,DK,ST}})();

/* shared road-bus shell for worker C: flat-front bus with real windows, doors on the left */
const shell0=shell;
const RB=(()=>{
const DK='#23222a',ST='#c9d1da';
function shell(o){const{x0,x1,hw,flr,y0,sill,cant,h,col,up,cap=up,doors,fx,rx,r,ar=r+.085,holes,winTop,windBot=sill+.02,bulge=.24}=o;
  const split=(a,b,cuts)=>cuts.reduce((s,[c,e])=>s.flatMap(([p,q])=>c>p&&e<q?[[p,c],[e,q]]:[[p,q]]),[[a,b]]);
  const all=holes();
  for(const d of[1,-1]){G=d>0?NEAR:FAR;const z=d*(hw-.035),cuts=d<0?doors:[];
    for(const[a,b]of split(x0,x1,cuts)){const s=new T.Shape(),a0=Math.asin(Math.max(-.9,(y0-r)/ar)),ax=Math.cos(a0)*ar;s.moveTo(a,y0);
      for(const w of[rx,fx])if(w-ax>a&&w+ax<b){s.lineTo(w-ax,y0);s.absarc(w,r,ar,Math.PI-a0,a0,true);s.lineTo(w+ax,y0)}
      s.lineTo(b,y0);s.lineTo(b,sill);s.lineTo(a,sill);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false,curveSegments:14});g.translate(0,0,-.035);M_(g,col,.6,0,0,z);
      box(ST,(a+b)/2,sill+.01,d*(hw+.008),b-a,.035,.016,.006,.9);
      const here=all.filter(w=>w[0]>a&&w[2]<b);sheet(up,a,b,sill,cant,here,z,.07,.5);
      for(const[p,q,s_,t,rr_]of here){ring(DK,p,q,s_,t,rr_,.025,d*(hw+.006),.012,.2);pane((p+s_)/2,(q+t)/2,d*(hw-.04),s_-p,t-q,.008);box(ST,(p+s_)/2,q+(t-q)*.68,d*(hw-.015),s_-p,.026,.02,.006,.9)}}
    for(const w of[rx,fx]){const a0=Math.asin(Math.max(-.9,(y0-r)/ar));fender(DK,w,r,ar-.006,d*(hw+.004),{t:.075,w:.022,a0,a1:Math.PI-a0});well(w,r,ar,d*(hw-.07),.34)}
    for(const x of[x0+.15,(fx+rx)/2,x1-.15])lamp('ind',x,sill-.5,d*(hw+.012),.11,.05,.02);
    box(DK,(rx+fx)/2,y0-.01,d*(hw-.06),fx-rx-2*ar-.1,.08,.06,.02,.2)}
  /* rounded nose and tail */
  G=BODY;const face=(x,dir,c,a,b,k)=>loft(c,range(a,b,6).map(y=>range(-1,1,24).map(u=>[x+dir*k*Math.pow(1-Math.pow(Math.abs(u),4),.5),y,u*hw])),.6);
  const wT=winTop+.14,blk=o.signY||wT+.16;
  face(x1,1,col,y0,windBot,bulge);face(x1,1,cap,wT,cant,bulge*.92);
  face(x0,-1,col,y0,sill,bulge);face(x0,-1,cap,sill,cant,bulge*.9);
  for(const[x,dir]of[[x1,1],[x0,-1]]){box(DK,x+dir*(bulge+.02),y0+.08,0,.16,.2,2*hw-.1,.06,.2);numberPlate(o.plate,x+dir*(bulge+.11),y0+.1,0,dir*Math.PI/2,1)}
  for(const d of[-1,1]){box(cap,x1+.02,(windBot+wT)/2,d*(hw-.07),.12,wT-windBot,.14,.05,.5);
    const pw=hw-.17,zc=pw/2+.02,px=x1+bulge*.62;pane(px,(windBot+wT)/2,d*zc,.012,wT-windBot-.06,pw);
    frame([[px+.02,windBot+.01,d*.02],[px+.02,windBot+.01,d*(hw-.15)],[px+.02,wT-.02,d*(hw-.15)],[px+.02,wT-.02,d*.02]]);
    bar(DK,[px+.05,windBot+.03,d*zc*.8],[px+.04,windBot+.5,d*(zc+.25)],.012);
    bar(DK,[x1,wT-.05,d*(hw-.02)],[x1+.42,wT-.16,d*(hw+.2)],.02);box(DK,x1+.44,wT-.36,d*(hw+.22),.09,.42,.2,.05,.3);pane(x1+.39,wT-.36,d*(hw+.22),.008,.34,.15);
    const ly=y0+(windBot-y0)*.5;lamp('head',x1+bulge-.005,ly,d*(hw-.42),.11);lamp('head',x1+bulge+.012,ly,d*(hw-.68),.07);lamp('ind',x1+bulge-.04,ly,d*(hw-.18),.065);
    lamp('tail',x0-bulge+.015,ly+.06,d*(hw-.3),.02,.2,.16);lamp('ind',x0-bulge+.015,ly-.16,d*(hw-.3),.02,.12,.16)}
  for(let i=0;i<5;i++)box(DK,x1+bulge+.012,y0+.34+i*.055,0,.012,.02,.7,.005);
  /* roof */
  G=ROOFG;const rows=range(x0-bulge*.8,x1+bulge*.85,40).map(x=>{const e=Math.max(0,(Math.abs(x-(x0+x1)/2)-(x1-x0)/2+.25)/.45),k=Math.sqrt(Math.max(.05,1-e*e));
    return range(0,Math.PI,24).map(a=>{const c=Math.cos(a),s=Math.sin(a);return[x,cant+h*k*Math.pow(s,.7),hw*(1-.04*(1-k))*Math.sign(c)*Math.pow(Math.abs(c),.55)]})});loft(o.roofC||up,rows,.5);
  /* floor, steps, wheel boxes */
  G=INNER;const fl=flr-.04;box('#6e6a72',(x0+x1)/2,fl,(hw-1.3)+.32,x1-x0-.1,.08,hw*2-.7,.01,.15);
  for(const[a,b]of split(x0+.06,x1-.06,doors.map(([a,b])=>[a-.02,b+.02])))box('#6e6a72',(a+b)/2,fl,-hw+.35,b-a,.08,.62,.01,.15);
  for(const[a,b]of doors){const m=(a+b)/2,w=b-a,n=2,dy=(flr-y0)/3;for(let i=0;i<n;i++){const y=flr-dy*(i+1),zz=-hw+.32-i*.24;box(ST,m,y,zz,w,.05,.26,.01,.7);box('#f7bd12',m,y+.03,zz-.11,w,.02,.04,.004,.4)}
    box(DK,m,(flr+y0)/2+.05,-hw+.47,w,flr-y0-.1,.04,.01,.1);for(const x of[a+.05,b-.05])tube(ST,[[x,y0+.25,-hw+.18],[x,flr+.5,-hw+.15],[x,flr+1.2,-hw+.1]],.022,.9)}
  for(const w of[rx,fx])for(const d of[-1,1]){const zc=d*(hw-.36);if(d<0&&doors.some(([a,b])=>w+ar>a&&w-ar<b))continue;box('#55525c',w,flr+.06,zc,ar*2,.18,.56,.08,.2)}
  /* wheels and chassis */
  const wz=hw-.2;for(const d of[-1,1]){const st=o.wheel||'steel',tr=o.tread||'rib',rm=o.rim||'#b9c0ca';roadWheel(fx,d*wz,r,r*.6,{rim:rm,style:st,tread:tr,front:true});roadWheel(rx,d*(wz+.04),r,r*.54,{rim:rm,style:st,tread:tr});if(o.twin!==false)roadWheel(rx,d*(wz-.25),r,r*.5,{rim:'#8b919b',style:st,tread:tr})}
  G=BODY;for(const x of[fx,rx])bar('#3a3944',[x,r,-wz+.1],[x,r,wz-.1],.06);ball('#3a3944',rx,r,0,.2,.18,.18,.4);bar('#3a3944',[rx,r,0],[(rx+fx)/2+1,y0+.14,0],.045);
  for(const d of[-.4,.4])box('#19181f',(x0+x1)/2,y0+.14,d,x1-x0-.6,.14,.1,.02,.1);
  cyl(ST,(rx+fx)/2-.6,y0+.1,hw-.42,Math.min(.24,y0*.55),.9,'x',.8);box('#19181f',(rx+fx)/2+.5,y0+.1,hw-.45,.6,.32,.45,.04,.2);cyl(DK,x0+.5,y0+.02,hw-.55,.06,1.3,'x',.3);
  /* folding doors */
  const D=on('Doors ▲','Doors ▼');for(const[a,b]of doors){const m=(a+b)/2,z=-hw+.04;
    for(const[hx,p,q,ry]of[[a,a+.02,m-.01,-1.45],[b,m+.01,b-.02,1.45]]){G=FAR;Parts=D;part(hx,flr,z,{ry},()=>{const top=o.doorTop||winTop+.1,wy0=flr+.2,wy1=top-.12,mx=(p+q)/2;
      sheet(col,p,q,y0+.02,sill,[[p+.07,wy0,q-.07,Math.max(wy0+.02,sill-.05),.01]],z,.04,.6);sheet(up,p,q,sill,top,[[p+.07,Math.min(sill+.05,wy1-.02),q-.07,wy1,.06]],z,.04,.5);
      if(wy0<sill-.07)pane(mx,(wy0+sill)/2,z,q-p-.14,sill-wy0,.008);pane(mx,(sill+wy1)/2,z,q-p-.14,wy1-sill,.008);ring(DK,p+.07,wy0,q-.07,wy1,.05,.014,z-.022,.008,.2);
      box(ST,mx,sill+.01,z-.028,q-p,.03,.012,.004,.9);for(const e of[p+.006,q-.006])box(DK,e,(y0+top)/2,z-.002,.014,top-y0-.04,.05,.004,.2);bar(ST,[mx,flr+.3,z+.05],[mx,flr+1.2,z+.05],.016,.9)})}
    for(const e of[a,b])box(DK,e,(y0+(o.doorTop||winTop+.1))/2,-hw+.015,.034,(o.doorTop||winTop+.1)-y0,.04,.01,.2);
    G=FAR;sheet(up,a,b,(o.doorTop||winTop+.1)+.005,cant,[],-hw+.035,.07,.5)}
  /* driver */
  G=INNER;const dx=x1-1.15,dz=hw-.52,sy=flr+.45;
  box('#55525c',dx,flr+.18,dz,.45,.34,.5,.05,.2);box(DK,dx,sy,dz,.48,.13,.52,.05,.2);box(DK,dx-.27,sy+.38,dz,.12,.68,.5,.05,.2).rotation.z=.1;
  const fr=x1+bulge*.3;shell_('#2a2933',[[x1-.3,flr],[fr,flr],[fr,windBot-.04,.12],[x1-.18,windBot+.02,.1],[x1-.42,windBot-.14,.05]],hw*.9,{z:hw*.5-.02,bev:.05,gl:.3});
  for(const e of[-.16,0,.16]){cyl('#f4f6f8',x1-.37,windBot-.06,dz+e,.06,.02,'x',.6);bar('#e8453c',[x1-.385,windBot-.06,dz+e],[x1-.385,windBot-.03,dz+e+.03],.005)}
  const sw=new T.TorusGeometry(.24,.027,10,32);sw.rotateX(Math.PI/2);sw.rotateZ(-.45);const wx=dx+.5,wy=sy+.22;M_(sw,DK,.3,wx,wy,dz);for(const a of[0,2.1,4.2])bar(DK,[wx,wy,dz],[wx+Math.cos(a)*.21,wy+Math.cos(a)*.1,dz+Math.sin(a)*.22],.018,.3);bar(DK,[wx+.02,wy-.04,dz],[x1-.28,flr+.15,dz],.04,.3);
  bar(ST,[dx+.3,flr,dz-.45],[dx+.36,flr+.5,dz-.5],.022,.9);ball(DK,dx+.37,flr+.53,dz-.51,.05,.055,.05,.5);
  box('#19181f',x1-.55,flr+.02,.02,.9,.05,.56,.01,.1);box('#55525c',x1-.62,flr+.2,0,.75,.32,.52,.09,.3);
  rider(dx+.02,sy+.07,dz,{look:o.driverLook??3,s:.8})}
const frame=(p,r=.026,c=DK)=>p.forEach((a,i)=>{bar(c,a,p[(i+1)%p.length],r,.2);ball(c,...a,r,r,r,.2)});
const shell_=(...a)=>shell0(...a);
/* a seat facing +x, w wide */
function seat(x,z,flr,w=.8,c='#2f62a8',dark='#24508c'){box(c,x,flr+.46,z,.4,.1,w,.045,.2);const b=box(c,x-.22,flr+.82,z,.09,.62,w,.04,.2);b.rotation.z=.09;
  for(const e of w>.6?[-w/4,w/4]:[0]){box(dark,x-.17,flr+.86,z+e,.015,.36,Math.min(.3,w-.1),.005,.2).rotation.z=.09;box(dark,x-.26,flr+1.18,z+e,.08,.12,.26,.04,.2)}
  box('#44414c',x,flr+.22,z,.08,.42,w*.7,.02,.2)}
return{shell,seat,frame,DK,ST}})();

/* shared water and hull pieces for worker C */
const WT_=(()=>{
function sea(R){G=BODY;const m=M_(new T.CircleGeometry(94,96),new T.MeshStandardMaterial({color:'#2a86bd',roughness:.62,envMapIntensity:.12}),0,0,0,0);m.rotation.x=-Math.PI/2;m.userData.sea=1;
  for(let i=0;i<90;i++){const s=Math.sin(i*91.7)*4375.8,a=i*2.399,r=2+Math.sqrt((i+.5)/90)*(R-4)+(s-Math.floor(s));box('#a9dcf0',Math.cos(a)*r,.008,Math.sin(a)*r,.9+(i%3)*.5,.008,.07,.001,.2)}}
/* hull as cross-sections: beam(x), sheer(x), keel(x); returns a function giving the outside half-width */
function hull(c,xs,{beam,sheer,keel,flare=.45,band,bandC,inside,floorY}){
  const sec=(x,u)=>{const b=beam(x),s=sheer(x),k=keel(x),y=k+(s-k)*u;return[b*Math.pow(Math.max(0,u),flare),y]};
  const U_=range(0,1,14),rows=(f,d)=>xs.map(x=>f(x).map(([w,y])=>[x,y,d*w]));
  for(const d of[-1,1]){const G0=d>0?NEAR:FAR;G=G0;loft(c,rows(x=>U_.map(u=>sec(x,u)),d),.5);
    if(band)loft(bandC,rows(x=>range(band[0],band[1],3).map(u=>{const[w,y]=sec(x,u);return[w+.012,y]}),d),.5);
    if(inside)loft(inside,rows(x=>range(.25,1,8).map(u=>{const[w,y]=sec(x,u);return[Math.max(0,w-.06),y]}),d),.15);
    tube('#f4ead8',xs.map(x=>[x,sheer(x),d*beam(x)]),.05,.3)}
  return(x,y)=>beam(x)*Math.pow(Math.max(0,(y-keel(x))/(sheer(x)-keel(x))),flare)}
return{sea,hull}})();


/* shared three wheeler builder of worker B: same front half as the passenger auto */
function B_auto(o){
  const Y=o.color,K='#24232b',GR=o.stripe,ST='#cfd6de',SEAT=o.seat||'#8a2f2a',rx=o.rx,UP=o.upper||Y;
  G=BODY;
  /* floor pan, side sills, step */
  box('#34323b',(rx+.95)/2,.33,0,.95-rx,.07,1.1,.02,.2);
  for(let x=-.3;x<.55;x+=.09)box('#4b4954',x,.37,0,.03,.012,.98,.004,.2);
  for(const d of[-1,1]){box(Y,.12,.34,d*.6,.95,.12,.07,.03);box(ST,.12,.285,d*.62,.95,.035,.08,.012,.8)}
  /* rounded front apron */
  const xf=smooth([[.3,1.05],[.5,1.19],[.72,1.24],[.92,1.17],[1.06,1.04]]),hw=smooth([[.3,.2],[.5,.42],[.72,.54],[.92,.58],[1.06,.6]]),back=smooth([[.3,.82],[.5,.72],[.72,.68],[1.06,.72]]);
  const rows=range(.42,1.06,18).map(y=>range(-1,1,28).map(u=>{const z=u*hw(y),x=back(y)+(xf(y)-back(y))*Math.pow(1-Math.pow(Math.abs(u),2.6),.55);return[x,y,z]}));
  loft(Y,rows.slice(0,9),.7);loft(o.upper||Y,rows.slice(8),.7);
  tube(ST,rows.at(-1),.018,.9);tube(K,rows[0],.022,.2);
  /* headlamp, indicators, horn grille, badge strip */
  lamp('head',1.255,.77,0,.095);for(const d of[-1,1]){lamp('ind',1.12,.9,d*.4,.05);lamp('head',1.17,.62,d*.2,.028)}
  for(let i=0;i<3;i++)box(K,1.245-i*.004,.55-i*.035,0,.012,.014,.22-i*.04,.004);
  sign(o.num,1.262,.645,0,.34,.085,{bg:'#ffd21f',ry:Math.PI/2,px:256});
  /* front mudguard, fork and wheel */
  const guard=range(.35,2.75,14).map(a=>range(-1,1,8).map(u=>{const r=.285-.035*u*u;return[1.0+Math.cos(a)*r,.21+Math.sin(a)*r,u*.13]}));loft(Y,guard,.6);
  roadWheel(1.0,.001,.21,.11,{rim:o.rim||ST,style:o.wheel||'steel',tread:o.tread,front:true});
  for(const d of[-1,1]){bar(ST,[1.0,.21,d*.085],[.94,.56,d*.1],.022,.9);bar(K,[1.0,.24,d*.1],[.95,.48,d*.12],.035,.3)}
  /* dashboard, handlebar, meter, levers */
  box(K,.84,.96,0,.14,.13,1.06,.03);cyl(ST,.79,1.04,0,.055,.03,'y',.9);cyl('#f4f6f8',.79,1.06,0,.045,.008,'y',.5);
  tube(K,[[.62,1.05,-.34],[.7,1.04,-.2],[.74,1.02,0],[.7,1.04,.2],[.62,1.05,.34]],.016,.4);bar(ST,[.74,1.02,0],[.88,.86,0],.025,.8);
  for(const d of[-1,1]){cyl('#111',.61,1.05,d*.37,.026,.11,'z',.1);tube(ST,[[.64,1.07,d*.28],[.69,1.09,d*.34],[.66,1.09,d*.41]],.007,1)}
  box('#c8201c',.78,.93,-.3,.02,.04,.06,.006,.6);box(K,.75,.62,.3,.2,.28,.22,.04);bar(ST,[.72,.36,.2],[.66,.5,.2],.014,.8);bar(ST,[.72,.36,-.2],[.66,.46,-.2],.014,.8);
  /* windscreen with frame and wiper */
  const top=[.86,1.6],bot=[1.03,1.07];
  for(const d of[-1,1]){bar(K,[bot[0],bot[1],d*.6],[top[0],top[1],d*.57],.03);mirror(d)}
  tube(K,[[bot[0],bot[1],-.6],[bot[0]+.015,bot[1],0],[bot[0],bot[1],.6]],.022);bar(K,[top[0],top[1],-.57],[top[0],top[1],.57],.03);
  pane((top[0]+bot[0])/2,(top[1]+bot[1])/2,0,.01,.56,1.15,Math.atan2(bot[0]-top[0],top[1]-bot[1]));
  bar(K,[1.045,1.1,.02],[.95,1.4,.2],.007);bar(K,[.97,1.3,.2],[.93,1.46,.2],.012);
  function mirror(d){tube(ST,[[.98,1.2,d*.6],[1.06,1.22,d*.68],[1.07,1.3,d*.71]],.01,1);box(K,1.07,1.36,d*.71,.04,.14,.1,.02);pane(1.045,1.36,d*.71,.006,.11,.075)}
  /* driver seat on its box */
  box(Y,.2,.5,0,.34,.3,.42,.05);box(SEAT,.22,.7,0,.36,.1,.46,.045,.25);
  /* partition with grab rail */
  box(Y,-.07,.72,0,.06,.74,1.14,.02);box(K,-.07,1.11,0,.08,.05,1.16,.015);
  for(const d of[-.56,.56])bar(ST,[-.07,1.1,d],[-.05,1.55,d],.018,.9);bar(ST,[-.05,1.33,-.56],[-.05,1.33,.56],.016,.9);
  box(K,-.11,.8,-.25,.02,.22,.34,.006);if(o.kind!=='goods')sign('METER',-.125,.98,.25,.24,.07,{ry:-Math.PI/2,px:256});

  const archPts=(n)=>{const p=[];for(let i=0;i<=24;i++){const a=Math.PI-i*Math.PI/24;p.push([rx+Math.cos(a)*n,.21+Math.sin(a)*n,.001])}return p};
  for(const d of[-1,1]){G=d>0?NEAR:FAR;fender(K,rx,.21,.262,d*.652,{t:.042,w:.03,a0:.1,a1:Math.PI-.1});well(rx,.21,.268,d*.6,.12)}G=BODY;
  /* mechanicals: either a petrol engine or a battery pack and motor */
  const power=(x)=>{if(o.ev){box('#2b6fd0',x,.55,0,.3,.22,.62,.03,.4);for(let i=-2;i<=2;i++)box('#24232b',x,.665,i*.11,.28,.012,.07,.004,.3);for(const d of[-1,1])cyl(d>0?'#c8201c':'#111',x,.685,d*.25,.022,.04,'y',.6);
      cyl('#8b909b',rx+.14,.25,0,.12,.3,'z',.7);tube('#ff8a1f',[[x,.66,.25],[x+.02,.44,.34],[rx+.14,.34,.1]],.016,.4)}
    else{cyl('#7b808c',x,.5,-.14,.13,.3,'z',.6);for(let i=0;i<5;i++)box('#9aa0aa',x,.42+i*.045,-.14,.3,.012,.24,.004,.8);cyl('#c8423b',x,.58,.22,.07,.34,'z',.5);tube('#8b909b',[[x,.44,-.1],[x-.1,.3,.2],[x-.16,.28,.4]],.028,.6)}};
  const rearWheels=(r=.21,w=.13)=>{for(const d of[-.6,.6]){roadWheel(rx,d,r,w,{rim:o.rim||ST,style:o.wheel||'steel',tread:o.tread});G=BODY;bar(K,[rx,.21,d*.6],[rx+.3,.3,d*.3],.035);for(let i=0;i<3;i++){const t=new T.TorusGeometry(.04,.008,6,12);t.rotateX(Math.PI/2);M_(t,'#d8a21f',.4,rx+.02,.25+i*.028,d*.42)}}bar(K,[rx,.21,-.55],[rx,.21,.55],.03)};
  const th=smooth([[o.hx-.02,1.6],[o.hx+.18,1.73],[(o.hx+.93)/2,1.74],[.5,1.7],[.93,1.63]]);
  const hood=(x0,x1,c)=>{loft(c,range(x0,x1,30).map(x=>range(0,Math.PI,24).map(a=>{const cs=Math.cos(a),s=Math.sin(a);return[x,1.44+(th(x)-1.44)*Math.pow(s,.55),.65*Math.sign(cs)*Math.pow(Math.abs(cs),.45)]})),.25);
    for(let x=x0+.3;x<x1-.1;x+=.55)tube('#3a3944',range(0,Math.PI,20).map(a=>{const cs=Math.cos(a);return[x,1.445+(th(x)-1.44)*Math.pow(Math.sin(a),.55),.655*Math.sign(cs)*Math.pow(Math.abs(cs),.45)]}),.008,.2);
    for(const d of[-1,1])tube(Y,[[x0,1.45,d*.655],[(x0+x1)/2,1.45,d*.657],[x1-.02,1.45,d*.655]],.014,.5)};
  const tailLamps=(x,y)=>{for(const d of[-1,1]){box(K,x,y,d*.54,.06,.3,.14,.03);lamp('tail',x-.035,y+.06,d*.54,.02,.08,.09);lamp('ind',x-.035,y-.04,d*.54,.02,.06,.09);box('#c8201c',x-.032,y-.12,d*.54,.012,.035,.08,.004,.6)}};
  G=NEAR;bar(ST,[.62,.4,.6],[.66,1.05,.6],.018,.9);bar(ST,[-.07,.78,.6],[.66,.62,.6],.018,.9);G=BODY;
  o.rear({Y,K,GR,ST,SEAT,rx,UP,archPts,power,rearWheels,hood,th,tailLamps});
}
function B_autoViews(o){const L=o.len;return Object.assign({
 'Full':{t:[o.cx||0,.85,0],y:.75,p:.2,w:L+.5},'Side':{t:[o.cx||0,.85,0],y:0,p:.03,w:L+.3},'Front':{t:[.6,.9,0],y:Math.PI/2,p:.08,w:2},'Back':{t:[o.rx-.1,.9,0],y:-Math.PI/2+.3,p:.18,w:2.1},
 'Wheel':{t:[1,.35,0],y:.6,p:.15,w:1},'Cutaway':{t:[o.cx||0,.85,0],y:.12,p:.32,w:L,cut:1}},o.extra||{})}

/* these body colours are too grey or white for paint() to pick clearcoat by itself */
for(const c of['#44597a','#aab4c6','#f4f5f7','#f4f5f8','#5a6b35'])for(const gl of[.55,.6,.65,.75,.8])MC[c+'|'+gl+'|1']=K.mat.paint(c);
/* jeep soft top: matte, and one-sided shadows so the thin sheet does not stripe itself */
const B_CANVAS=K.mat.matte('#c9b48c',{side:T.DoubleSide,shadowSide:T.FrontSide});
/* shared lofted-car builder used by the car files of worker B */
function B_car(o){
  const C=o.color,RC=o.roof||C,h=o.L/2,r=o.r,ar=o.ar,fx=o.fx,rx=o.rx,W=o.W,TRIM='#25242c',ST='#cfd6de',SEAT=o.seat||'#4a4652',SEAT2=o.seat2||'#c9824f';
  const topC=smooth(o.top),beltC=smooth(o.belt),floorC=smooth(o.floor);
  const half0=W/2,widC=smooth([[-h,half0*(o.tw||.81)],[-h+.15,half0*.93],[-h+.5,half0*.985],[rx,half0],[0,half0*.985],[fx,half0],[h-.38,half0*.965],[h-.13,half0*.88],[h,half0*(o.nw||.74)]]);
  const half=x=>{const w=widC(x),f=floorC(x),top=topC(x),be=Math.min(beltC(x),top-.02),gh=Math.max(0,top-be),rw=w*(.93-(o.tumble||.19)*Math.min(1,gh/.5));
    let low=0;for(const cx of[rx,fx]){const d=Math.abs(x-cx);if(d<ar)low=Math.max(low,Math.min(be-.09,r+Math.sqrt(ar*ar-d*d)))}
    const p=low>f+.06?[[0,f],[w*.6,f],[w*.66,low],[w*.995,low+.012]]:[[0,f],[w*.82,f],[w*.955,f+.035],[w*.985,f+.13]];
    const y3=p[3][1];p.push([w,y3+(be-y3)*.55],[w*.985,be-.07],[w*.95,be-.012],[w*.925,be+.015],[rw,Math.max(be+.025,top-.085)],[rw*.9,Math.max(be+.03,top-.022)],[rw*.55,top+.008],[0,top+.018]);return p};
  const K=4,NS=11*K;
  const ringX=x=>{const p=half(x),out=[];for(let i=0;i<11;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(11,i+2)],soft=i>=3&&i!==6&&i!==7;
    for(let j=0;j<K;j++){const t=j/K,t2=t*t,t3=t2*t;out.push([0,1].map(q=>{const m1=soft&&i!==3?(c[q]-a[q])/2:c[q]-b[q],m2=soft&&i!==5&&i!==6?(d[q]-b[q])/2:c[q]-b[q];return(2*t3-3*t2+1)*b[q]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*c[q]+(t3-t2)*m2}))}}out.push(p[11]);return out};
  const{DF0,DF1,DR1,COWL,HATCH,BOOT,ws,rw,gx}=o,two=DR1===undefined,lidX=BOOT!==undefined?BOOT:HATCH;
  const xs=range(-h,h,150);xs.push(DF0,DF1,DF1-.04,DF1+.04,COWL,ws[0],ws[1],rw[0],rw[1],lidX,gx[0],gx[1]);if(!two)xs.push(DR1,DR1-.04,DR1+.04);xs.sort((a,b)=>a-b);
  const rows=xs.map(x=>{const q=ringX(x),full=q.concat(q.slice(1,-1).reverse().map(([z,y])=>[-z,y]));return full.map(([z,y])=>[x,y,z])});
  const M=rows[0].length,pos=rows.flat(2),bins={},add=(n,a,b,c,d)=>(bins[n]||(bins[n]=[])).push(a,b,d,b,c,d);
  for(let i=0;i<rows.length-1;i++){const x=(xs[i]+xs[i+1])/2,tall=topC(x)-beltC(x)>.14;
    for(let j=0;j<M;j++){const k=(j+1)%M,right=j<NS,hj=right?j:M-1-j,seg=Math.floor(hj/K),side=right?'R':'L';
      let who=seg>=8?'roof':'side'+side,mat='paint';
      if(seg<(o.clad||3))mat='trim';
      else if(seg===7&&tall&&x>gx[0]&&x<gx[1])mat=Math.abs(x-DF1)<.045||(!two&&Math.abs(x-DR1)<.04)?'trim':'glass';
      else if(seg>=8&&x>ws[0]&&x<ws[1])mat='glass';
      else if(seg>=8&&x>rw[0]&&x<rw[1])mat='glass';
      if(seg>=3&&seg<=7&&x<DF0&&x>(two?DF1:DR1))who=(x>DF1?'door1':'door2')+side;
      else if(seg>=7&&x>COWL&&x<h-.06)who='bonnet';
      else if(BOOT!==undefined?(seg>=7&&x<BOOT):(seg>=(x<HATCH-.28?5:8)&&x<HATCH))who='hatch';
      if(mat==='paint'&&seg>=8&&who!=='bonnet'&&o.roof)mat='roofc';
      add(who+'|'+mat,i*M+j,(i+1)*M+j,(i+1)*M+k,i*M+k)}}
  const whole=new T.BufferGeometry();whole.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  const all=()=>Object.values(bins).flat();whole.setIndex(all());whole.computeVertexNormals();
  if(whole.attributes.normal.getY(Math.floor(xs.length/2)*M+NS)<0){for(const q of Object.values(bins))for(let t=0;t<q.length;t+=3){const u=q[t+1];q[t+1]=q[t+2];q[t+2]=u}whole.setIndex(all());whole.computeVertexNormals()}
  const emit=who=>{for(const mat of['paint','roofc','trim','glass']){const ix=bins[who+'|'+mat];if(!ix)continue;const q=new T.BufferGeometry();q.setAttribute('position',whole.attributes.position);q.setAttribute('normal',whole.attributes.normal);q.setIndex(ix);
    M_(q.toNonIndexed(),mat==='paint'?C:mat==='roofc'?RC:mat==='trim'?TRIM:paint('#a9d4f2',1,.15),mat==='glass'||mat==='trim'?.2:.8)}};
  const edge=(x,sgn)=>{const q=ringX(x),p=[];for(let j=3*K;j<=7*K;j+=2)p.push([x,q[j][1],sgn*(q[j][0]+.004)]);tube('#1c1016',p,.006,0)};
  G=BODY;emit('body');emit('sideL');G=NEAR;emit('sideR');G=ROOFG;emit('roof');G=BODY;
  for(const[x,dir,q]of[[h,1,rows.at(-1)],[-h,-1,rows[0]]]){const cy=q.reduce((a,v)=>a+v[1],0)/M,steps=[[1,0],[.96,.028],[.85,.05],[.55,.064],[0,.068]];
    loft(C,steps.map(([k,off])=>[...q,q[0]].map(v=>[x+dir*off,cy+(v[1]-cy)*k,v[2]*k])),.8)}
  for(const d of[-1,1]){G=d>0?NEAR:FAR;
    for(const x of[DF0,DF1,...two?[]:[DR1]])edge(x,d);
    for(const cx of[rx,fx]){const fw=(o.flare||.028)*2.1,band=(rad,out)=>range(0,Math.PI,48).map(a=>{const x=cx+Math.cos(a)*rad,y=r+Math.sin(a)*rad;return[x,Math.min(y,beltC(x)-.07+(rad-ar)),d*(widC(x)+out)]});
      loft(TRIM,[band(ar-.012,-.02),band(ar-.008,.014),band(ar+fw,.012),band(ar+fw+.008,-.006)],.25);well(cx,r,ar-.004,d*(widC(cx)-.035),.22)}
    box(TRIM,(fx+rx)/2,floorC(0)+.02,d*(half0*.95),fx-rx-2*ar-.02,.09,.07,.025,.2);
    if(o.step){box(ST,(fx+rx)/2,floorC(0)-.07,d*(half0+.02),fx-rx-2*ar,.035,.17,.012,.8);for(const e of[-.5,.5])bar(TRIM,[(fx+rx)/2+e,floorC(0)-.07,d*half0],[(fx+rx)/2+e,floorC(0)+.02,d*(half0-.15)],.018)}
    tube(C,range(o.pillar?o.pillar[0]:HATCH,ws[1],30).map(x=>{const p=half(x);return[x,p[8][1],d*p[8][0]]}),.03,.8)}
  G=BODY;
  /* face */
  const ny=beltC(h)-.005,nw=widC(h),gy=ny-.085,bmp=floorC(h)+.03,gs=o.grille||'slats';
  if(gs==='slats'){box(TRIM,h+.055,gy,0,.04,.14,nw*.95,.04);for(let i=0;i<4;i++)box(ST,h+.078,gy-.05+i*.034,0,.006,.008,nw*.82-Math.abs(i-1.5)*.04,.003,1);cyl(ST,h+.085,gy,0,.045,.012,'x',1)}
  if(gs==='tall'){box(TRIM,h+.055,gy,0,.04,.24,nw*1.0,.05);for(let i=-4;i<=4;i++)box(ST,h+.08,gy,i*nw*.1,.008,.19,.022,.004,1);box(ST,h+.075,gy+.125,0,.02,.025,nw*1.04,.008,1)}
  if(gs==='wide'){box(TRIM,h+.055,gy,0,.04,.26,nw*.62,.09);for(const d of[-1,1])box(TRIM,h+.058,gy+.02,d*nw*.18,.045,.17,nw*.3,.06,.1);for(let i=-7;i<=7;i++)if(i)box(ST,h+.083,gy+.02,i*nw*.042,.006,.15,.008,.003,1);
    const t=new T.TorusGeometry(.27*nw*.95,.01,6,4);t.rotateY(Math.PI/2);for(const d of[-1,1])ring(ST,-nw*.14,-.08,nw*.14,.08,.05,.014,0,.012,1).position.set(h+.085,gy+.02,d*nw*.18),G.children.at(-1).rotation.y=Math.PI/2;cyl(ST,h+.09,ny+.075,0,.028,.01,'x',1)}
  if(gs==='low'){box(TRIM,h+.055,bmp+.03,0,.05,.11,nw*1.3,.04);for(let i=0;i<2;i++)box(ST,h+.084,bmp+.01+i*.04,0,.006,.008,nw*1.15,.003,.6);cyl('#e8b820',h+.075,ny,0,.035,.008,'x',1)}
  for(const d of[-1,1]){const k=nw/.64,eye=(dy,z,dx)=>[h+dx,ny+dy,d*z*k];
    loft(paint('#eef6ff',1,.95),[[eye(.035,.33,.066),eye(.04,.47,.04),eye(.065,.58,-.03)],[eye(-.04,.36,.075),eye(-.05,.5,.05),eye(-.015,.6,-.02)]],1);
    tube(ST,[eye(.04,.33,.07),eye(.045,.47,.045),eye(.07,.59,-.025),eye(-.015,.61,-.015),eye(-.057,.5,.055),eye(-.045,.35,.08),eye(.04,.33,.07)],.011,1);
    lamp('head',h+.062,ny,d*.43*k,.048);lamp('ind',h+.04,ny,d*.54*k,.03);
    if(gs!=='low'){cyl(TRIM,h+.045,bmp,d*.47*k,.065,.04,'x',.2);lamp('head',h+.07,bmp,d*.47*k,.036)}}
  if(gs!=='low')box(TRIM,h+.02,bmp,0,.1,.13,nw*1.03,.04);
  numberPlate(o.num,h+.09,bmp+.04,0,Math.PI/2,o.yellow);
  /* tail */
  const tw=widC(-h),ty=beltC(-h)-.04;
  for(const d of[-1,1]){const z=d*(tw-.16);if(o.tallTail){box('#8f0f16',-h-.045,ty,z,.07,.42,.11,.035,.8);lamp('tail',-h-.085,ty+.09,z,.012,.17,.07);lamp('ind',-h-.085,ty-.07,z,.012,.08,.07);box('#f4f6f8',-h-.082,ty-.15,z,.008,.045,.07,.003,.8)}
    else{box('#8f0f16',-h-.045,ty-.06,z,.07,.2,.2,.04,.8);lamp('tail',-h-.085,ty-.02,z,.012,.075,.16);lamp('ind',-h-.085,ty-.105,z,.012,.05,.16);box('#f4f6f8',-h-.082,ty-.155,z,.008,.03,.14,.003,.8)}}
  box(TRIM,-h-.03,floorC(-h)+.02,0,.11,.18,tw*1.8,.05);numberPlate(o.num,-h-.092,o.tallTail?ty-.12:ty-.19,0,-Math.PI/2,o.yellow);
  for(const d of o.twinPipe?[-1,1]:[1])cyl(ST,-h-.02,floorC(-h)-.09,d*tw*.6,.038,.16,'x',1);
  /* wheels, wells, axles, underside */
  for(const[x,front]of[[fx,true],[rx,false]])for(const d of[-1,1]){G=BODY;roadWheel(x,d*(half0-.11),r,o.tyre||.2,{style:o.wheel||'alloy',tread:o.tread,front,rim:o.rim||'#cfd6de'})}
  G=BODY;const fl=floorC(0);for(const x of[fx,rx]){bar('#3a3944',[x,r,-half0+.16],[x,r,half0-.16],.035);for(const d of[-1,1]){const s=half0-.27;tube('#d8a21f',range(0,1,48).map(t=>{const a=t*Math.PI*12;return[x+Math.cos(a)*.05,r+t*.24,d*s+Math.sin(a)*.05]}),.009,.4)}}
  box('#2b2a33',rx+ar+.3,fl-.03,0,.5,.09,.8,.04,.3);tube('#8b909b',[[fx-.1,fl-.02,.3],[0,fl-.03,.32],[rx+.2,fl-.03,half0*.55],[-h+.02,floorC(-h)-.09,tw*.6]],.028,.6);cyl('#7b808c',rx-ar-.12,fl+.02,half0*.3,.1,.36,'z',.5);ball('#3a3944',rx,r,0,.14,.13,.13,.4);bar('#3a3944',[rx,r,0],[fx-.2,fl+.02,0],.025);
  /* doors */
  on('Doors ▲','Doors ▼');
  for(const[side,d]of[['R',1],['L',-1]])for(const[n,x0,x1]of two?[['door1',DF1,DF0]]:[['door1',DF1,DF0],['door2',DR1,DF1]]){G=d>0?NEAR:FAR;
    part(x1,.6,d*(half0-.04),{ry:d*(n==='door1'?1.05:.95)},()=>{emit(n+side);const mid=(x0+x1)/2,z=d*(half0-.09),len=x1-x0-.12,be=beltC(mid);
      box(TRIM,mid,be-.3,z,len,Math.min(.52,be-floorC(mid)-.14),.035,.015,.15);box('#8a6a52',mid,be-.2,z-d*.028,len*.7,.12,.03,.012,.2);box(ST,x1-.3,be-.1,z-d*.03,.1,.025,.03,.008,1);box(TRIM,mid,be-.32,z-d*.045,len*.55,.05,.07,.02,.3);cyl('#17161d',x1-.2,floorC(x1)+.2,z-d*.03,.09,.02,'z',.2);
      const q=half(x0+.16);box(ST,x0+.16,q[5][1]-.035,d*(q[5][0]+.014),.16,.035,.03,.012,1);
      tube(o.chrome===false?TRIM:ST,range(x0+.03,x1-.04,8).map(x=>{const p=half(x);return[x,p[7][1],d*(p[7][0]+.008)]}),.012,1);
      {const at=(x,j)=>{const p=half(x);return[x,p[j][1],d*(p[j][0]+.004)]},a=x0+.025,b=x1-.025,fc=o.roof||C;
        tube(fc,[at(a,7),...range(a,b,14).map(x=>at(x,8)),at(b,7)],.018,.8)}
      if(n==='door1'){const mx=DF0-.09,my=beltC(mx)+.05,w=widC(mx);bar(TRIM,[mx,my,d*(w-.07)],[mx+.02,my+.04,d*(w+.08)],.025);box(o.roof||C,mx+.01,my+.08,d*(w+.12),.11,.12,.2,.045,.8);pane(mx-.047,my+.08,d*(w+.12),.006,.09,.17)}})}
  /* bonnet and engine */
  G=BODY;const bx=(COWL+h-.06)/2,bl=h-.06-COWL,ey=o.engY||.68;
  box('#19181f',bx,ey-.14,0,bl-.04,.05,W*.75,.01,0);
  box('#8b909b',fx+.1,ey,.1,.4,.2,.46,.05,.6);box('#2b2a33',fx+.1,ey+.12,.1,.34,.06,.36,.03,.4);for(let i=0;i<3;i++)cyl(ST,fx-.02+i*.12,ey+.16,.1,.032,.02,'y',1);
  box('#2b2a33',fx-.04,ey+.02,-.42,.24,.19,.3,.02,.3);for(const e of[-.07,.07])cyl(e<0?'#c8201c':'#2b4f9e',fx-.04,ey+.135,-.42+e,.022,.04,'y',.6);
  box('#f1f3f6',fx-.1,ey+.05,.5,.16,.14,.16,.05,.5);cyl('#2b6fd0',fx-.1,ey+.135,.5,.025,.03,'y',.4);box('#3a3944',h-.2,ey-.08,0,.08,.24,.9,.02,.3);
  tube('#17161d',[[h-.22,ey+.04,.2],[fx+.33,ey+.12,.2],[fx+.22,ey+.08,.14]],.03,.3);tube('#c8201c',[[fx-.04,ey+.15,-.49],[fx+.1,ey+.18,-.3],[fx+.16,ey+.14,-.05]],.01,.3);
  on('Bonnet ▲','Bonnet ▼');part(COWL,topC(COWL)-.01,0,{rz:.85},()=>{emit('bonnet');for(const d of[-1,1])tube('#2a0f14',range(COWL,h-.1,10).map(x=>{const p=half(x);return[x,p[8][1]+.012,d*p[8][0]*.93]}),.005,0)});
  /* boot / hatch */
  const b0=-h+.06,b1=lidX,bm=(b0+b1)/2;
  G=BODY;const by=floorC(bm)+.16;box('#2b2a33',bm,by,0,b1-b0,.04,W*.72,.01,.1);box('#19181f',-h+.04,by+.14,0,.03,.26,tw*1.6,.006,0);
  box('#2b6fb0',bm+.06,by+.13,-.3,Math.min(.42,b1-b0-.1),.22,.36,.06,.3);box('#8a5a34',bm+.04,by+.11,.24,Math.min(.38,b1-b0-.14),.18,.44,.05,.3);
  on('Boot ▲','Boot ▼');part(lidX,topC(lidX)-.01,0,{rz:-1.1},()=>{emit('hatch');
    if(BOOT===undefined){for(const d of[-1,1])tube(C,range(-h+.1,HATCH,10).map(x=>{const p=half(x);return[x,p[8][1],d*p[8][0]]}),.03,.8);if(o.spoiler!==0)box(TRIM,HATCH-.3,topC(HATCH-.2)-.01,0,.2,.03,.9,.01)}
    else{box(ST,-h+.02,topC(-h)+.01,0,.03,.02,.5,.006,1)}});
  G=ROOFG;
  if(o.rails)for(const d of[-1,1]){const x0=o.rails[0],x1=o.rails[1],z=d*half0*.6;tube(ST,[[x0,topC(x0),z],[x0+.15,topC(x0+.15)+.09,z],[x1-.15,topC(x1-.15)+.09,z],[x1,topC(x1),z]],.022,.9)}
  if(o.sign){const sx=o.sign,y=topC(sx)+.09;box('#ffd21f',sx,y,0,.2,.14,.52,.04,.5);sign('TAXI',sx+.102,y,0,.44,.11,{bg:'#ffd21f',ry:Math.PI/2,px:256});sign('TAXI',sx-.102,y,0,.44,.11,{bg:'#ffd21f',ry:-Math.PI/2,px:256})}
  bar(TRIM,[o.aerial,topC(o.aerial),0],[o.aerial-.27,topC(o.aerial)+.2,0],.009);
  if(o.wing){G=BODY;for(const d of[-1,1])box(TRIM,-h+.18,topC(-h+.18)+.07,d*.55,.08,.14,.03,.008,.3);box(TRIM,-h+.15,topC(-h+.15)+.15,0,.26,.035,1.55,.012,.6)}
  G=BODY;if(o.spare){cyl('#23222a',-h-.19,ty-.14,0,r*.95,.2,'x',.12,G,r*.95,36);cyl(C,-h-.3,ty-.14,0,r*.66,.04,'x',.8,G,r*.66,28);cyl(ST,-h-.325,ty-.14,0,r*.18,.02,'x',1)}
  /* cabin */
  G=INNER;const dy=o.dy||0,dx=COWL-.97,fs=o.fsx,fl2=floorC(0);
  box('#33313a',(COWL+(rx-.1))/2,fl2+.06,0,COWL-rx+.1,.05,W*.86,.015,.1);box('#3a3944',dx+(-.1),fl2+.14,0,1.3,.13,.2,.04,.2);
  bar(ST,[fs+.26,fl2+.17,0],[fs+.32,fl2+.38+dy*.5,0],.018,1);ball(TRIM,fs+.32,fl2+.41+dy*.5,0,.04,.045,.04,.5);bar(TRIM,[fs-.09,fl2+.19,0],[fs+.06,fl2+.3,0],.022,.3);
  for(const z of[.28,.4,.52])box('#8b909b',COWL-.14,fl2+.2,z,.04,.14,.06,.008,.5).rotation.z=-.5;
  const sh=(pts)=>shell(o.dash||'#2b2a33',pts.map(([x,y,q])=>[x+dx,y+dy,q]),W*.86,{bev:.04,gl:.25});
  sh([[.72,.72,.06],[.96,.72],[.98,.94,.1],[.78,.98,.08],[.66,.9,.06]]);box('#8a6a52',.665+dx,.83+dy,-.3,.015,.05,.7,.006,.3);
  box('#10101a',.66+dx,.87+dy,0,.02,.14,.24,.008,.8);box('#4fb4dc',.646+dx,.87+dy,0,.004,.1,.2,.002,1);for(const z of[-.68,-.17,.17,.68]){cyl(ST,.668+dx,.9+dy,z,.045,.02,'x',1);cyl('#17161d',.656+dx,.9+dy,z,.034,.008,'x',.1)}
  for(const z of[.31,.47]){cyl('#10101a',.66+dx,.95+dy,z,.05,.015,'x',.4);bar('#e8453c',[.648+dx,.95+dy,z],[.648+dx,.975+dy,z+.022],.004)}
  const sw=new T.TorusGeometry(.17,.022,10,32);sw.rotateY(Math.PI/2);sw.rotateZ(.38);M_(sw,TRIM,.3,.56+dx,.9+dy,.4);for(const a of[0,2.1,-2.1])bar(TRIM,[.56+dx,.9+dy,.4],[.56+dx,.9+dy+Math.cos(a)*.155,.4+Math.sin(a)*.155],.016,.3);cyl(TRIM,.56+dx,.9+dy,.4,.05,.04,'x',.4);bar(TRIM,[.58+dx,.89+dy,.4],[.74+dx,.82+dy,.4],.03);
  const base=fl2+.27+dy*.3;
  const chair=(x,z)=>{box(SEAT,x,base,z,.46,.14,.5,.06,.2);box(SEAT2,x,base+.078,z,.36,.025,.3,.012,.2);const b=box(SEAT,x-.27,base+.33,z,.13,.62,.48,.06,.2);b.rotation.z=.17;const c=box(SEAT2,x-.205,base+.32,z,.02,.46,.28,.01,.2);c.rotation.z=.17;for(const e of[-.06,.06])bar(ST,[x-.33,base+.62,z+e],[x-.35,base+.71,z+e],.008,1);box(SEAT,x-.355,base+.74,z,.1,.14,.26,.05,.2);box('#24232b',x,base-.12,z,.42,.1,.44,.02,.2)};
  const bench=(x,y)=>{box(SEAT,x,y,0,.46,.15,W*.8,.06,.2);const rb=box(SEAT,x-.29,y+.32,0,.14,.6,W*.8,.06,.2);rb.rotation.z=.2;for(const z of[-.42,.42]){box(SEAT2,x+.01,y+.082,z,.34,.022,.34,.01,.2);box(SEAT,x-.4,y+.67,z,.09,.12,.24,.04,.2)}};
  chair(fs,.4);chair(fs,-.4);if(o.rsx!==undefined)bench(o.rsx,base+.01);if(o.third!==undefined)bench(o.third,base+.07);
  if(o.rsx!==undefined)box('#33313a',(o.third!==undefined?o.third:o.rsx)-.54,base+.45,0,.3,.035,W*.74,.012,.15);
  box('#8a5a34',ws[0]-.06,topC(ws[0])-.09,0,.05,.05,.2,.02,.3);
  rider(fs-.06,base+.11,.4,{look:o.looks?o.looks[0]:0,s:o.rs||.56});if(o.rsx!==undefined)rider(o.rsx,base+.1,-.42,{look:o.looks?o.looks[1]:2,s:(o.rs||.56)-.02});
  G=BODY;for(const d of[.42,-.18])bar(TRIM,[ws[1]+.02+.01,beltC(ws[1])+.07,d],[ws[1]-.16,beltC(ws[1])+.19,d+.34],.01);
}
function B_carViews(L,H,fx,extra){const h=L/2,y=H/2;return Object.assign({
 'Full':{t:[0,y,0],y:.75,p:.22,w:L+.75},'Side':{t:[0,y,0],y:0,p:.02,w:L+.45},'Front':{t:[h-.9,y,0],y:Math.PI/2,p:.1,w:2.4},'Back':{t:[-h+.9,y+.05,0],y:-Math.PI/2+.3,p:.2,w:2.5},
 'Engine':{t:[fx+.05,.8,0],y:1.0,p:.65,w:2.3},'Cutaway':{t:[-.2,y,0],y:.15,p:.42,w:L*.8,cut:1},'Wheel':{t:[fx,.35,.8],y:.3,p:.1,w:1.1}},extra||{})}

/* shared two-wheeler parts. +x front, +z right */
const BK=(()=>{
  const K='#1f1e27',ST='#cfd6de',AL='#9aa1ac',SEATC='#24232b';
  const sgnp=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
  /* smooth body pod: stations [x, centreY, halfHeight, halfWidth] */
  function pod(c,st,e=.75,gl=.75,z0=0,n=22){
    const xs=st.map(s=>s[0]),fy=smooth(st.map(s=>[s[0],s[1]])),fh=smooth(st.map(s=>[s[0],s[2]])),fw=smooth(st.map(s=>[s[0],s[3]]));
    const rows=[];const ring=(x,k)=>range(0,Math.PI*2,n).map(a=>[x,fy(x)+fh(x)*k*sgnp(Math.sin(a),e),z0+fw(x)*k*sgnp(Math.cos(a),e)]);
    rows.push(ring(xs[0],.02),ring(xs[0]-.001,.85));for(const x of range(xs[0],xs.at(-1),Math.max(12,st.length*5)))rows.push(ring(x,1));rows.push(ring(xs.at(-1)+.001,.85),ring(xs.at(-1),.02));
    return loft(c,rows,gl)}
  /* mudguard arc round a wheel, angles from +x towards up */
  function fender(c,x,y,r,a0,a1,w,z0=0){const rows=range(a0,a1,18).map(a=>range(-1,1,10).map(u=>{const q=r-.038*u*u;return[x+Math.cos(a)*q,y+Math.sin(a)*q,z0+u*w]}));
    loft(c,rows,.7);for(const u of[-1,1])tube(c,range(a0,a1,18).map(a=>[x+Math.cos(a)*(r-.038),y+Math.sin(a)*(r-.038),z0+u*w]),.008,.7)}
  /* thin wheel. style: 'alloy' 'split' 'tri' 'disc' 'spoke'. tread: 'rib' 'zig' 'block' 'slick' 'lug' */
  function wheel(x,r,tw,{style='alloy',disc,rim=style==='spoke'?ST:'#3a3a46',z=0,y=r,n=6,tread,white,wall,lip,spokes=28,spokeC=ST}={}){
    const g=new T.Group();g.position.set(x,y,z);G.add(g);Wh.push({g,r});tread=tread||(style==='spoke'?'rib':'zig');
    const TY='#23222a',ring=(R_,t,c,gl,zz=0,seg=48)=>M_(new T.TorusGeometry(R_,t,8,seg),c,gl,0,0,zz,g),rr=r-tw*.98;
    ring(r-tw*.5,tw*.5,TY,.12);
    const blk=(a,zz,w_,len,tilt=0)=>{const q=box('#111016',Math.cos(a)*(r-tw*.11),Math.sin(a)*(r-tw*.11),zz,tw*.2,len,w_,.003,0,g);q.rotation.set(tilt,0,a,'ZXY')};
    const N=Math.round(r*90);
    if(tread==='rib')for(const q of[-.22,0,.22])ring(r-tw*.5+Math.sqrt(1-4*q*q)*tw*.5,tw*.035,'#0f0e14',0,q*tw);
    else if(tread==='block')for(let i=0;i<N;i++){const a=i*Math.PI*2/N;blk(a,-tw*.2,tw*.34,r*.11);blk(a+Math.PI/N,tw*.2,tw*.34,r*.11)}
    else if(tread==='lug')for(let i=0;i<N;i++){const a=i*Math.PI*2/N;blk(a,0,tw*.78,r*.055)}
    else if(tread==='zig')for(let i=0;i<N;i++){const a=i*Math.PI*2/N;blk(a,-tw*.16,tw*.3,r*.045,.8);blk(a,tw*.16,tw*.3,r*.045,-.8)}
    else ring(r-tw*.02,tw*.04,'#0f0e14',0);
    for(const d of[-1,1]){if(white)ring(r-tw*.7,tw*.16,'#f2efe6',.4,d*tw*.4);if(wall)ring(r-tw*.66,tw*.11,wall,.3,d*tw*.43)}
    ring(rr,Math.min(.014,tw*.22),rim,.9);if(lip)for(const d of[-1,1])ring(rr-.012,.005,lip,.9,d*.018);
    const arm=(a,r0,r1,wd,c=rim,zz=0)=>{const s=box(c,Math.cos(a)*(r0+r1)/2,Math.sin(a)*(r0+r1)/2,zz,r1-r0,wd,.02,.006,.8,g);s.rotation.z=a};
    if(style==='spoke'){for(let i=0;i<spokes;i++){const a=i*Math.PI*2/spokes,s=i%2?1:-1,b=(i+(i%2?3:-3))*Math.PI*2/spokes;tube(spokeC,[[Math.cos(b)*.035,Math.sin(b)*.035,s*.045],[Math.cos(a)*rr,Math.sin(a)*rr,0]],.0028,1,g)}}
    else if(style==='split')for(let i=0;i<5;i++){const a=i*Math.PI*.4;for(const e of[-1,1]){const p=[Math.cos(a)*.04,Math.sin(a)*.04,0],q=[Math.cos(a+e*.24)*rr,Math.sin(a+e*.24)*rr,0];tube(rim,[p,q],.011,.9,g)}}
    else if(style==='tri')for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.3;arm(a,0,rr,.075);arm(a,rr*.25,rr*.8,.022,'#15141b',.012);arm(a,rr*.25,rr*.8,.022,'#15141b',-.012)}
    else if(style==='disc'){cyl(rim,0,0,0,rr,.028,'z',.9,g,rr,40);for(const d of[-1,1]){for(let i=0;i<5;i++){const a=i*Math.PI*.4;cyl('#dfe6ee',Math.cos(a)*rr*.6,Math.sin(a)*rr*.6,d*.016,rr*.16,.004,'z',1,g)}ring(rr*.34,.006,'#dfe6ee',1,d*.017,32)}}
    else for(let i=0;i<n;i++)arm(i*Math.PI*2/n,0,rr*.98,.028);
    cyl(AL,0,0,0,.045,.11,'z',.7,g);for(const d of[-1,1])cyl(ST,0,0,d*.062,.02,.015,'z',1,g);
    if(disc){M_(new T.TorusGeometry(disc*.78,disc*.22,2,36),'#b8c0ca',1,0,0,-.058,g);for(let i=0;i<5;i++){const a=i*Math.PI*.4,s=box(AL,Math.cos(a)*disc*.3,Math.sin(a)*disc*.3,-.058,disc*.6,.016,.006,.002,.8,g);s.rotation.z=a}}
    return g}
  /* everything built in fn turns with the handlebar */
  function steerGroup(px,fn){const g=new T.Group(),inner=new T.Group();g.position.x=px;inner.position.x=-px;g.add(inner);G.add(g);g.rotation.order='YZX';Wh.push({g,r:1e12,front:true});const old=G;G=inner;fn();G=old}
  function spring(a,b,r,turns=9,c=ST,wire=.008){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length();d.normalize();const u=V(0,0,1).cross(d).normalize(),w=d.clone().cross(u);
    tube(c,range(0,1,turns*10).map(t=>{const q=t*turns*Math.PI*2,p=A.clone().addScaledVector(d,.04+t*(L-.08)).addScaledVector(u,Math.cos(q)*r).addScaledVector(w,Math.sin(q)*r);return[p.x,p.y,p.z]}),wire,.8);
    bar(AL,a,b,r*.45,.6);ball(K,...a,.025,.025,.025,.4);ball(K,...b,.025,.025,.025,.4)}
  /* air-cooled engine: crankcase, finned cylinder, head, carburettor, plug lead, kick and gear levers */
  function engine(x,y,{tilt=-.35,big=1}={}){
    pod('#4a4c57',[[x-.19*big,y,.055,.07],[x-.1*big,y,.105*big,.1],[x+.08*big,y-.005,.1*big,.1],[x+.17*big,y,.05,.07]],.7,.5);
    for(const d of[-1,1]){cyl(AL,x-.04,y,d*.11,.09*big,.035,'z',.8);cyl(ST,x-.04,y,d*.132,.04,.012,'z',1);for(let i=0;i<5;i++){const a=i*1.257;cyl(K,x-.04+Math.cos(a)*.065*big,y+Math.sin(a)*.065*big,d*.129,.008,.008,'z',.3)}}
    const ux=-Math.sin(tilt),uy=Math.cos(tilt),at=t=>[x+.07+ux*t,y+.06+uy*t];
    for(let i=0;i<8;i++){const[p,q]=at(.02+i*.028),f=box(i<6?'#777c88':AL,p,q,0,.17*big-(i>5?.04:0),.011,.19*big,.004,.6);f.rotation.z=tilt}
    {const[p,q]=at(.11),f=box('#3a3b46',p,q,0,.11,.21,.12,.03,.4);f.rotation.z=tilt;const[hx,hy]=at(.255);const h=box(AL,hx,hy,0,.13*big,.05,.14,.022,.7);h.rotation.z=tilt;
      cyl('#f4f6f8',hx+.075,hy,.03,.012,.04,'x',.5);tube('#111',[[hx+.09,hy,.03],[hx+.14,hy+.08,.05],[x+.02,hy+.11,.03]],.007,.2)}
    cyl('#8b919b',x-.12,y+.17,0,.04,.09,'x',.7);tube('#111',[[x-.16,y+.17,0],[x-.22,y+.21,0],[x-.27,y+.23,0]],.028,.3);
    tube(ST,[[x-.02,y,.14],[x-.1,y+.03,.16],[x-.17,y+.11,.17]],.011,1);cyl(K,x-.17,y+.11,.2,.016,.07,'z',.2);
    bar(ST,[x-.02,y-.05,-.13],[x+.16,y-.08,-.15],.009,1);cyl(K,x+.16,y-.08,-.17,.014,.05,'z',.2)}
  function chain(x0,y0,x1,y1,r0=.085,r1=.035,z=-.085){
    for(const[x,y,r]of[[x0,y0,r0],[x1,y1,r1]]){cyl('#8b919b',x,y,z,r*.9,.008,'z',.8);for(let i=0;i<14;i++){const a=i*.449;box('#8b919b',x+Math.cos(a)*r*.93,y+Math.sin(a)*r*.93,z,.012,.012,.007,.002,.8)}}
    const p=[];for(let i=0;i<=8;i++){const a=Math.PI/2+i*Math.PI/8;p.push([x0+Math.cos(a)*r0,y0+Math.sin(a)*r0,z])}for(let i=0;i<=6;i++){const a=-Math.PI/2+i*Math.PI/6;p.push([x1+Math.cos(a)*r1,y1+Math.sin(a)*r1,z])}p.push(p[0]);
    tube('#44424c',p,.009,.5)}
  function meter(x,y,z,r,rz=.6){const c=tex(256,256,g=>{g.fillStyle='#10101a';g.fillRect(0,0,256,256);g.strokeStyle='#fff';g.fillStyle='#fff';g.font='bold 24px sans-serif';g.textAlign='center';for(let i=0;i<=8;i++){const a=Math.PI*(.75+i*.1875);g.lineWidth=5;g.beginPath();g.moveTo(128+Math.cos(a)*100,128+Math.sin(a)*100);g.lineTo(128+Math.cos(a)*118,128+Math.sin(a)*118);g.stroke();g.fillText(i*20,128+Math.cos(a)*76,136+Math.sin(a)*76)}g.strokeStyle='#ff4a3d';g.lineWidth=8;g.beginPath();g.moveTo(128,128);g.lineTo(60,160);g.stroke();g.fillText('km/h',128,200)});
    const g=new T.Group();g.position.set(x,y,z);g.rotation.z=rz;G.add(g);cyl(K,0,-.02,0,r*1.12,.05,'y',.4,g);M_(new T.TorusGeometry(r*1.05,r*.09,8,30),ST,1,0,.008,0,g).rotation.x=Math.PI/2;
    const f=M_(new T.CircleGeometry(r,32),new T.MeshBasicMaterial({map:c}),0,0,.009,0,g);f.rotation.set(-Math.PI/2,0,-Math.PI/2)}
  /* handlebar with grips, levers, switches, mirrors, cables */
  function handlebar(x,y,half,{rise=.05,back=.1,mirrorC=K,mirrors=true,cables=true}={}){
    tube(ST,[[x-back,y+rise,-half],[x-back*.45,y+rise*.9,-half*.62],[x,y,-.1],[x,y,.1],[x-back*.45,y+rise*.9,half*.62],[x-back,y+rise,half]],.013,.9);
    for(const d of[-1,1]){const gx=x-back,gy=y+rise;cyl('#111015',gx-.004,gy,d*(half+.045),.022,.11,'z',.1);cyl(ST,gx-.004,gy,d*(half+.108),.024,.015,'z',1);box(K,gx+.012,gy,d*(half-.03),.05,.045,.045,.012,.5);box(d>0?'#c8201c':'#e8b820',gx-.012,gy+.026,d*(half-.03),.016,.012,.016,.004,.5);
      tube(ST,[[gx+.04,gy,d*(half-.035)],[gx+.075,gy-.004,d*half],[gx+.055,gy-.006,d*(half+.09)]],.007,1);ball(ST,gx+.055,gy-.006,d*(half+.092),.011,.011,.011,1);
      if(mirrors){tube(K,[[gx+.02,gy+.02,d*(half-.06)],[gx+.035,gy+.15,d*(half-.02)],[gx+.01,gy+.2,d*(half+.06)]],.007,.4);ball(mirrorC,gx+.01,gy+.215,d*(half+.075),.028,.05,.068,.8);ball('#bfe0f5',gx-.014,gy+.215,d*(half+.075),.008,.04,.056,1)}
      if(cables)tube('#111',[[gx+.02,gy,d*(half-.06)],[x+.09,y-.02,d*.12],[x+.08,y-.2,d*.05]],.0055,.2)}}
  function headlamp(x,y,r){ball(K,x-.03,y,0,.09,r*1.15,r*1.2,.5);lamp('head',x+.04,y,0,r)}
  function blinker(x,y,z,dx=.02){bar(K,[x-dx,y,z*.55],[x,y,z],.009,.4);ball(K,x-.012,y,z,.035,.028,.028,.4);lamp('ind',x+.008,y,z,.026)}
  /* centre stand (button) and side stand */
  function stand(x,y,label='Stand'){on(label+' ▼',label+' ▲');part(x,y,0,{rz:1.42},()=>{for(const d of[-1,1]){bar('#3a3944',[x,y,d*.09],[x-(y-.02),y+.0,d*.13],.014,.4);box(K,x-(y-.02),y,d*.14,.07,.022,.05,.006,.3)}bar('#3a3944',[x-y*.7,y,-.115],[x-y*.7,y,.115],.011,.4)})}
  function sideStand(x,y){tube('#3a3944',[[x,y,-.12],[x-.14,y-.12,-.2],[x-.24,.075,-.22]],.012,.4);box(K,x-.245,.068,-.225,.08,.018,.04,.006,.3)}
  function plates(fx,fy,rx,ry,t,yellow){numberPlate(t,fx,fy,0,Math.PI/2,yellow);numberPlate(t,rx,ry,0,-Math.PI/2,yellow)}
  const views=(L,h,wx,hx,extra={})=>Object.assign({'Full':{t:[0,h*.6,0],y:.7,p:.2,w:L*1.3},'Side':{t:[0,h*.55,0],y:0,p:.02,w:L*1.18},'Front':{t:[wx*.6,h*.65,0],y:Math.PI/2,p:.08,w:1.4},'Back':{t:[-wx*.6,h*.6,0],y:-Math.PI/2+.35,p:.18,w:1.4},
    'Meter':{t:[hx,h*.95,0],y:-Math.PI/2,p:1.15,w:.85}},extra);
  return{pod,fender,wheel,steerGroup,spring,engine,chain,meter,handlebar,headlamp,blinker,stand,sideStand,plates,views,K,ST,AL,SEATC}
})();

/* a seated driver whose arms reach for the grips at (gx,gy) with half width gz. Draws its own cards into the
   viewer's cache (the extra look entry keeps the key apart from ordinary riders). Legs hang astride in front/back view. */
function driver(x,y,z,o,gx,gy,gz){const s=o.s||.66,u=.0045*s,look=LOOKS[o.look||0],
    dx=Math.max(-112,Math.min(112,(gx-x)/u)),gw=Math.max(40,Math.min(112,gz/u)),cy=Math.max(232,Math.min(300,292-(gy-y)/u));
  rider(x,y,z,o);const r=Rd.at(-1);r.look=[look[0],look[1],'hold'+[dx|0,gw|0,cy|0].join('_')];
  for(const view of['front','side','back']){const key=[view,r.face,r.look,r.sit].join();if(PUP[key])continue;
    const c=document.createElement('canvas');c.width=512;c.height=800;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
    const side=view==='side';drawMan({g,t},{side:side?1:0,back:view==='back',sit:side?1:0,face:r.face,look:{shirt:look[0],pants:look[1]},
      handR:side?[128+dx,cy]:[128+gw,cy],handL:side?[128+dx-10,cy+5]:[128-gw,cy]});PUP[key]=t}}

/* fittings shared by the tea and tiffin carts */
const FIT={
  /* gas cylinder slung under the deck with its hose to the burner */
  cylinder(x,y,z,bx,by,bz){const{K,ST}=BK;cyl('#d8262f',x,y,z,.13,.3,'y',.7);ball('#d8262f',x,y+.15,z,.13,.05,.13,.7);ball('#d8262f',x,y-.15,z,.13,.04,.13,.7);M_(new T.TorusGeometry(.07,.012,6,24),'#d8262f',.5,x,y+.21,z).rotation.x=Math.PI/2;cyl(ST,x,y+.21,z,.022,.05,'y',1);
    tube('#e8741c',[[x,y+.23,z],[x+.14,y+.27,z+.08],[bx,by-.1,bz+.05],[bx,by,bz]],.012,.4)},
  burner(x,y,z,r){const{K,ST}=BK;box('#3a3944',x,y+.04,z,r*2.3,.07,r*2.3,.02,.5);M_(new T.TorusGeometry(r*.55,.012,6,24),K,.4,x,y+.085,z).rotation.x=Math.PI/2;for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;bar(K,[x,y+.09,z],[x+Math.cos(a)*r,y+.09,z+Math.sin(a)*r],.008)}
    for(let i=0;i<10;i++){const a=i*.628,f=ball(paint('#4fb8ff',1,.9),x+Math.cos(a)*r*.55,y+.105,z+Math.sin(a)*r*.55,.01,.022,.01,1)}cyl('#111015',x,y+.035,z+r*1.2,.025,.04,'z',.3)},
  /* cupboard under the deck with two doors that swing out to the +z side */
  cupboard(y,col,inside){const{K,ST}=BK,x0=-.3,x1=.3,h=.3,cy=y-.3,zz=.34;box(col,0,cy-h/2,0,x1-x0,.028,zz*2,.006,.3);for(const x of[x0,0,x1])box(col,x,cy,0,.022,h,zz*2,.005,.3);box(col,0,cy,-zz,x1-x0,h,.022,.005,.3);box(col,0,cy+h/2,0,x1-x0,.022,zz*2,.005,.3);
    inside(cy-h/2+.015);on('Cupboard ▲','Cupboard ▼');
    for(const[hx,a,b,ry]of[[x0,x0,-.006,-1.7],[x1,.006,x1,1.7]])part(hx,cy,zz,{ry},()=>{box(col,(a+b)/2,cy,zz+.012,b-a-.008,h,.022,.006,.4);box('#f4e3b5',(a+b)/2,cy,zz+.026,b-a-.07,h-.08,.006,.002,.3);ball(ST,hx<0?b-.04:a+.04,cy,zz+.04,.018,.018,.018,1)})}
};

/* four wheel Indian push cart (thela): front axle turns, rear handle, plank deck */
const CARTS=(()=>{
  const{wheel,steerGroup,K,ST,AL}=BK,W1='#a9743f',W2='#8a5a2c';
  function base({deck=W1,paintC=W2,L=1.8,W=1.02,y=.72,r=.31,tyre={},tw=.05}={}){
    const fx=L/2-.32,rx=-L/2+.32;G=BODY;
    for(let i=0;i<8;i++)box(i%2?deck:'#b9834c',0,y,-W/2+(i+.5)*W/8,L,.045,W/8-.008,.006,.12);
    for(const d of[-1,1]){box(paintC,0,y-.055,d*(W/2-.02),L,.075,.04,.008,.3);for(const x of[rx,fx])box(paintC,x,y-.11,d*.3,.09,.05,.08,.008,.3)}
    for(const x of[-L/2+.03,rx,0,fx,L/2-.03])box(paintC,x,y-.055,0,.06,.075,W-.06,.008,.3);
    bar('#3a3944',[rx,r,-W/2-.08],[rx,r,W/2+.08],.022,.5);for(const d of[-1,1]){bar('#3a3944',[rx,r,d*.3],[rx,y-.08,d*.3],.02,.4);bar('#3a3944',[rx,r,d*.3],[rx+.25,y-.09,d*.3],.012,.4);
      wheel(rx,r,tw,Object.assign({style:'spoke',z:d*(W/2+.08)},tyre))}
    cyl('#3a3944',fx,y-.14,0,.14,.04,'y',.5);
    steerGroup(fx,()=>{bar('#3a3944',[fx,r,-W/2-.08],[fx,r,W/2+.08],.022,.5);box('#3a3944',fx,y-.175,0,.1,.04,.66,.008,.4);for(const d of[-1,1]){bar('#3a3944',[fx,r,d*.3],[fx,y-.17,d*.3],.02,.4);wheel(fx,r,tw,Object.assign({style:'spoke',z:d*(W/2+.08)},tyre))}});
    /* push handle */
    for(const d of[-1,1])tube(ST,[[-L/2,y-.05,d*.36],[-L/2-.18,y+.12,d*.38],[-L/2-.24,y+.28,d*.38]],.018,.8);
    bar(ST,[-L/2-.24,y+.28,-.4],[-L/2-.24,y+.28,.4],.02,.8);cyl('#111015',-L/2-.24,y+.28,0,.028,.3,'z',.1);
    return{fx,rx,L,W,y,r,top:y+.023}}
  /* four posts and a striped cloth roof with scalloped edge */
  function canopy(cols,{x=1.6,z=.96,y0=.75,y1=1.95,rise=.16}={}){G=BODY;
    for(const sx of[-1,1])for(const sz of[-1,1]){bar(ST,[sx*x/2,y0,sz*z/2],[sx*x/2,y1,sz*z/2],.017,.9)}
    G=ROOFG;const n=10,h=z/2+.1,half=x/2+.1;
    for(let i=0;i<n;i++){const a=-half+i*2*half/n,b=a+2*half/n,col=cols[i%cols.length];
      const rows=range(-1,1,10).map(u=>[a,b].map(px=>[px,y1+rise*(1-u*u),u*h]));loft(col,rows,.2);
      for(const d of[-1,1]){const s=new T.Shape();s.moveTo(a,0);s.lineTo(b,0);s.lineTo(b,-.08);s.quadraticCurveTo((a+b)/2,-.19,a,-.08);const g=new T.ShapeGeometry(s);M_(g,col,.2,0,y1,d*h)}}
    for(const d of[-1,1])bar(ST,[-half,y1,d*h],[half,y1,d*h],.014,.9);
    for(const px of[-x/2,x/2])tube(ST,range(-1,1,10).map(u=>[px,y1-.01+rise*(1-u*u),u*z/2]),.012,.9);G=BODY;
    /* hanging bulb that lights the counter at night */
    const by=y1-.14;bar(K,[0,y1+rise,0],[0,by+.04,0],.005);cyl(K,0,by+.05,0,.028,.05,'y',.3);
    const l=new T.PointLight('#ffd39a',0,4,1.4);l.position.set(0,by-.08,.2);BODY.add(l);lamp('ind',0,by,0,.045).onBeforeRender=()=>{l.intensity=night?5:0}}
  /* steel pot with a lid that lifts */
  function pot(x,y,z,r,h,{c='#d5dce4',lid,food}={}){const pts=[[0,0],[r*.82,0],[r*.98,h*.18],[r,h*.82],[r*.93,h],[r*1.05,h*1.04]].map(p=>new T.Vector2(...p));M_(new T.LatheGeometry(pts,28),c,1,x,y,z);
    if(food)cyl(food,x,y+h*.88,z,r*.93,.02,'y',.2);
    const lidf=()=>{M_(new T.LatheGeometry([[.001,.05],[r*.5,.04],[r*.9,.018],[r*1.04,0]].map(p=>new T.Vector2(...p)),28),ST,1,x,y+h*1.04,z);ball(K,x,y+h*1.04+.065,z,.022,.018,.022,.4)};
    if(lid){on('Lids ▲','Lids ▼');part(x-r,y+h,z,{rz:1.9},lidf)}else lidf()}
  const lathe=(c,pts,x,y,z,gl=.6)=>M_(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),22),c,gl,x,y,z);
  const glass=(x,y,z,full='#c98a4a')=>{lathe(paint('#cfeaf5',1,.35),[[0,0],[.026,0],[.035,.095]],x,y,z,1);cyl(full,x,y+.045,z,.027,.075,'y',.3,undefined,.031)};
  return{base,canopy,pot,lathe,glass}
})();
const CARTV=(extra,h=2.1)=>Object.assign({'Full':{t:[-.1,h*.48,0],y:.55,p:.2,w:3},'Side':{t:[-.1,h*.48,0],y:0,p:.03,w:2.9},'Front':{t:[.7,h*.48,0],y:Math.PI/2,p:.1,w:2},'Back':{t:[-.8,h*.48,0],y:-Math.PI/2+.45,p:.2,w:2},
  'Counter':{t:[0,.95,0],y:.25,p:.55,w:2},'Wheels':{t:[.58,.34,.5],y:.45,p:.16,w:1.1}},extra);

/* Indian roadster bicycle, used by the bicycle and the vendor cycle */
const CYCLE=({c='#1d1c24',who=0,carrier=true,num,tyre={}}={})=>{
  const{wheel,steerGroup,spring,stand,K,ST,AL,SEATC,fender}=BK;
  const fx=.58,rx=-.54,r=.34,bb=[-.06,.3],st=[-.22,.86],hb=[.38,.74],ht=[.33,.9];G=BODY;
  const T_=(a,b,rad=.017,col=c,z0=0,z1=0)=>bar(col,[a[0],a[1],z0],[b[0],b[1],z1],rad,.8);
  T_(bb,st,.019);T_(st,ht,.017);T_([-.19,.78],[.355,.82],.012);T_(bb,hb,.022);T_(hb,ht,.027);
  for(const d of[-1,1]){T_(bb,[rx,r],.012,c,d*.04,d*.065);T_([-.215,.83],[rx,r],.01,c,d*.025,d*.065)}
  cyl(AL,bb[0],bb[1],0,.04,.14,'z',.7);cyl(c,.33,.9,0,.034,.025,'y',.8);
  /* saddle on springs, seat post */
  bar(ST,[st[0],st[1],0],[-.25,.93,0],.014,1);for(const d of[-1,1])spring([-.33,.91,d*.05],[-.33,.975,d*.05],.022,4,ST,.006);
  BK.pod(SEATC,[[-.38,.995,.022,.085],[-.31,.99,.028,.09],[-.23,.985,.022,.045],[-.13,.98,.014,.018]],.7,.2);
  /* chainring, chain, full chain guard, cranks and pedals */
  M_(new T.TorusGeometry(.085,.009,6,36),AL,1,bb[0],bb[1],.075);for(let i=0;i<5;i++){const a=i*1.257+.3;bar(AL,[bb[0],bb[1],.075],[bb[0]+Math.cos(a)*.085,bb[1]+Math.sin(a)*.085,.075],.008,1)}
  tube('#3a3942',[[bb[0],bb[1]+.092,.068],[rx,r+.036,.068],[rx-.034,r,.068],[rx,r-.036,.068],[bb[0],bb[1]-.092,.068],[bb[0]+.092,bb[1],.068],[bb[0],bb[1]+.092,.068]],.007,.4);cyl(AL,rx,r,.068,.033,.012,'z',.9);
  BK.pod(c,[[rx+.02,r+.05,.014,.008],[-.3,.37,.05,.012],[bb[0]+.02,bb[1]+.085,.048,.014],[bb[0]+.12,bb[1]+.07,.02,.008]],.7,.8,.095);
  for(const[d,a]of[[1,-.5],[-1,2.64]]){const ex=bb[0]+Math.cos(a)*.17,ey=bb[1]+Math.sin(a)*.17;bar(ST,[bb[0],bb[1],d*.095],[ex,ey,d*.11],.012,1);box(K,ex,ey,d*.155,.09,.028,.075,.008,.3);for(const e of[-.03,.03])box('#f08a24',ex+e*1.5,ey,d*.155,.012,.014,.05,.003,.7)}
  /* mudguards, rear carrier, lock, reflector, stand */
  fender(c,rx,r,r+.04,.3,3.0,.035);
  if(carrier){for(const z of[-.085,0,.085])bar(K,[-.79,.73,z],[-.38,.73,z],.009,.5);for(const x of[-.79,-.59,-.38])bar(K,[x,.73,-.095],[x,.73,.095],.009,.5);for(const d of[-1,1]){bar(K,[-.7,.73,d*.085],[rx,r,d*.08],.009,.5);bar(K,[-.4,.73,d*.08],[-.24,.79,d*.02],.009,.5)}}
  lamp('tail',rx-.385,.46,0,.014,.05,.04);
  M_(new T.TorusGeometry(.06,.01,6,20,4.6),ST,1,-.34,.66,.05).rotation.z=-.8;
  stand(-.3,.25);
  steerGroup(.34,()=>{
    for(const d of[-1,1]){tube(c,[[hb[0]-.005,hb[1]-.01,d*.035],[.47,.55,d*.055],[.54,.42,d*.06],[fx,r,d*.058]],.013,.8)}
    bar(K,[hb[0],hb[1],-.045],[hb[0],hb[1],.045],.018,.4);bar(ST,[.33,.9,0],[.3,1.05,0],.015,1);
    tube(ST,[[.17,1.02,-.29],[.25,1.04,-.28],[.33,1.06,-.16],[.31,1.055,0],[.33,1.06,.16],[.25,1.04,.28],[.17,1.02,.29]],.012,1);
    for(const d of[-1,1]){tube('#111015',[[.2,1.028,d*.29],[.12,1.015,d*.295]],.02,.1);
      tube(ST,[[.3,1.05,d*.17],[.3,1.0,d*.22],[.2,.98,d*.3],[.13,.975,d*.31]],.007,1);tube(ST,[[.33,1.03,d*.1],[.4,.9,d*.07],[d>0?fx-.02:.36,d>0?.68:.8,d*.06]],.005,1)}
    ball(ST,.33,1.09,-.11,.032,.022,.032,1);bar(K,[.31,1.06,-.11],[.33,1.085,-.11],.006);
    BK.pod(ST,[[.39,.86,.02,.02],[.43,.86,.042,.042],[.47,.86,.05,.05]],1,1);lamp('head',.476,.86,0,.042);bar(ST,[.34,.86,0],[.4,.86,0],.008,1);
    fender(c,fx,r,r+.04,.45,2.65,.035);box('#f4f6f8',fx+r*.92+.02,r+r*.5,0,.012,.07,.05,.004,.6);
    wheel(fx,r,tyre.tw||.036,Object.assign({style:'spoke',spokes:32},tyre));
    for(const d of[-1,1])box('#22212a',fx-.16,r+.33,d*.035,.05,.02,.02,.004,.2);
  });
  wheel(rx,r,tyre.tw||.036,Object.assign({style:'spoke',spokes:32},tyre));
  G=INNER;if(who!==null)driver(-.22,.955,0,{look:who,s:.68,h:Math.PI/2},.15,1.02,.29);G=BODY;
};
const CYCV=(extra)=>BK.views(1.85,1.15,.58,.32,Object.assign({'Meter':{t:[.3,1.02,0],y:1.9,p:.55,w:.95},'Pedals':{t:[-.1,.33,0],y:.15,p:.08,w:.95},'Front wheel':{t:[.58,.36,0],y:.55,p:.12,w:1},'Carrier':{t:[-.56,.66,0],y:-.8,p:.55,w:1}},extra));

/* one motorcycle frame, three styles. used by the bike files */
const MOTO=(cfg)=>{
  const{pod,fender,wheel,steerGroup,spring,engine,chain,meter,handlebar,headlamp,blinker,stand,sideStand,K,ST,AL,SEATC}=BK;
  const{c,style='commuter',fx,rx,rf,rr,seatY,stripe='#e8e8ee',load,rider:who=0,num='TS 09 AB 4521',yellow}=cfg;
  const sport=style==='sport',cr=style==='cruiser';
  const hx=fx-(cr?.36:sport?.24:.24),hy=cr?.88:sport?.9:.93;          /* steering head */
  G=BODY;
  /* frame */
  const sp=[rx+.34,.42];
  for(const d of[-1,1]){tube(K,[[hx,hy-.06,d*.03],[hx-.24,seatY-.04,d*.08],[-.2,seatY-.09,d*.11],[rx+.05,seatY-.07,d*.1],[rx-.16,seatY-.02,d*.08]],.02,.4);
    tube(K,[[hx-.02,hy-.14,d*.02],[.2,.5,d*.07],[.14,.28,d*.09],[-.14,.28,d*.09],[sp[0],sp[1],d*.09],[-.22,seatY-.1,d*.1]],.019,.4);
    /* swingarm and rear shocks */
    tube(cr?ST:K,[[sp[0],sp[1],d*.085],[rx,rr,d*.105]],.026,.6);
    spring([rx+.01,rr+.02,d*.135],[rx+.13,seatY-.1,d*.13],.033,9,cr?ST:'#e0342c')}
  bar(K,[sp[0],sp[1],-.11],[sp[0],sp[1],.11],.02);
  engine(cr?.04:.07,.37,{tilt:sport?-.55:cr?-.05:-.62,big:cr?1.18:sport?1.12:1});
  chain(rx,rr,-.1,.38,cr?.095:.085,.035);
  pod(cr?ST:K,[[rx-.09,rr,.04,.012],[rx,rr+.01,.11,.018],[-.3,.4,.075,.018],[-.08,.39,.055,.018]],.7,.7,-.105);
  /* exhaust */
  for(const d of cr?[1,-1]:[1]){tube(ST,[[.2,.5,d*.06],[.34,.4,d*.09],[.3,.25,d*.13],[0,.22,d*.15],[-.28,.25,d*.16]],.024,1);
    const m=sport?[[-.82,.5,.075,.062],[-.74,.49,.08,.065],[-.45,.37,.06,.052],[-.26,.27,.028,.028]]:cr?[[rx-.34,.27,.062,.05],[rx-.2,.27,.06,.05],[-.4,.26,.048,.04],[-.24,.25,.03,.028]]:[[-.93,.38,.052,.048],[-.82,.37,.064,.056],[-.5,.3,.05,.046],[-.26,.25,.028,.028]];
    pod(cr?ST:sport?'#8f96a2':ST,m,.9,1,d*.175);const e=m[0];cyl('#111',e[0]-.02,e[1],d*.175,.025,.05,'x',0);
    if(!cr)pod(K,[[m[1][0]+.02,m[1][1]+.045,.028,.02],[m[2][0],m[2][1]+.05,.03,.022],[m[2][0]+.14,m[2][1]+.01,.015,.015]],.6,.3,d*.215)}
  /* foot pegs, rear pegs, brake pedal */
  for(const d of[-1,1]){const px=cr?.36:sport?-.14:.08,py=cr?.3:sport?.38:.3;bar(K,[px,py,d*.08],[px,py,d*.24],.016);cyl('#111015',px,py,d*.25,.022,.09,'z',.1);
    tube(K,[[rx+.42,.46,d*.1],[rx+.34,.42,d*.2]],.012);cyl('#111015',rx+.34,.42,d*.23,.018,.08,'z',.1)}
  tube(ST,[[.1,.29,.16],[.26,.26,.17],[.32,.29,.18]],.01,1);
  /* body work */
  const ty=seatY+.08;
  if(sport){pod(c,[[-.04,ty-.04,.045,.075],[.08,ty+.05,.13,.165],[.24,ty+.07,.15,.19],[.4,ty+.01,.11,.14],[hx-.03,hy-.07,.05,.07]],.72,.95);
    for(const d of[-1,1]){pod(c,[[.02,.62,.035,.02],[.24,.6,.16,.035],[.44,.68,.14,.04],[.6,.78,.05,.02]],.6,.9,d*.155);pod('#24232c',[[.08,.55,.03,.014],[.28,.52,.085,.02],[.42,.58,.05,.012]],.6,.4,d*.187);tube(stripe,[[.08,.66,d*.197],[.3,.67,d*.204],[.55,.79,d*.182]],.012,.6)}
    pod(c,[[-.04,.22,.02,.04],[.1,.2,.055,.09],[.3,.22,.06,.085],[.4,.29,.02,.03]],.7,.9)}
  else if(cr){pod(c,[[-.12,ty-.07,.04,.06],[.04,ty+.01,.09,.14],[.2,ty+.07,.125,.165],[.36,ty+.07,.1,.13],[hx-.02,hy-.04,.05,.07]],.8,.95);
    for(const d of[-1,1])tube('#e3c46a',[[-.06,ty-.05,d*.085],[.14,ty+.03,d*.165],[.36,ty+.07,d*.132]],.008,.8)}
  else{pod(c,[[-.06,ty-.04,.05,.085],[.07,ty+.02,.1,.145],[.22,ty+.04,.115,.155],[.36,ty+.02,.09,.125],[hx-.02,hy-.05,.045,.06]],.72,.95);
    for(const d of[-1,1])tube(stripe,[[0,ty-.02,d*.125],[.17,ty+.02,d*.158],[.38,ty+.02,d*.122]],.011,.8)}
  for(const d of[-1,1])cyl(ST,.16,ty,d*(cr?.165:.152),.035,.008,'z',1);
  cyl(ST,cr?.2:.2,ty+(cr?.19:sport?.215:.155),0,.04,.025,'y',1);
  /* side panels and tail */
  for(const d of[-1,1]){pod(c,[[-.36,seatY-.17,.03,.012],[-.2,seatY-.18,.1,.028],[-.02,seatY-.2,.11,.028],[.1,seatY-.13,.03,.012]],.6,.9,d*.125);
    tube(stripe,[[-.3,seatY-.17,d*.152],[-.12,seatY-.21,d*.157],[.06,seatY-.14,d*.146]],.01,.7)}
  const tail=sport?[[rx-.2,seatY+.16,.015,.02],[rx-.08,seatY+.11,.055,.06],[rx+.16,seatY+.01,.075,.115],[-.22,seatY-.1,.06,.12],[-.06,seatY-.1,.03,.09]]
    :cr?[[rx-.02,seatY-.1,.02,.03],[rx+.14,seatY-.11,.045,.075],[rx+.3,seatY-.12,.05,.09],[-.2,seatY-.12,.03,.1]]
    :[[rx-.19,seatY+.01,.03,.035],[rx-.08,seatY-.01,.06,.075],[rx+.18,seatY-.07,.08,.12],[-.16,seatY-.1,.065,.125],[-.02,seatY-.09,.03,.09]];
  pod(c,tail,.7,.95);
  const tx=cr?rx-rr*.9-.02:tail[0][0],tY=cr?rr+rr*.82:tail[0][1];lamp('tail',tx-.012,tY,0,.025,.05,.1);
  for(const d of[-1,1])blinker(tx+.02,tY-.075,d*.15,-.02);
  /* seat */
  if(sport){pod(SEATC,[[-.44,seatY+.02,.02,.06],[-.3,seatY-.005,.04,.11],[-.1,seatY,.04,.11],[-.02,seatY+.05,.03,.08]],.7,.2);
    pod(SEATC,[[rx-.06,seatY+.155,.015,.04],[rx+.08,seatY+.11,.03,.08],[rx+.2,seatY+.06,.022,.085]],.7,.2)}
  else if(cr){pod(SEATC,[[-.44,seatY+.06,.02,.07],[-.3,seatY-.02,.05,.155],[-.14,seatY-.02,.05,.14],[-.04,seatY+.04,.035,.09]],.75,.2);
    pod(SEATC,[[rx-.02,seatY+.01,.02,.06],[rx+.1,seatY,.045,.11],[rx+.26,seatY-.02,.035,.1]],.75,.2)}
  else{pod(SEATC,[[rx-.08,seatY+.055,.02,.07],[rx+.08,seatY+.04,.048,.115],[-.24,seatY+.01,.048,.12],[-.04,seatY+.02,.045,.1],[.02,seatY+.06,.025,.075]],.6,.2);
    tube('#55535f',[[rx-.02,seatY+.085,-.085],[-.34,seatY+.055,-.11],[-.06,seatY+.06,-.09]],.004,.2)}
  /* grab rail */
  if(!cr)tube(sport?K:ST,[[rx+.2,seatY+.03,-.14],[rx-.08,seatY+(sport?.12:.075),-.13],[rx-.18,seatY+(sport?.16:.085),0],[rx-.08,seatY+(sport?.12:.075),.13],[rx+.2,seatY+.03,.14]],.015,.9);
  /* rear mudguard, saree guard, plate bracket */
  fender(cr?c:K,rx,rr,rr+.055,cr?.15:.45,cr?2.42:2.35,cr?.1:.078);
  bar(K,[tx+.08,tY-.04,0],[tx-.02,tY-.21,0],.014);box(K,tx-.03,tY-.2,0,.02,.11,.28,.006,.3);
  if(style==='commuter'){for(const k of[0,1,2])tube(ST,[[rx-.14,.46+k*.08,-.19],[rx+.1,.5+k*.08,-.2],[rx+.32,.5+k*.08,-.17]],.008,1);tube(ST,[[rx-.14,.46,-.19],[rx-.1,.72,-.16]],.01,1)}
  sideStand(-.08,.3);
  /* rear wheel */
  wheel(rx,rr,cr?.135:sport?.125:.09,Object.assign({style:cr?'spoke':'alloy'},cfg.wr||cfg.wf));
  /* front end */
  steerGroup(hx,()=>{
    for(const d of[-1,1]){const top=[hx-.035,hy+.05,d*.1],bot=[fx,rf,d*.1],m=[fx+(top[0]-fx)*.45,rf+(top[1]-rf)*.45,d*.1];
      bar(ST,m,top,cr?.026:.019,1);bar(cr?ST:sport?'#c9a04a':K,bot,m,cr?.04:.03,.7);cyl(K,m[0],m[1],m[2],cr?.044:.034,.035,'y',.3)}
    for(const k of[-.04,.06]){const t=(hy+k-rf)/(hy+.05-rf),b=box(K,fx+(hx-.035-fx)*t,hy+k,0,.09,.035,.26,.012,.5)}
    bar(K,[hx+.02,hy-.1,0],[hx-.035,hy+.09,0],.032,.4);
    fender(c,fx,rf,rf+.045,cr?.35:.6,cr?2.6:2.35,cr?.09:.066);
    wheel(fx,rf,cr?.095:.085,Object.assign({style:cr?'spoke':'alloy',disc:cr||sport?.15:.12},cfg.wf));
    const cx=fx-.055,cy=rf+.14;box('#c8201c',fx-.09,rf+.1,-.075,.06,.1,.04,.015,.6);tube('#111',[[cx-.03,cy-.04,-.09],[cx+.02,cy+.2,-.13],[hx+.02,hy-.02,-.1],[hx-.03,hy+.08,-.2]],.007,.2);
    const hbX=hx-.02,hbY=hy+(sport?.08:cr?.17:.13);
    if(cr){for(const d of[-1,1])tube(ST,[[hx-.035,hy+.07,d*.06],[hx-.04,hbY,d*.08]],.018,1)}
    handlebar(hbX,hbY,sport?.27:cr?.36:.31,{rise:sport?0:cr?.09:.045,back:sport?.07:cr?.2:.1,mirrorC:sport?c:K});
    meter(hx+.045,hy+(sport?.12:.15),0,cr?.062:.056,.55);
    const lx=hx+(sport?.17:cr?.1:.11),ly=hy-(sport?0:cr?-.02:.03);
    if(sport){pod(c,[[hx+.04,ly+.02,.08,.11],[lx,ly+.02,.105,.125],[lx+.09,ly,.06,.085],[lx+.12,ly-.01,.02,.03]],.7,.95);
      pane(lx-.02,ly+.16,0,.012,.14,.17,-.75);for(const d of[-1,1])lamp('head',lx+.115,ly,d*.04,.032)}
    else if(cr){headlamp(lx+.05,ly,.085);M_(new T.TorusGeometry(.098,.012,8,30),ST,1,lx+.095,ly,0).rotation.y=Math.PI/2}
    else{pod(c,[[hx+.03,ly,.07,.09],[lx,ly+.01,.11,.125],[lx+.07,ly,.09,.11],[lx+.085,ly,.05,.07]],.6,.95);lamp('head',lx+.092,ly,0,.066);
      pane(lx+.02,ly+.14,0,.01,.09,.15,-.5)}
    for(const d of[-1,1])blinker(lx+.02,ly-.04,d*.17);
    sign(num,hx+(sport?.2:cr?.13:.15),ly-(cr?.15:.14),0,.21,.062,{bg:yellow?'#ffd21f':'#fff',ry:Math.PI/2,px:256});
  });
  sign(num,tx-.042,tY-.2,0,.25,.085,{bg:yellow?'#ffd21f':'#fff',ry:-Math.PI/2,px:256});
  stand(-.04,.27);
  G=INNER;if(who!==null)driver(-.2,seatY+.04,0,{look:who,s:.72,h:Math.PI/2},hx-.02-(sport?.07:cr?.2:.1),hy+(sport?.08:cr?.26:.175),sport?.31:cr?.4:.35);G=BODY;
};
const BIKEV=(L,fx,extra)=>BK.views(L,1.1,fx,fx-.32,Object.assign({'Engine':{t:[.02,.42,0],y:.2,p:.1,w:1},'Front wheel':{t:[fx,.34,0],y:-.55,p:.1,w:.95},'Rear':{t:[-fx,.45,0],y:.55,p:.18,w:1.05}},extra));

/* step-through scooter body used by the petrol and electric scooter */
const SCOOT=({c,ev,rim='#3a3a46',accent='#cfd6de',who=2,num,yellow})=>{
  const{pod,fender,wheel,steerGroup,spring,meter,handlebar,blinker,stand,sideStand,K,ST,AL,SEATC}=BK;
  const fx=.66,rx=-.62,r=.225,hx=.47;G=BODY;
  /* frame, floorboard, rubber ribs, belly */
  for(const d of[-1,1]){tube(K,[[hx,.82,d*.02],[.44,.5,d*.05],[.34,.26,d*.1],[-.16,.25,d*.11],[-.34,.46,d*.11],[-.8,.64,d*.1]],.02,.4)}
  pod(c,[[-.2,.245,.035,.14],[-.08,.245,.05,.21],[.22,.245,.05,.215],[.4,.27,.05,.17],[.46,.33,.03,.08]],.45,.6);
  box('#2b2a34',.11,.303,0,.46,.022,.34,.008,.2);for(let z=-.14;z<=.141;z+=.047)box('#44434f',.11,.317,z,.42,.008,.016,.003,.2);
  box(K,.08,.19,0,.5,.07,.28,.03,.3);
  /* front apron: curved shield with inner panel and glove pocket */
  const front=smooth([[.34,.5],[.5,.55],[.7,.555],[.86,.52],[.95,.49]]),wid=smooth([[.34,.1],[.46,.19],[.68,.235],[.86,.2],[.95,.13]]),back=smooth([[.34,.42],[.55,.43],[.95,.42]]);
  const sheetAt=(off,n=18)=>range(.34,.95,18).map(y=>range(-1,1,n).map(u=>[back(y)+(front(y)-back(y))*Math.pow(1-Math.pow(Math.abs(u),2.4),.6)-off,y,u*wid(y)]));
  loft(c,sheetAt(0),.85);loft('#2b2a34',sheetAt(.035).map(row=>row.map(([x,y,z])=>[Math.min(x,back(y)+.025),y,z*.97])),.3);
  for(const u of[-1,1])tube(accent,range(.36,.94,14).map(y=>[back(y)+.006,y,u*wid(y)]),.01,.9);
  box(K,.4,.62,.07,.05,.11,.14,.02,.3);cyl('#2b6fd0',.385,.7,.1,.025,.09,'y',.6);tube(ST,[[.42,.74,-.02],[.37,.73,-.02],[.37,.69,-.02]],.008,1);
  cyl(ST,.385,.79,.06,.022,.014,'x',1);box('#111',.376,.79,.06,.006,.022,.006,.001,0);
  if(!ev){tube(accent,[[.545,.56,0],[.572,.7,0],[.548,.83,0]],.016,1);for(let i=0;i<4;i++)box(K,.556,.47-i*.028,0,.014,.01,.15-i*.025,.003,.2)}
  else{tube(paint('#8fe8ff',1,.95),[[.535,.5,-.1],[.572,.7,0],[.535,.5,.1]],.009,1);sign('e',.57,.76,0,.1,.1,{bg:c,fg:'#1f8a4f',ry:Math.PI/2,px:128})}
  /* rear body */
  const body=[[-.95,.66,.025,.04],[-.84,.63,.09,.11],[-.62,.56,.17,.19],[-.36,.52,.2,.2],[-.2,.49,.19,.17],[-.11,.46,.14,.09]];
  pod(c,body,.66,.85);
  for(const d of[-1,1]){tube(accent,[[-.86,.65,d*.104],[-.62,.6,d*.194],[-.36,.57,d*.204],[-.16,.48,d*.163]],.012,.9);pod('#2b2a34',[[-.5,.37,.02,.012],[-.36,.39,.06,.02],[-.2,.37,.03,.012]],.6,.3,d*.175);
    tube(K,[[-.44,.3,d*.13],[-.3,.27,d*.21]],.012);cyl('#111015',-.3,.27,d*.23,.02,.07,'z',.1);
    sign(ev?'VOLT':'ZIP 110',-.56,.505,d*.208,.24,.06,{bg:c,fg:ev?'#1f8a4f':'#fff',ry:d>0?0:Math.PI,px:256})}
  /* under seat storage with a half helmet, filler cap */
  box('#14131a',-.43,.712,0,.5,.016,.27,.007,0);ball('#f4f6f8',-.46,.718,0,.13,.095,.115,.8);box(K,-.33,.73,0,.03,.015,.18,.006,.3);
  if(ev){box('#2b6fb0',-.63,.724,0,.12,.02,.2,.008,.6);box('#1f8a4f',-.63,.736,0,.06,.006,.1,.002,.6)}else{cyl(AL,-.66,.718,0,.042,.025,'y',1);cyl(K,-.66,.736,0,.022,.014,'y',.3)}
  on('Seat ▲','Seat ▼');part(-.14,.76,0,{rz:-1.05},()=>{const seatG=G.parent,peek=M_(new T.PlaneGeometry(.001,.001),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,-.4,.75,0);
    peek.frustumCulled=false;peek.onBeforeRender=()=>{INNER.visible=seatG.rotation.z>-.15};pod(SEATC,[[-.76,.775,.02,.07],[-.62,.775,.043,.12],[-.4,.765,.048,.125],[-.22,.77,.05,.1],[-.13,.765,.03,.06]],.6,.2);
    box(K,-.44,.728,0,.55,.018,.22,.007,.3);tube('#55535f',[[-.7,.805,-.1],[-.45,.79,-.122],[-.2,.8,-.09]],.004,.2)});
  tube(ST,[[-.64,.74,-.17],[-.86,.79,-.12],[-.97,.79,0],[-.86,.79,.12],[-.64,.74,.17]],.017,.9);
  lamp('tail',-.962,.67,0,.02,.07,.13);for(const d of[-1,1])blinker(-.9,.64,d*.14,-.02);
  fender(K,rx,r,r+.055,.5,2.6,.085);box(K,-.91,.45,0,.03,.22,.1,.01,.3);box(K,-.935,.38,0,.015,.11,.26,.005,.3);sign(num,-.945,.38,0,.24,.085,{bg:yellow?'#ffd21f':'#fff',ry:-Math.PI/2,px:256});
  /* swinging engine / hub motor on the left, shock, exhaust */
  if(ev){for(const d of[-1,1])tube(ST,[[-.2,.3,d*.1],[rx,r,d*.1]],.03,.8);cyl('#44454f',rx,r,0,.12,.13,'z',.7);for(const d of[-1,1])cyl(AL,rx,r,d*.072,.07,.012,'z',1);tube('#e8741c',[[rx,r+.02,-.1],[-.4,.3,-.12],[-.24,.33,-.08]],.011,.4);
    box('#3d4350',-.36,.36,0,.3,.14,.22,.03,.5);for(let i=0;i<4;i++)box('#2b2f3a',-.46+i*.066,.36,0,.012,.15,.225,.003,.4)}
  else{pod('#4a4c57',[[rx-.1,r,.03,.03],[rx,r,.1,.05],[-.38,.27,.08,.05],[-.24,.3,.1,.06],[-.12,.3,.05,.04]],.7,.5,-.13);cyl(AL,rx,r,-.19,.065,.02,'z',.9);cyl(AL,-.27,.3,-.19,.06,.02,'z',.9);tube(ST,[[-.3,.3,-.2],[-.36,.36,-.21],[-.46,.38,-.21]],.011,1);
    cyl('#6d7280',-.14,.3,0,.09,.17,'z',.5);for(let i=0;i<6;i++)box(AL,-.1+i*.022,.31,0,.01,.15-i*.008,.17,.003,.6);
    tube(ST,[[-.08,.29,.08],[-.14,.2,.14],[-.34,.22,.16],[-.45,.25,.17]],.02,1);pod(K,[[-.86,.33,.042,.042],[-.74,.32,.062,.056],[-.52,.27,.05,.046],[-.44,.25,.025,.025]],.9,.5,.175);cyl('#111',-.87,.33,.175,.022,.04,'x',0);
    pod(ST,[[-.76,.37,.012,.02],[-.66,.375,.022,.03],[-.54,.33,.012,.02]],.7,1,.2)}
  spring([rx+.02,r+.04,-.15],[-.44,.55,-.14],.032,8,'#e0342c');
  wheel(rx,r,ev?.095:.115,{rim,style:ev?'disc':'split',tread:ev?'rib':'zig',lip:ev?'#1f8a4f':'#dfe6ee'});sideStand(-.02,.26);stand(-.16,.22);
  /* handlebar cowl, fork, mudguard and front wheel */
  steerGroup(hx,()=>{
    for(const d of[-1,1]){bar(K,[hx+.02,.83,d*.06],[.56,.5,d*.085],.026,.5);bar(ST,[.56,.5,d*.085],[fx,r,d*.085],.02,1)}
    bar(K,[hx,.82,0],[hx-.03,.98,0],.035,.4);
    fender(c,fx,r,r+.06,.35,2.55,.07);wheel(fx,r,ev?.085:.105,{rim,style:ev?'disc':'split',tread:ev?'rib':'zig',lip:ev?'#1f8a4f':'#dfe6ee',disc:.1});
    handlebar(hx-.02,1.0,.29,{rise:.02,back:.07,mirrorC:c});
    pod(c,[[.34,1.0,.02,.04],[.4,1.005,.06,.13],[.49,1.0,.085,.16],[.56,.99,.06,.11],[.59,.985,.02,.04]],.75,.9);
    if(ev){box(K,.425,1.062,0,.13,.035,.16,.012,.4);sign('42  km/h',.424,1.082,0,.13,.085,{bg:'#06222c',fg:'#6ff0ff',ry:-Math.PI/2,px:256}).rotation.set(-Math.PI/2,0,-Math.PI/2);
      lamp('head',.588,1.0,0,.02,.04,.14)}
    else{meter(.43,1.08,0,.052,.35);lamp('head',.575,.995,0,.05)}
    for(const d of[-1,1])blinker(.535,.98,d*.19);
  });
  sign(num,.585,.6,0,.21,.062,{bg:yellow?'#ffd21f':'#fff',ry:Math.PI/2,px:256});
  G=INNER;driver(-.3,.8,0,{look:who,s:.72,h:Math.PI/2},hx-.09,1.02,.33);G=BODY;
};
const SCOOTV=BK.views(1.9,1.15,.66,.45,{'Under seat':{t:[-.44,.74,0],y:-.35,p:.75,w:1.1},'Front shield':{t:[.42,.68,0],y:-.45,p:.16,w:.9},'Motor':{t:[-.5,.3,0],y:-2.8,p:.14,w:1.05},'Front wheel':{t:[.66,.3,0],y:.55,p:.12,w:.9}});

/* Aeroplane (single-aisle airliner): 37.6 long, 34 span, doors, cargo hold, flaps, stairs, spinning fans */
(()=>{
const WH='#f4f6f8',BL_='#1f4f9a',R_='#d8262f',GY='#aab3bf',DK=RB.DK,ST=RB.ST,R=2.0,CY=3.9,FY=3.4;
const RY=smooth([[-18.8,.26],[-17,.62],[-13,1.35],[-9,1.9],[-7,2.0],[13,2.0],[15,1.86],[16.8,1.45],[18,.95],[18.8,.06]]),
  CYF=smooth([[-18.8,4.95],[-17,4.8],[-13,4.42],[-9,3.98],[-7,3.9],[13,3.9],[15,3.82],[16.8,3.55],[18,3.38],[18.8,3.3]]);
const N=96,ring_=x=>{const r=RY(x),c=CYF(x);return range(0,Math.PI*2,N).slice(0,-1).map(a=>[r*Math.cos(a),c+r*Math.sin(a)])};
const D1=[12.96,13.86],D2=[-9.45,-8.55],CG=[5.4,7.4];
function pick(x,y,z){const r=RY(x),q=(y-CYF(x))/r,d=z>0?'R':'L';let mat='paint';
  if(q<-.5)mat='blue';else if(q<-.39&&x<16.5)mat='red';
  let who=q>.62&&x<15.4&&x>-10?'roof':z>0?'near':'far';
  if(q>-.34&&q<.6){if(x>D1[0]&&x<D1[1])who='f'+d;else if(x>D2[0]&&x<D2[1])who='r'+d}
  if(d==='R'&&x>CG[0]&&x<CG[1]&&q>-.84&&q<-.5)who='cargo';
  if(x>-8.1&&x<12.51&&q>.06&&q<.3&&((x+8.1)%.54)<.27)mat='glass';
  if(x>16.0&&x<17.15&&q>.2&&q<.62&&Math.abs(z)>.07&&!(Math.abs(Math.abs(z)-.62)<.035))mat='glass';
  if(who[0]==='f'&&x>13.3&&x<13.52&&q>.1&&q<.3)mat='glass';
  return[who,mat]}
/* wing and fin sections: an airfoil swept and tapered along the span */
function foil(c,stations,{vert,side=1,f0=0,f1=1,gl=.6}={}){const prof=range(0,Math.PI*2,28).map(a=>{const u=(1-Math.cos(a))/2,t=Math.sin(a)>=0?1:-1;return[u,t*(.6*Math.sqrt(u)*(1-u)+.02*(1-u))]});
  const rows=stations.map(([s,le,ch,h,th])=>prof.map(([u,v])=>{const uu=f0+(f1-f0)*u,x=le-uu*ch,off=v*th*(f0?1-u*.9:1)*(f1<1?Math.min(1,(1-u)*3+.55):1);return vert?[x,s,off]:[x,h+off,side*s]}));return loft(c,rows,gl)}
/* span station: [z, leading edge x, chord, height, thickness] */
const wing=z=>{const t=(z-1.7)/15.3;return[z,4.6-z*.52,z<6?6.3-(z-1.7)*.62:3.63-(z-6)*.19,2.55+(z-1.7)*.092,.55*(1-t*.72)]};
function build(){
  const xs=[...range(-18.8,-10.2,44),...range(-10.11,12.69,380),...range(12.78,18.8,100)];
  const emit=AIR.skin(xs,ring_,pick,{paint:[WH,.8],blue:[BL_,.7],red:[R_,.7],glass:AIR.glass()});
  G=NEAR;emit('near');G=FAR;emit('far');G=ROOFG;emit('roof');
  G=BODY;ball(WH,-18.8,CYF(-18.8),0,.12,.25,.25,.8);cyl('#55525c',-19.0,CYF(-18.8),0,.13,.28,'x',.4);ball(GY,18.8,3.3,0,.07,.065,.065,.8);
  const DOORS=on('Doors ▲','Doors ▼');
  for(const[side,d]of[['R',1],['L',-1]]){
    for(const[n,[a,b]]of[['f',D1],['r',D2]]){G=d>0?NEAR:FAR;Parts=DOORS;part(b,CY,d*(R+.01),{ry:d*2.75},()=>{emit(n+side);const z=d*(R+.035);box(ST,a+.18,3.86,z,.22,.05,.02,.008,1)});
      G=d>0?NEAR:FAR;const frame=[];for(let i=0;i<=8;i++){const q=-.34+i*.94/8;frame.push(q)}for(const x of[a,b])tube(DK,frame.map(q=>[x,CY+q*R,d*(Math.sqrt(1-q*q)*R+.008)]),.016,.2);for(const q of[-.34,.6])bar(DK,[a,CY+q*R,d*(Math.sqrt(1-q*q)*R+.008)],[b,CY+q*R,d*(Math.sqrt(1-q*q)*R+.008)],.016,.2)}
    G=d>0?NEAR:FAR;sign('STICKMAN AIRWAYS',6.6,4.92,d*1.79,9.6,.78,{bg:WH,fg:BL_,ry:d>0?0:Math.PI}).rotation.x=d*-.53;sign('VT-SMA',-11.6,4.4,d*1.6,1.5,.32,{bg:WH,ry:d>0?-.06:Math.PI+.06,px:256}).rotation.x=d*-.2;
  }
  /* cargo door hinged at its top, with bags in the hold */
  G=NEAR;Parts=on('Cargo ▲','Cargo ▼');part(6.4,CY-.5*R,R*.86,{rx:-2.2},()=>emit('cargo'));
  G=INNER;box('#55525c',6.4,2.3,.7,2.4,.06,1.3,.01,.2);box('#2b2a33',6.4,2.75,.05,2.4,.85,.06,.01,.1);for(let i=0;i<14;i++)box(['#8a2f3a','#2f6b4f','#2b3550','#c9772e','#5b2a86'][i%5],5.55+(i%5)*.42,2.48+Math.floor(i/5)*.25,.65+(i%3)*.28,.38,.24,.3,.08,.3);
  /* wings with flaps, engines, winglets */
  const FL=on('Flaps ▼','Flaps ▲');
  for(const d of[-1,1]){G=BODY;
    foil(GY,[1.5,3,4.5,6,8,10,12].map(wing),{side:d,f1:.74});foil(GY,[12,13.5,15,17].map(wing),{side:d});
    for(const[z0,z1]of[[1.9,3.9],[3.95,5.95],[6.0,8.0],[8.05,10.0],[10.05,11.95]]){const zm=(z0+z1)/2,[,le,ch,h]=wing(zm);G=BODY;Parts=FL;part(le-ch*.75,h,d*zm,{rz:.52},()=>foil('#c4ccd6',[wing(z0),wing(z1)],{side:d,f0:.745}))}
    G=BODY;const[,le,ch,h]=wing(17);shell(BL_,[[le,h,.1],[le-ch,h],[le-ch-.55,h+1.75,.12],[le-ch+.05,h+1.75,.15]],.09,{z:d*17.02,bev:.03,gl:.7});
    lamp(d>0?'blue':'red',le-.2,h,d*17.1,.08);
    for(const z of[3.4,8.2,11]){const[,l,c,y]=wing(z);ball(GY,l-c*.82,y-.28,d*z,1.0,.14,.13,.6)}
    /* engine nacelle, pylon, fan */
    const ez=d*5.75,ey=2.05,ex=3.55;
    const lathe=(c,pts,gl)=>{const g=new T.LatheGeometry(pts.map(([x,r])=>new T.Vector2(r,x)),40);g.rotateZ(-Math.PI/2);return M_(g,c,gl,0,ey,ez)};
    lathe(WH,[[ex-3.3,.66],[ex-2.4,.93],[ex-.9,1.08],[ex-.15,1.05],[ex,.96]],.8);lathe(ST,[[ex,.96],[ex+.08,.9],[ex,.83]],1);lathe('#3a3944',[[ex,.83],[ex-.8,.8],[ex-1.0,.78]],.3);lathe('#6b7280',[[ex-4.0,.3],[ex-3.3,.62],[ex-2.6,.7]],.6);lathe(BL_,[[ex-1.9,1.075],[ex-1.35,1.09]],.7);
    cyl('#101015',ex-1.0,ey,ez,.78,.05,'x',.1);cyl('#3a3944',ex-4.15,ey,ez,.2,.35,'x',.4);
    AIR.spinner(ex-.55,ey,ez,0,Math.PI/2,.5,()=>{for(let i=0;i<20;i++){const a=i*Math.PI/10,b=box('#aab3bf',Math.cos(a)*.47,Math.sin(a)*.47,0,.6,.11,.03,.008,.9);b.rotation.set(.5,0,a,'ZXY')}const c=new T.ConeGeometry(.24,.48,20);c.rotateX(Math.PI/2);M_(c,WH,.8,0,0,.22);tube(R_,[[0,0,.47],[.07,.05,.38],[.02,.15,.28]],.012,.4)});
    G=BODY;shell(GY,[[2.2,2.95],[-.2,2.75,.2],[-1.0,3.0],[.8,3.3],[2.0,3.12]],.3,{z:ez,bev:.08,gl:.6});
    /* tailplane */
    foil(GY,[[.5,-13.6,3.3,4.55,.3],[6.3,-17.2,1.25,5.15,.12]],{side:d});
    /* main gear */
    const gz=d*3.6;cyl(ST,-.9,1.7,gz,.14,2.0,'y',.9);cyl('#8d93a0',-.9,1.0,gz,.19,.6,'y',.7);bar('#3a3944',[-.9,.6,gz-.55],[-.9,.6,gz+.55],.09);bar(ST,[-.9,1.9,gz],[-.9,2.75,d*2.5],.08,.9);bar('#8d93a0',[-.9,1.0,gz],[-.3,2.6,gz],.05,.7);
    for(const e of[-.45,.45]){roadWheel(-.9,gz+e,.6,.4,{rim:'#c9d1da',style:'steel'})}
    G=BODY;box(WH,-.9,2.0,gz+d*.2,1.0,1.1,.06,.02,.7)}
  /* belly fairing and fin */
  G=BODY;loft(BL_,range(-4.5,6.5,24).map(x=>{const k=Math.sin(Math.PI*(x+4.5)/11),w=1.95*Math.pow(Math.max(0,k),.3),h=.75*Math.pow(Math.max(0,k),.4);return range(Math.PI,Math.PI*2,20).map(a=>[x,2.5+Math.sin(a)*h,Math.cos(a)*w])}),.6);
  foil(BL_,[[4.9,-11.6,6.2,0,.38],[5.9,-13.0,5.0,0,.34],[11.6,-17.4,2.0,0,.14]],{vert:true});
  for(const d of[-1,1]){const t=new T.CircleGeometry(1.05,32);const o=M_(t,paint(WH,.5),0,-15.6,8.0,d*.33);if(d<0)o.rotation.y=Math.PI;sign('SM',-15.6,8.0,d*.34,1.5,.8,{bg:WH,fg:R_,ry:d>0?0:Math.PI,px:256})}
  lamp('red',0,CY+R+.06,0,.11);lamp('head',-19.2,CYF(-18.8),0,.06);
  for(const x of[-5,6])shell(WH,[[x,CY+R-.05],[x+.55,CY+R-.05],[x+.2,CY+R+.5,.08],[x,CY+R+.5,.05]],.05,{bev:.012,gl:.6});
  /* nose gear (steers) */
  cyl(ST,13.4,1.35,0,.11,1.4,'y',.9);bar('#3a3944',[13.4,.42,-.3],[13.4,.42,.3],.07);bar('#8d93a0',[13.4,1.0,0],[14.1,2.05,0],.05,.7);lamp('head',13.55,1.35,0,.1);
  for(const d of[-1,1]){roadWheel(13.4,d*.27,.42,.24,{rim:'#c9d1da',style:'steel',front:true});G=BODY;box(WH,12.9,1.8,d*.5,1.0,.55,.04,.012,.7)}
  /* cabin */
  G=INNER;box('#55606c',1.4,FY-.05,0,26.4,.08,3.7,.01,.15);box('#8a2f3a',1.4,FY-.006,0,26.4,.008,.52,.002,.1);
  let n=0;for(let x=-7.6;x<=11.2;x+=.81){for(const d of[-1,1]){const zc=d*1.08;box('#2b4f8a',x,FY+.45,zc,.44,.12,1.5,.04,.2);for(const k of[-.5,0,.5]){box(k?'#2b4f8a':'#24457c',x-.24,FY+.87,zc+k,.13,.78,.46,.06,.2);box('#f4f6f8',x-.165,FY+1.16,zc+k,.02,.16,.3,.006,.3);
        n++;if((n*13)%11<4)rider(x+.02,FY+.51,zc+k,{look:n%5,s:.66})}box('#3a3944',x,FY+.2,zc,.3,.4,1.3,.04,.2)}}
  for(const d of[-1,1]){box('#dfe3ea',1.8,FY+1.72,d*1.36,19.6,.36,.66,.12,.3);for(let x=-7.6;x<11.4;x+=1.62)box('#8d93a0',x,FY+1.68,d*1.028,.3,.03,.012,.004,.6);box('#fffbe8',1.8,FY+1.93,d*.7,19.4,.025,.1,.008,1)}
  for(const d of[-1,1]){box('#d9d3bf',-10.3,FY+1.0,d*1.0,.9,2.0,.95,.08,.3);sign('LAVATORY',-9.84,FY+1.65,d*1.0,.6,.14,{bg:'#1d3f86',fg:'#fff',ry:Math.PI/2,px:256});box('#8d93a0',12.45,FY+.95,d*1.15,.55,1.9,1.0,.06,.6);for(const y of[.35,.75,1.15,1.55])box(DK,12.73,FY+y,d*1.15,.012,.035,.8,.004,.2)}
  box('#c9ced6',14.45,FY+.95,-.95,.08,1.9,1.15,.015,.3);box('#c9ced6',14.45,FY+.95,.95,.08,1.9,1.15,.015,.3);box('#aab0ba',14.45,FY+.9,0,.05,1.8,.74,.012,.3);
  /* cockpit */
  box('#3a3944',15.5,FY-.03,0,2.2,.06,2.6,.01,.2);shell('#2a2933',[[16.0,FY+.5],[16.55,FY+.45],[16.6,FY+.92,.15],[16.2,FY+1.02,.1],[15.95,FY+.85]],2.0,{bev:.08,gl:.3});
  for(const z of[-.72,-.42,-.12,.12,.42,.72]){const s=box('#10101a',15.97,FY+.72,z,.03,.22,.25,.008,.8);box('#4fb4dc',15.95,FY+.72,z,.008,.16,.19,.002,1)}
  box('#55525c',15.6,FY+.32,0,.9,.4,.36,.07,.3);for(const z of[-.08,.08]){bar(ST,[15.6,FY+.5,z],[15.72,FY+.76,z],.025,.9);ball(DK,15.73,FY+.78,z,.045,.045,.045,.5)}
  for(const d of[-1,1]){box('#24457c',15.25,FY+.45,d*.55,.46,.12,.5,.05,.2);box('#24457c',14.98,FY+.95,d*.55,.12,.9,.5,.055,.2);box(ST,15.25,FY+.2,d*.55,.25,.4,.3,.02,.6);bar(DK,[15.9,FY+.55,d*.55],[15.68,FY+.72,d*.55],.028,.3);bar(DK,[15.68,FY+.66,d*.42],[15.68,FY+.8,d*.68],.022,.3);rider(15.27,FY+.52,d*.55,{look:d>0?1:3,s:.74})}
  rider(12.0,FY,0,{look:2,sit:0,s:.92,h:-Math.PI/2});
  /* boarding stairs roll up to the front left door */
  G=BODY;Parts=on('Stairs in','Stairs away');const sx=13.4+9;RC.slide(-9,()=>{const top=CY-.34*R-.04,z=-3.3;
    for(let i=0;i<12;i++){const y=top-i*(top-.45)/12,zz=-2.35-i*.3;box('#8d93a0',sx,y,zz,1.0,.05,.34,.01,.6);box('#f4c51c',sx,y+.03,zz-.15,1.0,.012,.035,.003,.4)}
    box('#8d93a0',sx,top,-2.12,1.1,.07,.34,.012,.6);
    for(const k of[-.55,.55]){bar(BL_,[sx+k,top-.12,-2.2],[sx+k,.35,-5.75],.07,.5);bar(ST,[sx+k,top+1.0,-2.0],[sx+k,1.45,-5.75],.03,.9);for(const[y,zz]of[[top,-2.05],[(top+.45)/2+.1,-3.9],[.45,-5.7]])bar(ST,[sx+k,y,zz],[sx+k,y+1.0,zz],.024,.9);
      cyl(BL_,sx+k,1.3,-3.4,.07,1.9,'y',.5);for(const zw of[-3.0,-5.2]){cyl('#24232b',sx+k,.3,zw,.3,.18,'x',.1);cyl('#c9d1da',sx+k,.3,zw,.17,.2,'x',.8);cyl(DK,sx+k,.3,zw,.05,.22,'x',.3)}}
    box(BL_,sx,.5,-4.1,1.2,.16,2.7,.04,.5)});
}
const lit=()=>{build();RC.glow(-8.1,12.4,4.03,4.49,1.94)};
VEH['Aeroplane']={build:lit,len:36,wid:12,start:'Full',views:{
 'Full':{t:[0,4,0],y:.75,p:.22,w:42},'Side':{t:[0,5,0],y:0,p:.04,w:40},'Front':{t:[4,4,0],y:Math.PI/2,p:.05,w:36},'Top':{t:[-1,3,0],y:0,p:1.4,w:40},'Cockpit':{t:[16,4.2,0],y:.85,p:.2,w:7},'Engine':{t:[2,2.2,5.75],y:1.15,p:.08,w:6},'Gear':{t:[-.9,1.2,3.6],y:1.72,p:.02,w:5},'Front door':{t:[13.3,3.4,-2.5],y:2.65,p:.15,w:8},'Cargo':{t:[6.4,2.6,1.6],y:.25,p:.05,w:6},
 'Cutaway':{t:[1,3.8,0],y:0,p:.35,w:36,cut:1},'Cabin':{t:[2,4,0],y:.4,p:.55,w:9,cut:1},'Inside':{inside:[-8.6,4.95,0],look:Math.PI/2,range:[-8.6,11]}}};
})();

(()=>{ const v=CYCV();v['Handlebar']=v['Meter'];delete v['Meter'];
VEH['Bicycle']={build(){CYCLE({c:'#1f5a3a',who:0,tyre:{wall:'#c29a63',tread:'rib'}})},len:1.9,wid:.8,start:'Full',views:v}; })();

/* Big SUV, seven seats: 4.7 x 1.9 x 1.86, wheelbase 2.8 */
(()=>{const build=()=>B_car({rim:'#7d848f',wheel:'alloy',tread:'block',color:'#44597a',L:4.7,W:1.9,r:.4,ar:.5,tyre:.26,fx:1.45,rx:-1.35,num:'TS 09 BS 0007',grille:'tall',clad:4,flare:.05,rails:[-1.9,0],spoiler:1,step:1,tallTail:1,dy:.26,seat:'#5a4436',
 top:[[-2.35,1.28],[-2.27,1.62],[-2.1,1.8],[-1.7,1.87],[-.5,1.88],[.15,1.83],[.5,1.7],[.85,1.45],[1.13,1.29],[1.7,1.23],[2.1,1.15],[2.35,.98]],
 belt:[[-2.35,1.25],[-1.8,1.28],[-.6,1.23],[.6,1.22],[1.13,1.23],[1.7,1.16],[2.1,1.06],[2.35,.92]],
 floor:[[-2.35,.62],[-2.1,.5],[-1.7,.45],[1.7,.45],[2.15,.5],[2.35,.6]],
 DF0:1.1,DF1:-.02,DR1:-1.05,COWL:1.14,HATCH:-2.05,ws:[.52,1.12],rw:[-2.3,-2.06],gx:[-2.0,1.06],fsx:.2,rsx:-.7,third:-1.55,aerial:-1.5,engY:.92});
VEH['Big SUV']={build,len:5,wid:2.3,start:'Full',views:B_carViews(4.7,1.86,1.45,{'Third row':{t:[-1.3,1,0],y:.2,p:.7,w:2.6,cut:1},'Inside':{inside:[-.45,1.55,-.05],look:Math.PI/2+.1}})};})();

/* Fishing boat (wooden hull, outboard engine): 9 long, 2.2 wide */
(()=>{
const HULL='#2b6fb0',WOOD_='#a8743c',WD='#7d5128',DK=RB.DK,ST=RB.ST;
const beam=smooth([[-4.3,.78],[-3,1.0],[-1,1.12],[1,1.08],[2.6,.82],[3.8,.38],[4.7,.02]]),
  sheer=smooth([[-4.3,1.0],[-2,.86],[0,.82],[2,.9],[3.5,1.15],[4.7,1.55]]),keel=smooth([[-4.3,-.12],[-3,-.34],[1,-.36],[3,-.24],[4,.05],[4.7,.9]]);
function build(){
  WT_.sea(22);
  const xs=range(-4.3,4.7,60),w=WT_.hull(HULL,xs,{beam,sheer,keel,band:[.7,.86],bandC:'#f4c51c',inside:WOOD_});
  G=BODY;loft(HULL,range(0,1,8).map(u=>range(-1,1,16).map(v=>{const x=-4.3,s=sheer(x),k=keel(x);return[x,k+(s-k)*u,v*beam(x)*Math.pow(u,.45)]})),.5);
  /* keel, stem post, rubbing strake */
  tube(WD,xs.map(x=>[x,keel(x)-.02,0]),.05,.2);tube(WD,[[4.7,sheer(4.7)-.6,0],[4.75,sheer(4.7),0],[4.78,sheer(4.7)+.35,0]],.07,.3);
  for(const d of[-1,1])tube('#c8362e',xs.slice(0,-3).map(x=>[x,keel(x)+(sheer(x)-keel(x))*.55,d*(w(x,keel(x)+(sheer(x)-keel(x))*.55)+.018)]),.028,.3);
  /* boards inside, ribs, seats */
  G=INNER;const fy=.04;for(let z=-.55;z<=.56;z+=.22)box(Math.round(z*10)%2?'#b98350':'#a8743c',-.5,fy,z,6.2,.05,.2,.008,.15);
  for(let x=-3.8;x<=3.4;x+=.72)for(const d of[-1,1])tube(WD,range(.24,.98,8).map(u=>{const s=sheer(x),k=keel(x);return[x,k+(s-k)*u,d*(beam(x)*Math.pow(u,.45)-.09)]}),.032,.15);
  for(const x of[-3.0,-1.1,.9,2.5]){box(WD,x,.55,0,.32,.07,beam(x)*2-.12,.02,.2)}
  box(WD,3.6,sheer(3.6)-.08,0,.9,.06,.5,.02,.2);
  /* net, baskets, fish, ice box, oars, life ring, anchor */
  for(let i=0;i<14;i++){const t=new T.TorusGeometry(.14+(i%3)*.06,.012,5,16);t.rotateX(Math.PI/2+(i%5-2)*.16);M_(t,i%2?'#3f9a7a':'#2e7f66',.2,1.6+(i%4-1.5)*.16,.14+(i%5)*.035,((i*7)%5-2)*.11)}
  for(let i=0;i<7;i++)ball('#f07c1c',1.6+(i-3)*.14,.34,((i*3)%3-1)*.22,.055,.055,.055,.4);
  for(const[x,z]of[[.1,.5],[-.35,-.5]]){cyl('#c99a55',x,.24,z,.24,.34,'y',.1,undefined,.3);const t=new T.TorusGeometry(.3,.025,6,20);t.rotateX(Math.PI/2);M_(t,WD,.2,x,.42,z);for(let i=0;i<9;i++){const f=ball('#c9d3dc',x+((i*5)%7-3)*.05,.42+(i%3)*.025,z+((i*3)%5-2)*.07,.13,.035,.045,.9);f.rotation.y=i}}
  box('#f4f6f8',-2.0,.24,.45,.6,.34,.45,.06,.4);on('Ice box ▲','Ice box ▼');part(-2.0,.42,.23,{rx:-1.9},()=>box('#2b6fd0',-2.0,.45,.45,.62,.06,.47,.025,.4));
  for(const d of[-1,1]){bar(WD,[-2.4,.66,d*.66],[1.4,.7,d*.62],.026,.2);const b=box(WD,1.65,.71,d*.615,.55,.03,.14,.012,.2)}
  const lr=new T.TorusGeometry(.25,.07,10,28);M_(lr,'#f07c1c',.5,-2.6,.66,-.86);for(const a of[.8,2.35,3.9,5.5])ball('#f4f6f8',-2.6+Math.cos(a)*.25,.66+Math.sin(a)*.25,-.86,.075,.075,.08,.4);
  bar(ST,[3.6,sheer(3.6),.0],[3.95,sheer(3.6)+.3,0],.028,.8);tube(ST,[[3.75,sheer(3.6)+.08,-.22],[3.9,sheer(3.6)+.26,0],[3.75,sheer(3.6)+.08,.22]],.024,.8);
  tube('#d9c29a',[[3.9,sheer(3.6)+.2,0],[3.4,1.0,.2],[3.0,.62,.1],[2.6,.6,-.2]],.018,.1);
  /* flag and lamp mast */
  G=BODY;bar(WD,[-.1,fy,0],[-.1,2.7,0],.04,.2);const fl=loft('#d8262f',[range(0,1,8).map(t=>[-.1-t*.8,2.68-t*.12,Math.sin(t*5)*.06]),range(0,1,8).map(t=>[-.1-t*.8,2.28+t*.08,Math.sin(t*5)*.06])],.2);lamp('ind',-.1,2.76,0,.09);
  sign('SRI GANGA · AP-V4-MM-217',-.4,.5,1.13,2.2,.17,{bg:'#f4f6f8',ry:0});sign('SRI GANGA · AP-V4-MM-217',-.4,.5,-1.13,2.2,.17,{bg:'#f4f6f8',ry:Math.PI});
  /* outboard motor, tilts out of the water */
  G=BODY;box(WD,-4.33,.9,0,.1,.16,.6,.02,.2);on('Motor ▲ tilt up','Motor ▼ down');part(-4.45,1.0,0,{rz:-.9},()=>{box(ST,-4.42,.94,0,.16,.2,.22,.03,.8);box('#2a2933',-4.7,1.32,0,.5,.42,.36,.13,.6);box('#d8262f',-4.7,1.3,0,.52,.09,.37,.02,.5);bar(DK,[-4.48,1.14,0],[-4.02,1.22,.18],.028,.3);cyl('#111',-4.02,1.22,.18,.035,.14,'x',.2);
    box(ST,-4.62,.55,0,.16,1.2,.09,.04,.8);box(ST,-4.62,.05,0,.34,.035,.3,.012,.8);cyl('#3a3944',-4.68,-.18,0,.09,.42,'x',.6);for(let i=0;i<3;i++){const a=i*2.094;const b=box('#d9a640',-4.92,-.18+Math.cos(a)*.14,Math.sin(a)*.14,.04,.24,.12,.015,.9);b.rotation.x=a}});
  /* crew */
  G=INNER;rider(-3.0,.6,.0,{look:3,s:.85,h:Math.PI/2});rider(-1.1,.6,.3,{look:0,s:.85,h:Math.PI/2});rider(2.5,.6,-.1,{look:4,s:.85,h:-Math.PI/2});rider(.6,fy+.02,-.2,{look:1,sit:0,s:.95,h:0});
}
VEH['Boat']={build,len:10,wid:2.8,floor:-.6,start:'Full',views:{
 'Full':{t:[0,.9,0],y:.62,p:.32,w:10.5},'Side':{t:[0,.9,0],y:0,p:.05,w:10.5},'Front':{t:[3,.9,0],y:Math.PI/2,p:.15,w:4},'Motor':{t:[-4.4,.8,0],y:-.7,p:.25,w:2.8},'Deck':{t:[0,.5,0],y:.2,p:.95,w:9.5},
 'Cutaway':{t:[0,.6,0],y:0,p:.4,w:10,cut:1},'Inside':{inside:[-3.7,1.75,.0],look:Math.PI/2}}};
})();

(()=>{ VEH['Commuter bike']={build(){MOTO({wf:{style:'split',rim:'#33323d',lip:'#dfe6ee',tread:'zig'},c:'#c4222c',style:'commuter',fx:.63,rx:-.61,rf:.305,rr:.305,seatY:.79,stripe:'#f1f1f6'})},len:2.1,wid:.9,start:'Full',views:BIKEV(2.05,.63)}; })();

/* Compact SUV: 3.99 x 1.79 x 1.66, wheelbase 2.5 */
(()=>{const build=()=>B_car({rim:'#aeb6c2',wheel:'offroad',tread:'block',color:'#f07c1c',roof:'#1d1c24',L:3.99,W:1.79,r:.34,ar:.43,tyre:.22,fx:1.25,rx:-1.25,num:'TS 09 CS 7788',grille:'tall',clad:4,flare:.045,rails:[-1.3,0],dy:.12,dash:'#24232b',seat2:'#f07c1c',
 top:[[-2,1.08],[-1.88,1.32],[-1.68,1.55],[-1.3,1.66],[-.5,1.68],[.1,1.64],[.42,1.53],[.78,1.3],[1.05,1.13],[1.45,1.08],[1.75,1.02],[2,.86]],
 belt:[[-2,1.05],[-1.6,1.13],[-.6,1.08],[.5,1.07],[1.05,1.07],[1.45,1.01],[1.75,.93],[2,.8]],
 floor:[[-2,.54],[-1.8,.42],[-1.45,.36],[1.5,.36],[1.85,.4],[2,.48]],
 DF0:1.0,DF1:-.1,DR1:-1.02,COWL:1.06,HATCH:-1.5,ws:[.44,1.04],rw:[-1.92,-1.66],gx:[-1.45,.98],fsx:.14,rsx:-.74,aerial:-1.1,engY:.8});
VEH['Compact SUV']={build,len:4.3,wid:2.1,start:'Full',views:B_carViews(3.99,1.68,1.25,{'Inside':{inside:[-.52,1.36,-.05],look:Math.PI/2+.1}})};})();

(()=>{ VEH['Cruiser bike']={build(){MOTO({wf:{style:'spoke',spokes:40,white:1,tread:'block'},c:'#1f3a2c',style:'cruiser',fx:.74,rx:-.66,rf:.34,rr:.33,seatY:.74,stripe:'#e3c46a',rider:3,num:'TS 10 RE 3500'})},len:2.3,wid:1,start:'Full',views:BIKEV(2.2,.72,{'Meter':{t:[.4,1.05,0],y:-Math.PI/2,p:1.15,w:1.1}})}; })();

/* Cycle rickshaw: 2.3 long, 1.05 wide, pedal drive with chain, passenger bench and folding hood */
(()=>{
const GR='#1f7a4a',K='#24232b',ST='#cfd6de',RD='#c8262f',R_=.34;
function build(){
  const spoked=(x,z,front)=>{wheel(x,z,R_,{type:'spoke',rim:ST});const rec=Wh.at(-1);if(front){rec.front=true;rec.g.rotation.order='YZX'}
    for(let i=0;i<18;i++){const a=i*Math.PI/9+.17;tube('#aeb6c0',[[0,0,(i%2?1:-1)*.035],[Math.cos(a)*(R_-.06),Math.sin(a)*(R_-.06),0]],.0035,1,rec.g)}
    cyl(ST,0,0,0,.028,.11,'z',.9,rec.g);M_(new T.TorusGeometry(R_-.072,.012,6,40),RD,.6,0,0,0,rec.g);
    for(let i=0;i<32;i++){const a=i*Math.PI/16,b=box('#111016',Math.cos(a)*(R_-.006),Math.sin(a)*(R_-.006),0,.014,.03,.04,.003,0,rec.g);b.rotation.z=a}box(K,R_-.08,0,0,.012,.025,.03,.004,.3,rec.g)};
  G=BODY;spoked(.88,.001,true);for(const d of[-.48,.48])spoked(-.62,d,false);
  /* fork, handlebar, main tube, saddle */
  for(const d of[-.06,.06])tube(ST,[[.88,R_,d],[.8,.66,d*.8],[.72,.9,d*.5]],.017,.9);
  bar(K,[.72,.9,0],[.66,1.08,0],.028,.4);tube(ST,[[.56,1.09,-.27],[.66,1.12,-.14],[.66,1.1,0],[.66,1.12,.14],[.56,1.09,.27]],.015,.9);
  for(const d of[-1,1]){cyl('#111',.55,1.09,d*.3,.025,.1,'z',.1);bar(K,[.62,1.1,d*.22],[.56,1.06,d*.2],.008)}
  ball(ST,.7,1.14,.1,.038,.03,.038,1);
  tube(GR,[[.7,.95,0],[.45,.56,0],[.18,.34,0]],.028,.6);tube(GR,[[.73,.86,0],[.42,.8,0],[.02,.8,0]],.024,.6);
  bar(GR,[.18,.34,0],[0,.86,0],.026,.6);bar(GR,[.18,.34,0],[-.62,.34,0],.028,.6);bar(GR,[.02,.8,0],[-.3,.62,0],.022,.6);bar(ST,[0,.86,0],[-.03,.95,0],.014,.9);
  ball('#2a1d18',-.02,.98,0,.1,.035,.07,.35);ball('#2a1d18',.08,.975,0,.08,.025,.03,.35);for(const d of[-.04,.04])tube(ST,range(0,1,20).map(t=>[-.07+Math.cos(t*25)*.018,.9+t*.06,d+Math.sin(t*25)*.018]),.004,1);
  /* chain drive */
  const ringG=(x,y,z,r)=>{const t=new T.TorusGeometry(r,.011,6,28);M_(t,ST,1,x,y,z);for(let i=0;i<5;i++){const a=i*1.256;bar(ST,[x,y,z],[x+Math.cos(a)*r,y+Math.sin(a)*r,z],.008)}cyl(K,x,y,z,.025,.03,'z',.4)};
  ringG(.18,.34,.07,.12);ringG(-.62,.34,.07,.055);
  bar('#3a3944',[.18,.462,.07],[-.62,.396,.07],.008);bar('#3a3944',[.18,.218,.07],[-.62,.284,.07],.008);
  for(const d of[-1,1]){bar(ST,[.18,.34,d*.09],[.18+d*.13,.34-d*.07,d*.11],.014,.9);box(K,.18+d*.13,.34-d*.07,d*.15,.09,.025,.08,.006,.2);bar(K,[.18,.34,d*.08],[.18,.34,d*.1],.02)}
  /* rear axle, springs, passenger platform */
  bar(K,[-.62,.34,-.5],[-.62,.34,.5],.025);
  for(const d of[-.33,.33]){for(let i=0;i<3;i++)tube('#3a3944',[[-.95,.4+i*.018,d],[-.62,.36+i*.03,d],[-.29,.4+i*.018,d]],.008,.4);bar(GR,[-1.02,.44,d],[-.2,.44,d],.02,.6)}
  box('#8a5a34',-.42,.47,0,.62,.035,.7,.01,.2);for(let z=-.28;z<=.29;z+=.14)box('#6a4326',-.42,.492,z,.6,.008,.008,.002,.1);
  box(RD,-.82,.62,0,.34,.26,.74,.02);box('#8a1a20',-.8,.79,0,.36,.09,.76,.04,.25);const b=box(RD,-1.0,1.04,0,.08,.46,.78,.035,.25);b.rotation.z=.12;for(let z=-.25;z<=.26;z+=.125)box('#f7bd12',-.958,1.04,z,.008,.4,.008,.002,.4).rotation.z=.12;
  /* painted side boards, mudguards, arm rails */
  for(const d of[-1,1]){G=d>0?NEAR:FAR;shell(GR,[[-1.05,.6,.06],[-.66,.62],[-.58,.78,.08],[-.72,.9,.06],[-1.08,.96,.08]],.03,{bev:.01,z:d*.4});cyl('#f7bd12',-.86,.76,d*.42,.07,.008,'z',.5);cyl(RD,-.86,.76,d*.425,.04,.008,'z',.5);
    tube(ST,[[-.62,.8,d*.4],[-.66,.99,d*.4],[-.96,1.05,d*.4]],.015,.9);
    loft(RD,range(.25,2.89,16).map(a=>range(-1,1,4).map(u=>[-.62+Math.cos(a)*(.39-.012*u*u),R_+Math.sin(a)*(.39-.012*u*u),d*.48+u*.055])),.5)}
  G=BODY;tube(ST,[[-.2,.45,-.36],[-.12,.56,-.3],[-.12,.56,.3],[-.2,.45,.36]],.015,.9);
  box(GR,-1.07,.56,0,.03,.22,.74,.01);sign('STICKMAN RICKSHAW',-1.09,.56,0,.62,.08,{bg:'#f7bd12',ry:-Math.PI/2,px:512});
  for(const d of[-.3,.3]){lamp('tail',-1.09,.7,d,.012,.035,.05)}lamp('head',.78,.86,0,.04);
  /* folding hood */
  on('Fold hood','Raise hood');G=ROOFG;
  const piv=[-.98,1.05];
  part(piv[0],piv[1],0,{rz:.95},()=>{const P=a=>range(-1,1,14).map(u=>{const r=.82+.02*(1-u*u);return[piv[0]+Math.cos(a)*r*.62,piv[1]+Math.sin(a)*r,u*.43*(1-.05*Math.abs(u))]});
    loft(K,range(.62,2.0,14).map(P),.25);for(const a of[.62,1.08,1.54,2.0]){tube(RD,P(a),.012,.5);for(const d of[-1,1])bar(ST,[piv[0],piv[1],d*.41],[piv[0]+Math.cos(a)*.5,piv[1]+Math.sin(a)*.82,d*.41],.01,.9)}});
  G=INNER;driver(.08,.98,0,{look:3,s:.66},.56,1.09,.3);rider(-.8,.84,.18,{look:2,s:.56});rider(-.8,.84,-.18,{look:4,s:.56});G=BODY;
}
VEH['Cycle rickshaw']={build,len:2.5,wid:1.5,start:'Full',views:{
 'Full':{t:[-.1,.9,0],y:.7,p:.2,w:2.9},'Side':{t:[-.1,.9,0],y:0,p:.02,w:2.6},'Front':{t:[.5,.95,0],y:Math.PI/2,p:.08,w:1.8},'Back':{t:[-.8,.9,0],y:-Math.PI/2+.35,p:.18,w:1.9},
 'Pedals':{t:[-.1,.38,0],y:.1,p:.12,w:1.3},'Seat':{t:[-.7,.85,0],y:.9,p:.45,w:1.6},'Wheel':{t:[.88,.34,0],y:.35,p:.05,w:1}}};})();

/* shared truck pieces for worker D files (d1_..). Global: TRK */
const TRK=(()=>{
const DK='#23222a',FR='#34333c',ST='#c9d1da',GM='#6d7280';
/* extruded side outline with holes (x-y), thickness t at depth z */
function plate(c,pts,z,t=.05,holes=[],gl=.5){const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();for(const h of holes){const q=new T.Path();if(h.arc)q.absarc(h.arc[0],h.arc[1],h.arc[2],0,7);else{h.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath()}s.holes.push(q)}
  const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:12});g.translate(0,0,-t/2);return M_(g,c,gl,0,0,z)}
function mudguard(c,x,y,z,r,w,from=.15,to=Math.PI-.15){const rows=range(from,to,16).map(a=>range(-1,1,6).map(u=>{const q=r*(1-.05*u*u);return[x+Math.cos(a)*q,y+Math.sin(a)*q,z+u*w/2]}));loft(c,rows,.5)}
function wheels(x,{r=.52,w=.3,track=1.02,dual=false,front=false,rim='#b9c0ca',style='steel',tread}={}){const g=G;for(const d of[-1,1]){roadWheel(x,d*track,r,w,{rim,style,tread,front});G=g;if(dual)roadWheel(x,d*(track-w*.98),r,w*.92,{rim:'#8b919b',style:'steel',tread});G=g}}
/* straight frame through points (tube() would bow between them) */
function line(c,pts,r=.012,gl=.2){for(let i=0;i<pts.length-1;i++){bar(c,pts[i],pts[i+1],r,gl);if(i)ball(c,...pts[i],r,r,r,gl)}}
/* wheel arch: dark lining inside the wall and a flat flare flush on it; only above the sill */
function arch(x,cy,R_,sill,z,d,{c=DK,depth=.34,t=.07,w=.04}={}){const a0=Math.asin(Math.min(.98,Math.max(0,(sill-cy)/R_))),pts=range(a0,Math.PI-a0,24);
  loft('#1b1a21',[0,1].map(k=>pts.map(a=>[x+Math.cos(a)*(R_+.004),cy+Math.sin(a)*(R_+.004),z-d*(.03+k*depth)])),0);
  fender(c,x,cy,R_-.005,z+d*w*.3,{t,w,a0,a1:Math.PI-a0})}
/* ladder frame, springs, axles, driveline */
function chassis({x0,x1,y=.82,hw=.45,axles,front,r=.52,track=1.02,tank=true,exhaust=true}){
  G=BODY;for(const d of[-1,1]){box(FR,(x0+x1)/2,y,d*hw,x1-x0,.16,.07,.02,.3);box('#4a4954',(x0+x1)/2,y+.085,d*hw,x1-x0,.012,.1,.004,.4)}
  for(let x=x0+.15;x<x1;x+=.85)box(FR,x,y,0,.09,.11,hw*2,.02,.25);
  for(const x of axles){bar('#3a3944',[x,r,-track],[x,r,track],.065,.4);if(x!==front){ball('#3a3944',x,r,0,.2,.19,.19,.4);cyl(ST,x-.2,r,0,.07,.02,'x',.9)}
    for(const d of[-1,1]){for(let i=0;i<4;i++){const L=.55-i*.11;tube('#26252d',[[x-L,r+.2-i*.025,d*hw],[x,r+.1-i*.025,d*hw],[x+L,r+.2-i*.025,d*hw]],.016,.4)}
      for(const e of[-.55,.55])box(FR,x+e,(y+r+.2)/2,d*hw,.06,Math.max(.05,y-r-.18),.05,.01,.3);box(DK,x,r+.04,d*hw,.14,.08,.09,.01,.3);bar(GM,[x+.05,r,d*(hw-.12)],[x+.2,y,d*(hw-.05)],.028,.7)}}
  if(front!==undefined){const rear=axles.filter(a=>a!==front).sort((a,b)=>b-a);
    box('#8b909b',front-.05,y-.12,0,.7,.34,.44,.08,.6);box(DK,front-.05,y-.32,0,.5,.1,.36,.04,.4);cyl('#777c86',front-.62,y-.14,0,.18,.42,'x',.6);
    let px=front-.82,py=y-.14;for(const a of rear){bar(GM,[px,py,0],[a+.18,r,0],.045,.7);for(const e of[[px,py],[a+.18,r]])ball(DK,e[0],e[1],0,.065,.065,.065,.3);px=a-.18;py=r}}
  if(tank){cyl('#aeb6c0',(x0+x1)/2+.25,y-.22,hw+.33,.24,.85,'x',.8);for(const e of[-.3,.3]){cyl(DK,(x0+x1)/2+.25+e,y-.22,hw+.33,.247,.05,'x',.2);box(DK,(x0+x1)/2+.25+e,y-.02,hw+.18,.05,.06,.3,.01,.2)}cyl(DK,(x0+x1)/2+.5,y+.02,hw+.33,.05,.05,'y',.3);
    box(DK,(x0+x1)/2-.1,y-.2,-hw-.3,.5,.34,.34,.04,.3);for(const e of[-.12,.12])cyl('#c8201c',(x0+x1)/2-.1+e,y-.01,-hw-.3,.03,.04,'y',.5)}
  if(exhaust){tube('#4a4650',[[(front??x1)-.4,y-.3,-.22],[(front??x1)-1.2,y-.28,-.3],[x0+1.2,y-.28,-.32],[x0+.3,y-.24,-hw-.14],[x0-.05,y-.3,-hw-.18]],.055,.3);cyl('#7b808c',(x0+x1)/2-.7,y-.28,-.32,.12,.7,'x',.5)}}
/* forward-control cab: x0 back, x1 front face, y floor, top roof, hw half width */
function cab({x0,x1,y=1.22,top=2.85,hw=1.16,c,c2='#fff1c4',wheelX,r=.52,driver=0,mate=true,text,plateT='TS 09 UC 5821',yellow=1,sleeper=false,set=['Cab doors ▲','Cab doors ▼']}){
  const k=hw/1.16,belt=y+(hw<1?.52:.62),sill=y-.42,eave=top-.2,dr0=x0+(sleeper?.55:.16),dr1=x1-.16,doorList=on(...set);
  const low=[[x0,sill]],arched=wheelX!==undefined&&r*2+.1>sill;if(arched){const R_=r+.1,dx=Math.sqrt(Math.max(.01,R_*R_-(sill-r)**2));if(wheelX-dx>x0)low.push([wheelX-dx,sill]);for(const a of range(Math.PI-Math.acos(Math.min(1,dx/R_)),Math.acos(Math.min(1,dx/R_)),14))low.push([Math.max(x0,Math.min(x1,wheelX+Math.cos(a)*R_)),r+Math.sin(a)*R_]);if(wheelX+dx<x1)low.push([wheelX+dx,sill])}
  const skirtTop=Math.max(y,(wheelX!==undefined?r*2+.2:y));low.push([x1,sill],[x1,skirtTop],[x0,skirtTop]);
  for(const d of[1,-1]){const side_=d>0?NEAR:FAR;G=side_;const z=d*(hw-.025);
    plate(c,low,z,.05);if(arched)arch(wheelX,r,r+.1,sill,d*hw,d);
    /* fixed strips around the door */
    for(const[a,b]of[[x0,dr0],[dr1,x1]]){plate(c,[[a,skirtTop],[b,skirtTop],[b,belt],[a,belt]],z);plate(c2,[[a,belt],[b,belt],[b,eave],[a,eave]],z)}
    plate(c2,[[dr0,eave-.08],[dr1,eave-.08],[dr1,eave],[dr0,eave]],z);
    if(sleeper){const q=(x0+dr0)/2;ring(DK,x0+.1,belt+.15,dr0-.1,eave-.25,.05,.02,d*(hw+.005),.012,.2);pane(q,(belt+eave-.1)/2,d*(hw+.004),dr0-x0-.2,eave-belt-.4,.008)}
    Parts=doorList;part(dr1,y,d*hw,{ry:d*1.15},()=>{const wx0=dr0+.09,wx1=dr1-.1,wy0=belt+.05,wy1=eave-.16,hole=[[wx0,wy0],[wx1,wy0],[wx1-.06,wy1],[wx0,wy1]];
      plate(c,[[dr0+.008,skirtTop+.008],[dr1-.008,skirtTop+.008],[dr1-.008,belt],[dr0+.008,belt]],z);plate(c2,[[dr0+.008,belt],[dr1-.008,belt],[dr1-.008,eave-.088],[dr0+.008,eave-.088]],z,.05,[hole]);
      const g=new T.ShapeGeometry(new T.Shape(hole.map(p=>new T.Vector2(...p))));M_(g,paint('#a9d4f2',1,.16),1,0,0,z);line(DK,[...hole,hole[0]].map(p=>[p[0],p[1],d*hw]),.012);
      box('#3a3944',(dr0+dr1)/2,(skirtTop+belt)/2,d*(hw-.056),dr1-dr0-.08,belt-skirtTop-.04,.012,.004,.2);
      box(ST,dr0+.14,belt-.14,d*(hw+.012),.14,.035,.02,.008,1);box('#8b8f99',(dr0+dr1)/2,y+.3,d*(hw-.075),(dr1-dr0)*.7,.14,.05,.02,.3);box(DK,(dr0+dr1)/2,y+.52,d*(hw-.08),.3,.04,.06,.015,.2);
    });
    G=side_;line(ST,[[dr0-.06,belt-.1,d*hw],[dr0-.06,belt-.1,d*(hw+.04)],[dr0-.06,eave-.3,d*(hw+.04)],[dr0-.06,eave-.3,d*hw]],.014,.9);box(c2,(x0+x1)/2,belt,d*(hw+.008),x1-x0-.04,.045,.008,.002,.7);
    /* step and mirror */
    box(DK,dr1-.3,sill-.12,d*(hw-.06),.45,.05,.18,.015,.2);bar(DK,[dr1-.48,sill,d*(hw-.08)],[dr1-.48,sill-.12,d*(hw-.08)],.018);bar(DK,[dr1-.12,sill,d*(hw-.08)],[dr1-.12,sill-.12,d*(hw-.08)],.018);
    const my=(belt+eave)/2+.02;line(DK,[[x1-.03,my+.24,d*(hw-.02)],[x1+.14,my+.2,d*(hw+.2)],[x1+.14,my-.2,d*(hw+.2)],[x1-.03,my-.24,d*(hw-.02)]],.016,.3);box(DK,x1+.15,my,d*(hw+.22),.07,.4,.17,.03,.3);pane(x1+.11,my,d*(hw+.22),.008,.33,.12)}
  /* rounded front face */
  const face=(c_,y0,y1,b,G0)=>{G=G0;loft(c_,range(y0,y1,8).map(v=>range(-1,1,24).map(u=>[x1+b*Math.pow(1-Math.pow(Math.abs(u),4),.5),v,u*hw])),.6)};
  G=BODY;face(c,sill,belt,.16,BODY);face(c2,eave,top-.04,.1,ROOFG);
  G=BODY;tube(ST,range(-1,1,20).map(u=>[x1+.165*Math.pow(1-Math.pow(Math.abs(u),4),.5),belt,u*hw]),.02,.9);
  for(const d of[-1,1]){pane(x1+.07,(belt+eave)/2,d*hw*.49,.012,eave-belt-.06,hw*.9,.0);line(DK,[[x1+.085,belt+.03,d*.02],[x1+.085,belt+.03,d*(hw-.1)],[x1+.075,eave-.03,d*(hw-.1)],[x1+.085,eave-.03,d*.02],[x1+.085,belt+.03,d*.02]],.022);
    box(c,x1,(belt+eave)/2,d*(hw-.04),.09,eave-belt+.04,.09,.03,.5);bar(DK,[x1+.13,belt+.05,d*.45],[x1+.12,belt+.45,d*.75],.01);bar(DK,[x1+.12,belt+.27,d*.64],[x1+.11,belt+.62,d*.85],.016);
    lamp('head',x1+.165,y+.06,d*(hw*.66),.11);lamp('ind',x1+.14,y+.06,d*(hw*.88),.065);ring(ST,-.22,y-.09,.22,y+.21,.07,.025,0,.02,.8);const fr=G.children.at(-1);fr.rotation.y=Math.PI/2;fr.position.set(x1+.13,0,d*hw*.7)}
  box(c,x1+.07,(belt+eave)/2,0,.07,eave-belt,.05,.02,.5);
  box(DK,x1+.17,y+(hw<1?.17:.2),0,.02,hw<1?.28:.36,hw*.8,.01,.2);for(let i=0;i<5;i++)box(ST,x1+.185,y+.08+i*.06,0,.012,.016,hw*.74,.004,.9);
  box(DK,x1+.13,sill+.02,0,.2,.24,hw*2+.04,.07,.25);numberPlate(plateT,x1+.24,sill+.02,0,Math.PI/2,yellow);
  if(text)sign(text,x1+.108,eave+.07,0,hw*1.7,.13,{bg:c,fg:'#fff',ry:Math.PI/2});
  /* roof */
  G=ROOFG;const rr_=range(x0,x1+.1,20).map(x=>{const e=Math.max(0,(x-x1+.25)/.35),k=Math.sqrt(Math.max(.1,1-e*e*.8));return range(0,Math.PI,22).map(a=>{const q=Math.cos(a),s=Math.sin(a);return[x,eave-.02+(top-eave+.06)*k*Math.pow(s,.6),hw*Math.sign(q)*Math.pow(Math.abs(q),.35)]})});loft(c2,rr_,.5);
  for(const z of[-.55*k,0,.55*k]){lamp('ind',x1-.05,top+.02,z,.035)}box('#fff7d8',(x0+x1)/2,top-.04,0,.3,.02,.2,.008,1);
  /* back wall with window */
  G=BODY;const back=new T.Shape();rr(back,-hw,sill+.45,hw,eave,.03);back.holes.push(rr(new T.Path(),-.55,belt+.18,.55,eave-.15,.08));const bg=new T.ExtrudeGeometry(back,{depth:.05,bevelEnabled:false});bg.rotateY(Math.PI/2);M_(bg,c,.45,x0,0,0);pane(x0+.025,(belt+eave+.03)/2,0,.008,eave-belt-.33,1.1);
  /* floor, dashboard, controls, seats */
  G=INNER;box('#55525c',(x0+x1)/2,y-.03,0,x1-x0-.05,.06,hw*2-.08,.01,.15);
  shell(DK,[[x1-.34,belt-.22],[x1-.02,belt-.22],[x1-.02,belt+.02,.08],[x1-.22,belt+.05,.06],[x1-.38,belt-.04]],hw*2-.12,{bev:.03,gl:.25});
  for(const z of[.42,.56,.7].map(v=>v*k)){cyl(ST,x1-.375,belt-.07,z,.055,.015,'x',1);cyl('#f4f6f8',x1-.384,belt-.07,z,.043,.008,'x',.4);bar('#e8453c',[x1-.392,belt-.07,z],[x1-.392,belt-.045,z+.022],.004)}
  const sw=new T.TorusGeometry(.22,.026,10,32);sw.rotateX(Math.PI/2);sw.rotateZ(.95);M_(sw,DK,.3,x1-.47,belt+.02,.55*k);for(const a of[0,2.1,4.2])bar(DK,[x1-.47,belt+.02,.55*k],[x1-.47+Math.cos(a)*.11,belt+.02+Math.cos(a)*.155,.55*k+Math.sin(a)*.2],.016,.3);bar(DK,[x1-.46,belt,.55*k],[x1-.2,belt-.28,.55*k],.035,.3);
  box('#44424c',(x0+x1)/2+.2,y+.1,0,.8,.2,.42*k,.08,.3);bar(ST,[x1-.5,y+.2,.14],[x1-.6,y+.62,.2],.02,.9);ball(DK,x1-.6,y+.65,.2,.045,.05,.045,.5);for(const z of[.38,.55,.74].map(v=>v*k)){const p=box(DK,x1-.14,y+.09,z,.04,.18,.09,.01,.2);p.rotation.z=-.5}
  const chair=z=>{const x=x0+(sleeper?.95:.5);box('#3a3944',x,y+.16,z,.4,.3,.46*k,.04,.2);box('#6b4a34',x+.02,y+.36,z,.5,.12,.55*Math.min(1,k*1.1),.05,.2);const b=box('#6b4a34',x-.22,y+.72,z,.12,hw<1?.54:.66,.55*Math.min(1,k*1.1),.05,.2);b.rotation.z=.08;for(const e of[-.13,0,.13]){const k=box('#8d6547',x-.152,y+.72,z+e,.015,.5,.05,.004,.2);k.rotation.z=.08}};
  chair(.55*k);chair(-.55*k);
  if(sleeper){box('#2f62a8',x0+.26,y+.5,0,.42,.12,hw*2-.15,.05,.2);box('#f4f6f8',x0+.26,y+.6,.75,.34,.1,.35,.05,.2)}
  box('#c8201c',x0+.09,y+.95,-hw+.3,.08,.3,.14,.03,.6);box('#f7bd12',x1-.2,belt+.14,0,.1,.12,.1,.03,.6);tube('#f08a24',range(-.7*hw,.7*hw,12).map(z=>[x1-.03,eave-.06-.07*Math.abs(Math.sin(z*7)),z]),.022,.4);
  const sx=x0+(sleeper?.95:.5);if(driver!==null)rider(sx+.05,y+.43,.55*k,{look:driver,s:hw<1?.6:.72});if(mate)rider(sx+.05,y+.43,-.55*k,{look:4,s:hw<1?.6:.72});G=BODY}
/* tail lamps, bumper, mud flaps */
function tail(x,y,hw,plateT='TS 09 UC 5821',yellow=1){G=BODY;box(DK,x,y,0,.09,.13,hw*2,.025,.2);for(const d of[-1,1]){box(DK,x,y-.14,d*(hw-.22),.08,.14,.36,.02,.2);lamp('tail',x-.048,y-.14,d*(hw-.14),.014,.09,.1);lamp('ind',x-.048,y-.14,d*(hw-.3),.014,.09,.1)}numberPlate(plateT,x-.052,y,0,-Math.PI/2,yellow)}
function flap(x,y,z,h=.42,w=.42){box('#1a1920',x,y-h/2,z,.025,h,w,.006,.1);box('#c8201c',x-.016,y-h+.07,z,.006,.05,w*.8,.002,.5)}
/* standard views for a truck of given length/height; frontX = cab front */
const views=({len,h,frontX,extra={},inside,cut=true,rearX})=>{const v={'Full':{t:[0,h*.48,0],y:.75,p:.2,w:len*1.18},'Side':{t:[0,h*.48,0],y:0,p:.03,w:len*1.14},'Front':{t:[frontX,h*.52,0],y:Math.PI/2,p:.08,w:Math.max(3.6,h*1.3)},'Back':{t:[rearX??-len/2,h*.45,0],y:-Math.PI/2+.4,p:.22,w:Math.max(3.8,h*1.35)},...extra};
  if(cut)v.Cutaway={t:[frontX-1.1,h*.62,0],y:.12,p:.35,w:3.4,cut:1};if(inside)v.Inside={inside,look:Math.PI/2};return v};
/* open load body: floor, headboard, drop sides and tailgate */
function bed({x0,x1,y,h=.8,hw=1.2,c,c2='#f7bd12',floor='#9a6334',sides=true,text}){
  G=BODY;const L=x1-x0,cx=(x0+x1)/2;box(floor,cx,y,0,L,.08,hw*2,.015,.2);for(let z=-hw+.22;z<hw-.1;z+=.22)box('#70431f',cx,y+.042,z,L-.08,.006,.012,.002,.1);
  for(let x=x0+.25;x<x1;x+=.6)box(FR,x,y-.09,0,.09,.11,hw*2-.06,.02,.25);
  box(c,x1-.035,y+h*.6,0,.07,h*1.2,hw*2,.02);for(let z=-hw+.3;z<hw;z+=.45)box(c2,x1-.075,y+h*.6,z,.015,h*1.05,.08,.005);
  const posts=[x1-.05,cx,x0+.05];for(const d of[-1,1])for(const x of posts)box(DK,x,y+h/2+.02,d*(hw+.005),.08,h+.08,.08,.015,.25);
  const panel=(a,b,z,d)=>{box(c,(a+b)/2,y+h/2+.04,z,b-a,h,.06,.02);for(const yy of[.14,h*.5,h-.08])box('#000000'===c?ST:c2,(a+b)/2,y+yy+.04,z+d*.033,b-a-.08,.04,.008,.002,.6);for(let x=a+.25;x<b-.1;x+=.5)box(c,x,y+h/2+.04,z+d*.035,.05,h-.1,.012,.004);for(const x of[a+.18,b-.18]){cyl(DK,x,y+.05,z+d*.02,.035,.14,'x',.3);box(ST,x,y+h-.02,z+d*.045,.04,.12,.02,.005,.8)}};
  const list=on('Sides ▼','Sides ▲');if(sides)for(const d of[-1,1])for(const[a,b]of[[x0+.1,cx-.04],[cx+.04,x1-.1]]){G=d>0?NEAR:FAR;Parts=list;part(cx,y+.04,d*(hw+.005),{rx:d*3.02},()=>panel(a,b,d*(hw+.005),d));
    if(text&&d){const lst=list[list.length-1];const old=G;G=lst.inner;sign(text,(a+b)/2,y+h*.68,d*(hw+.075),(b-a)*.8,.16,{bg:c,fg:'#fff',ry:d>0?0:Math.PI});G=old}}
  G=BODY;Parts=list;part(x0,y+.04,0,{rz:2.95},()=>{box(c,x0,y+h/2+.04,0,.06,h,hw*2-.1,.02);for(const yy of[.14,h-.08])box(c2,x0-.033,y+yy+.04,0,.008,.04,hw*2-.2,.002,.6);sign('HORN OK PLEASE',x0-.04,y+h*.55,0,hw*1.3,.17,{bg:c2,fg:'#17121a',ry:-Math.PI/2})})}
return{line,arch,plate,mudguard,wheels,chassis,cab,tail,flap,views,bed,DK,FR,ST,GM};
})();

(()=>{
function build(){const C='#e8661c',C2='#1f8a4f',fx=2.45,rx=[-1.35,-2.6],r=.52;
  TRK.chassis({x0:-3.7,x1:3.2,y:.9,axles:[fx,...rx],front:fx,r});
  G=BODY;TRK.wheels(fx,{r,front:true,track:1.04});for(const x of rx)TRK.wheels(x,{r,dual:true,track:1.07,w:.28});
  G=BODY;for(const d of[-1,1]){for(const x of rx)TRK.mudguard('#23222a',x,r,d*.95,r+.1,.56,.45,Math.PI-.45);TRK.flap(-3.3,1.0,d*.95,.6,.5);TRK.flap(fx-.72,.95,d*1.04,.42,.3);
    for(const y of[.62,.78])box(TRK.ST,.55,y,d*1.14,2.0,.05,.035,.01,.8);for(const x of[-.35,.55,1.45])bar(TRK.FR,[x,.56,d*1.13],[x,.86,d*.5],.022)}
  TRK.cab({x0:1.55,x1:3.4,y:1.22,top:2.95,hw:1.18,c:C,c2:'#fff1c4',wheelX:fx,r,text:'GOODS CARRIER'});
  G=ROOFG;for(const d of[-1,1])tube('#c9d1da',[[1.65,3.02,d*.9],[2.9,3.02,d*.9]],.022,.9);for(const x of[1.65,2.3,2.9]){bar('#c9d1da',[x,3.02,-.9],[x,3.02,.9],.018,.9);for(const d of[-1,1])bar('#c9d1da',[x,2.9,d*.9],[x,3.02,d*.9],.018,.9)}
  box('#2b6fb0',2.2,3.1,.1,.9,.16,1.3,.07,.3);
  TRK.bed({x0:-3.75,x1:1.42,y:1.16,h:.95,hw:1.22,c:C,c2:C2,text:'ALL INDIA PERMIT'});
  G=INNER;for(let i=0;i<30;i++){const col=i%5,row=Math.floor(i/5)%3,lv=Math.floor(i/15);ball(['#d9c29a','#cfb384','#e2cfa8'][i%3],-3.2+col*.9+lv*.25,1.38+lv*.3,-.72+row*.72,.42,.19,.33,.05)}
  for(const d of[-1,1])tube('#b08a55',[[-3.4,1.95,d*1.18],[-2.3,2.02,0],[-1.2,1.95,-d*1.18]],.012,.1);
  TRK.tail(-3.8,.98,1.2)}
VEH['Lorry']={build,len:7.4,wid:2.9,start:'Full',views:TRK.views({len:7.4,h:3.1,frontX:3.3,rearX:-3.6,inside:[2.0,2.45,-.1],extra:{'Wheels':{t:[-1.9,.55,1.2],y:.35,p:.12,w:3},'Underside':{t:[0,.6,0],y:.2,p:.02,w:5}}})};
})();

(()=>{
/* tractor: 3.6 long, 1.85 wide, wheelbase 2.0; rear axle x=-.9 */
function tractor(){const C='#c92a24',DK=TRK.DK,ST=TRK.ST,IRON='#3a3944',rx=-.9,fx=1.15,R_=.75,r=.4;
  G=BODY;
  for(const d of[-1,1]){wheel(rx,d*.78,R_,{type:'tractor',w:.38,rim:'#f4f0e4'});G=BODY;roadWheel(fx,d*.68,r,.2,{style:'dish',tread:'rib',rim:'#f4f0e4',front:true});G=BODY}
  /* gearbox, engine, axles, steering link */
  box(IRON,-.55,.72,0,.9,.46,.42,.1,.4);cyl(IRON,rx,R_,0,.17,1.3,'z',.4);box(IRON,.45,.66,0,.95,.4,.34,.08,.4);box('#4a4954',.6,.93,0,.75,.22,.3,.05,.5);
  for(let i=0;i<4;i++){cyl('#8b909b',.33+i*.17,1.08,0,.05,.1,'y',.7);tube('#6d5a50',[[.33+i*.17,1.0,-.14],[.36+i*.17,.95,-.26],[1.0,.92,-.25]],.025,.3)}
  box(DK,.6,.42,0,.5,.12,.26,.05,.3);cyl('#d8c35a',.3,.8,.22,.08,.2,'y',.6);cyl(IRON,.95,.85,.2,.09,.22,'y',.5);
  bar(IRON,[fx,.4,-.58],[fx,.4,.58],.06);box(IRON,fx,.52,0,.16,.22,.16,.03);bar(ST,[fx-.16,.42,-.52],[fx-.16,.42,.52],.022,.7);
  box('#8f959f',1.55,.92,0,.06,.52,.5,.02,.5);for(let i=-5;i<=5;i++)box(DK,1.587,.92,i*.042,.008,.46,.012,.003,.3);
  cyl('#2b6fd0',1.42,1.0,0,.19,.02,'x',.6);for(let i=0;i<4;i++){const b=box(DK,1.44,1.0,0,.01,.34,.07,.004,.3);b.rotation.x=i*Math.PI/4}
  /* bonnet: fixed cheeks and lifting hood */
  const sec=(x,w,y0,top)=>range(0,Math.PI,18).map(a=>{const c=Math.cos(a),s=Math.sin(a);return[x,y0+(top-y0)*Math.pow(s,.45),w*Math.sign(c)*Math.pow(Math.abs(c),.35)]});
  on('Bonnet ▲','Bonnet ▼');part(.12,1.48,0,{rz:.95},()=>{loft(C,[sec(.12,.34,1.12,1.53),sec(.7,.33,1.1,1.5),sec(1.3,.31,1.06,1.46),sec(1.62,.29,1.03,1.38),sec(1.7,.24,1.08,1.28)],.8);
    loft(C,[sec(1.7,.24,1.08,1.28),sec(1.73,.001,1.17,1.18)],.8);for(const d of[-1,1]){for(let i=0;i<6;i++)box(DK,.75+i*.1,1.25,d*.332,.04,.18,.01,.004,.2);box('#f4f0e4',.75,1.39,d*.327,1.0,.04,.008,.002,.6);lamp('head',1.69,1.18,d*.13,.06)}cyl(DK,.4,1.55,0,.05,.04,'y',.3)});
  G=BODY;for(const d of[-1,1]){box(C,.55,1.02,d*.3,1.0,.1,.04,.015,.6)}box(C,.02,1.2,0,.24,.62,.68,.07,.6);
  sign('TS 09 TR 3310',1.6,.62,0,.4,.1,{bg:'#ffd21f',ry:Math.PI/2,px:256});box(IRON,1.56,.54,0,.14,.2,.7,.03,.3);for(const z of[-.24,-.08,.08,.24])box(IRON,1.66,.54,z,.08,.24,.13,.02,.3);
  /* upright silencer */
  tube(IRON,[[.85,.95,-.28],[.5,1.0,-.4],[.34,1.2,-.42],[.34,1.55,-.42]],.04,.4);cyl('#55525c',.34,1.85,-.42,.085,.62,'y',.5);cyl(IRON,.34,2.34,-.42,.035,.42,'y',.4);bar(IRON,[.34,2.54,-.42],[.26,2.62,-.42],.035);
  /* platform, mudguards, lamps */
  for(const d of[-1,1]){box(DK,-.3,.62,d*.44,.8,.05,.34,.015,.3);box(IRON,.05,.4,d*.5,.26,.04,.16,.01,.3);bar(IRON,[.05,.4,d*.44],[.05,.62,d*.4],.018);
    TRK.mudguard(C,rx,R_,d*.78,R_+.13,.46,.12,2.55);box(C,rx-.1,1.2,d*.54,1.05,.55,.04,.02,.6);box('#f4f0e4',rx-.1,1.36,d*.565,.8,.05,.006,.002,.6);
    lamp('head',rx+.36,1.73,d*.86,.07);box(DK,rx+.33,1.66,d*.86,.06,.12,.06,.01,.2);lamp('ind',rx-.82,1.36,d*.86,.03,.08,.1);lamp('tail',rx-.83,1.24,d*.86,.02,.08,.1);
    tube(ST,[[rx+.3,1.45,d*1.0],[rx,1.82,d*1.0],[rx-.45,1.68,d*1.0]],.018,.9)}
  /* dashboard, steering, seat, levers, pedals */
  shell(DK,[[-.12,1.25],[.04,1.25],[.04,1.55,.06],[-.12,1.6,.05]],.5,{bev:.03,gl:.3});for(const z of[-.12,.12]){cyl('#f4f6f8',-.125,1.47,z,.05,.012,'x',.4);bar('#e8453c',[-.135,1.47,z],[-.135,1.5,z+.02],.004)}
  bar(DK,[-.08,1.5,0],[-.38,1.73,0],.03,.3);const sw=new T.TorusGeometry(.22,.024,10,32);sw.rotateX(Math.PI/2);sw.rotateZ(.65);M_(sw,DK,.3,-.4,1.745,0);for(const a of[0,2.1,4.2])bar(DK,[-.4,1.745,0],[-.4+Math.cos(a)*.175,1.745+Math.cos(a)*.133,Math.sin(a)*.21],.015,.3);
  bar(IRON,[-.95,.95,0],[-.95,1.14,0],.04);box(DK,-.95,1.19,0,.36,.07,.42,.03,.3);const bk=box(DK,-1.14,1.34,0,.08,.3,.42,.035,.3);bk.rotation.z=.2;
  for(const d of[.28,.4]){bar(ST,[-.5,.7,d],[-.56,1.25,d+.04],.018,.9);ball(DK,-.56,1.28,d+.04,.04,.045,.04,.5)}for(const d of[-.3,-.16,.24]){bar(IRON,[-.02,.65,d],[-.14,.86,d],.02);box(DK,-.15,.87,d,.04,.08,.1,.012,.2)}
  /* rear linkage, PTO, drawbar */
  for(const d of[-1,1]){bar(IRON,[rx-.05,.62,d*.3],[rx-.75,.45,d*.42],.035);bar(IRON,[rx-.1,1.05,d*.26],[rx-.55,.98,d*.34],.04);bar(ST,[rx-.52,.98,d*.34],[rx-.62,.49,d*.4],.02,.9)}
  bar(ST,[rx-.2,.95,0],[rx-.65,.8,0],.03,.7);box(IRON,rx-.55,.46,0,.7,.07,.14,.02);cyl(IRON,rx-.9,.46,0,.06,.12,'y',.4);cyl(ST,rx-.45,.66,0,.045,.16,'x',1);
  /* canopy */
  G=ROOFG;for(const d of[-1,1]){tube(IRON,[[rx-.45,1.3,d*.52],[rx-.4,2.55,d*.55]],.028);tube(IRON,[[.02,1.45,d*.42],[.1,2.55,d*.55]],.024)}
  loft('#ffd21f',range(rx-.65,.45,8).map(x=>range(-1,1,12).map(u=>[x,2.55+.14*(1-u*u)-.04*Math.pow((x+.55)/1,4),u*.75])),.5);
  for(const d of[-1,1])tube(C,[[rx-.65,2.54,d*.75],[-.4,2.55,d*.75],[.45,2.52,d*.75]],.025,.5);
  G=INNER;rider(-.88,1.22,0,{look:3,s:.82});G=BODY}
TRK.tractor=tractor;
VEH['Tractor']={build:tractor,len:3.7,wid:2,start:'Full',views:{'Full':{t:[0,1.15,0],y:.75,p:.2,w:4.6},'Side':{t:[0,1.2,0],y:0,p:.03,w:4.4},'Front':{t:[1.4,1.3,0],y:Math.PI/2,p:.08,w:3},'Back':{t:[-1.3,1.1,0],y:-Math.PI/2+.45,p:.22,w:3.2},
 'Engine':{t:[.6,1.0,0],y:.45,p:.3,w:2.3},'Seat':{t:[-.6,1.4,0],y:.5,p:.65,w:2.2,cut:1},'Wheel':{t:[-.9,.75,.8],y:.3,p:.1,w:2},'Driver':{inside:[-.98,2.0,0],look:Math.PI/2}}};
})();

(()=>{
function build(){const C='#f7bd12',fx=1.95,rx=[-1.05,-2.35],r=.55,DK=TRK.DK;
  TRK.chassis({x0:-3.15,x1:2.7,y:.95,axles:[fx,...rx],front:fx,r,exhaust:false});
  G=BODY;TRK.wheels(fx,{r,w:.34,front:true,track:1.04,style:'offroad',tread:'block',rim:'#e0a80a'});for(const x of rx)TRK.wheels(x,{r,w:.3,dual:true,track:1.08,tread:'block',rim:'#e0a80a'});
  G=BODY;tube('#4a4650',[[1.6,.65,-.3],[1.0,.6,-.7],[.45,.62,-1.0]],.07,.3);cyl('#7b808c',.5,.62,-1.0,.17,.5,'x',.5);
  for(const d of[-1,1]){for(const x of rx)TRK.mudguard(DK,x,r,d*.95,r+.1,.56,.5,Math.PI-.5);TRK.flap(-3.0,1.0,d*.95,.6,.5);TRK.flap(fx-.75,1.0,d*1.05,.45,.3)}
  TRK.cab({x0:1.1,x1:2.9,y:1.3,top:3.0,hw:1.18,c:C,c2:'#f4f0e4',wheelX:fx,r,text:'TIPPER',plateT:'TS 09 UD 7714'});
  /* tipping body */
  const x0=-3.3,x1=.95,y=1.28,h=1.15,hw=1.22,TH=.82,L=x1-x0;
  G=BODY;for(const d of[-1,1]){box(DK,x0+.12,y-.14,d*.5,.3,.18,.12,.04);box(DK,.2,y-.2,d*.36,.2,.1,.12,.02)}cyl(TRK.ST,x0,y-.02,0,.06,1.25,'z',.7);bar(DK,[-.55,.95,-.44],[-.55,.95,.44],.06);
  const list=on('Tip body ▲','Tip body ▼');
  part(x0,y,0,{rz:TH},()=>{const bedG=G;
    box('#3a3944',x0+L/2,y+.02,0,L,.09,hw*2,.02,.3);for(const d of[-1,1])box(DK,x0+L/2,y-.08,d*.48,L-.2,.12,.1,.02,.3);
    for(const d of[-1,1]){TRK.plate(C,[[x0,y],[x1,y],[x1,y+h],[x0+.35,y+h],[x0,y+h-.25]],d*(hw-.03),.07,[],.55);
      for(let x=x0+.4;x<x1;x+=.66)box('#e0a80a',x,y+h/2,d*(hw+.02),.1,h-.06,.05,.015,.4);box(DK,x0+L/2+.17,y+h+.02,d*(hw-.02),L-.34,.09,.12,.025,.3);box(DK,x0+L/2,y+.05,d*(hw+.02),L,.1,.06,.015,.3);lamp('ind',x0+.2,y+.06,d*(hw+.055),.07,.05,.014)}
    sign('BUILDING MATERIAL',x0+L/2,y+h*.56,hw+.052,2.2,.22,{bg:C,fg:'#17121a'});sign('BUILDING MATERIAL',x0+L/2,y+h*.56,-hw-.052,2.2,.22,{bg:C,fg:'#17121a',ry:Math.PI});
    box(C,x1-.04,y+h*.62,0,.08,h*1.24,hw*2,.02,.55);box(DK,x1+.12,y+h*1.25,0,.42,.07,hw*2,.02,.3);
    for(const[px,py,pz,s,col]of Array.from({length:170},(_,i)=>{const a=(i*.618)%1,b=(i*.3819+.13)%1,u=x0+.25+a*(L-.55),v=(b-.5)*(hw*2-.4),hump=Math.max(0,1-Math.pow((a-.55)*2,2))*(1-Math.pow(v/hw,2));return[u,y+.14+hump*.75*((i%4)/4+.35),v,.11+(i%5)*.018,['#9b948a','#8a847c','#aaa398'][i%3]]})){const g=new T.IcosahedronGeometry(s,0);g.scale(1,.75,1);const o=M_(g,col,.1,px,py,pz);o.rotation.set(px*7,pz*9,0)};
    for(let x=x0+.45;x<x1-.3;x+=.4)for(let z=-.9;z<1;z+=.36){const g=new T.IcosahedronGeometry(.25,0);g.scale(1,.55,1);M_(g,'#8a847c',.1,x,y+.16,z)};
    part(x0+.02,y+h-.22,0,{rz:-1.15},()=>{box(C,x0+.01,y+(h-.2)/2,0,.06,h-.2,hw*2-.14,.02,.55);for(const z of[-.6,0,.6])box('#e0a80a',x0-.03,y+(h-.2)/2,z,.04,h-.3,.1,.012,.4);sign('SOUND HORN',x0-.052,y+.5,0,1.3,.17,{bg:'#c8201c',fg:'#fff',ry:-Math.PI/2});cyl(DK,x0,y+h-.22,0,.04,hw*2,'z',.3)});
    /* ram: folded flat under the floor, stands up to the chassis as the body tips */
    const ax=2.55,P=[x0+ax,y-.12],B=[-.55,.95],c=Math.cos(TH),s=Math.sin(TH),Q=[x0+c*ax+s*.12,y+s*ax-c*.12],len=Math.hypot(B[0]-Q[0],B[1]-Q[1]),phi=Math.atan2(B[1]-Q[1],B[0]-Q[0]);
    let beta=phi-Math.PI-TH;beta=Math.atan2(Math.sin(beta),Math.cos(beta));
    part(P[0],P[1],0,{rz:beta},()=>{cyl('#eef2f6',P[0]-len*.28,P[1],0,.055,len*.56,'x',1);cyl('#3f4a63',P[0]-len*.73,P[1],0,.095,len*.54,'x',.5);cyl(DK,P[0]-len*.47,P[1],0,.11,.08,'x',.3);ball(DK,P[0],P[1],0,.1,.1,.12,.3)});
  });
  TRK.tail(-3.2,.82,1.15,'TS 09 UD 7714')}
VEH['Tipper']={build,len:6.6,wid:2.9,start:'Full',views:TRK.views({len:6.6,h:3.2,frontX:2.8,rearX:-3.1,inside:[1.55,2.53,-.1],extra:{'Tipping':{t:[-1.2,2.2,0],y:.05,p:.12,w:7.5},'Ram':{t:[-.8,1.4,0],y:.5,p:.1,w:4},'Load':{t:[-1.2,2,0],y:.6,p:.85,w:5}}})};
})();

(()=>{
function build(){const C='#1f63c4',fx=1.2,rx=-.85,r=.31,DK=TRK.DK;
  TRK.chassis({x0:-1.85,x1:1.6,y:.48,hw:.34,axles:[fx,rx],front:fx,r,track:.68,tank:false,exhaust:false});
  G=BODY;for(const x of[fx,rx])TRK.wheels(x,{r,w:.19,track:.68,front:x===fx,rim:'#eef0f4',tread:'zig'});
  G=BODY;tube('#4a4650',[[.6,.34,-.18],[-.4,.34,-.22],[-1.2,.36,-.42],[-1.95,.34,-.46]],.035,.3);cyl('#7b808c',-.45,.34,-.22,.085,.45,'x',.5);cyl('#aeb6c0',.05,.38,.55,.14,.5,'x',.8);box(DK,.05,.36,-.55,.34,.24,.22,.03);
  for(const d of[-1,1]){TRK.mudguard(DK,rx,r,d*.72,r+.07,.22,.3,Math.PI-.3);TRK.flap(rx-.42,.55,d*.7,.3,.22)}
  TRK.cab({x0:.52,x1:1.62,y:.68,top:1.92,hw:.74,c:C,c2:'#f4f6f8',wheelX:fx,r,mate:false,driver:1,text:'MINI CARRIER',plateT:'TS 09 UE 2268'});
  TRK.bed({x0:-1.92,x1:.42,y:.72,h:.34,hw:.74,c:C,c2:'#f4f6f8',floor:'#8b909b',text:'CITY LOGISTICS'});
  G=INNER;for(let i=0;i<9;i++){const x=-1.55+(i%3)*.5,z=-.42+Math.floor(i%9/3)*.42,hh=.3+(i%2)*.05;box(['#c9a066','#b98b50','#d8b27a'][i%3],x,.76+hh/2,z,.42,hh,.36,.025,.1);box('#8a6a3a',x,.76+hh+.003,z,.4,.006,.07,.002,.1)}
  for(let i=0;i<3;i++)box('#c9a066',-1.4+i*.5,1.24,-.05+i*.04,.38,.26,.34,.025,.1);
  TRK.tail(-1.94,.56,.72,'TS 09 UE 2268')}
VEH['Mini truck']={build,len:3.8,wid:1.8,start:'Full',views:TRK.views({len:3.8,h:1.95,frontX:1.6,rearX:-1.9,inside:[1.0,1.56,-.36],extra:{'Load':{t:[-.8,1,0],y:.6,p:.75,w:3},'Underside':{t:[0,.4,0],y:.25,p:.02,w:3}}})};
})();

/* boxy van / SUV shell for ambulance and police car: TRK.van(o) */
TRK.van=o=>{const{x0,xn,xw,xt,nh,floor,sill,belt,top,hw,r,arches,c,c2,cap}=o,DK=TRK.DK,ST=TRK.ST,R_=r+.09;
  const bot=x=>{let y=sill;for(const w of arches){const d=Math.abs(x-w);if(d<R_)y=Math.max(y,r+Math.sqrt(R_*R_-d*d))}return y};
  const upTo=x=>x<=xw?belt:belt+(nh-belt)*(x-xw)/(xn-xw);
  const lower=(a,b)=>{const p=range(a,b,Math.ceil((b-a)*24)).map(x=>[x,bot(x)]);p.push([b,upTo(b)]);if(a<xw&&b>xw)p.push([xw,belt]);p.push([a,upTo(a)]);return p};
  const wsX=y=>xw+(xt-xw)*(y-belt)/(top-.12-belt);
  const doors=o.doors,dlist=on('Doors ▲','Doors ▼');
  for(const d of[1,-1]){const wall=d>0?NEAR:FAR;G=wall;const z=d*(hw-.025),ds=doors.filter(q=>!q.side||q.side===d).sort((a,b)=>a.a-b.a);
    let segs=[],p=x0;for(const q of ds){if(q.a>p)segs.push([p,q.a]);p=q.b}if(p<xn)segs.push([p,xn]);
    const winPts=(a,b)=>{const yb=belt+.07,yt=top-.22,bx=Math.min(b,wsX(yb)-.07),tx=Math.min(b,wsX(yt)-.07);return[[a,yb],[bx,yb],[tx,yt],[a,yt]]};
    const glassAt=(a,b,dark)=>{const pts=winPts(a,b),g=new T.ShapeGeometry(new T.Shape(pts.map(v=>new T.Vector2(...v))));M_(g,paint(dark?'#31465e':'#a9d4f2',1,dark?.55:.16),1,0,0,d*(hw-.03));TRK.line(DK,[...pts,pts[0]].map(v=>[v[0],v[1],d*hw]),.012);return pts};
    const upper=(a,b,holes)=>{const yt=top-.1,pts=[[a,belt]];if(a>=wsX(yt)-.02){if(xw-a>.01)TRK.plate(c2,[[a,belt],[xw,belt],[a,belt+(top-.12-belt)*(a-xw)/(xt-xw)]],z,.05,holes);return}const bx=Math.min(b,xw);pts.push([bx,belt]);if(b<=wsX(yt))pts.push([b,yt]);else pts.push([wsX(yt),yt]);pts.push([a,yt]);TRK.plate(c2,pts,z,.05,holes)};
    for(const[a,b]of segs){TRK.plate(c,lower(a,b),z,.05);if(a<xw){const e=Math.min(b,xw),wins=o.windows.filter(w=>w[0]>=a-.01&&w[1]<=e+.01&&(!w[3]||w[3]===d));upper(a,b,wins.map(w=>winPts(w[0],w[1])));for(const w of wins)glassAt(w[0],w[1],w[2])}}
    for(const q of ds){const h=q.hinge??q.b;Parts=dlist;part(h,1,d*hw,{ry:d*(h===q.b?1.1:-1.1)},()=>{const pl=[...lower(q.a+.01,q.b-.01)];TRK.plate(c,pl,z,.05);const w=winPts(q.a+.09,q.b-.09);upper(q.a+.008,q.b-.008,[w]);glassAt(q.a+.09,q.b-.09);
        box('#8b8f99',(q.a+q.b)/2,belt-.04,d*(hw-.056),q.b-q.a-.1,.04,.012,.004,.3);
        box(ST,(h===q.b?q.a+.16:q.b-.16),belt-.11,d*(hw+.012),.13,.035,.02,.008,1);box('#8b8f99',(q.a+q.b)/2,floor+.32,d*(hw-.07),(q.b-q.a)*.7,.18,.04,.015,.3)})}
    G=wall;for(const w of arches)TRK.arch(w,r,R_,sill,d*hw,d,{depth:.26,t:.06});
    box(DK,(arches[0]+arches[1])/2,sill+.03,d*(hw-.02),Math.abs(arches[0]-arches[1])-2*R_-.05,.1,.1,.03,.2);
    if(o.stripe){const[col,y,h_]=o.stripe;box(col,(x0+xn)/2,y,d*(hw+.006),xn-x0-.06,h_,.006,.002,.5)}
    /* mirror */
    bar(DK,[xw-.05,belt+.08,d*hw],[xw+.04,belt+.14,d*(hw+.18)],.018);box(DK,xw+.04,belt+.22,d*(hw+.2),.09,.24,.14,.04,.3);pane(xw-.01,belt+.22,d*(hw+.2),.008,.19,.1);
    lamp('head',xn+.085,nh-.2,d*(hw*.68),.085);lamp('ind',xn+.06,nh-.2,d*(hw*.9),.055);if(!o.noTail){box('#8f0f16',x0-.02,belt-.1,d*(hw-.1),.05,.42,.14,.025,.8);lamp('tail',x0-.05,belt,d*(hw-.1),.012,.12,.1);lamp('ind',x0-.05,belt-.17,d*(hw-.1),.012,.1,.1)}}
  /* nose: rounded front and bonnet */
  const bul=u=>.13*Math.pow(1-Math.pow(Math.abs(u),4),.5);
  G=BODY;loft(c,range(sill,nh,8).map(y=>range(-1,1,24).map(u=>[xn+bul(u)*(y>nh-.08?.75:1),y,u*hw])),.65);
  const hood=()=>loft(c,range(0,1,8).map(t=>range(-1,1,24).map(u=>[xn+bul(u)*.75*(1-t)+(xw-xn)*t,nh+(belt-nh)*t+.06*Math.sin(t*Math.PI)*(1-u*u*u*u)+(1-u*u*u*u)*.025,u*hw])),.75);
  on('Bonnet ▲','Bonnet ▼');G=BODY;part(xw,belt,0,{rz:.9},hood);
  G=BODY;box(DK,(xw+xn)/2,floor+.02,0,xn-xw,.05,hw*1.7,.01,.1);box('#8b909b',(xw+xn)/2+.02,floor+.18,0,(xn-xw)*.7,.24,.5,.06,.6);box(DK,(xw+xn)/2,floor+.34,.05,(xn-xw)*.5,.08,.34,.03,.3);for(let i=0;i<3;i++)cyl(ST,(xw+xn)/2-.08+i*.09,floor+.4,.05,.028,.03,'y',1);box('#f1f3f6',(xw+xn)/2,floor+.22,-.5,.18,.18,.2,.05,.5);box('#19181f',(xw+xn)/2,floor+.2,.52,.22,.18,.28,.03,.3);
  /* face details */
  box(DK,xn+.135,nh-.2,0,.02,.22,hw*.85,.01,.2);for(let i=0;i<4;i++)box(ST,xn+.148,nh-.28+i*.053,0,.01,.014,hw*.8,.003,.9);
  box(DK,xn+.09,sill+.08,0,.18,.22,hw*2+.02,.06,.25);numberPlate(o.plate,xn+.19,sill+.08,0,Math.PI/2,0);if(!o.noTail){box(DK,x0-.05,sill+.08,0,.14,.18,hw*2+.02,.05,.25);numberPlate(o.plate,x0-.13,sill+.08,0,-Math.PI/2,0)}
  /* windscreen */
  G=BODY;const len=Math.hypot(xt-xw,top-.12-belt),lean=Math.atan2(xw-xt,top-.12-belt);pane((xw+xt)/2,(belt+top-.12)/2,0,.012,len,hw*1.88,lean);
  for(const d of[-1,1]){bar(c2,[xw,belt,d*(hw-.04)],[xt,top-.11,d*(hw-.04)],.045,.6);TRK.line(DK,[[xw+.015,belt+.02,d*(hw-.1)],[xt+.015,top-.14,d*(hw-.1)],[xt+.015,top-.14,d*.01]],.02);bar(DK,[xw+.03,belt+.04,d*.4],[xw+(xt-xw)*.45+.05,belt+(top-belt)*.4,d*.68],.012)}
  tube(DK,[[xw+.015,belt+.01,-(hw-.1)],[xw+.015,belt+.01,hw-.1]],.024,.2);
  /* roof */
  G=ROOFG;const rows=range(x0,xt+.03,24).map(x=>range(0,Math.PI,24).map(a=>{const q=Math.cos(a),s=Math.sin(a);return[x,top-.11+(cap??.13)*Math.pow(s,.6),hw*Math.sign(q)*Math.pow(Math.abs(q),.3)]}));loft(c2,rows,.6);
  for(const r of[rows[0],rows.at(-1)])loft(c2,[r,r.map(([x,y,z])=>[x,top-.12,z])],.6);
  box('#fff7d8',(x0+xt)/2,top-.11,0,.5,.015,.16,.005,1);
  /* floor, dash, front seats */
  G=INNER;box('#6e6a72',(x0+xw)/2,floor-.03,0,xw-x0,.06,hw*2-.08,.01,.2);box('#55525c',(xw+xn)/2-.1,floor+.45,0,.04,belt-floor,hw*1.8,.01,.2);
  for(const w of arches)if(w<xw-.6)for(const d of[-1,1])box('#55525c',w,(floor+r+R_)/2,d*(hw-.22),R_*2,r+R_-floor+.04,.34,.08,.2);
  shell(DK,[[xw-.22,belt-.26],[xw+.02,belt-.26],[xw+.02,belt-.06,.04],[xw-.1,belt,.05],[xw-.26,belt-.08]],hw*2-.12,{bev:.03,gl:.25});
  const k=hw-.45;for(const z of[k-.12,k+.02]){cyl(ST,xw-.262,belt-.09,z,.05,.012,'x',1);cyl('#f4f6f8',xw-.27,belt-.09,z,.04,.008,'x',.4)}
  const sw=new T.TorusGeometry(.19,.023,10,32);sw.rotateX(Math.PI/2);sw.rotateZ(.85);M_(sw,DK,.3,xw-.34,belt,k);for(const a of[0,2.1,4.2])bar(DK,[xw-.34,belt,k],[xw-.34+Math.cos(a)*.125,belt+Math.cos(a)*.142,k+Math.sin(a)*.17],.014,.3);bar(DK,[xw-.33,belt-.02,k],[xw-.1,belt-.2,k],.03,.3);
  box(DK,xw-.45,floor+.1,0,.6,.22,.3,.07,.3);bar(ST,[xw-.4,floor+.2,0],[xw-.48,floor+.55,.02],.018,.9);ball(DK,xw-.48,floor+.58,.02,.04,.045,.04,.5);
  o.seats.forEach(([x,z])=>{box('#3a3944',x,floor+.16,z,.36,.3,.42,.04,.2);box(o.seatC,x+.02,floor+.36,z,.46,.11,.5,.05,.2);const b=box(o.seatC,x-.2,floor+.7,z,.11,.6,.5,.05,.2);b.rotation.z=.1;box(o.seatC,x-.25,floor+1.08,z,.08,.12,.22,.035,.2)});
  G=BODY;if(!o.noTail){cyl('#7b808c',x0+.5,sill-.04,-.45,.11,.6,'x',.4);bar('#4a4650',[x0-.1,sill-.06,-.55],[x0+.2,sill-.05,-.45],.035)}box('#2b2a33',(x0+xn)/2,sill+.08,0,xn-x0-1.1,.08,.5,.02,.2);
  for(const w of arches){bar('#3a3944',[w,r,-hw+.2],[w,r,hw-.2],.05);for(const d of[-1,1]){box('#17161d',w,r+.08,d*(hw-.3),r*1.7,r*1.5,.06,.02,0);roadWheel(w,d*(hw-.11),r,.23,{style:o.wheel||'cover',tread:o.tread,rim:o.rim||'#cfd6de',front:w===arches[0]});G=BODY}}
};

(()=>{
function build(){const W='#f4f5f8',RD='#d8262f',x0=-2.5,xn=2.25,hw=.97,fl=.72,top=2.5,DK=TRK.DK,ST=TRK.ST;
  TRK.van({wheel:'cover',rim:'#eef0f4',tread:'rib',x0,xn,xw:1.78,xt:1.4,nh:1.14,floor:fl,sill:.42,belt:1.36,top,hw,r:.36,arches:[1.55,-1.45],c:W,c2:W,plate:'TS 09 EA 1080',stripe:[RD,1.14,.16],seatC:'#4b4a57',cap:.14,
    windows:[[-2.2,-1.35,1],[-1.2,-.35,1],[-.2,.5,1,1]],doors:[{a:.68,b:1.72},{a:-.3,b:.64,side:-1}],seats:[[1.0,.52],[1.0,-.52]]});
  G=NEAR;sign('AMBULANCE  108',-.75,2.335,hw+.012,1.9,.11,{bg:W,fg:RD});G=FAR;sign('AMBULANCE  108',-1.4,2.335,-hw-.012,1.7,.11,{bg:W,fg:RD,ry:Math.PI});
  /* heartbeat line */
  for(const[d,g]of[[1,NEAR],[-1,FAR]]){G=g;tube(RD,[[-2.3,.9],[-1.6,.9],[-1.5,1.02],[-1.38,.72],[-1.26,.98],[-1.18,.9],[-.45,.9]].map(([x,y])=>[x,y,d*(hw+.012)]),.012,.4)}
  /* reversed lettering on the nose */
  G=BODY;sign('AMBULANCE',xn+.152,1.075,0,.9,.09,{bg:W,fg:RD,ry:Math.PI/2});
  /* rear double doors */
  G=BODY;const list=on('Rear doors ▲','Rear doors ▼');
  for(const d of[-1,1])part(x0,1.4,d*hw,{ry:d*2.0},()=>{const z0=d*.008,z1=d*(hw-.01),mid=(z0+z1)/2,w=Math.abs(z1-z0);
    box(W,x0,(.55+1.5)/2,mid,.06,.95,w,.015,.6);box(W,x0,2.3,mid,.06,.18,w,.015,.6);for(const z of[z0+d*.06,z1-d*.06])box(W,x0,1.88,z,.06,.68,.12,.012,.6);
    pane(x0,1.86,mid,.008,.7,w-.2);box(RD,x0-.034,1.14,mid,.008,.16,w,.002,.5);box(ST,x0-.045,1.34,d*.1,.03,.16,.04,.01,1);sign(d<0?'AMBU':'LANCE',x0-.036,1.0-.14,mid,w*.8,.16,{bg:W,fg:RD,ry:-Math.PI/2,px:256})});
  G=BODY;box(W,x0+.01,2.41,0,.08,.08,hw*2,.02);box(DK,x0-.1,.4,0,.3,.06,1.2,.02,.3);
  /* partition with window, then the patient room */
  G=INNER;const bk=new T.Shape();rr(bk,-hw+.06,fl,hw-.06,top-.14,.05);bk.holes.push(rr(new T.Path(),-.45,1.55,.45,2.1,.06));const pg=new T.ExtrudeGeometry(bk,{depth:.05,bevelEnabled:false});pg.rotateY(Math.PI/2);M_(pg,'#dfe6ee',.4,.55,0,0);pane(.575,1.82,0,.008,.55,.9);
  /* stretcher */
  const sz=-.3;for(const e of[-.24,.24]){tube(ST,[[-2.3,1.05,sz+e],[-.55,1.05,sz+e]],.022,.9);for(const x of[-2.0,-.8]){bar(ST,[x,1.05,sz+e],[x+.3,fl+.12,sz+e],.018,.9);bar(ST,[x+.3,1.05,sz+e],[x,fl+.12,sz+e],.018,.9);cyl(DK,x,fl+.08,sz+e,.08,.05,'z',.3);cyl(DK,x+.3,fl+.08,sz+e,.08,.05,'z',.3)}}
  box('#e8761c',-1.42,1.12,sz,1.8,.11,.54,.05,.3);box('#f4f6f8',-.68,1.21,sz,.34,.09,.38,.04,.3);box('#5fa8d8',-1.62,1.2,sz,1.2,.07,.56,.035,.3);for(const x of[-1.95,-1.3])box(DK,x,1.242,sz,.08,.012,.58,.004,.2);
  /* patient lying: head and body */
  ball('#f7f7f9',-.7,1.37,sz,.13,.12,.13,.4);ball('#15121a',-.66,1.43,sz,.13,.09,.135,.3);for(const e of[-.045,.045])ball('#15121a',-.73,1.485,sz+e,.014,.008,.014,0);
  /* attendant bench, cabinets, oxygen, monitor, drip */
  box('#2f62a8',-1.45,1.14,.66,1.5,.12,.4,.05,.2);box('#2f62a8',-1.45,1.5,.87,1.5,.5,.09,.04,.2);box('#55525c',-1.45,.9,.66,1.5,.36,.36,.03,.2);
  box('#dfe6ee',.34,1.2,-.62,.34,.95,.5,.03,.4);for(let i=0;i<3;i++){box('#8b9099',.165,.92+i*.3,-.62,.008,.02,.44,.003,.5);box(ST,.16,1.04+i*.3,-.62,.02,.025,.12,.006,1)}
  for(const x of[.28,.02]){cyl('#d8dde3',x,1.25,.78,.1,.9,'y',.6);ball('#2b6fd0',x,1.7,.78,.1,.08,.1,.5);cyl(ST,x,1.82,.78,.025,.12,'y',1);box(DK,x,1.35,.74,.22,.05,.18,.01,.3)}
  tube('#cfe6f2',[[.02,1.88,.78],[-.3,1.9,.6],[-.6,1.5,.1],[-.7,1.42,sz+.12]],.008,.6);
  box(DK,.45,2.0,-.62,.12,.3,.38,.03,.4);box('#0c2b1c',.385,2.0,-.62,.008,.23,.31,.003,.6);tube('#46e08a',[[.378,1.99,-.75],[.378,1.99,-.66],[.378,2.07,-.63],[.378,1.93,-.6],[.378,1.99,-.57],[.378,1.99,-.49]],.006,1);
  bar(ST,[-.5,top-.2,-.65],[-.5,1.95,-.65],.01,1);box('#e8f4fb',-.5,1.86,-.65,.05,.2,.13,.025,.5);tube('#cfe6f2',[[-.5,1.76,-.65],[-.7,1.4,-.5],[-.9,1.22,-.35]],.006,.6);
  for(const z of[-.45,.45])tube(ST,[[-2.3,top-.18,z],[.4,top-.18,z]],.02,.9);
  rider(-1.3,1.2,.64,{look:2,s:.68,h:Math.PI});rider(1.05,fl+.43,.52,{look:1,s:.66});
  /* light bar and siren */
  G=ROOFG;box(DK,1.15,top+.055,0,.34,.06,1.25,.02,.3);for(const d of[-1,1]){lamp('red',1.15,top+.13,d*.44,.24,.1,.3);lamp('blue',1.15,top+.13,d*.13,.24,.1,.26)}box('#e9f2fa',1.15,top+.12,0,.2,.08,.03,.01,1);
  for(const d of[-1,1])lamp('red',-2.38,top+.06,d*.7,.1,.07,.16);box('#cfd6de',-.8,top+.08,0,.6,.09,.5,.035,.6);
  TRK.flap(-1.95,.5,.8,.18,.26);TRK.flap(-1.95,.5,-.8,.18,.26)}
VEH['Ambulance']={build,len:5.1,wid:2.3,start:'Full',views:{'Full':{t:[0,1.3,0],y:.75,p:.2,w:5.9},'Side':{t:[0,1.3,0],y:0,p:.03,w:5.6},'Front':{t:[2.2,1.4,0],y:Math.PI/2,p:.1,w:3.2},'Back':{t:[-2.4,1.4,0],y:-Math.PI/2+.35,p:.18,w:3.6},
 'Patient room':{t:[-1,1.4,0],y:.1,p:.3,w:3.6,cut:1},'Engine':{t:[2,1.1,0],y:1.0,p:.6,w:2.2},'Cutaway':{t:[0,1.4,0],y:.0,p:.45,w:5.4,cut:1},'Inside':{inside:[-2.3,1.95,.2],look:Math.PI/2-.12}}};
})();

(()=>{
function build(){const C='#1f63c4',DK=TRK.DK,ST=TRK.ST,R_=.52,y=1.02;
  /* tractor, moved to the front */
  TRK.tractor();for(const g of[BODY,NEAR,FAR,ROOFG,INNER])for(const o of g.children)o.position.x+=2.3;for(const p of Rd)p.x+=2.3;for(const l of Lm)l.x+=2.3;
  const hx=2.3-1.8;
  /* trolley: A-frame drawbar, frame, springs, two axles */
  G=BODY;const x0=-3.55,x1=-.45,hw=.98;
  for(const d of[-1,1]){bar('#34333c',[hx,.48,0],[x1-.1,y-.2,d*.55],.05);box('#34333c',(x0+x1)/2,y-.15,d*.55,x1-x0,.14,.08,.02,.3)}
  cyl(ST,hx,.48,0,.05,.16,'y',.8);cyl(DK,hx,.57,0,.09,.035,'y',.4);bar(DK,[x1+.25,.72,.22],[x1+.25,.3,.22],.035);cyl(DK,x1+.25,.28,.22,.07,.04,'y',.3);
  for(let x=x0+.2;x<x1;x+=.62)box('#34333c',x,y-.1,0,.08,.09,hw*2-.08,.015,.3);
  for(const x of[-1.75,-2.75]){bar('#3a3944',[x,R_,-1.0],[x,R_,1.0],.06);for(const d of[-1,1]){for(let i=0;i<3;i++){const L=.48-i*.11;tube('#26252d',[[x-L,.74-i*.025,d*.55],[x,.64-i*.025,d*.55],[x+L,.74-i*.025,d*.55]],.016,.4)}box('#34333c',x,.82,d*.55,.12,.3,.06,.01,.3);G=BODY;roadWheel(x,d*1.03,R_,.26,{rim:'#c8201c',style:'steel'});G=BODY}}
  TRK.bed({x0,x1,y,h:.72,hw,c:C,c2:'#f7bd12',floor:'#6d7280',text:'SRI BALAJI AGENCIES'});
  G=INNER;const rnd=i=>(i*.618034)%1;for(let i=0;i<190;i++){const u=rnd(i),v=rnd(i*7+3)-.5,x=x0+.22+u*(x1-x0-.44),z=v*(hw*2-.34),h=Math.max(0,1-Math.pow(u*2-1,2))*(1-v*v*3)*.6,g=new T.IcosahedronGeometry(.13+rnd(i*3)*.05,0);g.scale(1,.7,1);const o=M_(g,['#c9824f','#b8733f','#d99560'][i%3],.1,x,y+.1+h*(.55+rnd(i*11)*.45),z);o.rotation.set(i,i*2,0)}
  for(let x=x0+.3;x<x1-.2;x+=.34)for(let z=-.72;z<.75;z+=.36){const g=new T.IcosahedronGeometry(.23,0);g.scale(1,.5,1);M_(g,'#b8733f',.1,x,y+.13,z)}
  rider(-2.0,y+.62,.2,{look:1,s:.74});
  G=BODY;for(const d of[-1,1]){TRK.flap(x0+.05,.9,d*.9,.45,.34);box(DK,x0+.02,y-.18,d*.7,.07,.14,.3,.02);lamp('tail',x0-.02,y-.18,d*.75,.012,.08,.09);lamp('ind',x0-.02,y-.18,d*.62,.012,.08,.09)}
  box(DK,x0+.02,y-.18,0,.07,.11,1.2,.02);numberPlate('TS 09 TR 3311',x0-.02,y-.18,0,-Math.PI/2,1);
  Lm.unshift(...Lm.splice(Lm.findIndex(l=>l.kind==='tail'&&l.x<x0),1))}
VEH['Tractor with trolley']={build,len:7.4,wid:2.4,start:'Full',views:{'Full':{t:[-.2,1.1,0],y:.7,p:.22,w:8},'Side':{t:[-.2,1.1,0],y:0,p:.04,w:7.8},'Front':{t:[3.7,1.3,0],y:Math.PI/2,p:.08,w:3},'Back':{t:[-3.3,1.1,0],y:-Math.PI/2+.45,p:.25,w:3.8},
 'Hitch':{t:[.3,.7,0],y:.3,p:.45,w:2.6},'Load':{t:[-2,1.4,0],y:.5,p:.8,w:4},'Tractor':{t:[2.3,1.15,0],y:.75,p:.2,w:4.4},'Wheel':{t:[-2.25,.55,1],y:.2,p:.08,w:2.6},'Driver':{inside:[1.32,2.0,0],look:Math.PI/2}}};
})();

(()=>{
const DK='#23222a',WD='#a86d38',WD2='#8a5427',IRON='#4a4650';
/* loft through elliptical sections [x, y, halfHeight, halfWidth] around z=cz */
const body=(c,secs,cz,gl=.25)=>loft(c,secs.map(([x,y,h,w])=>range(0,Math.PI*2,18).map(a=>[x,y+Math.sin(a)*h,cz+Math.cos(a)*w])),gl);
const limb=(c,pts)=>{for(let i=0;i<pts.length-1;i++){const[a,ra]=pts[i],[b,rb]=pts[i+1],va=V(...a),vb=V(...b),dv=vb.clone().sub(va),l=dv.length(),m=va.clone().lerp(vb,.5),o=M_(new T.CylinderGeometry(rb,ra,l,10),c,.2,m.x,m.y,m.z);o.quaternion.setFromUnitVectors(V(0,1,0),dv.normalize());ball(c,b[0],b[1],b[2],rb,rb,rb,.2)}};
function bull(cz,c,c2,horn,heads){const s=cz>0?1:-1;
  body(c,[[.62,1.0,.02,.02],[.66,1.02,.2,.17],[.8,1.04,.31,.27],[1.1,.99,.31,.29],[1.45,.98,.33,.3],[1.75,1.02,.37,.28],[1.98,1.03,.31,.22],[2.08,1.04,.14,.1],[2.1,1.04,.01,.01]],cz);
  body(c2,[[1.55,1.34,.01,.01],[1.64,1.36,.1,.09],[1.76,1.4,.15,.11],[1.9,1.35,.09,.08],[1.98,1.3,.01,.01]],cz);
  for(const d of[-1,1]){const z=cz+d*.17;limb(c,[[[1.82,.95,z],.1],[[1.86,.5,z],.06],[[1.84,.12,z],.045]]);limb(c,[[[.86,.98,z],.13],[[.76,.55,z],.065],[[.86,.33,z],.045],[[.84,.12,z],.042]]);
    for(const x of[1.85,.85]){cyl('#2b2320',x,.055,z,.075,.11,'y',.4,G,.055)}}
  limb(c,[[[.68,1.12,cz],.04],[[.53,.78,cz+s*.03],.022],[[.55,.42,cz+s*.05],.016]]);ball('#3a2a22',.56,.34,cz+s*.05,.045,.11,.045,.1);
  /* neck and head, can lower to graze */
  Parts=heads;part(1.95,1.15,cz,{rz:-.75},()=>{
    body(c,[[1.82,1.08,.26,.17],[2.05,1.17,.21,.14],[2.22,1.29,.16,.12],[2.32,1.36,.12,.11]],cz);
    limb(c,[[[2.28,1.42,cz],.13],[[2.46,1.27,cz],.105],[[2.6,1.11,cz],.075]]);ball('#4a3a36',2.62,1.09,cz,.07,.065,.085,.35);
    for(const d of[-1,1]){const z=cz+d*.075;ball('#3a2a26',2.66,1.11,z-d*.035,.012,.016,.016,.3);ball('#ffffff',2.42,1.37,cz+d*.108,.028,.028,.018,.5);ball('#120e10',2.437,1.368,cz+d*.122,.017,.018,.012,.9);
      limb(c2,[[[2.24,1.45,cz+d*.09],.035],[[2.18,1.44,cz+d*.2],.045],[[2.14,1.4,cz+d*.27],.008]]);
      limb(horn,[[[2.3,1.52,cz+d*.07],.038],[[2.3,1.68,cz+d*.14],.028],[[2.25,1.82,cz+d*.13],.017],[[2.18,1.9,cz+d*.09],.006]]);ball('#e8b422',2.175,1.905,cz+d*.085,.018,.018,.018,1)}
    tube('#c8201c',range(0,Math.PI*2,20).map(a=>[2.02+Math.sin(a)*.04,1.14+Math.sin(a)*.215,cz+Math.cos(a)*.152]),.018,.5);ball('#e8b422',2.08,.9,cz,.05,.065,.05,1);
    ball('#f08a24',2.4,1.45,cz,.04,.028,.05,.5)});
}
function build(){
  G=BODY;const heads=on('Heads down','Heads up');
  G=BODY;bull(.52,'#e9e2d4','#d9d0c0','#c8201c',heads);G=BODY;bull(-.52,'#b9aa98','#a8988a','#1f63c4',heads);
  /* yoke, pole, ropes */
  G=BODY;tube(WD2,[[1.9,1.4,-.85],[1.94,1.45,-.52],[1.9,1.38,0],[1.94,1.45,.52],[1.9,1.4,.85]],.055,.2);for(const z of[-.78,-.27,.27,.78])bar(WD,[1.91,1.42,z],[1.96,1.02,z],.018);
  bar(WD2,[-.3,.86,0],[1.9,1.36,0],.06);for(const d of[-1,1]){bar(WD2,[-.3,.86,d*.45],[.55,1.03,d*.04],.05);tube('#d8c38a',[[2.55,1.16,d*.52],[1.9,1.5,d*.3],[.9,1.45,d*.12],[-.12,1.45,d*.05]],.01,.1)}
  /* wheels and axle */
  for(const d of[-1,1]){wheel(-1.3,d*.95,.74,{type:'wood'});G=BODY;const g=Wh.at(-1).g;const tyre=new T.TorusGeometry(.73,.025,6,40);M_(tyre,IRON,.6,0,0,0,g);for(let i=0;i<12;i++){const a=i*Math.PI/6;const b=box(WD,Math.cos(a)*.37,Math.sin(a)*.37,0,.62,.045,.04,.008,.15,g);b.rotation.z=a}cyl(WD2,0,0,0,.13,.2,'z',.2,g);cyl(IRON,0,0,d*.11,.07,.05,'z',.5,g);cyl('#c8201c',0,0,d*.145,.03,.03,'z',.5,g)}
  G=BODY;bar(IRON,[-1.3,.74,-1.08],[-1.3,.74,1.08],.05);box(WD2,-1.3,.8,0,.2,.12,1.4,.02,.2);
  /* bed */
  for(const d of[-1,1])box(WD2,-1.25,.86,d*.66,2.1,.1,.1,.02,.2);for(let x=-2.2;x<-.3;x+=.19)box(x*10%2>-1?WD:'#b87c44',x,.93,0,.17,.05,1.42,.008,.15);
  for(const d of[-1,1]){G=d>0?NEAR:FAR;for(let x=-2.22;x<=-.3;x+=.38)bar(WD2,[x,.9,d*.7],[x,1.4,d*.76],.028);for(const[y,z]of[[1.14,.73],[1.38,.76]])box(WD,-1.26,y,d*z,2.05,.09,.045,.012,.15);bar(WD2,[-.3,.9,d*.7],[-.24,1.55,d*.76],.035)}
  G=BODY;const tail=on('Back board ▼','Back board ▲');part(-2.28,.95,0,{rz:1.9},()=>{box(WD,-2.29,1.14,0,.05,.38,1.4,.012,.15);for(const z of[-.45,.45])box(IRON,-2.322,1.14,z,.012,.36,.07,.003,.5);sign('JAI KISAN',-2.323,1.16,0,.7,.14,{bg:'#ffd21f',fg:'#8a1f1c',ry:-Math.PI/2,px:256})});
  /* underslung lantern */
  G=BODY;bar(IRON,[-.85,.82,.3],[-.85,.66,.3],.008);cyl('#3a6a4a',-.85,.62,.3,.07,.04,'y',.4);lamp('ind',-.85,.54,.3,.07);cyl('#3a6a4a',-.85,.46,.3,.08,.04,'y',.4);
  /* hay, sacks, milk cans */
  G=INNER;const rnd=i=>(i*.618034)%1;for(let i=0;i<34;i++){const u=rnd(i),v=rnd(i*7+2)-.5,h=(1-Math.pow(u*2-1,2))*(1-v*v*2),g=new T.IcosahedronGeometry(.24,1);g.scale(1,.6,1);M_(g,['#e0b33c','#d2a22e','#ecc456'][i%3],.1,-2.0+u*1.05,1.08+h*.35*rnd(i*5),v*1.0).rotation.y=i}
  for(let i=0;i<60;i++){const u=rnd(i*3+1),v=rnd(i*11+4)-.5,x=-2.1+u*1.25,y=1.1+(1-Math.pow(u*2-1,2))*(1-v*v*2)*.45*rnd(i*13),z=v*1.25,a=i*2.4;bar(i%2?'#f2d36a':'#c99a2a',[x,y,z],[x+Math.cos(a)*.22,y+.07+rnd(i)*.08,z+Math.sin(a)*.18],.009,.6)}
  for(const z of[.42,-.42]){cyl('#cfd6de',-.6,1.16,z,.13,.42,'y',.9);cyl('#aab2bc',-.6,1.41,z,.08,.09,'y',.9);cyl('#cfd6de',-.6,1.47,z,.1,.03,'y',.9);for(const y of[1.06,1.26])M_(new T.TorusGeometry(.132,.01,6,24),'#8b919b',.9,-.6,y,z).rotation.x=Math.PI/2}
  ball('#d9c29a',-.75,1.14,0,.2,.2,.24,.05);
  box('#c8201c',-.32,1.0,.3,.34,.08,.42,.03,.2);rider(-.3,1.05,.3,{look:3,s:.82});rider(-1.95,1.38,-.2,{look:2,s:.66});G=BODY}
VEH['Bullock cart']={build,len:5.2,wid:2.4,start:'Full',views:{'Full':{t:[.15,1.1,0],y:.7,p:.2,w:5.8},'Side':{t:[.15,1.1,0],y:0,p:.03,w:5.6},'Front':{t:[2.2,1.2,0],y:Math.PI/2,p:.08,w:2.8},'Back':{t:[-1.9,1.1,0],y:-Math.PI/2+.4,p:.22,w:3},
 'Bulls':{t:[1.6,1.15,0],y:.75,p:.22,w:3},'Wheel':{t:[-1.3,.75,.95],y:.25,p:.08,w:2},'Load':{t:[-1.3,1.2,0],y:.5,p:.85,w:3},'Underside':{t:[-.8,.6,0],y:.15,p:0,w:3.6},'Driver':{inside:[-.42,1.95,.3],look:Math.PI/2}}};
})();

(()=>{
function build(){const C='#eef0f4',x0=-.55,xn=2.3,hw=.91,fl=.72,top=2.02,fx=1.62,rx=-1.45,r=.38,DK=TRK.DK,ST=TRK.ST;
  TRK.van({wheel:'offroad',rim:'#cfd6de',tread:'block',x0,xn,xw:1.28,xt:.88,nh:1.12,floor:fl,sill:.46,belt:1.28,top,hw,r,arches:[fx,rx],c:C,c2:C,plate:'TS 09 UF 4410',stripe:['#c8201c',1.0,.06],seatC:'#4b4a57',cap:.1,noTail:1,
    windows:[],doors:[{a:.3,b:1.24},{a:-.5,b:.26}],seats:[[.53,.45],[.53,-.45],[-.18,.46],[-.18,-.46]]});
  /* cab back wall with window */
  G=BODY;const bk=new T.Shape();rr(bk,-hw,.55,hw,top-.1,.04);bk.holes.push(rr(new T.Path(),-.6,1.45,.6,1.82,.07));const g=new T.ExtrudeGeometry(bk,{depth:.05,bevelEnabled:false});g.rotateY(Math.PI/2);M_(g,C,.6,x0,0,0);pane(x0+.025,1.635,0,.008,.36,1.2);
  G=ROOFG;for(const d of[-1,1]){tube(DK,[[-.4,top+.02,d*.66],[-.3,top+.1,d*.66],[.75,top+.1,d*.66],[.85,top+.02,d*.66]],.022,.3)}
  G=INNER;rider(.57,fl+.39,.44,{look:0,s:.6});rider(.57,fl+.39,-.44,{look:4,s:.6});
  /* chassis under the bed */
  G=BODY;for(const d of[-1,1]){box('#34333c',-.6,.55,d*.42,3.6,.13,.08,.02,.3);for(let i=0;i<3;i++){const L=.5-i*.11;tube('#26252d',[[rx-L,.56-i*.025,d*.55],[rx,.46-i*.025,d*.55],[rx+L,.56-i*.025,d*.55]],.014,.4)}}
  ball('#3a3944',rx,r,0,.17,.16,.16,.4);bar('#8b9099',[rx+.15,r,0],[1.1,.55,0],.04,.7);tube('#4a4650',[[1.2,.45,-.25],[.2,.44,-.3],[-.9,.46,-.3],[-2.45,.45,-.55]],.04,.3);cyl('#7b808c',-.45,.44,-.3,.1,.65,'x',.5);box(DK,-.25,.46,.6,.7,.24,.3,.05,.3);
  /* load bed */
  const b0=-2.42,b1=-.64,y=.82,h=.52,bw=.91;
  box('#3a3944',(b0+b1)/2,y-.02,0,b1-b0,.07,bw*2-.04,.012,.3);for(let z=-.72;z<.75;z+=.18)box('#4b4954',(b0+b1)/2,y+.018,z,b1-b0-.1,.012,.05,.004,.3);
  for(const d of[-1,1]){G=d>0?NEAR:FAR;const s=new T.Shape(),pts=[[b0,y-.2]];for(const x of range(b0,b1,48)){const q=Math.abs(x-rx);pts.push([x,Math.max(y-.2,q<r+.09?r+Math.sqrt((r+.09)**2-q*q):0)])}pts.push([b1,y+h],[b0,y+h]);TRK.plate(C,pts,d*(bw-.025),.05);
    tube(DK,[[b0,y+h+.01,d*(bw-.03)],[b1,y+h+.01,d*(bw-.03)]],.03,.3);TRK.arch(rx,r,r+.09,y-.2,d*bw,d,{depth:.24,t:.06});box('#c8201c',(b0+b1)/2,1.02,d*(bw+.004),b1-b0-.04,.06,.006,.002,.5);
    box('#55525c',rx,y+.14,d*(bw-.19),.9,.24,.28,.09,.2);
    box('#8f0f16',b0+.02,1.1,d*(bw-.04),.05,.42,.1,.02,.8);lamp('tail',b0-.012,1.18,d*(bw-.04),.012,.12,.08);lamp('ind',b0-.012,1.02,d*(bw-.04),.012,.1,.08);lamp('ind',b0+.25,1.14,d*(bw+.008),.08,.05,.012);TRK.flap(rx-.52,.62,d*(bw-.12),.3,.22)}
  G=BODY;box(C,b1-.03,y+h/2,0,.05,h,bw*2-.08,.012,.6);for(const d of[-1,1])bar(DK,[b1-.02,y+h,d*.8],[b1-.02,1.9,d*.74],.035);bar(DK,[b1-.02,1.9,-.74],[b1-.02,1.9,.74],.035);
  on('Tailgate ▼','Tailgate ▲');part(b0,y,0,{rz:2.85},()=>{box(C,b0+.01,y+h/2,0,.05,h,bw*2-.2,.015,.6);box('#c8201c',b0-.018,1.02,0,.006,.06,bw*2-.24,.002,.5);box(DK,b0-.022,y+h-.12,0,.014,.06,.3,.005,.3);sign('PICK-UP 4x4',b0-.022,y+.33,0,.75,.11,{bg:C,fg:'#23222a',ry:-Math.PI/2,px:256})});
  G=BODY;box(DK,b0-.07,.6,0,.18,.15,bw*2+.02,.05,.25);numberPlate('TS 09 UF 4410',b0-.17,.6,0,-Math.PI/2,1);cyl(ST,b0-.14,.5,0,.035,.12,'y',.8);
  G=INNER;const sack=(x,z,c)=>{ball(c,x,y+.19,z,.3,.18,.26,.05)};for(const[x,z]of[[-1.0,-.3],[-1.0,.3],[-1.55,0],[-2.05,-.3],[-2.05,.32]])sack(x,z,'#d9c29a');sack(-1.25,0,'#cfb384');G.children.at(-1).position.y+=.24;
  cyl('#2b6fb0',-1.6,y+.28,.45,.17,.5,'y',.5);for(const e of[.12,.4])M_(new T.TorusGeometry(.172,.012,6,24),'#1f4f86',.5,-1.6,y+e,.45).rotation.x=Math.PI/2}
VEH['Pickup']={build,len:5,wid:2.2,start:'Full',views:{'Full':{t:[0,1.05,0],y:.75,p:.22,w:5.7},'Side':{t:[0,1.05,0],y:0,p:.03,w:5.4},'Front':{t:[2.2,1.2,0],y:Math.PI/2,p:.1,w:2.8},'Back':{t:[-2.3,1.1,0],y:-Math.PI/2+.4,p:.28,w:3},
 'Load':{t:[-1.5,1.1,0],y:.4,p:.85,w:2.8},'Engine':{t:[1.9,1.1,0],y:1.0,p:.6,w:2},'Cutaway':{t:[.4,1.3,0],y:.05,p:.4,w:3.4,cut:1},'Inside':{inside:[-.3,1.72,0],look:Math.PI/2}}};
})();

(()=>{
function build(){const C='#c8201c',BX='#1f6f8f',BX2='#2a86a8',DK=TRK.DK,ST=TRK.ST,r=.52,fx=4.3;
  TRK.chassis({x0:1.3,x1:5.05,y:.92,axles:[fx,2.1],front:fx,r});
  G=BODY;TRK.wheels(fx,{r,front:true,track:1.04,tread:'rib',rim:'#e6e9ee'});TRK.wheels(2.1,{r,dual:true,track:1.07,w:.28,tread:'rib'});
  G=BODY;for(const d of[-1,1]){TRK.mudguard(DK,2.1,r,d*.95,r+.1,.56,.35,Math.PI-.35);TRK.flap(1.42,1.0,d*.95,.55,.5);TRK.flap(fx-.75,.95,d*1.05,.42,.3)}
  cyl(DK,2.3,1.1,0,.46,.09,'y',.4);box('#34333c',2.3,1.03,0,.7,.09,.9,.02,.3);
  TRK.cab({x0:3.0,x1:5.25,y:1.25,top:3.2,hw:1.2,c:C,c2:'#f4f0e4',wheelX:fx,r,sleeper:true,text:'INDIA ROADLINES',plateT:'TS 09 UG 9001'});
  G=ROOFG;shell('#f4f0e4',[[3.05,3.2],[4.5,3.2,.1],[3.75,3.68,.25],[3.05,3.74,.1]],1.9,{bev:.08,gl:.5});
  G=BODY;for(const d of[-1,1])tube(DK,[[2.98,1.6,d*.4],[2.7,2.3,d*.25],[2.4,1.38,d*.55]],.018,.3);
  /* trailer */
  const x0=-5.35,x1=2.65,fy=1.32,hw=1.22,H=2.55,top=fy+.09+H;
  for(const d of[-1,1]){box('#34333c',-1.35,fy-.16,d*.5,8,.22,.09,.02,.3);bar(DK,[.9,1.05,d*.85],[.9,.16,d*.85],.06);box(DK,.9,.12,d*.85,.3,.07,.3,.02,.3);
    bar(ST,[-2.6,.68,d*1.15],[.45,.68,d*1.15],.025,.8);bar(ST,[-2.6,.9,d*1.15],[.45,.9,d*1.15],.025,.8);for(const x of[-2.5,-1.1,.35])bar(DK,[x,.62,d*1.14],[x,1.2,d*.55],.022)}
  for(let x=x0+.2;x<x1;x+=.8)box('#34333c',x,fy-.05,0,.1,.1,hw*2-.04,.015,.3);box('#34333c',-1.35,fy+.035,0,8,.07,hw*2,.012,.3);
  for(const x of[-3.55,-4.75]){bar('#3a3944',[x,r,-1.05],[x,r,1.05],.065);TRK.wheels(x,{r,dual:true,track:1.07,w:.28,tread:'rib',rim:'#8b919b'});G=BODY;for(const d of[-1,1]){for(let i=0;i<4;i++){const L=.52-i*.11;tube('#26252d',[[x-L,.75-i*.025,d*.5],[x,.64-i*.025,d*.5],[x+L,.75-i*.025,d*.5]],.016,.4)}box('#34333c',x,.92,d*.5,.14,.45,.07,.01,.3)}}
  for(const d of[-1,1]){box(DK,-4.15,1.16,d*.98,2.5,.05,.5,.015,.3);TRK.flap(x0+.25,1.1,d*.92,.65,.55)}
  cyl('#aeb6c0',-1.4,.82,-.7,.2,1.1,'x',.8);box(DK,.2,.9,.75,.6,.35,.35,.03,.3);
  /* container: corrugated walls, roof, front */
  const cx=(x0+x1)/2,L=x1-x0,y0=fy+.07;
  for(const d of[-1,1]){G=d>0?NEAR:FAR;box(BX,cx,y0+H/2,d*(hw-.035),L,H,.04,.006,.45);for(let x=x0+.22;x<x1-.15;x+=.27)box(BX2,x,y0+H/2,d*(hw-.008),.13,H-.22,.03,.012,.45);
    for(const y of[y0+.06,y0+H-.05])box(DK,cx,y,d*(hw-.005),L,.11,.06,.015,.3);for(const x of[x0+.07,x1-.07])box(DK,x,y0+H/2,d*(hw-.005),.13,H,.07,.015,.3);
    for(let i=0;i<8;i++)box(i%2?'#f7bd12':'#c8201c',x0+.4+i*1.03,y0+.06,d*(hw+.028),.42,.06,.008,.002,.6)}
  G=NEAR;sign('STICKMAN CARGO',cx,y0+H*.56,hw+.014,4.2,.5,{bg:'#f4f6f8',fg:BX});G=FAR;sign('STICKMAN CARGO',cx,y0+H*.56,-hw-.014,4.2,.5,{bg:'#f4f6f8',fg:BX,ry:Math.PI});
  G=BODY;box(BX,x1-.03,y0+H/2,0,.05,H,hw*2-.08,.006,.45);for(let z=-.95;z<1;z+=.27)box(BX2,x1+.002,y0+H/2,z,.03,H-.22,.13,.01,.45);
  G=ROOFG;box(BX,cx,top-.04,0,L,.05,hw*2,.008,.45);for(let x=x0+.3;x<x1-.2;x+=.42)box(BX2,x,top-.005,0,.2,.03,hw*2-.2,.012,.45);
  /* rear frame and doors with locking rods */
  G=BODY;box(DK,x0+.04,top-.09,0,.1,.14,hw*2,.02,.3);box(DK,x0+.04,y0+.04,0,.1,.12,hw*2,.02,.3);for(const d of[-1,1])box(DK,x0+.04,y0+H/2,d*(hw-.06),.1,H,.12,.02,.3);
  const list=on('Container doors ▲','Container doors ▼');for(const d of[-1,1])part(x0,2,d*(hw-.01),{ry:d*4.55},()=>{const w=hw-.14,z=d*w/2+d*.01,xx=x0-.035;box(BX,xx,y0+H/2,z,.045,H-.24,w,.008,.45);for(const y of[.45,1.05,1.65,2.2])box(BX2,xx-.028,y0+y,z,.018,.34,w-.14,.008,.45);
    for(const e of[.28,.78]){const zz=d*(.02+w*e);cyl(ST,xx-.055,y0+H/2,zz,.02,H-.2,'y',.9);box(ST,xx-.065,y0+1.0,zz-d*.1,.02,.035,.24,.008,.9);for(const y of[.2,.85,1.75,2.35])box(DK,xx-.045,y0+y,zz,.04,.06,.09,.008,.3)}
    if(d>0)sign('SRMU 482 156 7',xx-.056,y0+2.0,z,.7,.13,{bg:'#f4f6f8',fg:'#17121a',ry:-Math.PI/2,px:256});else sign('MAX 30480 KG',xx-.056,y0+2.0,z,.7,.13,{bg:'#f4f6f8',fg:'#17121a',ry:-Math.PI/2,px:256})});
  /* cargo on pallets */
  G=INNER;box('#9a6334',cx,y0+.02,0,L-.15,.03,hw*2-.14,.005,.15);for(let i=0;i<10;i++){const x=x0+.75+Math.floor(i/2)*1.3,z=i%2?.55:-.55;box('#70431f',x,y0+.1,z,1.05,.1,.9,.01,.15);const n=i%3+1;for(let j=0;j<n;j++){box(['#c9a066','#b98b50','#d8b27a'][(i+j)%3],x,y0+.4+j*.5,z,.95-j*.05,.48,.82,.03,.1);box('#8a6a3a',x,y0+.645+j*.5,z,.9-j*.05,.008,.1,.002,.1)}}
  G=BODY;TRK.tail(x0-.02,.92,1.18,'TS 09 UG 9001')}
VEH['Container truck']={build,len:11,wid:3,start:'Full',views:TRK.views({len:11,h:4,frontX:5.1,rearX:-5.2,inside:[3.9,2.5,-.1],extra:{'Cargo':{t:[-1.4,2.4,0],y:.12,p:.28,w:8.6,cut:1},'Coupling':{t:[2.2,1.3,0],y:.1,p:.1,w:3},'Rear doors':{t:[-5.3,2.5,0],y:-Math.PI/2+.5,p:.15,w:5}}})};
})();

(()=>{
function build(o){const{cc,tank,tank2,text,fg,plateT,liquid,petrol}=o,DK=TRK.DK,ST=TRK.ST,r=.52,fx=2.6,rx=[-1.2,-2.45];
  TRK.chassis({x0:-3.55,x1:3.35,y:.9,axles:[fx,...rx],front:fx,r,exhaust:!petrol});
  G=BODY;const W_={tread:cc==='#c8201c'?'rib':'zig',rim:cc==='#c8201c'?'#c8201c':'#dfe6ee'};{const n=Wh.length;}TRK.wheels(fx,{r,front:true,track:1.04,...W_});for(const x of rx)TRK.wheels(x,{r,dual:true,track:1.07,w:.28,...W_});
  G=BODY;if(petrol){tube('#4a4650',[[2.3,.6,-.3],[2.9,.55,-.7],[3.3,.55,-1.0]],.055,.3)}
  for(const d of[-1,1]){for(const x of rx)TRK.mudguard(DK,x,r,d*.95,r+.1,.56,.45,Math.PI-.45);TRK.flap(-3.15,1.0,d*.95,.6,.5);TRK.flap(fx-.72,.95,d*1.04,.42,.3);
    bar(ST,[-.5,.66,d*1.15],[1.3,.66,d*1.15],.025,.8);for(const x of[-.4,1.2])bar(DK,[x,.62,d*1.14],[x,.86,d*.5],.022)}
  TRK.cab({x0:1.7,x1:3.55,y:1.22,top:2.95,hw:1.18,c:cc,c2:'#f4f0e4',wheelX:fx,r,text,plateT});
  /* elliptical tank with domed ends */
  const x0=-3.55,x1=1.5,cy=2.02,ry=.82,rz=1.18;
  const prof=[[x0-.2,0],[x0-.17,.45],[x0-.1,.72],[x0,.93],[x0+.14,1],[x1-.14,1],[x1,.93],[x1+.1,.72],[x1+.15,.45],[x1+.17,0]];
  const skin=(a0,a1,c,k=1,gl=.75)=>loft(c,prof.map(([x,s])=>range(a0,a1,24).map(a=>[x,cy+Math.sin(a)*ry*s*k,Math.cos(a)*rz*s*k])),gl);
  G=NEAR;skin(-Math.PI/2,Math.PI/2,tank);G=FAR;skin(Math.PI/2,Math.PI*1.5,tank);
  const loop=(x,c,w=.035,k=1.012,a0=0,a1=Math.PI*2)=>tube(c,range(a0,a1,40).map(a=>[x,cy+Math.sin(a)*ry*k,Math.cos(a)*rz*k]),w,.6);
  for(const x of[x0+.14,x0+1.75,x1-1.75,x1-.14]){G=NEAR;loop(x,tank2,.04,1.006,-Math.PI/2,Math.PI/2);G=FAR;loop(x,tank2,.04,1.006,Math.PI/2,Math.PI*1.5)}
  G=NEAR;sign(text,(x0+x1)/2,cy+.12,rz+.03,3.0,.34,{bg:tank,fg});G=FAR;sign(text,(x0+x1)/2,cy+.12,-rz-.03,3.0,.34,{bg:tank,fg,ry:Math.PI});
  if(petrol)for(const[g,s]of[[NEAR,1],[FAR,-1]]){G=g;sign('HIGHLY INFLAMMABLE',(x0+x1)/2,cy-.3,s*(rz*.93+.035),2.1,.17,{bg:'#c8161f',fg:'#fff',ry:s>0?0:Math.PI})}
  /* saddles */
  G=BODY;for(const x of[x0+.5,-1.0,x1-.5]){box(DK,x,1.14,0,.2,.14,1.5,.02,.3);for(const d of[-1,1])box(DK,x,1.22,d*.62,.18,.22,.2,.04,.3)}
  /* walkway, hatches, rail, ladder */
  const ty=cy+ry;box('#8b909b',(x0+x1)/2,ty+.02,0,x1-x0-.6,.035,.6,.012,.4);for(let x=x0+.4;x<x1-.3;x+=.25)box(DK,x,ty+.042,0,.04,.008,.52,.002,.3);
  for(const d of[-1,1]){tube(ST,[[x0+.4,ty+.02,d*.36],[x0+.45,ty+.3,d*.36],[x1-.45,ty+.3,d*.36],[x1-.4,ty+.02,d*.36]],.018,.9);for(let x=x0+1.45;x<x1-.8;x+=1.1)bar(ST,[x,ty,d*.36],[x,ty+.3,d*.36],.016,.9)}
  const list=on('Hatches ▲','Hatches ▼');for(const x of[x0+1.0,x1-1.0]){cyl(tank2,x,ty+.08,0,.25,.1,'y',.6);cyl('#141318',x,ty+.132,0,.19,.008,'y',0);G=BODY;part(x-.25,ty+.15,0,{rz:1.9},()=>{cyl(ST,x,ty+.165,0,.26,.055,'y',.9);box(DK,x+.14,ty+.215,0,.14,.035,.06,.012,.3);M_(new T.TorusGeometry(.17,.012,6,28),DK,.4,x,ty+.196,0).rotation.x=Math.PI/2})}
  G=BODY;for(const z of[-.24,.24])tube(ST,[[x0-.3,1.05,z],[x0-.3,2.4,z],[x0-.12,ty+.05,z],[x0+.2,ty+.3,z]],.022,.9);for(let y=1.15;y<2.45;y+=.22)bar(ST,[x0-.3,y,-.24],[x0-.3,y,.24],.014,.9);
  /* discharge line, valve cabinet with door, hose */
  tube('#55525c',[[x0+.7,1.2,0],[x0+.7,.98,.3],[x0+.7,.92,1.0]],.07,.5);tube('#55525c',[[x1-.9,1.2,0],[x1-.9,1.0,.2],[x0+.7,.98,.3]],.05,.5);
  const vx=-.0;G=BODY;box('#19181f',vx,.95,.88,.95,.46,.03,.01,0);for(const e of[-.47,.47])box(tank2,vx+e,.95,1.04,.04,.5,.34,.01,.5);box(tank2,vx,1.2,1.04,.98,.04,.34,.01,.5);box(tank2,vx,.7,1.04,.98,.04,.34,.01,.5);
  for(const e of[-.25,.02,.29]){cyl('#aab2bc',vx+e,.92,1.02,.07,.24,'z',.8);const t=new T.TorusGeometry(.085,.014,8,20);M_(t,'#c8201c',.5,vx+e,.92,1.16);for(const a of[0,Math.PI/2])bar('#c8201c',[vx+e-Math.cos(a)*.08,.92-Math.sin(a)*.08,1.16],[vx+e+Math.cos(a)*.08,.92+Math.sin(a)*.08,1.16],.008)}
  const vl=on('Valve box ▼','Valve box ▲');part(vx,.7,1.21,{rx:2.3},()=>{box(tank,vx,.95,1.225,.96,.48,.03,.01,.7);box(ST,vx,1.13,1.248,.16,.035,.02,.006,.9);sign('VALVES',vx,.92,1.243,.46,.1,{bg:tank,fg,px:256})});
  G=BODY;for(let i=0;i<3;i++)M_(new T.TorusGeometry(.27-i*.045,.035,8,28),i%2?'#2b2a33':'#3a3944',.3,-1.83,1.0,-1.22-i*.0);bar(DK,[-1.83,1.0,-1.2],[-1.83,1.2,-.7],.03);cyl('#c8201c',1.55,1.3,1.02,.09,.4,'y',.6);cyl(DK,1.55,1.53,1.02,.03,.07,'y',.3);
  /* inside: baffles and liquid */
  G=INNER;for(const x of[x0+1.75,x1-1.75]){const s=new T.Shape();s.absellipse(0,0,rz*.97,ry*.97,0,Math.PI*2);const h=new T.Path();h.absarc(0,.1,.28,0,7);s.holes.push(h);const g=new T.ExtrudeGeometry(s,{depth:.035,bevelEnabled:false,curveSegments:24});g.rotateY(Math.PI/2);M_(g,tank2,.3,x,cy,0)}
  const lv=-.16,a=Math.asin(lv/.95),sec=[...range(a,-Math.PI-a,30).map(t=>[Math.cos(t)*rz*.95,Math.sin(t)*ry*.95])],sh=new T.Shape(sec.map(([z,y])=>new T.Vector2(-z,y))),lg=new T.ExtrudeGeometry(sh,{depth:x1-x0-.05,bevelEnabled:false});lg.rotateY(Math.PI/2);M_(lg,liquid,.8,x0+.02,cy,0);
  G=BODY;TRK.tail(-3.72,.9,1.15,plateT)}
const views=()=>TRK.views({len:7.6,h:3.2,frontX:3.45,rearX:-3.4,inside:[2.15,2.45,-.1],extra:{'Tank inside':{t:[-1,2,0],y:.35,p:.2,w:6,cut:1},'Top':{t:[-1,2.7,0],y:.45,p:.8,w:5},'Valves':{t:[0,1,1.1],y:.15,p:.12,w:2.2}}});
VEH['Water tanker']={build:()=>build({cc:'#1f63c4',tank:'#2f8fd6',tank2:'#f4f6f8',text:'DRINKING WATER',fg:'#fff',plateT:'TS 09 UH 2204',liquid:'#7fd0ee'}),len:7.6,wid:2.9,start:'Full',views:views()};
VEH['Petrol tanker']={build:()=>build({cc:'#c8201c',tank:'#dfe3ea',tank2:'#c8201c',text:'PETROL',fg:'#c8161f',plateT:'TS 09 UJ 6650',liquid:'#c9a23a',petrol:1}),len:7.6,wid:2.9,start:'Full',views:views()};
})();

(()=>{
function build(){const C='#2f8f4e',C2='#f7bd12',fx=2.15,rx=-1.2,r=.52,DK=TRK.DK,ST=TRK.ST;
  TRK.chassis({x0:-2.9,x1:2.9,y:.92,axles:[fx,rx],front:fx,r});
  G=BODY;TRK.wheels(fx,{r,front:true,track:1.04,tread:'lug',rim:'#f7bd12'});TRK.wheels(rx,{r,dual:true,track:1.07,w:.28,tread:'lug',rim:'#f7bd12'});
  G=BODY;for(const d of[-1,1]){TRK.mudguard(DK,rx,r,d*.95,r+.1,.56,.4,Math.PI-.4);TRK.flap(fx-.75,.95,d*1.05,.42,.3);TRK.flap(rx-.75,1.0,d*.95,.5,.5)}
  TRK.cab({x0:1.3,x1:3.1,y:1.22,top:2.85,hw:1.16,c:C,c2:'#f4f0e4',wheelX:fx,r,driver:1,text:'SWACHH CITY',plateT:'TS 09 UK 3370'});
  lamp('ind',2.2,2.98,0,.11);
  /* compactor body */
  const x0=-2.55,x1=1.15,y=1.14,h=1.75,hw=1.2,cx=(x0+x1)/2,L=x1-x0;
  G=BODY;box(DK,cx,y,0,L,.1,hw*2,.02,.3);
  for(const d of[-1,1]){G=d>0?NEAR:FAR;const prof=[[x0,y],[x1,y],[x1,y+h-.3],[x1-.3,y+h],[x0+.3,y+h],[x0,y+h-.22]];TRK.plate(C,prof,d*(hw-.035),.06,[],.55);
    for(let x=x0+.45;x<x1-.2;x+=.55)box('#27793f',x,y+h/2-.04,d*(hw+.005),.1,h-.25,.05,.02,.45);tube(DK,[...prof,prof[0]].map(p=>[p[0],p[1],d*(hw-.01)]),.035,.3);
    sign('KEEP THE CITY CLEAN',cx+.05,y+h*.62,d*(hw+.036),2.6,.24,{bg:'#f4f6f8',fg:C,ry:d>0?0:Math.PI});for(const x of[x0+.2,cx,x1-.2])lamp('ind',x,y+.1,d*(hw+.012),.08,.05,.014)}
  G=BODY;box(C,x1-.03,y+h/2-.1,0,.06,h-.2,hw*2-.1,.02,.55);
  G=ROOFG;shell(C,[[x0+.25,y+h-.05],[x1-.28,y+h-.05],[x1-.34,y+h+.06,.08],[x0+.33,y+h+.06,.08]],hw*2-.08,{bev:.03,gl:.55});
  /* ejector blade and refuse */
  G=INNER;box('#6d7280',x1-.42,y+h/2-.05,0,.12,h-.3,hw*2-.18,.02,.5);bar(ST,[x1-.36,y+.7,0],[x1-.1,y+.7,0],.07,.9);
  const rnd=i=>(i*.618034)%1,cols=['#3a6fb0','#8a8f7a','#c9a066','#4f8a4a','#d8d5c8','#c8423b','#55525c'];
  for(let i=0;i<230;i++){const u=rnd(i),v=rnd(i*7+3)-.5,w=rnd(i*13+5),g=new T.IcosahedronGeometry(.13+rnd(i*3)*.1,0),o=M_(g,cols[i%7],.15,x0+.2+u*(L-.85),y+.16+w*(.45+.55*(1-u)),v*(hw*2-.4));o.rotation.set(i,i*3,i*7);o.scale.y=.75}
  /* rear loader: lifting tailgate with hopper */
  G=BODY;const list=on('Tailgate ▲','Tailgate ▼'),blade=on('Compactor ▲','Compactor ▼');
  Parts=list;part(x0+.05,y+h-.1,0,{rz:-1.55},()=>{for(const d of[-1,1]){TRK.plate(C2,[[x0,y+h-.02],[x0-.45,y+h-.12],[x0-1.0,y+1.05],[x0-1.02,y+.25],[x0-.75,y+.12],[x0,y]],d*(hw-.03),.08,[],.55);box(DK,x0-.03,y+h/2,d*(hw+.02),.1,h,.04,.015,.3);lamp('tail',x0-1.05,y+.55,d*(hw-.1),.014,.14,.12);lamp('ind',x0-1.05,y+.8,d*(hw-.1),.014,.14,.12)}
    loft(C2,[[x0,y+h-.02],[x0-.45,y+h-.12],[x0-1.0,y+1.05]].map(([x,yy])=>[[x,yy,-hw+.03],[x,yy,hw-.03]]),.55);
    sign('STAND CLEAR',x0-1.02,y+1.0,0,1.2,.15,{bg:'#c8201c',fg:'#fff',ry:-Math.PI/2});
    for(let z=-1;z<1.05;z+=.25){const b=box(Math.round(z*4)%2?DK:'#f4f6f8',x0-.88,y+.17,z,.012,.12,.16,.003,.5);b.rotation.z=1.1}});
  Parts=blade;G=BODY;part(x0-.1,y+h-.35,0,{rz:-.65},()=>{for(const d of[-.5,.5]){bar(DK,[x0-.1,y+h-.35,d],[x0-.45,y+.75,d],.06);bar(ST,[x0-.25,y+1.05,d],[x0-.45,y+.75,d],.035,.9)}box('#6d7280',x0-.5,y+.62,0,.08,.45,hw*2-.3,.02,.5)});
  G=BODY;box('#3a3944',x0-.55,y+.02,0,.9,.1,hw*2-.14,.02,.3);box('#3a3944',x0-1.0,y+.14,0,.08,.3,hw*2-.14,.02,.3);
  for(let i=0;i<16;i++){const g=new T.IcosahedronGeometry(.12+rnd(i)*.08,0);M_(g,cols[i%7],.15,x0-.85+rnd(i*3)*.6,y+.17+rnd(i*5)*.12,(rnd(i*7)-.5)*1.8).rotation.y=i}
  for(const d of[-1,1]){box(DK,x0-1.18,.62,d*1.02,.6,.05,.36,.01,.3);tube(ST,[[x0-1.05,.65,d*1.18],[x0-1.1,1.5,d*1.26],[x0-.85,1.7,d*1.22]],.022,.9)}
  G=INNER;rider(x0-1.34,.64,1.04,{look:3,sit:0,s:.84,h:Math.PI/2});
  /* side bins */
  G=BODY;for(const[x,c]of[[-.1,'#2b6fb0'],[.55,'#c8201c']]){box(c,x,.72,1.05,.5,.55,.4,.06,.4);box(DK,x,1.02,1.05,.54,.06,.44,.02,.3)}
  TRK.tail(-2.95,.82,1.12,'TS 09 UK 3370')}
VEH['Garbage truck']={build,len:7,wid:3,start:'Full',views:TRK.views({len:7.2,h:3.2,frontX:3.0,rearX:-3.2,inside:[1.8,2.45,-.1],extra:{'Loader':{t:[-3,1.7,0],y:-Math.PI/2+.75,p:.25,w:4.4},'Inside body':{t:[-.8,2,0],y:.15,p:.25,w:5.6,cut:1}}})};
})();

(()=>{
function build(){const W='#f4f5f8',BL_='#1d3f86',x0=-2.1,xn=2.12,hw=.91,fl=.64,top=1.98,DK=TRK.DK,ST=TRK.ST;
  TRK.van({wheel:'steel',rim:'#3a3944',tread:'zig',x0,xn,xw:1.0,xt:.56,nh:1.08,floor:fl,sill:.42,belt:1.24,top,hw,r:.37,arches:[1.42,-1.35],c:W,c2:W,plate:'TS 09 PA 0100',stripe:[BL_,1.04,.14],seatC:'#4b4a57',cap:.11,
    windows:[[-1.95,-.95]],doors:[{a:.02,b:.96},{a:-.86,b:-.02}],seats:[[.42,.46],[.42,-.46],[-.55,.46],[-.55,-.46]]});
  for(const[d,g]of[[1,NEAR],[-1,FAR]]){G=g;sign('POLICE',.48,.73,d*(hw+.022),.7,.17,{bg:W,fg:'#c8161f',ry:d>0?0:Math.PI,px:256});box('#c8161f',0,.94,d*(hw+.006),xn-x0-.3,.04,.006,.002,.5)}
  G=BODY;sign('POLICE',xn+.152,1.0,0,.7,.09,{bg:W,fg:BL_,ry:Math.PI/2,px:256});
  /* tailgate */
  on('Tailgate ▲','Tailgate ▼');G=BODY;part(x0,top-.08,0,{rz:-1.5},()=>{box(W,x0,.92,0,.06,.72,hw*2-.04,.02,.6);box(W,x0,1.88,0,.06,.14,hw*2-.04,.02,.6);for(const d of[-1,1])box(W,x0,1.55,d*(hw-.08),.06,.56,.12,.015,.6);pane(x0,1.55,0,.008,.54,hw*2-.3);box(BL_,x0-.034,1.04,0,.008,.14,hw*2-.3,.002,.5);box(ST,x0-.045,1.19,0,.03,.035,.24,.008,.9);sign('POLICE',x0-.038,.86,0,.8,.17,{bg:W,fg:'#c8161f',ry:-Math.PI/2,px:256})});
  /* lock-up bench, radio, gear */
  G=INNER;for(const d of[-1,1]){box('#55525c',-1.6,fl+.22,d*.62,.85,.1,.28,.03,.2);box('#55525c',-1.6,fl+.55,d*.8,.85,.3,.06,.02,.2)}
  box(DK,.76,1.2,0,.14,.14,.26,.02,.3);box('#2fd06a',.685,1.22,.05,.006,.04,.08,.002,1);tube('#111',[[.69,1.17,-.08],[.55,1.0,-.04],[.62,1.12,.1]],.008,.3);box(DK,.54,1.02,-.04,.05,.09,.05,.015,.3);
  for(let i=0;i<2;i++){bar('#a86d38',[-1.95,fl+.03,-.3+i*.15],[-.95,fl+.03,-.3+i*.15],.022,.2)}
  cyl('#e8761c',-1.75,fl+.2,.2,.16,.38,'y',.4,G,.04);box(DK,-1.75,fl+.02,.2,.34,.03,.34,.008,.2);
  rider(.47,fl+.43,.46,{look:3,s:.66});rider(.47,fl+.43,-.46,{look:0,s:.66});rider(-.5,fl+.43,-.46,{look:1,s:.64});
  /* roof bar, speaker, antenna */
  G=ROOFG;box(DK,.1,top+.05,0,.34,.06,1.3,.02,.3);for(const d of[-1,1]){lamp('red',.1,top+.13,d*.46,.26,.11,.32);lamp(d>0?'blue':'blue',.1,top+.13,d*.14,.26,.11,.28)}box('#e9f2fa',.1,top+.12,0,.2,.09,.03,.01,1);
  cyl(ST,.5,top+.13,0,.09,.2,'x',.8,G,.13);bar(DK,[-1.8,top+.05,-.7],[-2.0,top+.75,-.7],.008);
  for(const d of[-1,1])tube(DK,[[-1.9,top+.02,d*.66],[-1.8,top+.11,d*.66],[-.5,top+.11,d*.66],[-.4,top+.02,d*.66]],.02,.3);
  G=BODY;for(const z of[-.45,.45])bar(DK,[xn+.26,.45,z],[xn+.26,.95,z],.028);bar(DK,[xn+.26,.95,-.45],[xn+.26,.95,.45],.028);
  cyl(DK,x0-.2,1.0,.2,.34,.2,'x',.2);cyl(ST,x0-.31,1.0,.2,.17,.03,'x',.8)}
VEH['Police car']={build,len:4.7,wid:2.2,start:'Full',views:{'Full':{t:[0,1.15,0],y:.75,p:.2,w:5.3},'Side':{t:[0,1.15,0],y:0,p:.03,w:5},'Front':{t:[2,1.2,0],y:Math.PI/2,p:.1,w:2.8},'Back':{t:[-2.1,1.2,0],y:-Math.PI/2+.4,p:.2,w:3},
 'Lights':{t:[.1,2.05,0],y:.8,p:.35,w:2},'Engine':{t:[1.7,1.05,0],y:1.0,p:.6,w:2},'Cutaway':{t:[-.3,1.2,0],y:.05,p:.45,w:4.4,cut:1},'Inside':{inside:[-1.15,1.76,.0],look:Math.PI/2}}};
})();

(()=>{
function build(){const C='#d0191f',W='#f4f0e4',DK=TRK.DK,ST=TRK.ST,fx=2.6,rx=[-1.3,-2.55],r=.52;
  TRK.chassis({x0:-3.6,x1:3.35,y:.92,axles:[fx,...rx],front:fx,r});
  G=BODY;TRK.wheels(fx,{r,front:true,track:1.04,style:'alloy10',tread:'lug',rim:'#e6e9ee'});for(const x of rx)TRK.wheels(x,{r,dual:true,track:1.07,w:.28,style:'alloy10',tread:'lug',rim:'#e6e9ee'});
  G=BODY;for(const d of[-1,1]){for(const x of rx)TRK.mudguard(DK,x,r,d*.95,r+.1,.56,.45,Math.PI-.45);TRK.flap(-3.25,1.0,d*.95,.6,.5);TRK.flap(fx-.72,.95,d*1.04,.42,.3)}
  TRK.cab({x0:1.5,x1:3.55,y:1.22,top:2.98,hw:1.19,c:C,c2:C,wheelX:fx,r,sleeper:true,driver:0,text:'FIRE & RESCUE 101',plateT:'TS 09 FA 0101'});
  G=ROOFG;box(DK,3.1,3.05,0,.36,.06,1.6,.02,.3);for(const d of[-1,1]){lamp('red',3.1,3.14,d*.55,.3,.13,.4);lamp('blue',3.1,3.14,d*.16,.3,.13,.3)}cyl(ST,3.45,3.14,0,.1,.22,'x',.8,G,.15);
  G=BODY;cyl('#e8b422',2.0,3.12,.7,.11,.14,'y',.9);
  /* equipment body: lockers with roll-up shutters, tools inside */
  const x0=-3.6,x1=1.35,y=1.14,h=1.25,hw=1.2;G=BODY;
  box(DK,(x0+x1)/2,y,0,x1-x0,.08,hw*2,.02,.3);box(C,(x0+x1)/2,y+h,0,x1-x0,.07,hw*2,.02,.55);
  const bays=[[x0,-1.95],[-1.95,-.3],[-.3,x1]];
  for(const d of[-1,1]){G=d>0?NEAR:FAR;for(const x of[x0+.05,-1.95,-.3,x1-.05])box(C,x,y+h/2,d*(hw-.04),.1,h,.08,.015,.55);box(C,(x0+x1)/2,y+h-.1,d*(hw-.02),x1-x0,.2,.05,.015,.55);box(ST,(x0+x1)/2,y+.06,d*(hw),x1-x0,.06,.04,.01,.8);
    for(const x of[-1.3,.45])box('#f7bd12',x,y+h-.1,d*(hw+.012),.9,.07,.006,.002,.6);
    /* compartment back and shelves */
    box('#3a3944',(x0+x1)/2,y+h/2,d*(hw-.45),x1-x0-.1,h,.03,.008,.2);for(const yy of[.45,.85])box(ST,(x0+x1)/2,y+yy,d*(hw-.26),x1-x0-.15,.025,.34,.006,.6);
    for(let i=0;i<4;i++){const x=-3.3+i*.4,t=new T.TorusGeometry(.14,.05,8,24);M_(t,i%2?'#d8d0b8':'#c9a066',.3,x,y+.24,d*(hw-.2));cyl('#e8b422',x,y+.24,d*(hw-.2),.045,.14,'z',.9)}
    for(let i=0;i<3;i++){const x=-1.65+i*.45;cyl('#c8201c',x,y+.26,d*(hw-.24),.12,.36,'y',.7);cyl(DK,x,y+.47,d*(hw-.24),.04,.07,'y',.3);bar(DK,[x,y+.48,d*(hw-.24)],[x+.1,y+.38,d*(hw-.1)],.012)}
    for(let i=0;i<3;i++){const x=0+i*.45;cyl('#aeb6c0',x,y+.66,d*(hw-.24),.1,.32,'y',.9);ball('#f7bd12',x,y+1.0,d*(hw-.24),.13,.09,.13,.5)}
    bar('#a86d38',[-3.3,y+.95,d*(hw-.2)],[-2.3,y+.95,d*(hw-.2)],.022);box('#6d7280',-2.3,y+.97,d*(hw-.2),.12,.18,.05,.01,.7);for(let i=0;i<3;i++)bar(DK,[.1+i*.3,y+.12,d*(hw-.2)],[.3+i*.3,y+.4,d*(hw-.2)],.025)}
  const list=on('Lockers ▲','Lockers ▼');
  for(const d of[-1,1])for(const[a,b]of bays){G=d>0?NEAR:FAR;Parts=list;part(a,y+h-.2,d*(hw+.02),{rx:d*-1.9},()=>{const m=(a+b)/2,w=b-a-.14;for(let i=0;i<9;i++)box(i%2?'#b9c0ca':'#d4dae2',m,y+.13+i*.103,d*(hw+.02),w,.1,.03,.008,.8);box(DK,m,y+.14,d*(hw+.045),.3,.035,.03,.008,.3)})}
  G=BODY;for(const d of[-1,1]){box(DK,(x0+x1)/2,.78,d*(hw-.16),1.1,.06,.3,.015,.3);box(DK,x0+.2,.82,d*(hw-.3),.3,.05,.55,.012,.3)}
  /* rear pump panel */
  G=BODY;box(C,x0+.04,y+h/2,0,.08,h,hw*2,.02,.55);box('#c9d1da',x0-.015,y+h*.56,0,.04,h*.7,1.7,.012,.9);
  for(const[yy,z]of[[.85,-.55],[.85,-.18],[.85,.18]]){cyl('#f4f6f8',x0-.045,y+yy,z,.11,.02,'x',.5);bar('#c8201c',[x0-.06,y+yy,z],[x0-.06,y+yy+.07,z+.04],.008)}
  for(const z of[-.6,-.2,.2,.6]){cyl('#aab2bc',x0-.1,y+.32,z,.085,.18,'x',.8);cyl('#c8201c',x0-.2,y+.32,z,.095,.04,'x',.5);const t=new T.TorusGeometry(.08,.014,8,20);t.rotateY(Math.PI/2);M_(t,'#e8b422',.7,x0-.1,y+.55,z)}
  sign('PUMP CONTROL',x0-.045,y+h-.13,0,.8,.11,{bg:C,fg:'#fff',ry:-Math.PI/2,px:256});
  /* hose reel and hose on the roof */
  G=BODY;const top=y+h+.04;for(let i=0;i<5;i++){const t=new T.TorusGeometry(.42-i*.075,.038,8,32);M_(t,i%2?'#e8dfc4':'#d8cdb0',.2,-3.0,top+.04,0).rotation.x=Math.PI/2}cyl('#e8b422',-3.0,top+.08,0,.07,.14,'y',.9);
  /* aerial ladder on turntable */
  G=BODY;cyl(DK,-1.7,top+.06,0,.55,.12,'y',.4);box(C,-1.7,top+.24,0,.7,.26,.8,.06,.55);
  const lad=(len,x,yy,w,c)=>{for(const d of[-w,w]){tube(c,[[x,yy,d],[x+len,yy,d]],.035,.8);tube(c,[[x,yy+.22,d],[x+len,yy+.22,d]],.025,.8);for(let i=0;i<=len/.42;i++){const a=x+i*.42;bar(c,[a,yy,d],[a,yy+.22,d],.015,.8);if(a+.42<=x+len)bar(c,[a,yy,d],[a+.42,yy+.22,d],.012,.8)}}for(let i=0;i<=len/.3;i++)bar(c,[x+i*.3,yy,-w],[x+i*.3,yy,w],.018,.8)};
  const up=on('Raise ladder','Lower ladder'),ext=on('Ladder basket ▲','Ladder basket ▼');
  Parts=up;part(-1.95,top+.34,0,{rz:.85},()=>{lad(4.6,-1.95,top+.36,.34,'#e9edf3');lad(4.3,-1.7,top+.42,.24,'#c9d1da');for(const d of[-.34,.34]){box(DK,2.65,top+.5,d,.14,.14,.08,.02,.3)}
    Parts=ext;part(2.7,top+.5,0,{rz:-.85},()=>{box(DK,3.0,top+.42,0,.62,.05,.82,.015,.3);for(const x of[2.72,3.28])for(const z of[-.38,.38])bar('#e8b422',[x,top+.42,z],[x,top+.92,z],.02,.6);for(const z of[-.38,.38])bar('#e8b422',[2.72,top+.92,z],[3.28,top+.92,z],.022,.6);bar('#e8b422',[3.28,top+.92,-.38],[3.28,top+.92,.38],.022,.6);bar('#e8b422',[3.28,top+.65,-.38],[3.28,top+.65,.38],.016,.6);cyl(ST,3.42,top+.7,0,.06,.3,'x',.9,G,.035)});Parts=up});
  G=BODY;bar(ST,[-1.3,top+.2,0],[-.6,top+.3,0],.07,.9);for(const d of[-1,1])bar(DK,[1.0,top,d*.34],[1.0,top+.32,d*.34],.04);
  TRK.tail(x0-.12,.9,1.18,'TS 09 FA 0101')}
VEH['Fire engine']={build,len:7.6,wid:2.9,start:'Full',views:TRK.views({len:7.6,h:3.6,frontX:3.45,rearX:-3.5,inside:[2.0,2.45,-.1],extra:{'Ladder up':{t:[-.2,4,0],y:.1,p:.08,w:9},'Lockers':{t:[-1.2,1.75,1.2],y:.25,p:.12,w:4.6},'Pump':{t:[-3.6,1.7,0],y:-Math.PI/2,p:.08,w:2.8}}})};
})();

(()=>{
function build(){const C='#f5b312',DK='#23222a',ST='#c9d1da',IR='#3f3e47';
  /* crawler tracks */
  G=BODY;const R_=.42,a=1.45;
  for(const d of[-1,1]){const z=d*.95,pt=s=>{const st=2*a,arc=Math.PI*R_,P=2*st+2*arc;s=((s%P)+P)%P;if(s<st)return[-a+s,R_*2,0];s-=st;if(s<arc){const t=s/R_;return[a+Math.sin(t)*R_,R_+Math.cos(t)*R_,-t]}s-=arc;if(s<st)return[a-s,0,Math.PI];s-=st;const t=s/R_;return[-a-Math.sin(t)*R_,R_-Math.cos(t)*R_,Math.PI-t]};
    const P=4*a+2*Math.PI*R_,n=Math.round(P/.17);for(let i=0;i<n;i++){const[x,y,r]=pt(i*P/n);const o=box('#2b2a33',x,y+.04,z,.14,.06,.5,.012,.25);o.rotation.z=r;const g=box('#55525c',x-Math.sin(r)*.045,y+.04+Math.cos(r)*.045,z,.04,.035,.5,.008,.4);g.rotation.z=r}
    box(IR,0,R_+.04,z,2.5,.36,.28,.08,.3);
    for(const[x,r,sp]of[[-a,.34,1],[a,.34,0],[-.75,.14,0],[0,.14,0],[.75,.14,0]]){const g=new T.Group();g.position.set(x,sp||x===a?R_+.04:.2,z);G.add(g);Wh.push({g,r});cyl(IR,0,0,0,r,.34,'z',.3,g);cyl('#8b8f99',0,0,d*.18,r*.62,.03,'z',.6,g);for(let i=0;i<6;i++){const q=i*Math.PI/3;cyl(DK,Math.cos(q)*r*.4,Math.sin(q)*r*.4,d*.2,r*.09,.02,'z',.2,g)}if(sp)for(let i=0;i<14;i++){const q=i*Math.PI/7,t=box(IR,Math.cos(q)*r*1.05,Math.sin(q)*r*1.05,0,.09,.09,.2,.01,.3,g);t.rotation.z=q}}
    for(const x of[-.5,.5])cyl(IR,x,.8,z,.07,.2,'z',.4)}
  box(IR,0,.55,0,1.7,.34,1.5,.08,.3);cyl(DK,0,.93,0,.72,.14,'y',.5);
  /* upper house */
  const fy=1.04;box(C,-.25,fy+.06,0,2.9,.12,2.45,.04,.55);
  shell(C,[[-2.05,fy+.1,.25],[-1.0,fy+.1],[-1.0,fy+1.0,.08],[-1.75,fy+1.0,.2],[-2.05,fy+.7,.2]],2.42,{bev:.12,gl:.6});
  for(const d of[-1,1]){box(DK,-1.5,fy+.55,d*1.215,.6,.5,.02,.006,.2);for(let i=0;i<7;i++)box(ST,-1.74+i*.08,fy+.55,d*1.228,.025,.42,.01,.003,.6);sign('STICKMAN 220',-1.5,fy+.9,d*1.232,.8,.12,{bg:C,fg:DK,ry:d>0?0:Math.PI,px:256});lamp('tail',-2.06,fy+.45,d*.85,.02,.14,.14)}
  for(let i=0;i<6;i++)box(DK,-1.9+i*.0,fy+.2+i*.07,0,.34,.02,1.3,.004,.2);box('#f7f4ea',-2.04,fy+.62,0,.02,.14,1.6,.005,.5);for(let i=0;i<8;i++)box(i%2?DK:'#c8201c',-2.05,fy+.3,-1.0+i*.29,.02,.1,.2,.004,.3);
  /* engine bay on the right with lifting cover */
  G=BODY;box('#19181f',-.3,fy+.15,.78,1.3,.05,.8,.01,.1);box('#8b909b',-.45,fy+.4,.78,.7,.4,.5,.08,.6);box(DK,-.45,fy+.64,.78,.55,.1,.36,.03,.3);for(let i=0;i<4;i++)cyl(ST,-.67+i*.15,fy+.72,.78,.045,.06,'y',1);cyl('#2b6fd0',.1,fy+.45,.78,.17,.03,'x',.6);box('#555a64',.3,fy+.45,.78,.08,.5,.6,.02,.4);
  G=BODY;on('Engine cover ▲','Engine cover ▼');part(-.3,fy+.85,.36,{rx:-1.35},()=>{box(C,-.3,fy+.87,.78,1.34,.06,.86,.02,.6);for(let i=0;i<8;i++)box(DK,-.75+i*.13,fy+.905,.9,.04,.008,.4,.003,.2);box(C,-.3,fy+.6,1.2,1.34,.5,.04,.012,.6);for(let i=0;i<8;i++)box(DK,-.75+i*.13,fy+.6,1.224,.04,.3,.008,.003,.2)});
  G=BODY;tube(IR,[[-.8,fy+.75,.6],[-.85,fy+1.25,.6],[-1.05,fy+1.35,.6]],.07,.4);
  /* fuel and hydraulic tanks */
  box(C,.75,fy+.4,.8,.6,.58,.72,.08,.6);cyl(DK,.75,fy+.72,.8,.06,.05,'y',.4);for(const x of[.5,1.0])bar(DK,[x,fy+.7,1.18],[x,fy+1.0,1.18],.018);bar(DK,[.5,fy+1.0,1.18],[1.0,fy+1.0,1.18],.018);
  /* operator cab, on the left */
  const cz=-.72,w=.86,cx0=-.3,cx1=1.2,top=fy+1.85;
  for(const d of[-1,1]){const g=d>0?INNER:FAR;G=d>0?NEAR:FAR;const z=cz+d*w/2;TRK.plate(C,[[cx0,fy+.12],[cx1,fy+.12],[cx1,fy+.62],[cx0,fy+.62]],z,.04,[],.6);
    for(const[p,q]of[[[cx0,fy+.6],[cx0,top]],[[cx1,fy+.6],[cx1-.12,top]],[[.35,fy+.6],[.33,top]]])bar(DK,[p[0],p[1],z],[q[0],q[1],z],.035,.3);bar(C,[cx0,top,z],[cx1-.12,top,z],.05,.6);
    const s=new T.Shape([[cx0,fy+.62],[cx1,fy+.62],[cx1-.12,top],[cx0,top]].map(v=>new T.Vector2(...v)));M_(new T.ShapeGeometry(s),paint('#a9d4f2',1,.14),1,0,0,z)}
  G=BODY;box(C,cx0,fy+.6,cz,.05,.98,w,.012,.6);pane(cx0,fy+1.45,cz,.008,.74,w-.06);pane(cx1-.06,fy+1.24,cz,.008,1.24,w-.06,.097);bar(DK,[cx1,fy+.62,cz-w/2],[cx1,fy+.62,cz+w/2],.03);box(C,cx1,fy+.36,cz,.05,.5,w,.012,.6);bar(DK,[cx1-.05,fy+1.0,cz+.1],[cx1-.09,fy+1.4,cz+.3],.012);
  G=ROOFG;box(C,(cx0+cx1)/2-.06,top+.05,cz,cx1-cx0-.02,.1,w+.08,.045,.6);lamp('ind',.1,top+.17,cz,.09);for(const d of[-.3,.3])lamp('head',cx1-.14,top+.05,cz+d,.05);
  G=INNER;box('#3a3944',.2,fy+.32,cz,.36,.34,.36,.04,.2);box(DK,.2,fy+.52,cz,.42,.1,.46,.04,.2);const bk=box(DK,-.02,fy+.86,cz,.1,.6,.46,.04,.2);bk.rotation.z=.1;for(const d of[-.3,.3]){box('#55525c',.36,fy+.5,cz+d,.4,.3,.12,.04,.3);bar(ST,[.52,fy+.64,cz+d],[.56,fy+.9,cz+d*.95],.016,.9);ball(DK,.56,fy+.92,cz+d*.95,.04,.045,.04,.5)}
  for(const d of[-.12,.1]){bar(IR,[.78,fy+.15,cz+d],[.72,fy+.56,cz+d],.018);box(DK,.72,fy+.58,cz+d,.04,.08,.09,.01,.2)}box(DK,.98,fy+.98,cz+.3,.05,.17,.2,.015,.3);box('#4fb4dc',.952,fy+.98,cz+.3,.004,.12,.15,.001,1);
  rider(.22,fy+.6,cz,{look:3,s:.78});
  /* handrails */
  G=BODY;for(const d of[-1,1])tube(ST,[[-1.9,fy+1.0,d*1.12],[-1.85,fy+1.3,d*1.12],[-1.1,fy+1.3,d*1.12],[-1.05,fy+1.0,d*1.12]],.02,.9);
  /* boom, arm, bucket: three nested hinges */
  const B0=[1.05,fy+.45],B1=[2.55,fy+2.05],B2=[3.85,fy+1.55],S1=[4.55,.62],z=.06;
  const beam=(pts,z0,t)=>TRK.plate(C,pts,z0,t,[],.6);
  /* part() files a piece under whatever Parts is when it finishes, so set it again at the end */
  const hinge=(list,px,py,mv,fn)=>part(px,py,0,mv,()=>{fn();Parts=list});
  /* a ram between a parent point p and a point q on the next hinged piece: barrel swings at p, rod swings at q */
  const ang=(u,v)=>Math.atan2(v[1]-u[1],v[0]-u[0]),norm=x=>Math.atan2(Math.sin(x),Math.cos(x));
  const moved=(q,H,th)=>[H[0]+Math.cos(th)*(q[0]-H[0])-Math.sin(th)*(q[1]-H[1]),H[1]+Math.sin(th)*(q[0]-H[0])+Math.cos(th)*(q[1]-H[1])];
  const along=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  const barrel=(p,q,H,th,zz,r=.075)=>{const q2=moved(q,H,th),m=along(p,q,.62);part(p[0],p[1],0,{rz:norm(ang(p,q2)-ang(p,q))},()=>{bar('#4a5570',[p[0],p[1],zz],[m[0],m[1],zz],r,.5);cyl(DK,p[0],p[1],zz,r*1.1,.14,'z',.3)})};
  const rod=(p,q,H,th,zz,r=.075)=>{const q2=moved(q,H,th),m=along(q,p,.66);part(q[0],q[1],0,{rz:norm(ang(q2,p)-th-ang(q,p))},()=>{bar('#eef2f6',[q[0],q[1],zz],[m[0],m[1],zz],r*.55,1);cyl(DK,q[0],q[1],zz,r*1.05,.14,'z',.3)})};
  G=BODY;const boom=on('Boom up','Boom down'),arm=on('Arm out','Arm in'),buck=on('Bucket curl','Bucket open');
  for(const d of[-.17,.17])box(IR,B0[0],fy+.3,z+d,.34,.36,.1,.03,.3);
  const lift=[[1.5,fy+.12],[2.45,fy+1.72]],stick=[[2.55,fy+2.3],[3.72,fy+2.08]],curl=[[4.0,fy+1.75],[S1[0]+.28,S1[1]+.55]];
  G=BODY;Parts=boom;for(const d of[-.24,.24])barrel(...lift,B0,.42,z+d);
  G=BODY;Parts=boom;hinge(boom,B0[0],B0[1],{rz:.42},()=>{Parts=boom;for(const d of[-.24,.24])rod(...lift,B0,.42,z+d);Parts=arm;barrel(...stick,B2,.7,z,.07);beam([[.9,fy+.34],[1.2,fy+.3],[2.6,fy+1.66],[3.93,fy+1.45],[3.92,fy+1.68],[2.58,fy+2.24],[2.32,fy+2.16],[.92,fy+.62]],z,.3);
    for(const d of[-1,1])tube(DK,[[1.1,fy+.75,z+d*.1],[2.4,fy+2.15,z+d*.1],[3.6,fy+1.76,z+d*.1]],.022,.3);cyl(DK,B0[0],B0[1],z,.11,.5,'z',.4);cyl(DK,B2[0],B2[1],z,.1,.46,'z',.4);
    Parts=arm;hinge(arm,B2[0],B2[1],{rz:.7},()=>{beam([[3.68,fy+2.06],[3.9,fy+2.08],[4.02,fy+1.6],[S1[0]+.1,S1[1]+.06],[S1[0]-.1,S1[1]-.02],[3.7,fy+1.5]],z,.2);
      Parts=arm;rod(...stick,B2,.7,z,.07);Parts=buck;barrel(...curl,S1,-1.0,z,.06);
      Parts=buck;hinge(buck,S1[0],S1[1],{rz:-1.0},()=>{const prof=[[S1[0]+.34,S1[1]+.3],[S1[0]-.1,S1[1]+.1],[S1[0]-.22,S1[1]-.22],[S1[0]-.1,S1[1]-.45],[S1[0]+.2,S1[1]-.55],[S1[0]+.62,S1[1]-.5]];
        for(const d of[-.42,.42])beam(prof,z+d,.05);for(let i=0;i<prof.length-1;i++){const[x0,y0]=prof[i],[x1,y1]=prof[i+1],o=box(IR,(x0+x1)/2,(y0+y1)/2,z,Math.hypot(x1-x0,y1-y0)+.03,.05,.86,.012,.35);o.rotation.z=Math.atan2(y1-y0,x1-x0)}
        for(let i=0;i<5;i++){const t=cyl('#d8dde3',S1[0]+.72,S1[1]-.49,z-.34+i*.17,.045,.22,'x',.9,G,.008)}cyl(DK,S1[0],S1[1],z,.08,.4,'z',.4);bar(IR,[S1[0],S1[1],z],[S1[0]+.28,S1[1]+.55,z],.03);Parts=buck;rod(...curl,S1,-1.0,z,.06);
        for(let i=0;i<14;i++){const g=new T.IcosahedronGeometry(.1+(i%3)*.035,0);M_(g,['#a86d42','#96603a','#b87c4e'][i%3],.1,S1[0]+.05+(i%5)*.11,S1[1]-.38+(i%3)*.04,z-.3+(i%7)*.1).rotation.y=i}})})});
  G=BODY;for(let i=0;i<60;i++){const u=(i*.618)%1,v=(i*.377)%1,g=new T.IcosahedronGeometry(.13+(i%4)*.04,0),h=(1-Math.abs(u*2-1))*(1-Math.abs(v*2-1));M_(g,['#a86d42','#96603a','#b87c4e'][i%3],.1,4.55+u*1.6,.05+h*.45,-.8+v*1.6).rotation.set(i,i*2,0)}}
VEH['Excavator digger']={build,len:8,wid:3.2,start:'Full',views:{'Full':{t:[1,1.8,0],y:.55,p:.18,w:8},'Side':{t:[1.2,1.8,0],y:0,p:.04,w:8},'Front':{t:[1,1.8,0],y:Math.PI/2-.2,p:.12,w:4.6},'Back':{t:[-1.5,1.6,0],y:-Math.PI/2+.45,p:.22,w:4.4},
 'Tracks':{t:[0,.5,.95],y:.3,p:.1,w:3.8},'Engine':{t:[-.4,1.8,.8],y:.35,p:.55,w:2.8},'Bucket':{t:[4.6,.8,0],y:.45,p:.2,w:3},'Cab':{t:[.45,2.1,-.7],y:Math.PI-.3,p:.1,w:2.6},'Operator':{inside:[.05,2.62,-.72],look:Math.PI/2}}};
})();

(()=>{ VEH['Delivery bike']={build(){
  const{K,ST}=BK;
  MOTO({wf:{style:'alloy',n:10,rim:'#c3ccd6',tread:'block'},c:'#2a2a33',style:'commuter',fx:.63,rx:-.61,rf:.305,rr:.305,seatY:.79,stripe:'#ff7a1a',rider:1,num:'TS 09 FD 2210',yellow:1});
  const O='#f2701d',x0=-1.02,x1=-.5,y0=.93,y1=1.44,w=.25;G=BODY;
  for(const d of[-1,1]){bar(K,[-.82,.83,d*.12],[-.82,y0,d*.16],.024);bar(K,[-.55,.82,d*.14],[-.55,y0,d*.16],.014)}
  box(ST,(x0+x1)/2,y0-.012,0,x1-x0-.02,.024,.4,.008,.8);
  /* insulated box: open-topped walls, food inside */
  const h=y1-y0,m=(x0+x1)/2;box(O,m,y0+.02,0,x1-x0,.04,w*2,.012,.4);
  for(const d of[-1,1])box(O,m,y0+h/2,d*(w-.018),x1-x0,h,.036,.014,.4);for(const x of[x0+.018,x1-.018])box(O,x,y0+h/2,0,.036,h,w*2,.014,.4);
  for(const d of[-1,1]){sign('TIFFIN EXPRESS',m,y0+h*.55,d*(w+.002),x1-x0-.06,.1,{bg:O,fg:'#fff',ry:d>0?0:Math.PI,px:512});box('#f4f6f8',m,y0+h*.3,d*(w+.001),x1-x0-.02,.035,.004,.001,.6)}
  sign('HOT FOOD',x0-.002,y0+h*.55,0,.38,.1,{bg:O,fg:'#fff',ry:-Math.PI/2,px:256});
  box('#c9ced6',m,y0+.045,0,x1-x0-.07,.012,w*2-.07,.004,.7);
  box('#b98b50',m-.1,y0+.14,-.08,.2,.18,.2,.02,.1);box('#d8b27a',m+.12,y0+.11,.09,.17,.12,.17,.02,.1);cyl('#e8453c',m+.11,y0+.14,-.11,.055,.18,'y',.6);cyl('#f4f6f8',m+.11,y0+.235,-.11,.058,.018,'y',.4);box('#f4f6f8',m-.08,y0+.09,.11,.15,.08,.12,.02,.3);
  for(const x of[x0+.05,x1-.05])box(K,x,y1-.04,w+.004,.05,.05,.012,.003,.3);
  on('Box lid ▲','Box lid ▼');part(x0,y1,0,{rz:1.75},()=>{box('#c9571a',m,y1+.025,0,x1-x0+.02,.05,w*2+.02,.022,.4);box('#dfe6ee',m,y1-.004,0,x1-x0-.06,.01,w*2-.06,.003,.8);box(K,x1-.01,y1+.01,0,.03,.03,.1,.008,.3)});
  G=BODY},len:2.3,wid:.9,start:'Full',views:BIKEV(2.15,.63,{'Food box':{t:[-.75,1.25,0],y:-1,p:.75,w:1.2}})}; })();

(()=>{
function build(){const C='#f7a712',DK='#23222a',ST='#c9d1da',IR='#3f3e47',r=.72,fx=1.45,rx=-1.35;
  /* steel drum */
  G=BODY;const g=new T.Group();g.position.set(fx,r,0);G.add(g);const rec={g,r,front:true};g.rotation.order='YZX';Wh.push(rec);
  cyl('#8b909b',0,0,0,r,2.0,'z',.8,g,r,48);for(const d of[-1,1]){const t=new T.TorusGeometry(r-.04,.03,8,48);M_(t,IR,.5,0,0,d*1.0,g);cyl(IR,0,0,d*1.005,r*.72,.02,'z',.3,g,r*.72,36);cyl(C,0,0,d*1.02,r*.22,.06,'z',.6,g);for(let i=0;i<6;i++){const q=i*Math.PI/3;cyl('#55525c',Math.cos(q)*r*.46,Math.sin(q)*r*.46,d*1.02,r*.1,.02,'z',.3,g);cyl(ST,Math.cos(q+.5)*r*.62,Math.sin(q+.5)*r*.62,d*1.025,.022,.03,'z',1,g)}}
  /* drum yoke and scraper */
  for(const d of[-1,1]){box(C,fx,r+.05,d*1.14,.34,.5,.14,.05,.6);box(C,fx,r+.55,d*1.14,.3,.6,.14,.05,.6);cyl(DK,fx,r,d*1.22,.12,.06,'z',.4)}
  box(C,fx,r+.9,0,1.3,.18,2.42,.07,.6);bar(IR,[fx+r+.08,r+.35,-1.0],[fx+r+.08,r+.35,1.0],.03);for(const d of[-1,1]){bar(IR,[fx+r+.08,r+.35,d*.95],[fx+.6,r+.85,d*.95],.035);box(DK,fx+r+.04,r+.3,d*.0,.03,.08,1.9,.008,.2)}
  box(C,fx-.85,r+.9,0,.6,.24,.5,.07,.6);cyl(DK,fx-1.1,r+.9,0,.14,.4,'y',.4);for(const d of[-.22,.22]){bar('#4a5570',[fx-1.5,r+.85,d*1.6],[fx-.95,r+.9,d*1.3],.055,.5);bar('#eef2f6',[fx-1.0,r+.9,d*1.34],[fx-.7,r+.92,d*1.1],.03,1)}
  /* rear frame, tyres */
  G=BODY;for(const d of[-1,1]){roadWheel(rx,d*.86,r,.52,{rim:C,style:'steel',tread:'zig'});G=BODY}bar('#3a3944',[rx,r,-.6],[rx,r,.6],.11);box(IR,-.7,.78,0,1.9,.4,1.05,.1,.3);
  for(const d of[-1,1]){const rows=range(.25,Math.PI-.25,14).map(a=>range(0,1,4).map(u=>[rx+Math.cos(a)*(r+.11),r+Math.sin(a)*(r+.11),d*(.56+u*.62)]));loft(C,rows,.6);box(C,.02,1.0,d*.86,.55,.06,.6,.02,.6);box(DK,.02,.62,d*.9,.36,.04,.42,.01,.2);bar(DK,[-.14,.62,d*1.08],[-.14,1.0,d*1.08],.018);bar(DK,[.18,.62,d*1.08],[.18,1.0,d*1.08],.018)}
  box(C,-.65,1.2,0,1.9,.24,1.15,.06,.6);
  /* engine at the back with lifting hood */
  box('#8b909b',-1.85,1.45,0,.68,.34,.6,.08,.6);box(DK,-1.85,1.66,0,.55,.1,.4,.03,.3);for(let i=0;i<4;i++)cyl(ST,-2.07+i*.15,1.74,0,.045,.06,'y',1);cyl('#2b6fd0',-2.28,1.48,0,.19,.03,'x',.6);box('#555a64',-2.4,1.48,0,.08,.5,.8,.02,.4);
  on('Engine hood ▲','Engine hood ▼');part(-1.4,1.95,0,{rz:-1.0},()=>{shell(C,[[-2.52,1.62,.15],[-2.44,1.34,.05],[-2.32,1.34],[-2.32,1.82,.1],[-1.4,1.86],[-1.4,1.98,.05],[-2.3,1.98,.3]],1.2,{bev:.04,gl:.65});for(const d of[-1,1]){box(C,-1.86,1.62,d*.57,.95,.55,.04,.015,.6);for(let i=0;i<7;i++)box(DK,-2.2+i*.11,1.6,d*.594,.035,.3,.008,.003,.2)}for(let i=0;i<5;i++)box(DK,-2.515,1.45+i*.06,0,.012,.018,.7,.004,.2)});
  G=BODY;cyl(IR,-1.2,2.25,-.42,.06,.7,'y',.4);cyl(DK,-1.2,2.66,-.42,.075,.14,'y',.3);
  /* operator deck */
  box('#55525c',-.55,1.34,0,1.5,.05,1.7,.012,.3);for(let i=0;i<8;i++)box(IR,-1.2+i*.18,1.368,0,.035,.008,1.5,.002,.3);
  shell(C,[[.05,1.35],[.42,1.35],[.42,1.95,.1],[.16,2.08,.08],[.05,1.9]],.95,{bev:.05,gl:.6});for(const z of[-.22,.0,.22]){cyl('#f4f6f8',.045,1.85,z,.06,.012,'x',.4);bar('#e8453c',[.032,1.85,z],[.032,1.885,z+.025],.005)}
  bar(DK,[.08,1.9,.22],[-.14,2.08,.22],.03,.3);const sw=new T.TorusGeometry(.2,.025,10,32);sw.rotateX(Math.PI/2);sw.rotateZ(.7);M_(sw,DK,.3,-.17,2.1,.22);for(const q of[0,2.1,4.2])bar(DK,[-.17,2.1,.22],[-.17+Math.cos(q)*.15,2.1+Math.cos(q)*.128,.22+Math.sin(q)*.19],.015,.3);
  bar(ST,[-.2,1.36,-.32],[-.28,1.85,-.34],.02,.9);ball('#c8201c',-.28,1.88,-.34,.05,.055,.05,.6);
  box(DK,-.62,1.5,.2,.34,.3,.4,.04,.2);box(DK,-.6,1.69,.2,.42,.09,.46,.04,.2);const bk=box(DK,-.84,2.0,.2,.1,.55,.46,.04,.2);bk.rotation.z=.12;
  G=INNER;rider(-.56,1.76,.2,{look:0,s:.8});
  /* canopy */
  G=ROOFG;for(const x of[-1.15,.35])for(const d of[-.82,.82])bar(IR,[x,1.36,d],[x<0?x+.05:x-.05,3.28,d*.98],.035,.3);
  loft(C,range(-1.4,.62,10).map(x=>range(-1,1,14).map(u=>[x,3.28+.12*(1-u*u)-.05*Math.pow((x+.4)/1,4),u*1.0])),.6);for(const d of[-1,1])tube(DK,[[-1.4,3.27,d],[-.4,3.29,d],[.62,3.23,d]],.03,.3);
  lamp('ind',-.4,3.5,0,.11);for(const d of[-.7,.7])lamp('head',.6,3.19,d,.06);
  G=BODY;for(const d of[-1,1]){lamp('head',fx+.66,r+.93,d*.95,.08);lamp('tail',-2.54,1.68,d*.45,.02,.1,.14);lamp('ind',fx+.6,r+.93,d*1.19,.05)}
  sign('STICKMAN ROAD WORKS',-.55,1.2,.585,1.5,.13,{bg:C,fg:DK});sign('STICKMAN ROAD WORKS',-.55,1.2,-.585,1.5,.13,{bg:C,fg:DK,ry:Math.PI});
  cyl('#2b6fb0',.62,1.9,0,.001,.001);box('#2b6fb0',.6,1.18,0,.3,.3,.9,.08,.4);cyl(DK,.6,1.36,.25,.06,.05,'y',.3)}
VEH['Road roller']={build,len:5,wid:2.8,start:'Full',views:{'Full':{t:[0,1.6,0],y:.7,p:.2,w:5.8},'Side':{t:[0,1.6,0],y:0,p:.03,w:5.4},'Front':{t:[1.5,1.6,0],y:Math.PI/2,p:.08,w:3.6},'Back':{t:[-1.9,1.6,0],y:-Math.PI/2+.45,p:.22,w:3.6},
 'Drum':{t:[1.5,.75,.6],y:.45,p:.15,w:2.8},'Engine':{t:[-1.8,1.6,0],y:-.7,p:.35,w:2.6},'Deck':{t:[-.3,1.9,0],y:.45,p:.45,w:2.8,cut:1},'Operator':{inside:[-.72,2.5,.2],look:Math.PI/2}}};
})();

(()=>{
function build(){const C='#f7b50f',DK='#23222a',ST='#c9d1da',fx=2.7,rx=[-1.35,-2.65],r=.55;
  TRK.chassis({x0:-3.7,x1:3.4,y:.95,hw:.6,axles:[fx,...rx],front:fx,r,tank:false});
  G=BODY;TRK.wheels(fx,{r,w:.36,front:true,track:1.05,style:'offroad',tread:'block',rim:'#f7bd12'});for(const x of rx)TRK.wheels(x,{r,w:.32,dual:true,track:1.09,tread:'block',rim:'#f7bd12'});
  G=BODY;for(const d of[-1,1]){for(const x of rx)TRK.mudguard(DK,x,r,d*.96,r+.1,.6,.45,Math.PI-.45);TRK.flap(fx-.75,1.0,d*1.05,.45,.3)}
  TRK.cab({x0:2.0,x1:3.75,y:1.3,top:2.62,hw:1.18,c:C,c2:'#f4f0e4',wheelX:fx,r,driver:1,mate:false,text:'HYDRA LIFT 16T',plateT:'TS 09 UL 1600'});
  /* carrier deck */
  G=BODY;box(C,-.95,1.28,0,5.75,.2,2.36,.04,.55);box('#55525c',-.95,1.39,0,5.6,.03,2.2,.008,.3);for(const d of[-1,1]){box(DK,-.2,.82,d*.99,1.3,.55,.4,.08,.3);cyl('#aeb6c0',.9,.86,d*.92,.22,.55,'x',.8)}
  for(let i=0;i<12;i++)for(const d of[-1,1])box(i%2?DK:'#f4f0e4',-3.6+i*.16,1.28,d*1.185,.1,.19,.008,.002,.4);
  /* outriggers: each leg swings down from its stowed position beside the deck */
  const legs=on('Outriggers ▼','Outriggers ▲');
  for(const x of[.95,-3.55]){box(DK,x,1.05,0,.3,.26,2.3,.04,.3);for(const d of[-1,1]){G=BODY;Parts=legs;bar(ST,[x,1.05,d*1.0],[x,1.05,d*1.5],.1,.8);
    part(x,1.05,d*1.5,{rx:d*1.57},()=>{cyl(C,x,1.05,d*1.5,.13,.32,'x',.6);cyl(C,x,1.05,d*1.86,.11,.72,'z',.6);cyl(ST,x,1.05,d*2.35,.065,.34,'z',1);cyl(DK,x,1.05,d*2.52,.24,.07,'z',.3)})}}
  /* turntable and crane cab */
  G=BODY;const ty=1.42;cyl(DK,-1.4,ty+.1,0,.8,.18,'y',.4);box(C,-1.4,ty+.34,0,1.9,.3,1.9,.06,.55);
  shell(C,[[-3.35,ty+.3,.2],[-2.4,ty+.3],[-2.4,ty+1.25,.08],[-3.1,ty+1.25,.2],[-3.35,ty+1.0,.2]],2.0,{bev:.1,gl:.6});sign('16 TON',-2.9,ty+.82,1.012,.7,.18,{bg:C,fg:DK,px:256});sign('16 TON',-2.9,ty+.82,-1.012,.7,.18,{bg:C,fg:DK,ry:Math.PI,px:256});
  lamp('ind',-2.9,ty+1.35,0,.1);for(const d of[-.7,.7])lamp('tail',-3.36,ty+.65,d,.02,.14,.16);
  /* operator cab beside the boom */
  const cz=.68,w=.72,x0=-1.6,x1=-.25,y0=ty+.48,top=y0+1.35;
  for(const d of[-1,1]){G=d>0?NEAR:INNER;const z=cz+d*w/2;TRK.plate(C,[[x0,y0],[x1,y0],[x1,y0+.45],[x0,y0+.45]],z,.04,[],.6);for(const[a,b]of[[[x0,y0+.45],[x0,top]],[[x1,y0+.45],[x1-.18,top]],[[-1.0,y0+.45],[-1.0,top]]])bar(DK,[a[0],a[1],z],[b[0],b[1],z],.03,.3);
    const s=new T.Shape([[x0,y0+.45],[x1,y0+.45],[x1-.18,top],[x0,top]].map(v=>new T.Vector2(...v)));M_(new T.ShapeGeometry(s),paint('#a9d4f2',1,.14),1,0,0,z)}
  G=BODY;box(C,x0,y0+.45,cz,.05,.9,w,.012,.6);pane(x0,y0+1.12,cz,.008,.45,w-.06);box(C,x1,y0+.22,cz,.05,.45,w,.012,.6);pane(x1-.09,y0+.9,cz,.008,.92,w-.06,.197);
  G=ROOFG;box(C,(x0+x1)/2-.09,top+.04,cz,x1-x0-.12,.09,w+.08,.04,.6);
  G=INNER;box(DK,-1.25,y0+.22,cz,.36,.1,.42,.04,.2);const bk=box(DK,-1.46,y0+.54,cz,.1,.55,.42,.04,.2);bk.rotation.z=.08;box('#3a3944',-.6,y0+.3,cz,.2,.4,.6,.04,.3);for(const d of[-.2,0,.2]){bar(ST,[-.68,y0+.48,cz+d],[-.76,y0+.72,cz+d],.014,.9);ball('#c8201c',-.76,y0+.74,cz+d,.035,.04,.035,.6)}rider(-1.2,y0+.3,cz,{look:3,s:.66});
  /* telescopic boom */
  G=BODY;const P=[-2.75,ty+1.45],TH=.72,raise=on('Raise boom','Lower boom'),ext=on('Extend boom','Retract boom');
  for(const d of[-.34,.34])TRK.plate(C,[[-3.05,ty+.48],[-2.45,ty+.48],[-2.58,P[1]+.14],[-2.92,P[1]+.14]],d-.05,.08,[],.6);cyl(DK,P[0],P[1],-.04,.12,.86,'z',.4);
  const L=5.6,by=P[1],bz=-.12;
  const beam=(a,b,h,wd,c)=>{box(c,(a+b)/2,by,bz,b-a,h,wd,.05,.6);box(DK,b-.04,by,bz,.1,h+.04,wd+.04,.015,.3)};
  /* ram barrel swings on the turntable, rod swings on the boom */
  const q=[-.6,by-.22],base=[-1.3,ty+.62],c=Math.cos(TH),s=Math.sin(TH),q2=[P[0]+c*(q[0]-P[0])-s*(q[1]-P[1]),P[1]+s*(q[0]-P[0])+c*(q[1]-P[1])],ang=(u,v)=>Math.atan2(v[1]-u[1],v[0]-u[0]),norm=a=>Math.atan2(Math.sin(a),Math.cos(a)),
    at=(u,v,t)=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t],len=Math.hypot(q2[0]-base[0],q2[1]-base[1]),len0=Math.hypot(q[0]-base[0],q[1]-base[1]),m=at(base,q,Math.min(1,len*.6/len0)),m2=at(q,base,Math.min(1,len*.6/len0));
  G=BODY;Parts=raise;part(base[0],base[1],0,{rz:norm(ang(base,q2)-ang(base,q))},()=>{bar('#4a5570',[base[0],base[1],bz],[m[0],m[1],bz],.12,.5);cyl(DK,base[0],base[1],bz,.11,.3,'z',.3)});
  G=BODY;part(P[0],P[1],0,{rz:TH},()=>{
    Parts=raise;part(q[0],q[1],0,{rz:norm(ang(q2,base)-TH-ang(q,base))},()=>{bar('#eef2f6',[q[0],q[1],bz],[m2[0],m2[1],bz],.075,1);cyl(DK,q[0],q[1],bz,.11,.3,'z',.3)});
    beam(P[0]-.25,P[0]+L,.46,.44,C);sign('HYDRA LIFT',P[0]+2.9,by,bz+.232,2.0,.24,{bg:C,fg:DK});sign('HYDRA LIFT',P[0]+2.9,by,bz-.232,2.0,.24,{bg:C,fg:DK,ry:Math.PI});
    /* head sheaves, cable and hook that keep hanging straight */
    const tip=(n)=>{for(const d of[-.14,.14])box(C,n+.18,by-.02,bz+d,.42,.34,.05,.012,.6);cyl('#55525c',n+.3,by-.06,bz,.15,.12,'z',.6);cyl(ST,n+.3,by-.06,bz,.04,.3,'z',1)};
    const hook=(n,rz)=>{const hx=n+.45,hy=by-.06;Parts=raise;part(hx,hy,0,{rz},()=>{for(const d of[-.05,.05])bar(DK,[hx,hy,bz+d],[hx,hy-1.15,bz+d],.012,.4);box('#f7b50f',hx,hy-1.3,bz,.26,.3,.16,.06,.6);for(const d of[-1,1])box(DK,hx,hy-1.24,bz+d*.084,.24,.05,.006,.002,.3);cyl('#55525c',hx,hy-1.53,bz,.035,.18,'y',.6);const t=new T.TorusGeometry(.11,.034,8,24,Math.PI*1.45);const o=M_(t,'#c8201c',.6,hx,hy-1.72,bz);o.rotation.z=Math.PI*.9})};
    /* telescopic section: a very far pivot turns by a tiny angle, which slides it along the boom */
    const x2=P[0]+L,D=200;box(DK,x2,by,bz,.12,.52,.5,.015,.3);
    Parts=ext;part(x2,by-D,0,{rz:-2.1/D},()=>{beam(x2-2.3,x2+.3,.36,.34,'#f4c542');tip(x2+.3);hook(x2+.3,-TH);Parts=ext});
    Parts=raise});
  G=BODY;cyl(DK,-2.95,P[1]-.35,0,.26,.62,'z',.3);cyl('#8b8f99',-2.95,P[1]-.35,0,.2,.56,'z',.8);tube(DK,[[-2.95,P[1]-.1,bz],[-2.7,P[1]+.3,bz],[-1.0,P[1]+.3,bz]],.012,.3);
  /* boom rest behind the cab */
  for(const d of[-.34,.1])bar(DK,[1.45,1.4,d],[1.45,P[1]-.24,d],.05);box(DK,1.45,P[1]-.26,-.12,.16,.06,.56,.015,.3);
  TRK.tail(-3.88,1.0,1.15,'TS 09 UL 1600')}
VEH['Crane']={build,len:8.4,wid:3.2,start:'Full',views:TRK.views({len:8.4,h:4,frontX:3.7,rearX:-3.6,inside:[2.55,2.35,-.1],extra:{'Boom up':{t:[0,4,0],y:.05,p:.06,w:9.6},'Outriggers':{t:[-1.3,1,0],y:Math.PI/2-.55,p:.3,w:5.6},'Operator':{t:[-1.1,2.4,.6],y:.25,p:.15,w:2.4}}})};
})();

(()=>{
function build(){const C='#f07c1c',W='#f4f0e4',DK=TRK.DK,ST=TRK.ST,fx=2.5,rx=[-1.25,-2.55],r=.54;
  TRK.chassis({x0:-3.35,x1:3.25,y:.95,axles:[fx,...rx],front:fx,r});
  G=BODY;TRK.wheels(fx,{r,w:.32,front:true,track:1.05,tread:'lug',rim:'#f4f6f8'});for(const x of rx)TRK.wheels(x,{r,dual:true,track:1.08,w:.29,tread:'lug',rim:'#f4f6f8'});
  G=BODY;for(const d of[-1,1]){for(const x of rx)TRK.mudguard(DK,x,r,d*.95,r+.1,.56,.45,Math.PI-.45);TRK.flap(-3.1,1.0,d*.95,.6,.5);TRK.flap(fx-.75,1.0,d*1.05,.45,.3)}
  TRK.cab({x0:1.65,x1:3.45,y:1.27,top:2.98,hw:1.18,c:C,c2:W,wheelX:fx,r,text:'READY MIX CONCRETE',plateT:'TS 09 UM 8812'});
  /* drum: axis rising to the back */
  const F=V(1.15,1.88,0),B=V(-3.15,2.75,0),A=B.clone().sub(F),len=A.length(),dir=A.clone().normalize(),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),dir);
  const prof=[[0,.02],[0,.55],[.35,.88],[1.0,1.13],[1.9,1.18],[2.8,1.02],[3.65,.72],[len-.12,.52],[len,.5]];
  const rad=t=>{let i=0;while(i<prof.length-2&&t>prof[i+1][0])i++;const[a,ra]=prof[i],[b,rb]=prof[i+1];return ra+(rb-ra)*Math.min(1,Math.max(0,(t-a)/(b-a||1)))};
  const holder=p=>{const h=new T.Group();h.position.copy(F);h.quaternion.copy(q);p.add(h);return h};
  /* outer shell spins while driving; it is hidden in the cutaway */
  const spin=new T.Group();holder(ROOFG).add(spin);Wh.push({g:spin,r:2.6});
  const lathe=(k,a0,al)=>{const g=new T.LatheGeometry(prof.map(([t,rr_])=>new T.Vector2(rr_*k,t)),40,a0,al);g.rotateX(Math.PI/2);return g};
  M_(lathe(1,0,Math.PI*2),W,.6,0,0,0,spin);
  const helix=(off,c,rr_,k=1.015,t0=.25,t1=len-.2)=>range(0,1,70).map(u=>{const t=t0+(t1-t0)*u,a=off+u*Math.PI*2.2,R=rad(t)*k;return[Math.cos(a)*R,Math.sin(a)*R,t]});
  for(const off of[0,Math.PI*2/3,Math.PI*4/3])tube(C,helix(off),.085,.6,spin);
  for(const t of[1.0,2.8]){M_(new T.TorusGeometry(rad(t)+.01,.035,8,48),C,.6,0,0,t,spin)}
  M_(new T.TorusGeometry(.52,.06,10,36),ST,.9,0,0,len,spin);cyl('#19181f',0,0,len-.06,.45,.04,'z',0,spin);
  for(const t of[1.55]){const R=rad(t);box('#9aa0aa',R-.005,0,t,.1,.44,.52,.02,.7,spin);for(const y of[-.2,.2])for(const z of[-.24,.24])cyl(DK,R+.048,y*.8,t+z*.85,.028,.02,'x',.3,spin)}
  /* inside: far half of the drum, spiral blades and concrete */
  const inner=holder(FAR);M_(lathe(.955,Math.PI,Math.PI),'#8d9096',.3,0,0,0,inner);
  for(const off of[0,Math.PI]){const out=helix(off,0,0,.94,.3,len-.35),inn=helix(off,0,0,.55,.3,len-.35),pos=[];for(let i=0;i<out.length-1;i++)pos.push(...out[i],...inn[i],...out[i+1],...inn[i],...inn[i+1],...out[i+1]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();M_(g,'#c9ccd2',.4,0,0,0,inner);tube('#5d6068',inn,.022,.4,inner)}
  G=FAR;const wet='#9a958c';for(let i=0;i<260;i++){const u=(i*.618)%1,v=(i*.377)%1,w=(i*.233)%1,t=.35+u*2.5,R=rad(t)*.82,p=F.clone().addScaledVector(dir,t),g=new T.IcosahedronGeometry(.11+w*.07,0);g.scale(1,.7,1);M_(g,wet,.45,p.x,p.y-R+.08+v*R*.5,(w-.5)*R*1.3)}
  /* supports, rollers, drive */
  G=BODY;box(DK,1.3,1.35,0,.26,.62,1.0,.06,.3);box(C,1.35,1.82,0,.3,.34,.5,.08,.5);cyl('#55525c',1.12,1.87,0,.22,.28,'x',.6);
  const p2=F.clone().addScaledVector(dir,2.8),R2=rad(2.8);for(const d of[-1,1]){const cyy=p2.y-R2*.82-.05,cz=d*(R2*.66+.06);cyl('#55525c',p2.x,cyy,cz,.15,.22,'x',.7);bar(C,[p2.x,cyy,cz],[p2.x-.25,1.1,d*.55],.09,.5);bar(C,[p2.x,cyy,cz],[p2.x+.5,1.1,d*.55],.07,.5)}
  box(C,-.55,1.12,0,3.4,.12,1.3,.03,.5);
  /* charge hopper, discharge chutes, ladder, water tank */
  const hop=(c,pts,w)=>TRK.plate(c,pts,w,.04,[],.55);for(const d of[-1,1]){hop(C,[[-3.55,3.62],[-2.95,3.62],[-3.05,3.05],[-3.35,3.0]],d*.34)}box(C,-3.56,3.35,0,.05,.55,.68,.012,.5);box(C,-2.98,3.34,0,.05,.55,.68,.012,.5);
  for(const d of[-1,1])bar(DK,[-3.35,1.05,d*.6],[-3.4,2.5,d*.55],.055);bar(DK,[-3.4,2.5,-.55],[-3.4,2.5,.55],.05);
  const trough=(x0,y0,x1,y1,w,c)=>{const sec=x=>range(Math.PI,Math.PI*2,10).map(a=>{const t=(x-x0)/(x1-x0||1);return[x,y0+(y1-y0)*t+Math.sin(a)*w*.55+.0,Math.cos(a)*w]});loft(c,range(x0,x1,4).map(sec),.6);for(const d of[-1,1])bar(DK,[x0,y0,d*w],[x1,y1,d*w],.022)};
  trough(-3.25,2.4,-3.75,2.05,.34,ST);
  const out=on('Chute out ▼','Chute out ▲');G=BODY;Parts=out;part(-3.75,2.05,0,{rz:.85},()=>{trough(-3.75,2.05,-4.05,.95+1.0,.28,'#aeb6c0');trough(-3.75,2.02,-4.9,1.55,.28,'#aeb6c0')});
  G=BODY;cyl(C,1.45,1.55,-.72,.25,.6,'z',.6);cyl(DK,1.45,1.82,-.72,.06,.05,'y',.3);
  for(const d of[.9,1.15])tube(ST,[[-3.5,.9,d],[-3.5,2.4,d],[-3.2,2.75,d*.8]],.02,.9);for(let y=1.0;y<2.4;y+=.22)bar(ST,[-3.5,y,.9],[-3.5,y,1.15],.014,.9);
  TRK.tail(-3.55,.9,1.15,'TS 09 UM 8812')}
VEH['Concrete mixer']={build,len:8,wid:3,start:'Full',views:TRK.views({len:8,h:3.9,frontX:3.4,rearX:-3.6,inside:[2.15,2.5,-.1],extra:{'Drum inside':{t:[-1,2.3,0],y:.05,p:.18,w:6,cut:1},'Chute':{t:[-3.8,2.1,0],y:-.85,p:.25,w:3.6},'Drive unit':{t:[1.2,1.8,0],y:.35,p:.3,w:2.6}}})};
})();

/* Diesel engine (hood unit, WDG style): cab near the front, long engine hood behind, walkways, Co-Co bogies */
(()=>{
const G_='#1f7a5a',Y='#f4c51c',DK=RC.DK,ST=RC.ST,deck=1.55,hh=1.0;
function rail(pts,d){const z=d*1.5;for(const x of pts)bar(ST,[x,deck,z],[x,deck+1.0,z],.02,.8);tube(ST,[[pts[0],deck+1.0,z],[pts.at(-1),deck+1.0,z]],.024,.8)}
/* narrow hood with rounded top edges: cross-section pushed along x */
const sec=(hw,top,base,r=.22)=>[[hw,base],[hw,top-r],[hw-r*.3,top-r*.3],[hw-r,top]];
function hoodTop(x0,x1,hw,top,base,G0){G=G0;const p=sec(hw,top,base);along(G_,[...p,...p.slice().reverse().map(([z,y])=>[-z,y]),[-hw+.04,top-.24],[-hw+.3,top-.05],[hw-.3,top-.05],[hw-.04,top-.24]],x0,x1,.5)}
function build(){
  RC.track(27);RC.bogie3(-5.4);RC.bogie3(5.4);
  /* frame, walkways, fuel tank */
  G=BODY;box('#2b2a33',0,1.38,0,19.0,.3,2.6,.04,.2);box('#55525c',0,deck-.02,0,19.0,.06,3.1,.012,.2);for(const d of[-1,1]){box(Y,0,1.42,d*1.54,19.0,.22,.06,.012,.4);box(Y,0,1.53,d*1.52,19.0,.035,.1,.006,.4)}
  for(let x=-9.2;x<9.3;x+=.3)for(const d of[-1.28,1.28])box('#77767f',x,deck+.012,d,.04,.008,.42,.001,.3);
  const tank=[[-1.05,1.2],[-1.25,1.0],[-1.25,.62],[-.95,.42],[.95,.42],[1.25,.62],[1.25,1.0],[1.05,1.2]];along('#34323d',tank,-2.6,2.6,.4);
  for(const d of[-1,1]){for(const x of[-2.0,2.0]){cyl(ST,x,1.02,d*1.27,.09,.05,'z',.8);box(DK,x,.82,d*1.258,.07,.7,.02,.004,.2)}cyl('#b9bfc9',0,.68,d*1.3,.14,1.8,'x',.6);sign('FUEL 6000 L',0,.98,d*1.262,1.2,.14,{bg:'#34323d',fg:'#fff',ry:d>0?0:Math.PI,px:512})}
  /* long hood: louvred doors that swing open on the engine */
  const H0=-8.9,H1=3.3,top=3.75,D=on('Hood doors ▲','Hood doors ▼');
  for(const d of[-1,1]){G=d>0?NEAR:FAR;const z=d*(hh-.02);
    box(G_,(H0+H1)/2,deck+.09,z,H1-H0,.18,.05,.008,.4);box(G_,(H0+H1)/2,3.45,z,H1-H0,.16,.05,.008,.4);
    box(G_,(H0-6.0)/2,2.55,z,-6.0-H0,1.66,.05,.008,.5);box(Y,(H0+H1)/2,2.0,d*(hh+.008),H1-H0,.14,.01,.002,.4);
    for(let k=0;k<4;k++){const y=2.3+k*.2;box(DK,-7.45,y,d*(hh+.012),2.4,.09,.012,.004,.2)}
    const n=9,w=(H1+6.0)/n;for(let i=0;i<n;i++){const a=-6.0+i*w;Parts=D;G=d>0?NEAR:FAR;part(a,2.5,z,{ry:-d*1.6},()=>{box(G_,a+w/2,2.53,z,w-.025,1.66,.045,.012,.5);for(let k=0;k<5;k++)box('#14553e',a+w/2,2.9+k*.085,d*(hh+.012),w-.2,.035,.012,.003,.3);box(Y,a+w/2,2.0,d*(hh+.022),w-.025,.14,.008,.002,.4);box(ST,a+w-.14,2.35,d*(hh+.02),.05,.16,.03,.008,1)});
      G=d>0?NEAR:FAR;box('#14553e',a,2.55,z,.04,1.7,.03,.006,.3)}
    sign('WDG 4D  70123  SCR',-7.4,3.2,d*(hh+.014),2.4,.2,{bg:G_,fg:'#fff',ry:d>0?0:Math.PI});
    G=BODY;rail(range(H0,H1,9),d)}
  hoodTop(H0,H1,hh,3.83,3.45,ROOFG);
  G=BODY;box(G_,H0+.03,2.65,0,.06,2.2,1.98,.02,.5);for(const y of[2.2,2.45,2.7])box(DK,H0-.008,y,0,.012,.12,1.5,.004,.2);
  G=ROOFG;for(const x of[-7.9,-6.5]){const t=new T.TorusGeometry(.62,.07,8,28);t.rotateX(Math.PI/2);M_(t,DK,.3,x,3.88,0);cyl('#101015',x,3.82,0,.6,.04,'y',.1);for(let i=0;i<6;i++){const b=box('#8d939d',x,3.87,0,1.1,.015,.16,.005,.6);b.rotation.y=i*Math.PI/6}cyl(ST,x,3.9,0,.14,.08,'y',.8)}
  box('#2b2a33',-1.2,3.93,0,1.1,.22,.55,.08,.3);box('#101015',-1.2,4.05,0,.85,.03,.34,.004,0);for(let x=-4.6;x<3;x+=1.45)box('#14553e',x,3.85,0,1.0,.05,1.2,.02,.4);
  /* diesel engine: V16 block, turbo, alternator, pipes */
  G=INNER;box('#55606c',-1.9,2.0,0,4.6,.7,1.0,.1,.4);for(let i=0;i<8;i++)for(const d of[-1,1]){const x=-3.85+i*.56,b=box('#7d8894',x,2.55,d*.34,.42,.52,.4,.09,.5);b.rotation.x=d*.42;const c=box('#c8362e',x,2.86,d*.47,.36,.12,.3,.05,.5);c.rotation.x=d*.42;tube('#d9d3bf',[[x,2.62,d*.55],[x+.1,2.4,d*.72],[x+.25,2.25,d*.7]],.035,.5)}
  for(const d of[-1,1])tube('#b9bfc9',[[-4.1,3.0,d*.18],[-1.9,3.08,d*.14],[.3,3.0,d*.18],[.55,3.3,0]],.09,.7);
  cyl('#8d939d',.75,3.2,0,.34,.5,'x',.6);cyl('#2b2a33',1.05,3.2,0,.2,.14,'x',.4);cyl('#3f5f9a',1.3,2.3,0,.68,1.2,'x',.5);for(let i=0;i<5;i++){const t=new T.TorusGeometry(.7,.025,6,28);t.rotateY(Math.PI/2);M_(t,'#2e4a7d',.3,.85+i*.22,2.3,0)}
  box('#d9d3bf',2.7,2.45,0,.7,1.75,1.5,.08,.3);for(const y of[2.0,2.4,2.8]){box('#8d939d',3.06,y,0,.02,.28,1.1,.006,.4)}
  for(const x of[-7.9,-6.5]){cyl('#8d939d',x,3.45,0,.2,.45,'y',.5);box('#6b7480',x,2.3,0,1.0,1.4,1.3,.08,.3);for(let i=-4;i<=4;i++)box('#4d545f',x+i*.11,2.3,.665,.04,1.2,.02,.004,.2)}
  cyl('#c8201c',-5.2,2.3,.5,.28,.9,'y',.6);cyl('#2b6fd0',-5.2,2.2,-.45,.34,1.1,'y',.6);
  /* short hood (nose) */
  hoodTop(6.25,8.9,hh,3.0,2.72,BODY);for(const d of[-1,1]){box(G_,7.575,2.14,d*(hh-.02),2.65,1.24,.05,.01,.5);box(Y,7.575,2.0,d*(hh+.008),2.65,.14,.01,.002,.4);for(const x of[6.9,8.25]){ring(ST,x-.4,1.75,x+.4,2.6,.06,.015,d*(hh+.012),.012,.6);box(ST,x+.28,2.25,d*(hh+.02),.05,.14,.03,.008,1)}G=BODY;rail(range(6.4,9.35,3),d)}
  G=BODY;box(G_,8.9,2.25,0,.07,1.46,1.96,.03,.5);for(let i=-3;i<=3;i++){const b=box(Y,8.945,2.05,i*.26,.012,.8,.11,.002,.4);b.rotation.x=.6}
  /* cab */
  const cx0=3.35,cx1=6.25,cy=3.95;
  for(const d of[-1,1]){G=d>0?NEAR:FAR;const z=d*1.42;sheet(G_,cx0,cx1,deck,cy-.25,[[3.6,2.62,4.3,3.3,.08],[5.3,2.62,6.05,3.3,.08]],z,.07,.5);
    for(const[a,b]of[[3.6,4.3],[5.3,6.05]]){ring(ST,a,2.62,b,3.3,.08,.03,d*1.46,.02,.8);pane((a+b)/2,2.96,d*1.4,b-a-.02,.66,.008)}
    box(Y,4.8,2.0,d*1.462,2.9,.14,.01,.002,.4);sign('70123',4.8,2.38,d*1.466,.8,.22,{bg:G_,fg:'#fff',ry:d>0?0:Math.PI,px:256})}
  G=BODY;for(const[x,dir]of[[cx0,-1],[cx1,1]]){
    const s=new T.Shape();s.moveTo(-1.45,deck);s.lineTo(1.45,deck);s.lineTo(1.45,cy-.25);s.lineTo(-1.45,cy-.25);s.closePath();for(const d of[-1,1])s.holes.push(rr(new T.Path(),d>0?.12:-1.28,3.08,d>0?1.28:-.12,3.62,.08));
    const g=new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false});g.translate(0,0,-.035);g.rotateY(Math.PI/2);M_(g,G_,.5,x,0,0);
    for(const d of[-1,1]){pane(x,3.35,d*.7,.008,.54,1.16);RB.frame([[x+dir*.045,3.07,d*.11],[x+dir*.045,3.07,d*1.29],[x+dir*.045,3.63,d*1.29],[x+dir*.045,3.63,d*.11]],.025);bar(DK,[x+dir*.07,3.1,d*.5],[x+dir*.07,3.45,d*.85],.012)}}
  G=ROOFG;along(G_,[...arc(1.47,cy-.27,cy+.05),...arc(1.4,cy-.27,cy-.03).reverse()],cx0-.15,cx1+.15,.5);box(ST,4.8,cy+.08,0,1.4,.12,1.1,.05,.6);for(const d of[-.5,.5])cyl(ST,5.9,cy+.14,d,.05,.3,'x',.8);
  G=BODY;cyl(ST,cx1+.12,3.78,0,.14,.12,'x',.8);lamp('head',cx1+.2,3.78,0,.1);lamp('head',8.97,2.72,-.3,.09);lamp('head',8.97,2.72,.3,.09);
  G=INNER;box('#77767f',4.8,deck+.03,0,2.8,.04,2.75,.008,.15);shell('#d9d3bf',[[5.6,deck],[6.15,deck],[6.15,2.75,.12],[5.85,2.85,.1],[5.55,2.65,.05]],2.4,{bev:.06,gl:.3});
  for(const z of[-.6,-.3,.55,.85]){cyl('#f4f6f8',5.72,2.86,z,.08,.02,'y',.5);bar('#e8453c',[5.72,2.88,z],[5.68,2.88,z+.05],.005)}cyl(DK,5.5,2.72,.7,.14,.05,'y',.3);bar(ST,[5.5,2.75,.7],[5.4,2.92,.7],.02,.9);
  for(const z of[.75,-.75]){cyl(ST,4.9,deck+.3,z,.06,.55,'y',.8);box('#24508c',4.9,deck+.62,z,.45,.1,.48,.04,.2);box('#24508c',4.66,deck+1.02,z,.1,.7,.48,.04,.2);rider(4.92,deck+.68,z,{look:z>0?3:1,s:.85})}
  /* ends: buffer beams, steps, guards */
  for(const e of[-1,1]){G=BODY;box('#c8362e',e*9.55,1.3,0,.2,.45,3.1,.04,.4);RC.buffers(e*9.68,e);for(const z of[-1.3,1.3]){bar(ST,[e*9.45,deck,z],[e*9.45,deck+1.0,z],.02,.8);
      for(const y of[1.05,.72,.4])box(DK,e*9.2,y,z*1.08,.42,.035,.22,.006,.3);for(const k of[-.22,.22])bar(DK,[e*9.2+k,.38,z*1.14],[e*9.2+k,1.3,z*1.14],.016)}
    bar(ST,[e*9.45,deck+1.0,-1.3],[e*9.45,deck+1.0,-.5],.022,.8);bar(ST,[e*9.45,deck+1.0,.5],[e*9.45,deck+1.0,1.3],.022,.8);
    for(const z of[-.85,0,.85])bar(DK,[e*9.5,1.0,z],[e*9.75,.24,z],.035);bar(DK,[e*9.75,.24,-1.2],[e*9.75,.24,1.2],.05);for(const d of[-1,1])lamp('tail',e*9.66,1.35,d*.45,.07)}
  rider(-3.0,deck,1.3,{look:0,sit:0,s:1,h:0});
}
VEH['Diesel engine']={build,len:21,wid:4,floor:-.27,start:'Full',views:{
 'Full':{t:[0,2.2,0],y:.66,p:.2,w:21},'Side':{t:[0,2.2,0],y:0,p:.03,w:22},'Front':{t:[9,2.4,0],y:Math.PI/2,p:.08,w:5},'Cab':{t:[5.4,2.9,.5],y:.7,p:.18,w:5.4},'Engine':{t:[-1.2,2.5,0],y:.25,p:.3,w:8},'Bogie':{t:[5.4,.7,0],y:.3,p:.12,w:6},'Fans':{t:[-7,3.8,0],y:.4,p:.7,w:5},
 'Cutaway':{t:[0,2.4,0],y:0,p:.32,w:21,cut:1},'Inside':{inside:[4.3,3.45,0],look:Math.PI/2}}};
})();

/* E-rickshaw: 2.8 long, 1.0 wide, 1.78 high. Four posts, flat canopy, two facing benches */
(()=>{
const C='#c8262f',K='#24232b',ST='#cfd6de',SEAT='#2f5f8a',W=.98,H=W/2;
function build(){
  G=BODY;box('#34323b',-.35,.36,0,1.9,.05,W,.015,.2);for(let z=-.3;z<=.31;z+=.1)box('#4b4954',-.35,.39,z,1.4,.012,.03,.004,.2);
  for(const d of[-.34,.34])tube(K,[[-1.25,.3,d],[.2,.3,d],[.5,.42,d*.6],[.78,.82,d*.15]],.028,.3);
  /* front shield, fork, mudguard, wheel */
  const rows=range(.46,1.02,12).map(y=>range(-1,1,20).map(u=>{const t=(y-.46)/.56,w=.24+.18*Math.sin(t*Math.PI*.7);return[.86+.1*Math.sin(t*3.0)*(1-u*u*u*u)-.1*t*t+.02*(1-u*u),y,u*w]}));
  loft(C,rows,.7);tube(ST,rows.at(-1),.016,.9);tube(K,rows[0],.018,.3);
  lamp('head',1.01,.78,0,.08);for(const d of[-1,1])lamp('ind',.93,.9,d*.25,.04);sign('E-RICKSHAW',1.02,.63,0,.3,.06,{bg:'#f4f6f8',ry:Math.PI/2,px:256});
  loft(C,range(.3,2.8,14).map(a=>range(-1,1,8).map(u=>{const r=.29-.035*u*u;return[1.12+Math.cos(a)*r,.22+Math.sin(a)*r,u*.11]})),.6);
  roadWheel(1.12,.001,.22,.11,{rim:ST,style:'alloy10',front:true});for(const d of[-1,1]){bar(ST,[1.12,.22,d*.08],[.82,.98,d*.1],.022,.9);tube('#d8a21f',range(0,1,40).map(t=>{const a=t*Math.PI*14;return[1.02-t*.1+Math.cos(a)*.035,.46+t*.24,d*.095+Math.sin(a)*.035]}),.007,.4)}
  bar(ST,[.82,.98,0],[.76,1.1,0],.028,.9);tube(K,[[.62,1.11,-.3],[.74,1.12,-.14],[.76,1.1,0],[.74,1.12,.14],[.62,1.11,.3]],.015,.4);
  for(const d of[-1,1]){cyl('#111',.61,1.11,d*.33,.025,.1,'z',.1);tube(ST,[[.64,1.13,d*.26],[.69,1.16,d*.32],[.66,1.16,d*.38]],.007,1);bar(ST,[.74,1.13,d*.22],[.82,1.24,d*.4],.008,1);ball(K,.82,1.26,d*.42,.025,.045,.06,.4);pane(.795,1.26,d*.42,.006,.06,.08)}
  box(K,.74,1.15,0,.06,.06,.14,.015);box('#3ee08a',.706,1.15,0,.004,.03,.09,.001,1);
  /* windscreen on two posts */
  for(const d of[-1,1]){bar(K,[.9,1.0,d*.41],[.82,1.74,d*.45],.022);}tube(K,[[.875,1.22,-.43],[.875,1.22,.43]],.015,.3);pane(.847,1.47,0,.008,.46,.84,.11);bar(K,[.89,1.23,.05],[.855,1.5,.24],.007);
  /* driver seat on the battery-less front box */
  box(C,.3,.55,0,.3,.34,.34,.05);box('#1f1e26',.31,.76,0,.36,.09,.36,.04,.2);box(K,.14,.86,0,.07,.18,.32,.025,.2);
  bar(ST,[.55,.4,.28],[.62,.45,.34],.02);box(K,.55,.42,-.3,.12,.03,.1,.008);box(K,.55,.42,.3,.12,.03,.1,.008);
  /* partition rail */
  box(C,.04,.62,0,.05,.48,W,.015);for(const y of[1.02,1.2])bar(ST,[.04,y,-H],[.04,y,H],.015,.9);
  /* passenger benches face each other; batteries under them */
  const seatTop=(x,dir)=>{box(SEAT,x+dir*.01,.7,0,.3,.1,W-.08,.045,.25);box(SEAT,x-dir*.15,.98,0,.07,.36,W-.08,.03,.25);for(const z of[-.15,.15])box('#244a6d',x+dir*.01,.752,z,.28,.01,.012,.003,.2)};
  box('#3a3944',-.15,.52,0,.28,.26,W-.06,.02);seatTop(-.15,-1);
  for(const e of[-.13,.13])box('#3a3944',-1.08+e,.52,0,.025,.26,W-.06,.008);for(const d of[-1,1])box('#3a3944',-1.08,.52,d*(W/2-.045),.28,.26,.025,.008);
  for(const z of[-.3,-.1,.1,.3]){box('#2b6fb0',-1.08,.48,z,.22,.22,.16,.015,.4);cyl('#c8201c',-1.04,.605,z,.018,.035,'y',.6);cyl('#111',-1.12,.605,z,.018,.035,'y',.5)}
  for(const z of[-.2,0,.2])tube('#c8201c',[[-1.04,.625,z-.1],[-1.08,.645,z-.02],[-1.12,.625,z+.1]],.008,.4);
  on('Battery seat ▲','Battery seat ▼');part(-1.23,.66,0,{rz:1.45},()=>seatTop(-1.08,1));
  /* side panels with wheel arches */
  for(const d of[-1,1]){G=d>0?NEAR:FAR;const a=[];for(let i=0;i<=24;i++){const t=Math.PI-i*Math.PI/24;a.push([-.92+Math.cos(t)*.28,.22+Math.sin(t)*.28,.001])}
    fender(K,-.92,.22,.272,d*(H+.028),{t:.04,w:.025,a0:.1,a1:Math.PI-.1});well(-.92,.22,.278,d*(H-.02),.12);
    shell(C,[[-1.45,.36,.06],...a,[-.55,.34],[-.42,.36],[-.46,.66,.06],[-.7,.78,.1],[-1.3,.8,.1],[-1.45,.76,.08]],.045,{bev:.015,z:d*H});
    tube('#f7bd12',[[-1.43,.52,d*(H+.03)],[-1.3,.66,d*(H+.03)],[-.92,.69,d*(H+.03)],[-.55,.56,d*(H+.03)],[-.45,.48,d*(H+.03)]],.016,.6);
    tube(ST,[[-.46,.66,d*H],[-.7,.98,d*H],[-1.3,1.0,d*H],[-1.43,.78,d*H]],.015,.9);box(ST,-.22,.3,d*(H+.04),.5,.03,.1,.01,.8);box('#f4f6f8',.04,.62,d*(H+.02),.04,.4,.01,.003,.5)}
  G=BODY;
  for(const x of[-1.43,.04])for(const d of[-1,1])bar(ST,[x,x<-1?.76:.86,d*H],[x,1.76,d*H],.018,.9);
  /* tail */
  box(C,-1.45,.56,0,.05,.4,W,.015);sign('100% ELECTRIC',-1.48,.64,0,.6,.09,{bg:'#f4f6f8',fg:'#1f7a42',ry:-Math.PI/2,px:256});
  box('#a51f27',-1.49,.46,0,.02,.18,.74,.006);box(ST,-1.505,.53,0,.008,.018,.12,.002,1);
  for(const d of[-1,1]){lamp('tail',-1.485,.62,d*.42,.014,.11,.07);lamp('ind',-1.485,.5,d*.42,.014,.07,.07)}
  box(K,-1.48,.3,0,.08,.06,W+.08,.02);numberPlate('TS 10 ER 3318',-1.53,.3,0,-Math.PI/2,0);
  for(const d of[-.56,.56]){roadWheel(-.92,d,.22,.12,{rim:ST,style:'alloy10'});G=BODY}
  bar(K,[-.92,.22,-.52],[-.92,.22,.52],.03);cyl('#8b909b',-.92,.24,0,.12,.34,'z',.7);ball('#8b909b',-.92,.24,.2,.09,.09,.07,.6);tube('#ff8a1f',[[-1.08,.5,.3],[-1.0,.33,.2],[-.92,.3,.1]],.014,.4);
  for(const d of[-.4,.4])tube('#d8a21f',range(0,1,30).map(t=>{const a=t*Math.PI*8;return[-.92+Math.cos(a)*.04,.24+t*.1,d+Math.sin(a)*.04]}),.008,.4);
  G=ROOFG;loft(C,range(-1.55,.98,24).map(x=>range(-1,1,16).map(u=>{const e=Math.max(0,(Math.abs(x+.285)-1.05)/.22);return[x,1.76+.1*(1-u*u)-.04*e*e,u*(H+.07)]})),.6);
  for(const d of[-1,1]){tube(ST,[[-1.53,1.74,d*(H+.07)],[.96,1.74,d*(H+.07)]],.016,.9);tube(ST,[[-1.3,1.9,d*.28],[.6,1.9,d*.28]],.014,.9);for(let x=-1.3;x<=.61;x+=.63)bar(ST,[x,1.84,d*.28],[x,1.9,d*.28],.012,.9)}
  box('#fff7d8',-.7,1.74,0,.14,.02,.14,.006,1);
  G=INNER;driver(.3,.76,0,{look:3,s:.62},.61,1.11,.31);rider(-.16,.76,.22,{look:2,s:.56,h:-Math.PI/2});G=BODY;
}
VEH['E-rickshaw']={build,len:3,wid:1.5,start:'Full',views:{
 'Full':{t:[-.15,.95,0],y:.75,p:.2,w:3.4},'Side':{t:[-.15,.95,0],y:0,p:.03,w:3.1},'Front':{t:[.6,1,0],y:Math.PI/2,p:.08,w:1.9},'Back':{t:[-1.0,.9,0],y:-Math.PI/2+.3,p:.2,w:2},
 'Seats':{t:[-.6,.85,0],y:.15,p:.55,w:2,cut:1},'Battery':{t:[-1.05,.6,0],y:.7,p:.85,w:1.5,cut:1},'Wheel':{t:[1.1,.4,0],y:.6,p:.15,w:1},'Cutaway':{t:[-.15,.9,0],y:.15,p:.35,w:3,cut:1},'Inside':{inside:[-.78,1.32,0],look:Math.PI/2}}};})();

/* Electric engine (WAP style): 20.5 over buffers, 3.15 wide, roof 3.95, Co-Co bogies */
(()=>{
const W_='#eef0f4',R_='#c3272b',DK=RC.DK,ST=RC.ST,hw=1.55,fl=1.45,y0=1.3,cant=3.45,top=3.95,X=9.25;
function build(){
  RC.track(27);RC.bogie3(-5.6);RC.bogie3(5.6);
  const DOORS=on('Doors ▲','Doors ▼');
  const cabWin=[[-X+1.3,2.35,-X+1.95,3.05,.1],[X-1.95,2.35,X-1.3,3.05,.1]],mid=[[-3.3,2.45,-2.4,3.0,.12],[2.4,2.45,3.3,3.0,.12]];
  const doors=[[-X+.35,-X+1.05,3.2],[X-1.05,X-.35,3.2]];
  for(const d of[-1,1]){
    RC.wall(d,{x0:-X,x1:X,y0,cant,hw,col:W_,fl,holes:[...cabWin,...mid],doors,bands:[[1.5,2.05,R_]],inner:'#c9ccc0'});
    /* machine room louvres */
    for(const cx of[-5.6,-.95,.95,5.6]){box(DK,cx,2.72,d*(hw+.004),1.5,.85,.01,.004,.2);for(let y=2.34;y<3.12;y+=.085)box('#b9bfc9',cx,y,d*(hw+.015),1.44,.03,.022,.006,.7);ring(ST,cx-.75,2.3,cx+.75,3.15,.05,.03,d*(hw+.015),.02,.8)}
    sign('WAP 7  30265  SCR',0,1.78,d*(hw+.012),2.8,.24,{bg:R_,fg:'#fff',ry:d>0?0:Math.PI});
    for(const[a,b]of doors)for(const x of[a-.09,b+.09])tube('#f2c230',[[x,1.6,d*(hw+.02)],[x,1.66,d*(hw+.1)],[x,2.9,d*(hw+.1)],[x,2.96,d*(hw+.02)]],.022,.8);
    for(const[a,b]of doors){const m=(a+b)/2;for(const y of[1.1,.75,.42]){box(DK,m,y,d*(hw-.06),.62,.04,.24,.008,.3)}for(const e of[-.31,.31])bar(DK,[m+e,.4,d*(hw-.02)],[m+e,1.3,d*(hw-.12)],.018)}
    G=d>0?NEAR:FAR;Parts=DOORS;
    for(const[a,b]of doors){const front=a>0,hx=front?b:a;part(hx,fl,d*(hw-.06),{ry:(front?-1:1)*d*1.7},()=>{sheet(W_,a+.01,b-.01,fl+.02,3.19,[[a+.14,2.35,b-.14,3.0,.08]],d*(hw-.05),.05,.45);
      pane((a+b)/2,2.675,d*(hw-.05),b-a-.3,.62,.008);ring(ST,a+.14,2.35,b-.14,3.0,.08,.028,d*(hw-.02),.012,.8);box(ST,front?a+.12:b-.12,2.1,d*(hw-.005),.1,.04,.04,.012,1)})}
    /* fuel-less underframe: air tanks and battery boxes between the bogies */
    G=BODY;cyl('#b9bfc9',0,.74,d*.95,.3,2.6,'x',.6);for(const e of[-1.0,1.0]){const t=new T.TorusGeometry(.31,.022,6,20);t.rotateY(Math.PI/2);M_(t,DK,.3,e,.74,d*.95)}for(const e of[-2.0,2.0])box('#3e3c47',e,.76,d*1.15,.9,.55,.5,.05,.3);
  }
  G=BODY;box('#3b3a45',0,y0-.02,0,2*X,.2,2.95,.03,.2);box(DK,0,.82,0,3.2,.5,1.2,.1,.2);
  /* cabs: sloped rounded faces */
  for(const e of[-1,1]){const xf=y=>y<2.2?.55:.55-(y-2.2)*.22;
    RC.nose(R_,e*X,e,hw,range(y0-.15,2.12,8),xf);RC.nose(W_,e*X,e,hw,range(2.12,2.3,2),xf);RC.nose(W_,e*X,e,hw,range(3.15,cant,3),xf);
    /* windscreen band: corner posts and two panes */
    for(const d of[-1,1]){const rows=range(2.3,3.15,4).map(y=>range(.8,1,5).map(u=>[e*(X+xf(y)*Math.pow(1-Math.pow(u,4),.5)),y,d*u*hw]));loft(W_,rows,.55);
      const x=y=>e*(X+xf(y)*.96);const a=[x(2.3),2.3],b=[x(3.15),3.15];
      pane((a[0]+b[0])/2,2.72,d*.66,.014,.87,1.12,e*Math.atan2(Math.abs(a[0]-b[0]),.85));
      tube(DK,[[a[0],2.3,d*.08],[a[0],2.3,d*1.22],[b[0],3.15,d*1.22],[b[0],3.15,d*.08],[a[0],2.3,d*.08]],.035,.2);bar(DK,[x(2.33)+e*.04,2.33,d*.5],[x(2.75)+e*.04,2.75,d*.78],.012);
      lamp('head',e*(X+.53),1.85,d*.95,.11);lamp('tail',e*(X+.535),1.85,d*.66,.075);
      tube(ST,[[e*(X+.55),1.45,d*1.15],[e*(X+.68),1.5,d*1.15],[e*(X+.68),2.0,d*1.15],[e*(X+.55),2.06,d*1.15]],.02,.8)}
    bar(W_,[e*(X+xf(2.3)),2.3,0],[e*(X+xf(3.15)),3.15,0],.07,.5);
    cyl(ST,e*(X+.3),3.55,0,.17,.14,'x',.8);lamp('head',e*(X+.39),3.55,0,.12);
    sign('30265',e*(X+.556),1.78,0,.8,.2,{bg:W_,ry:e*Math.PI/2,px:256});
    RC.buffers(e*(X+.55),e,{beam:R_});
    /* cattle guard */
    for(let z=-1.3;z<=1.31;z+=.26)bar(DK,[e*(X+.45),1.0,z],[e*(X+.8),.22,z*.95],.035);bar(DK,[e*(X+.8),.22,-1.25],[e*(X+.8),.22,1.25],.05);bar(DK,[e*(X+.6),.65,-1.28],[e*(X+.6),.65,1.28],.03)}
  /* roof: hoods, pantographs, insulators, bus bar */
  RC.roof(-X,X,hw,cant,top,'#aab0ba','#c9ccc0');
  for(const x of[-3.4,0,3.4]){box('#9aa1ad',x,top+.02,0,2.4,.14,1.7,.07,.4);for(let i=-4;i<=4;i++)box('#737a86',x+i*.22,top+.095,0,.07,.02,1.3,.006,.3)}
  for(let x=-5.2;x<=5.2;x+=1.3){cyl('#b5473a',x,top+.16,-.55,.06,.16,'y',.6);for(const y of[.1,.16,.22])cyl('#b5473a',x,top+y,-.55,.085,.018,'y',.6)}
  tube(ST,[[-7,top+.3,-.55],[7,top+.3,-.55]],.022,.9);
  G=ROOFG;Parts=on('Pantograph ▲','Pantograph ▼');RC.pantograph(-6.7,top-.03,1);G=ROOFG;RC.pantograph(6.7,top-.03,-1);
  for(const x of[-6.7,6.7]){G=ROOFG}
  /* cabs inside */
  G=INNER;box('#55525c',0,fl-.04,0,2*X-.1,.07,2.9,.01,.15);
  for(const e of[-1,1]){const x=e*(X-.15);
    shell('#6e8a7a',[[x-.3,fl],[x+.25,fl],[x+.25,2.25,.1],[x-.05,2.35,.1],[x-.3,2.2]],2.6,{bev:.05,gl:.25});
    for(const z of[-.75,-.45,.45,.75]){cyl('#f4f6f8',x-e*.12,2.36,z,.09,.02,'y',.5);bar('#e8453c',[x-e*.12,2.38,z],[x-e*.16,2.38,z+.05],.006)}
    for(let i=-3;i<=3;i++)box(i%2?'#f2c230':'#c8201c',x-e*.28,2.12,i*.13,.03,.05,.05,.008,.5);
    cyl(DK,x-e*.3,2.3,-.9*e,.14,.04,'y',.3);bar(ST,[x-e*.3,2.3,-.9*e],[x-e*.4,2.45,-.9*e],.018,.9);
    for(const z of[-.65,.65]){const sx=x-e*.85;cyl(ST,sx,fl+.25,z,.06,.5,'y',.8);box('#2f4f8a',sx,fl+.55,z,.45,.1,.48,.04,.2);box('#2f4f8a',sx-e*.24,fl+.95,z,.1,.7,.48,.04,.2)}
    /* cab back wall with a doorway */
    for(const d of[-1,1])box('#c9ccc0',e*(X-1.55),2.45,d*.95,.08,2.0,1.05,.015,.15);box('#c9ccc0',e*(X-1.55),3.33,0,.08,.26,.9,.015,.15);
    cyl('#c8201c',e*(X-1.65),2.0,1.25,.09,.5,'y',.6)}
  /* machine room: transformer, converter cubicles, blowers, pipes, side corridor */
  box('#6b7480',0,2.05,-.35,1.9,1.15,1.5,.1,.4);for(let i=-4;i<=4;i++)box('#565e69',i*.2,2.05,.42,.07,.95,.04,.01,.3);for(const x of[-.6,0,.6])for(const y of[2.68,2.76])cyl('#b5473a',x,y,-.35,.09,.035,'y',.6);
  for(const e of[-1,1]){for(const x of[2.0,3.1,4.2]){box('#d9d3bf',e*x,2.35,-.6,1.0,1.75,1.1,.05,.3);box('#8d939d',e*x,2.5,-.03,.8,1.1,.02,.006,.4);for(const y of[2.15,2.5,2.85])box(DK,e*x,y,-.012,.6,.05,.008,.002,.2);box('#c8201c',e*x-.3,3.0,-.01,.1,.07,.012,.003,.6);box(GRN,e*x-.14,3.0,-.01,.1,.07,.012,.003,.6)}
    for(const x of[5.6,6.7]){cyl('#3f5f9a',e*x,2.1,-.5,.45,.9,'z',.5);cyl(DK,e*x,2.1,-.02,.3,.06,'z',.2);for(let i=0;i<6;i++){const a=i*Math.PI/3;bar(ST,[e*x,2.1,.03],[e*x+Math.cos(a)*.28,2.1+Math.sin(a)*.28,.03],.02,.8)}cyl('#8d939d',e*x,2.75,-.5,.25,.5,'y',.5);box('#34323c',e*x,1.6,-.5,.8,.22,.9,.03,.2)}}
  for(const z of[-1.3,-1.18])tube('#c8362e',[[-7.6,3.1,z],[0,3.18,z],[7.6,3.1,z]],.03,.4);bar(ST,[-7.6,2.45,.55],[7.6,2.45,.55],.022,.9);for(let x=-7.5;x<=7.6;x+=1.5)bar(ST,[x,fl,.55],[x,2.45,.55],.018,.9);
  rider(X-1.0,2.05,.65,{look:3,s:.75});rider(-X+1.0,2.05,-.65,{look:1,s:.75,h:-Math.PI/2});rider(2.6,fl,1.0,{look:0,sit:0,s:1,h:Math.PI/2});
}
VEH['Electric engine']={build,len:21,wid:4,floor:-.27,start:'Full',views:{
 'Full':{t:[0,2.1,0],y:.66,p:.2,w:22},'Side':{t:[0,2.2,0],y:0,p:.03,w:22.5},'Front':{t:[9.8,2.3,0],y:Math.PI/2,p:.08,w:5},'Cab':{t:[8.8,2.4,1],y:.8,p:.12,w:5},'Bogie':{t:[5.6,.7,0],y:.3,p:.12,w:6},'Roof':{t:[-6.7,4.2,0],y:.5,p:.4,w:5},
 'Cutaway':{t:[0,2.3,0],y:0,p:.4,w:22,cut:1},'Machines':{t:[3.5,2.2,0],y:.3,p:.45,w:7,cut:1},'Inside':{inside:[-6.6,2.9,1.0],look:Math.PI/2+.14,range:[-7.4,7.4]}}};
})();

(()=>{ VEH['Electric scooter']={build(){SCOOT({c:'#eef0f4',ev:1,accent:'#1f8a4f',rim:'#1f8a4f',who:1,num:'TS 09 EV 2030'})},len:2,wid:.9,start:'Full',views:SCOOTV}; })();

/* Electric passenger auto: same size as the petrol auto, battery pack at the back */
(()=>{
const build=()=>B_auto({wheel:'alloy',tread:'rib',rim:'#dfe6ee',color:'#2f9e58',upper:'#f4f6f8',stripe:'#f4f6f8',rx:-1.0,hx:-1.32,ev:1,seat:'#2f4a6b',num:'TS 09 EV 2040',rear:({Y,K,GR,ST,SEAT,rx,UP,power,rearWheels,hood,tailLamps,archPts})=>{
  G=BODY;box('#3a3944',-.82,.54,0,.5,.3,1.08,.03);box(SEAT,-.8,.74,0,.48,.13,1.08,.055,.25);const bk=box(SEAT,-1.04,1.07,0,.11,.52,1.08,.05,.25);bk.rotation.z=.08;
  for(let z=-.36;z<=.37;z+=.36){box('#24395a',-.8,.808,z,.46,.01,.012,.003,.2);box('#24395a',-.983,1.07,z,.012,.48,.012,.003,.2)}
  for(const d of[-1,1]){G=d>0?NEAR:FAR;shell(Y,[[-1.33,.34,.1],...archPts(.27),[-.62,.33],[-.42,.34],[-.42,.56,.05],[-.6,.72,.12],[-.92,.86,.1],[-1.08,.98,.08],[-1.3,1.0,.12]],.06,{bev:.022,z:d*.62});
    tube(GR,[[-1.3,.62,d*.66],[-.9,.64,d*.66],[-.6,.55,d*.66],[-.44,.46,d*.66]],.022,.6);tube(ST,[[-.62,.74,d*.63],[-.9,.99,d*.63],[-1.02,1.05,d*.63]],.016,.9);
    sign('⚡ ELECTRIC',-.92,.75,d*.657,.44,.09,{bg:'#f4f6f8',fg:'#1f7a42',ry:d>0?0:Math.PI,px:256})}
  G=BODY;box(Y,-1.3,.9,0,.08,.2,1.24,.03);box(K,-1.17,.99,0,.24,.03,1.14,.01);box('#8a5a34',-1.17,1.08,-.26,.2,.14,.34,.04,.3);box('#19181f',-1.0,.4,0,.62,.03,.8,.008,0);
  power(-1.17);
  on('Battery lid ▲','Battery lid ▼');part(-1.34,.8,0,{rz:-1.25},()=>{box(Y,-1.345,.57,0,.05,.46,.86,.02);box(ST,-1.378,.74,0,.012,.025,.14,.004,1);sign('100% ELECTRIC',-1.374,.6,0,.56,.09,{bg:'#f4f6f8',fg:'#1f7a42',ry:-Math.PI/2,px:256})});
  on('Charge flap ▲','Charge flap ▼');G=NEAR;cyl('#111',-1.2,.6,.655,.055,.02,'z',.2);for(const x of[-1.22,-1.18])cyl(ST,x,.6,.667,.01,.01,'z',1);part(-1.2,.68,.668,{rx:-1.9},()=>{box(UP,-1.2,.605,.672,.15,.15,.014,.005,.6)});
  G=BODY;tailLamps(-1.33,.66);box(K,-1.36,.36,0,.09,.09,1.3,.03);numberPlate('TS 09 EV 2040',-1.41,.36,0,-Math.PI/2,0);
  rearWheels();
  G=ROOFG;hood(-1.3,.93,'#f4f6f8');box('#f4f6f8',-1.31,1.12,0,.035,.26,1.28,.012);for(const d of[-.47,.47])box('#f4f6f8',-1.31,1.36,d,.035,.24,.34,.012);box('#f4f6f8',-1.31,1.52,0,.035,.1,1.28,.012);pane(-1.31,1.36,0,.008,.24,.6);
  for(const d of[-1,1]){shell('#f4f6f8',[[-1.32,.98],[-1.08,.98],[-.98,1.2,.1],[-.93,1.46],[-1.32,1.46]],.035,{bev:.012,z:d*.64,gl:.2});cyl('#5a5866',-.3,1.41,d*.64,.035,.9,'x',.2)}
  G=INNER;driver(.24,.74,0,{look:1,s:.62},.61,1.05,.34);rider(-.8,.8,.26,{look:2,s:.62});rider(-.8,.8,-.26,{look:0,s:.62});G=BODY}});
VEH['Electric auto']={build,len:2.9,wid:1.7,start:'Full',views:B_autoViews({len:2.8,rx:-1.0,extra:{'Battery':{t:[-1.15,.6,0],y:-Math.PI/2+.5,p:.35,w:1.5},'Seats':{t:[-.4,.9,0],y:.1,p:.45,w:2.2,cut:1},'Inside':{inside:[-.62,1.36,0],look:Math.PI/2}}})};})();

/* Express AC coach (LHB 2-tier): 23.5 long, 3.24 wide, sealed windows with curtains, curtained berths */
(()=>{
const RD='#b3242c',GR='#c9ced6',DK=RC.DK,ST=RC.ST,CR='#efe7d2',hw=1.62,fl=1.31,y0=1.1,cant=3.45,top=4.02,X=11.55,BAY=2.05,B0=-8.2,DW=.86,DXc=10.55;
const bays=range(B0,B0+8*BAY,8).slice(0,8);
function lbogie(cx){G=BODY;for(const ax of[-1.28,1.28]){const x=cx+ax;cyl('#555a66',x,.457,0,.075,2.2,'z',.6);
    for(const d of[-1,1]){railWheel(x,d*.86);box('#3a3944',x,.457,d*1.09,.3,.28,.16,.08,.3);cyl(ST,x,.457,d*1.19,.09,.04,'z',.8);
      for(const e of[-.2,.2])helix(x+e,.47,.74,d*1.09,.065,4,.02);const t=new T.TorusGeometry(.3,.05,6,24);M_(t,'#9aa0ab',.7,x,.457,d*.45)}}
  for(const d of[-1,1]){const z=d*1.09;shell('#2f2e38',[[cx-1.9,.72],[cx-.85,.72,.1],[cx-.55,.52,.12],[cx+.55,.52,.12],[cx+.85,.72,.1],[cx+1.9,.72],[cx+1.9,.92],[cx-1.9,.92]],.14,{bev:.025,z,gl:.3});
    cyl(DK,cx,.82,d*1.2,.24,.3,'y',.2);for(const y of[.72,.82,.92])cyl('#4a4852',cx,y,d*1.2,.25,.03,'y',.3);bar(ST,[cx-.7,.66,d*1.22],[cx-.1,1.0,d*1.18],.03,.7)}
  box('#34323c',cx,.9,0,.7,.18,2.3,.05,.3)}
function build(){
  RC.track(31);lbogie(-7.45);lbogie(7.45);
  const DOORS=on('Doors ▲','Doors ▼'),CUR=on('Curtains close','Curtains open');
  const holes=[];for(const a of bays)holes.push([a+.18,2.12,a+BAY-.18,2.78,.14]);holes.push([-9.75,2.25,-9.2,2.72,.1],[9.2,2.25,9.75,2.72,.1]);
  const doors=[-DXc,DXc].map(x=>[x-DW/2,x+DW/2,3.25]);
  for(const d of[-1,1]){
    RC.wall(d,{x0:-X,x1:X,y0,cant,hw,col:RD,fl,holes,doors,bands:[[1.96,2.94,GR]],inner:CR,trim:'#8a909b'});
    for(const x of[-DXc,DXc]){G=d>0?NEAR:FAR;const e=x<0?1:-1,hx=x-e*DW/2,z=d*(hw-.07);Parts=DOORS;part(hx,fl,z,{ry:d*e*1.7},()=>{sheet(RD,x-DW/2+.01,x+DW/2-.01,fl+.02,3.23,[[x-.2,2.2,x+.2,2.85,.18]],z,.05,.5);pane(x,2.52,z,.38,.63,.008);for(const s of[-1,1]){ring('#8a909b',x-.2,2.2,x+.2,2.85,.18,.035,z+s*.03,.012,.8);box(ST,x+e*.29,2.0,z+s*.045,.12,.035,.035,.012,1)}});
      G=d>0?NEAR:FAR;for(const k of[-1,1]){const hx2=x+k*(DW/2+.12);tube('#f2c230',[[hx2,1.45,d*(hw+.02)],[hx2,1.5,d*(hw+.1)],[hx2,2.7,d*(hw+.1)],[hx2,2.75,d*(hw+.02)]],.022,.8)}
      for(const[y,w]of[[.98,.82],[.66,.72]]){box(DK,x,y,d*(hw-.04),w,.045,.26,.008,.2);for(const k of[-1,1])bar(DK,[x+k*w/2,y,d*(hw-.14)],[x+k*.36,y0+.05,d*(hw-.2)],.016)}}
    G=d>0?NEAR:FAR;const ry=d>0?0:Math.PI;
    sign('AC 2 TIER SLEEPER  ·  वातानुकूलित',-3,1.62,d*(hw+.012),3.6,.24,{bg:RD,fg:'#fff',ry});sign('HYDERABAD ⇄ NEW DELHI  ·  TELANGANA EXPRESS',1.5,3.14,d*(hw+.012),4.6,.2,{bg:'#ffd21f',ry});
    for(const x of[-9.5,9.5])sign('A1',x,1.85,d*(hw+.012),.5,.3,{bg:'#ffd21f',ry,px:256});sign('SCR 18204 / A',6,1.55,d*(hw+.012),1.8,.2,{bg:RD,fg:'#fff',ry});
    G=BODY;for(const[x,w,h]of[[-3.2,2.2,.55],[-.4,2.6,.62],[2.8,2.0,.5]]){box('#4a4854',x,.72,d*.95,w,h,.75,.1,.3);for(let i=0;i<4;i++)box(ST,x-w*.3+i*w*.2,.72,d*1.332,.04,h*.6,.012,.004,.6)}
    cyl('#566078',5.0,.76,d*.85,.26,1.3,'x',.6);
  }
  G=BODY;box('#34323c',0,y0-.08,0,2*X-.1,.18,2.9,.04,.2);
  for(const e of[-1,1]){RC.end(e*(X-.03),hw,y0,cant,top,RD,[.55,fl+.02,3.3]);RC.gangway(e*X,e,fl);RC.buffers(e*X,e,{col:'#c8362e'});lamp('tail',e*(X+.04),2.4,-1.3*e,.09);G=BODY;for(const z of[.95,1.3])bar(ST,[e*(X+.05),1.35,z*e],[e*(X+.05),3.6,z*e],.02,.8);for(let y=1.55;y<3.6;y+=.3)bar(ST,[e*(X+.05),y,.95*e],[e*(X+.05),y,1.3*e],.016,.8)}
  RC.roof(-X,X,hw,cant,top,'#9aa0ab',CR);G=ROOFG;for(const x of[-10.2,10.2]){box('#858c98',x,top,0,1.9,.2,2.0,.09,.5);for(const k of[-.5,.5])cyl('#565e69',x+k,top+.11,0,.34,.02,'y',.3)}for(let x=-7.6;x<8;x+=2.2)box('#8d93a0',x,top+.005,0,.8,.05,.7,.02,.5);
  /* interior */
  G=INNER;box('#6f7b8c',0,fl-.04,0,2*X-.1,.07,3.08,.01,.1);box('#a33a44',0,fl+.001,.66,2*9.2,.006,.56,.002,.1);
  const BL_='#2f62a8',curt=['#7a2f52','#8a3a5e'];
  for(let i=0;i<=8;i++){const x=B0+i*BAY;box(CR,x,2.35,-.6,.05,2.08,1.86,.012,.15);box('#8a5a34',x,2.35,.345,.07,2.08,.05,.012,.2);box(CR,x,2.35,1.53,.05,2.08,.08,.01,.15);
    for(const s of[-1,1]){if((i===0&&s<0)||(i===8&&s>0))continue;const bx=x+s*.34;
      for(const[y,w]of[[fl+.4,.6],[2.72,.6]]){box(BL_,bx,y,-.55,w,.13,1.86,.05,.25);box('#d9d3bf',bx+s*.3,y+.06,-.55,.02,.08,1.84,.006,.3);box('#f8f6ff',bx,y+.12,-1.3,.42,.1,.34,.045,.3);box('#e8e2d0',bx,y+.09,.14,.4,.05,.36,.02,.2)}
      box(DK,bx,fl+.3,-.55,.58,.05,1.84,.01,.2);for(const z of[-1.35,.26])bar(ST,[bx+s*.22,fl,z],[bx+s*.22,fl+.3,z],.022,.8);
      for(const z of[.28,-1.4])bar(ST,[bx+s*.27,2.75,z],[bx+s*.27,3.45,z],.012,.9);box('#fff7d8',x+s*.03,3.1,-1.2,.02,.07,.16,.006,1);box('#fff7d8',x+s*.03,2.35,-1.2,.02,.07,.16,.006,1)}
    for(const e of[-.14,.14])bar(ST,[x+e,1.5,.42],[x+e,2.75,.42],.016,1);for(let y=1.7;y<2.75;y+=.3)bar(ST,[x-.14,y,.42],[x+.14,y,.42],.015,1)}
  bays.forEach((a,i)=>{const m=a+BAY/2;
    /* side berths along the aisle, lower and upper */
    for(const y of[fl+.4,2.72]){box(BL_,m,y,1.16,BAY-.12,.13,.62,.05,.25);box('#f8f6ff',a+.3,y+.12,1.16,.34,.1,.44,.045,.3)}box(DK,m,fl+.31,1.16,BAY-.12,.05,.6,.01,.2);
    box('#8a5a34',m,2.0,-1.38,.36,.035,.34,.012,.3);cyl('#2b6fd0',m-.08,2.13,-1.4,.04,.22,'y',.6);
    for(const[z,c,w]of[[-1.05,'#8a2f3a',.58],[-.35,'#2f6b4f',.48]])box(c,m-.25,fl+.14,z,w*.7,.26,w,.06,.2);
    bar(ST,[a+.05,3.3,.4],[a+BAY-.05,3.3,.4],.014,.9);bar(ST,[a+.05,3.3,.83],[a+BAY-.05,3.3,.83],.014,.9);
    box('#fffbe8',m,3.5,.62,1.2,.03,.1,.008,1);box('#d9d3bf',m,3.52,-.5,.5,.03,.5,.01,.3);
    /* aisle curtains: bunched by day, drawn with the button */
    G=INNER;for(const z of[.38,.85])for(const[from,dir]of[[a+.09,1],[a+BAY-.09,-1]]){
      if(z>.5){for(let k=0;k<3;k++)cyl(curt[(i+k)%2],from+dir*k*.07,2.34,z,.045,1.9,'y',.15);continue}
      for(let k=0;k<6;k++){const x=from+dir*k*.035;G=INNER;Parts=CUR;RC.slide(dir*k*.118,()=>{cyl(curt[k%2],x,2.34,z,.078,1.9,'y',.15)})}G=INNER}
    /* window curtains */
    for(const d of[-1,1]){G=d>0?NEAR:FAR;const z=d*(hw-.13);bar(ST,[a+.14,2.84,z],[a+BAY-.14,2.84,z],.01,.9);for(const[x0_,s]of[[a+.2,1],[a+BAY-.2,-1]])for(let k=0;k<3;k++)cyl('#3f7f9a',x0_+s*k*.055,2.47,z,.035,.72,'y',.15)}G=INNER});
  /* ends: toilets, wash basins, electrical cabinet */
  for(const e of[-1,1]){for(const d of[-1,1]){box(CR,e*8.95,2.35,d*.98,.05,2.08,1.1,.008,.15);box(CR,e*9.95,2.35,d*.5,.7,2.08,.045,.008,.15);box(CR,e*9.6,2.35,d*.98,.05,2.08,.96,.008,.15);box('#b7c2cc',e*9.95,2.28,d*.473,.46,1.75,.012,.004,.5);box(ST,e*10.1,2.28,d*.46,.03,.14,.03,.008,1);
      cyl('#f4f6f8',e*9.95,fl+.24,d*1.08,.17,.42,'y',.8);cyl(ST,e*9.95,fl+.47,d*1.08,.2,.05,'y',.8);sign('TOILET',e*9.95,3.1,d*.472,.4,.11,{bg:'#1d3f86',fg:'#fff',ry:d>0?Math.PI:0,px:256})}
    box(ST,e*8.75,2.1,-1.3,.3,.1,.36,.05,.9);box('#cfe6f2',e*8.75,2.75,-1.48,.34,.52,.02,.005,1);box('#9aa0ab',e*8.8,2.2,1.25,.22,1.75,.5,.03,.4);cyl('#c8201c',e*9.3,1.7,.5,.075,.42,'y',.6)}
  for(const[i,z,l,h]of[[0,-.9,0,1],[1,-.4,2,-1],[3,-.8,4,1],[4,-.5,1,-1],[6,-.8,3,1],[7,-.5,2,-1]])rider(bays[i]+(h>0?.36:BAY-.36),fl+.47,z,{look:l,s:.82,h:h>0?Math.PI/2:-Math.PI/2});
  for(const[i,l]of[[2,1],[5,4]])rider(bays[i]+1.0,fl+.47,1.16,{look:l,s:.8,h:Math.PI/2});rider(bays[2]+.34,2.79,-.55,{look:0,s:.6,h:Math.PI/2});rider(2.0,fl,.62,{look:3,sit:0,s:1,h:-Math.PI/2});
}
const lit=()=>{build();RC.glow(-9.7,9.7,2.14,2.76,hw)};
VEH['Express AC coach']={build:lit,len:25,wid:4,floor:-.27,start:'Full',views:{
 'Full':{t:[0,2,0],y:.66,p:.2,w:24},'Side':{t:[0,2,0],y:0,p:.03,w:25},'End':{t:[11.6,2.1,0],y:Math.PI/2-.35,p:.1,w:5},'Bogie':{t:[7.45,.7,0],y:.35,p:.12,w:4.6},'Door':{t:[10.55,2.1,1.3],y:.4,p:.08,w:3.6},'Window':{t:[-3,2.45,1.6],y:.2,p:.06,w:4.6},
 'Cutaway':{t:[0,2,0],y:0,p:.45,w:24,cut:1},'Berths':{t:[-4,2.1,0],y:.4,p:.4,w:5.4,cut:1},'Inside':{inside:[-8.0,2.9,.62],look:Math.PI/2,range:[-8,8]}}};
})();

/* Family van, seven seats: 4.4 x 1.74 x 1.75, wheelbase 2.74 */
(()=>{const build=()=>B_car({wheel:'dish',color:'#8a1f3d',L:4.4,W:1.74,r:.32,ar:.39,fx:1.45,rx:-1.29,num:'TS 09 FV 2468',grille:'slats',rails:[-1.6,-.1],tallTail:1,dy:.14,tumble:.15,looks:[0,2],
 top:[[-2.2,1.12],[-2.13,1.5],[-1.98,1.69],[-1.5,1.76],[-.3,1.77],[.4,1.69],[.75,1.54],[1.15,1.28],[1.42,1.11],[1.75,1.02],[2.02,.91],[2.2,.74]],
 belt:[[-2.2,1.1],[-1.7,1.14],[-.6,1.07],[.8,1.06],[1.42,1.06],[1.75,.96],[2.02,.85],[2.2,.69]],
 floor:[[-2.2,.5],[-1.95,.38],[-1.6,.32],[1.65,.32],[2.0,.35],[2.2,.43]],
 DF0:1.22,DF1:.14,DR1:-.88,COWL:1.42,HATCH:-1.92,ws:[.66,1.4],rw:[-2.16,-1.94],gx:[-1.9,1.2],fsx:.45,rsx:-.45,third:-1.36,aerial:-1.2,engY:.72});
VEH['Family van']={build,len:4.7,wid:2.1,start:'Full',views:B_carViews(4.4,1.77,1.45,{'Third row':{t:[-1.2,.9,0],y:.2,p:.7,w:2.5,cut:1},'Inside':{inside:[-.2,1.45,-.05],look:Math.PI/2+.1}})};})();

/* River ferry: 21 long, 6.4 wide, two passenger decks, wheelhouse, boarding ramp */
(()=>{
const W_='#eef0f4',B_='#1f4f9a',R_='#c8362e',DK=RB.DK,ST=RB.ST;
const beam=smooth([[-10,2.7],[-8,3.1],[0,3.2],[5,3.0],[8,2.0],[10,.7],[11,.02]]),sheer=smooth([[-10,1.3],[0,1.25],[7,1.4],[11,2.1]]),keel=smooth([[-10,-.2],[-8,-.7],[6,-.7],[9,-.3],[11,1.0]]);
function rail(x0,x1,y,z,gap){for(let x=x0;x<=x1+.01;x+=(x1-x0)/Math.round((x1-x0)/1.1)){if(gap&&x>gap[0]&&x<gap[1])continue;bar(ST,[x,y,z],[x,y+1.0,z],.028,.8)}
  for(const h of[.5,1.0]){const seg=gap?[[x0,gap[0]],[gap[1],x1]]:[[x0,x1]];for(const[a,b]of seg)bar(ST,[a,y+h,z],[b,y+h,z],h>.7?.04:.022,.8)}}
function deckPlan(c,x0,x1,y,t,hwf){const xs=range(x0,x1,40);loft(c,xs.map(x=>range(-1,1,8).map(u=>[x,y,u*hwf(x)])),.2)}
function build(){
  WT_.sea(34);
  const xs=range(-10,11,80);
  WT_.hull(B_,xs,{beam,sheer,keel,flare:.28,band:[.68,.82],bandC:W_});
  G=BODY;loft(B_,range(0,1,6).map(u=>range(-1,1,16).map(v=>[-10,keel(-10)+(sheer(-10)-keel(-10))*u,v*beam(-10)*Math.pow(u,.28)])),.5);
  const DY=1.22,UY=3.75;
  G=INNER;deckPlan('#b98350',-9.95,10.4,DY,0,x=>Math.max(0,beam(x)-.08));for(let z=-2.6;z<=2.7;z+=.4)box('#9a6a38',-1.6,DY+.006,z,16.4,.006,.02,.001,.1);
  /* tyre fenders */
  G=BODY;for(const d of[-1,1])for(let x=-8;x<=6;x+=2.8){const t=new T.TorusGeometry(.34,.13,8,20);M_(t,'#1c1b22',.15,x,.55,d*(beam(x)+.08));bar('#d9c29a',[x,.9,d*(beam(x)+.08)],[x,sheer(x)+.04,d*beam(x)],.02,.2)}
  /* rails on the main deck with the boarding gap on the left */
  for(const d of[-1,1]){G=d>0?NEAR:FAR;rail(-9.8,6.6,1.27,d*2.98,d<0?[-.4,1.4]:null);
    for(let x=6.6;x<9.6;x+=.75){const z=d*(beam(x)-.12),z2=d*(beam(x+.75)-.12),y=sheer(x),y2=sheer(x+.75);bar(ST,[x,y,z],[x,y+.95,z],.028,.8);bar(ST,[x,y+.95,z],[x+.75,y2+.95,z2],.04,.8)}
    /* upper deck posts */
    for(let x=-8.6;x<=5.1;x+=2.28)bar(W_,[x,DY,d*2.72],[x,UY,d*2.72],.07,.5);}
  /* engine room casing aft and wheel gear */
  G=INNER;box(W_,-8.3,2.2,0,1.9,1.95,2.2,.12,.4);for(const s of[-1,1]){for(const x of[-8.75,-8.0])box(DK,x,2.6,s*1.11,.5,.42,.02,.01,.2);box(R_,-7.8,1.8,s*1.115,.5,.9,.02,.01,.4)}
  sign('ENGINE ROOM · NO ENTRY',-7.34,2.4,0,1.8,.22,{bg:'#ffd21f',ry:Math.PI/2});
  /* benches */
  const bench=(x,y,z,w)=>{box('#2f62a8',x,y+.45,z,.46,.09,w,.035,.3);box('#2f62a8',x-.23,y+.83,z,.07,.6,w,.025,.3);for(const e of[-w/2+.15,w/2-.15])box(ST,x,y+.22,z+e,.3,.42,.05,.008,.6);for(let k=-w/2+.55;k<w/2-.2;k+=.55)box('#24508c',x,y+.497,z+k,.44,.006,.015,.002,.2)};
  let n=0;for(let x=-5.8;x<=4.4;x+=1.28)for(const d of[-1,1]){if(d<0&&x>-.9&&x<1.7)continue;bench(x,DY,d*1.45,2.2);for(const k of[-.6,.55]){if((n*7+3)%5<3)rider(x+.02,DY+.5,d*1.45+k,{look:n%5,s:.82});n++}}
  for(const x of[2.0,-3.2])for(const d of[-1,1]){const t=new T.TorusGeometry(.34,.09,10,28);G=INNER;M_(t,'#f07c1c',.5,x,2.3,d*2.66)}
  /* stairs to the upper deck */
  for(let i=0;i<10;i++){box('#8d93a0',4.7+i*.24,UY-.28-i*.25,2.15,.3,.06,1.0,.01,.6)}for(const z of[1.62,2.68]){bar(ST,[4.6,UY-.1,z],[6.95,DY+.05,z],.05,.8);bar(ST,[4.6,UY+.85,z],[6.95,DY+1.0,z],.03,.8);for(const[a,b]of[[4.6,UY-.1],[5.8,2.4],[6.95,DY+.05]])bar(ST,[a,b,z],[a,b+.95,z],.022,.8)}
  /* upper deck */
  G=ROOFG;box(W_,-2.0,UY-.08,0,13.6,.16,5.9,.05,.4);for(const d of[-1,1]){box(R_,-2.0,UY-.08,d*2.96,13.6,.17,.02,.004,.4);rail(-8.75,4.5,UY,d*2.85);
    sign('STICKMAN FERRY SERVICE · BHADRACHALAM',-2,UY-.32,d*2.97,7.4,.3,{bg:W_,fg:B_,ry:d>0?0:Math.PI})}
  for(const z of[-2.85,-1.4,0,1.4])bar(ST,[-8.75,UY,z],[-8.75,UY+1.0,z],.028,.8);bar(ST,[-8.75,UY+1,-2.85],[-8.75,UY+1,2.85],.04,.8);
  /* canopy on posts, funnel and life rafts */
  for(const d of[-1,1])for(let x=-7.4;x<=.6;x+=2.65)bar(ST,[x,UY,d*2.55],[x,UY+2.25,d*2.55],.045,.8);
  loft(W_,range(-7.8,1.0,12).map(x=>range(-1,1,12).map(u=>[x,UY+2.27+.32*(1-u*u),u*2.75])),.4);for(const d of[-1,1])box(R_,-3.4,UY+2.25,d*2.75,8.8,.14,.04,.008,.4);
  for(const x of[-6.2,-4.2,-2.2,-.2])for(const d of[-1,1]){bench(x,UY,d*1.35,1.9);if((x*3+d)%2!==0)rider(x+.02,UY+.5,d*1.6,{look:Math.abs(Math.round(x+d))%5,s:.82})}
  cyl(R_,-8.0,UY+1.1,0,.46,2.2,'y',.5);cyl(DK,-8.0,UY+2.3,0,.48,.25,'y',.3);cyl(W_,-8.0,UY+1.5,0,.475,.28,'y',.5);
  for(const d of[-1,1])for(const x of[-7.6,.2]){cyl('#f07c1c',x,UY+.42,d*2.35,.3,1.1,'x',.5);for(const e of[-.3,.3]){const t=new T.TorusGeometry(.31,.025,6,20);t.rotateY(Math.PI/2);M_(t,W_,.4,x+e,UY+.42,d*2.35)}}
  /* wheelhouse */
  for(const d of[-1,1]){G=d>0?NEAR:FAR;sheet(W_,2.2,4.5,UY,UY+2.2,[[2.35,UY+.95,3.0,UY+1.85,.1],[3.3,UY+.95,4.3,UY+1.85,.1]],d*1.35,.07,.5);for(const[a,b]of[[2.35,3.0],[3.3,4.3]]){ring(DK,a,UY+.95,b,UY+1.85,.1,.03,d*1.39,.02,.3);pane((a+b)/2,UY+1.4,d*1.33,b-a-.02,.88,.008)}}
  G=BODY;for(const[x,dir]of[[4.5,1],[2.2,-1]]){box(W_,x,UY+.47,0,.07,.95,2.76,.012,.5);box(W_,x,UY+2.03,0,.07,.36,2.76,.012,.5);for(const z of[-1.34,-.45,.45,1.34])box(W_,x,UY+1.4,z,.09,.92,.09,.012,.5);for(const z of[-.9,0,.9])pane(x,UY+1.4,z,.008,.9,.8)}
  G=ROOFG;box(R_,3.35,UY+2.27,0,2.75,.14,3.05,.06,.4);bar(ST,[2.8,UY+2.3,0],[2.8,UY+3.9,0],.045,.8);bar(ST,[2.8,UY+3.4,-.7],[2.8,UY+3.4,.7],.03,.8);lamp('head',2.8,UY+3.96,0,.09);lamp('red',2.8,UY+3.4,-.75,.07);lamp('ind',2.8,UY+3.4,.75,.07);
  const f=loft('#ff9933',[range(0,1,8).map(t=>[2.78-t*.9,UY+3.0-t*.02,Math.sin(t*6)*.07]),range(0,1,8).map(t=>[2.78-t*.9,UY+2.78,Math.sin(t*6)*.07])],.2);loft('#f4f6f8',[range(0,1,8).map(t=>[2.78-t*.9,UY+2.78,Math.sin(t*6)*.07]),range(0,1,8).map(t=>[2.78-t*.9,UY+2.58,Math.sin(t*6)*.07])],.2);loft('#138808',[range(0,1,8).map(t=>[2.78-t*.9,UY+2.58,Math.sin(t*6)*.07]),range(0,1,8).map(t=>[2.78-t*.9,UY+2.38+t*.02,Math.sin(t*6)*.07])],.2);
  lamp('head',4.62,UY+2.27,0,.14);
  G=INNER;shell(DK,[[3.95,UY],[4.4,UY],[4.4,UY+.9,.12],[4.05,UY+1.0,.1],[3.9,UY+.85]],2.2,{bev:.06,gl:.3});const wh=new T.TorusGeometry(.34,.035,10,32);wh.rotateY(Math.PI/2);M_(wh,'#8a5a34',.4,3.75,UY+1.0,0);for(let i=0;i<8;i++){const a=i*Math.PI/4;bar('#8a5a34',[3.75,UY+1.0,0],[3.75,UY+1.0+Math.sin(a)*.44,Math.cos(a)*.44],.024,.3)}bar(DK,[3.75,UY+1,0],[3.98,UY+.7,0],.05,.3);
  rider(3.3,UY,0,{look:3,sit:0,s:1,h:Math.PI/2});
  /* boarding ramp: stands up while sailing, button lowers it */
  G=FAR;Parts=on('Ramp ▼ lower','Ramp ▲ raise');part(.5,1.3,-3.12,{rx:-1.83},()=>{box('#8d93a0',.5,2.4,-3.14,1.7,2.2,.09,.02,.5);for(let y=1.55;y<3.4;y+=.3)box('#f4c51c',.5,y,-3.2,1.6,.05,.03,.005,.4);for(const x of[-.3,1.3])bar(ST,[x,1.35,-3.22],[x,3.5,-3.22],.04,.8)});
  G=BODY;for(const x of[-.35,1.35])bar(DK,[x,DY,-3.05],[x,DY+.35,-3.05],.07,.3);
  /* bow: anchor, bollards, name */
  for(const d of[-1,1]){cyl(DK,8.0,sheer(8)-.05+.18,d*1.2,.12,.36,'y',.4);cyl(DK,-9.3,1.45,d*2.2,.12,.36,'y',.4)}
  cyl(DK,9.3,DY+.28,0,.22,.7,'z',.4);tube('#d9c29a',[[9.3,DY+.4,0],[10.0,1.7,.1],[10.75,2.02,0]],.04,.2);
  for(const d of[-1,1])sign('GODAVARI QUEEN',6.0,.75,d*(beam(6)*.93+.06),2.6,.34,{bg:B_,fg:'#fff',ry:d>0?.04:Math.PI-.04});
  G=INNER;rider(-.2,DY,.4,{look:2,sit:0,s:1,h:-Math.PI/2});rider(7.6,DY,-.5,{look:0,sit:0,s:1,h:Math.PI/2});rider(-7.6,UY,1.6,{look:1,sit:0,s:1,h:0});
}
VEH['Ferry']={build,len:22,wid:7,floor:-1,start:'Full',views:{
 'Full':{t:[0,2.6,0],y:.62,p:.24,w:23},'Side':{t:[0,2.8,0],y:0,p:.05,w:23},'Ramp side':{t:[0,2.6,0],y:2.7,p:.2,w:20},'Front':{t:[6,3,0],y:Math.PI/2,p:.12,w:9},'Back':{t:[-7,3,0],y:-Math.PI/2+.35,p:.2,w:9},'Wheelhouse':{t:[3.4,5,0],y:.7,p:.14,w:5},
 'Lower deck':{t:[-1,2,0],y:0,p:.55,w:20,cut:1},'Inside':{inside:[-6.8,3.2,0],look:Math.PI/2,range:[-6.8,5.6]}}};
})();

(()=>{ VEH['Fruit cart']={build(){
  const{K,ST}=BK,c=CARTS.base({tw:.045,tyre:{style:'alloy',n:10,rim:'#a9743f',tread:'slick',lip:'#6a4326'}}),y=c.top;
  /* sloped trays of fruit */
  const tray=(x0,x1,z0,z1,col,r,{elong,h=2}={})=>{const w=x1-x0,d=z1-z0,mx=(x0+x1)/2,mz=(z0+z1)/2;box('#c9a066',mx,y+.01,mz,w,.02,d,.004,.12);
    for(const s of[z0,z1])box('#8a5a2c',mx,y+.06,s,w,.1,.022,.004,.15);for(const s of[x0,x1])box('#8a5a2c',s,y+.06,mz,.022,.1,d,.004,.15);
    let k=0;for(let l=0;l<h;l++){const nx=Math.floor((w-.03-l*r*2)/(r*2)),nz=Math.floor((d-.03-l*r*2)/(r*2));
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++,k++){const g=ball(col[(k*7+i)%col.length],mx+(i-(nx-1)/2)*r*2.02,y+.02+r*(elong?.75:1)+l*r*1.45,mz+(j-(nz-1)/2)*r*2.02,r*(elong?1.25:1),r*(elong?.75:1),r,.6);g.rotation.y=elong?((k*37)%10-5)*.15:0}}};
  tray(-.84,-.34,.02,.47,['#f58a1f','#ff9d2e'],.058);tray(-.3,.2,.02,.47,['#d8262f','#e8453c','#b91e2a'],.056);tray(.24,.84,.02,.47,['#f2c21f','#e8a81a'],.06,{elong:1});
  tray(-.84,-.34,-.47,-.02,['#7bb53a','#8ec94a'],.055);tray(-.3,.2,-.47,-.02,['#7a2f8f','#8f3fa5'],.027,{h:3});
  /* bananas, melons, weighing balance, price boards */
  for(let b=0;b<3;b++){const x=.33+b*.18,z=-.3;cyl('#6a7a2a',x,y+.17,z,.015,.04,'y',.2);for(let i=0;i<8;i++){const a=i*.42-1.5;tube(i%2?'#f7d22c':'#eec21e',[[x,y+.155,z],[x+Math.sin(a)*.05,y+.1,z+Math.cos(a)*.075],[x+Math.sin(a)*.065,y+.03,z+Math.cos(a)*.08]],.018,.5)}}
  for(const[x,z]of[[.4,-.11],[.66,-.13]]){ball('#2f7a3d',x,y+.1,z,.12,.105,.1,.6);for(let i=-1;i<=1;i++)tube('#8fc95a',range(-1.2,1.2,8).map(a=>[x+Math.sin(a)*.121,y+.1+Math.cos(a)*.106*Math.cos(i*.7),z+Math.cos(a)*.101*Math.sin(i*.7)]),.006,.3)}
  CARTS.canopy(['#d8262f','#f6f1e2']);
  /* hanging scale */
  bar(K,[-.55,1.98,.48],[-.55,1.62,.48],.005);bar(ST,[-.68,1.62,.48],[-.42,1.62,.48],.01);for(const x of[-.68,-.42]){for(const d of[-1,1])bar(K,[x,1.62,.48],[x+d*.06,1.42,.48],.003);cyl('#d5dce4',x,1.41,.48,.085,.018,'y',1)}cyl(K,-.42,1.438,.48,.035,.04,'y',.3);
  sign('FRESH FRUITS',0,1.83,.6,.95,.15,{bg:'#1f8a4f',fg:'#fff'});
  for(const[t,x]of[['ORANGE ₹60/kg',-.59],['APPLE ₹140/kg',-.05],['BANANA ₹40/dz',.54]]){sign(t,x,y-.055,.52,.42,.09,{bg:'#fff8d8',px:512})}
  /* hanging storage shelf under the deck with crates */
  box('#8a5a2c',0,.38,0,.66,.03,.56,.006,.15);for(const x of[-.3,.3])for(const z of[-.25,.25])bar(K,[x,.39,z],[x,.66,z],.008);
  for(const[x,col]of[[-.16,'#b98b50'],[.16,'#2b6fb0']]){box(col,x,.48,0,.28,.16,.44,.015,.15);for(const yy of[.45,.51])box('#5a4030',x,yy,.222,.26,.012,.006,.002,.1)}
  G=INNER;rider(-.45,0,-.8,{look:3,sit:0,s:.85,h:0});G=BODY;
},len:2.5,wid:1.4,start:'Full',views:CARTV({'Scale':{t:[-.55,1.55,.48],y:.2,p:.1,w:.9}})}; })();

/* Goods wagon (open BOXN type): 10.7 long, 3.2 wide, opening side doors, coal load, casnub bogies */
(()=>{
const C='#8a3b2a',C2='#6e2d20',DK=RC.DK,ST=RC.ST,hw=1.6,y0=1.27,top=3.2,H=4.9,BX=3.35;
function cbogie(cx){G=BODY;for(const ax of[-1,1]){const x=cx+ax;cyl('#555a66',x,.457,0,.075,2.1,'z',.6);
    for(const d of[-1,1]){railWheel(x,d*.86);box('#4a4852',x,.457,d*1.08,.28,.3,.2,.06,.3);cyl(ST,x,.457,d*1.2,.09,.03,'z',.8)}}
  for(const d of[-1,1]){const z=d*1.07;shell(DK,[[cx-1.3,.56],[cx-.62,.34,.1],[cx+.62,.34,.1],[cx+1.3,.56],[cx+1.3,.72],[cx+.75,.86,.1],[cx-.75,.86,.1],[cx-1.3,.72]],.14,{bev:.02,z,gl:.3});
    box('#101015',cx,.6,d*1.145,.72,.32,.012,.002,0);for(const e of[-.22,0,.22]){helix(cx+e,.45,.72,d*1.15,.07,4,.022);box(DK,cx+e,.74,d*1.15,.18,.05,.14,.008,.3)}}
  box('#34323c',cx,.66,0,.55,.22,2.4,.06,.3);cyl(DK,cx,.95,0,.22,.3,'y',.3);for(const d of[-1,1]){bar('#b8423a',[cx-1.55,.55,d*.5],[cx+1.55,.55,d*.5],.018,.3)}}
function build(){
  RC.track(17);cbogie(-BX);cbogie(BX);
  G=BODY;box(DK,0,y0-.14,0,H*2,.26,.55,.03,.2);for(const x of[-H+.1,-3.35,-1.1,1.1,3.35,H-.1])box('#34323c',x,y0-.1,0,.2,.18,3.0,.03,.2);
  for(const d of[-1,1])box('#34323c',0,y0-.02,d*1.5,H*2,.2,.14,.02,.2);box(C2,0,y0+.05,0,H*2,.05,3.1,.008,.15);
  const D=on('Side doors ▲','Side doors ▼'),doors=[[-2.55,-.55],[.55,2.55]];
  for(const d of[-1,1]){G=d>0?NEAR:FAR;const z=d*(hw-.04);
    const s=new T.Shape();s.moveTo(-H,y0+.06);for(const[a,b]of doors){s.lineTo(a,y0+.06);s.lineTo(a,2.55);s.lineTo(b,2.55);s.lineTo(b,y0+.06)}s.lineTo(H,y0+.06);s.lineTo(H,top);s.lineTo(-H,top);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false});g.translate(0,0,-.03);M_(g,C,.3,0,0,z);
    box(C2,0,top+.02,d*(hw-.02),H*2+.06,.14,.12,.03,.4);
    for(const x of[-H+.06,-3.7,-2.62,-.48,0,.48,2.62,3.7,H-.06]){box(C2,x,(y0+top)/2,d*(hw+.015),.11,top-y0,.07,.012,.3);for(let y=y0+.2;y<top;y+=.24)ball(C,x,y,d*(hw+.055),.016,.016,.01,.3)}
    for(const x of[-4.3,-3.15,-1.55,1.55,3.15,4.3])box(C2,x,2.875,d*(hw+.01),.06,.5,.035,.008,.3);
    Parts=D;for(const[a,b]of doors){const m=(a+b)/2;part(m,y0+.07,d*(hw+.02),{rx:d*2.5},()=>{box(C,m,1.93,d*(hw+.022),b-a-.02,1.2,.05,.012,.3);for(const e of[-.6,0,.6])box(C2,m+e,1.93,d*(hw+.058),.09,1.18,.025,.006,.3);box(C2,m,2.48,d*(hw+.06),b-a-.05,.08,.03,.006,.3);for(const e of[-.8,.8])box(ST,m+e,2.3,d*(hw+.085),.08,.14,.025,.006,.8)});
      for(const e of[-.75,.75])cyl(DK,m+e,y0+.07,d*(hw+.03),.045,.22,'x',.4)}
    G=d>0?NEAR:FAR;sign('BOXNHL  31052  SCR',-3.65,2.42,d*(hw+.058),1.85,.19,{bg:C,fg:'#fff',ry:d>0?0:Math.PI});sign('TARE 20.6T   CC 71T',3.65,2.42,d*(hw+.058),1.85,.16,{bg:C,fg:'#f7e27a',ry:d>0?0:Math.PI});
    for(const x of[-H+.25,H-.25]){tube('#f2c230',[[x-.14,1.3,d*(hw+.05)],[x-.14,.75,d*(hw+.05)],[x+.14,.75,d*(hw+.05)],[x+.14,1.3,d*(hw+.05)]],.018,.6)}}
  for(const e of[-1,1]){G=BODY;box(C,e*(H-.03),(y0+top)/2,0,.06,top-y0,hw*2-.1,.012,.3);box(C2,e*(H-.01),top+.02,0,.12,.14,hw*2+.04,.03,.4);for(const z of[-.8,0,.8])box(C2,e*(H+.02),(y0+top)/2,z,.06,top-y0,.11,.012,.3);for(const y of[1.85,2.55])box(C2,e*(H+.015),y,0,.05,.09,3.1,.012,.3);
    RC.buffers(e*H,e);lamp('tail',e*(H+.07),1.55,e*1.2,.07);
    for(const y of[1.6,2.0,2.4,2.8])bar(ST,[e*(H+.09),y,-1.45],[e*(H+.09),y,-1.05],.018,.8);
    /* hand brake wheel */
    const t=new T.TorusGeometry(.24,.022,8,24);t.rotateY(Math.PI/2);M_(t,'#f2c230',.5,e*(H+.2),1.75,1.1);for(let i=0;i<3;i++){const a=i*Math.PI/3;bar('#f2c230',[e*(H+.2),1.75+Math.sin(a)*.23,1.1+Math.cos(a)*.23],[e*(H+.2),1.75-Math.sin(a)*.23,1.1-Math.cos(a)*.23],.012,.5)}bar(DK,[e*H,1.75,1.1],[e*(H+.2),1.75,1.1],.03)}
  /* air brake gear */
  G=BODY;cyl('#55606c',.1,.95,.62,.2,1.3,'x',.5);cyl('#c8362e',-1.3,.95,-.6,.14,.5,'x',.5);bar(DK,[-3,.9,.3],[3,.9,.3],.03);bar('#b8423a',[-H,1.0,-.3],[H,1.0,-.3],.028,.4);
  /* coal */
  G=INNER;const rnd=i=>{const s=Math.sin(i*127.1)*43758.5;return s-Math.floor(s)};
  const heap=(x,z)=>2.55+.55*Math.max(0,1-Math.pow(z/1.5,2))+.16*Math.sin(x*1.9)+.1*Math.sin(x*4.3+z*3);
  loft('#1c1b22',range(-H+.1,H-.1,50).map(x=>range(-1.5,1.5,14).map(z=>[x,heap(x,z)+rnd(x*31+z*17)*.08,z])),.6);
  for(let i=0;i<520;i++){const x=-H+.25+rnd(i)*(2*H-.5),z=-1.38+rnd(i+.37)*2.76,g=new T.IcosahedronGeometry(.07+rnd(i+.7)*.11,0);M_(g,['#2a2933','#383744','#1c1b23'][i%3],.25,x,heap(x,z)+.02,z).rotation.set(rnd(i+1)*3,rnd(i+2)*3,0)}
  for(const d of[-1,1]){box('#1c1b22',0,1.95,d*1.44,H*2-.2,1.25,.04,.01,.1);for(let i=0;i<330;i++){const x=-H+.25+rnd(i+d*3.3)*(2*H-.5),y=y0+.14+rnd(i+d+.61)*1.3,g=new T.IcosahedronGeometry(.06+rnd(i+.2)*.08,0);M_(g,['#2a2933','#383744','#1c1b23'][i%3],.25,x,y,d*1.45).scale.z=.5}}
}
VEH['Goods wagon']={build,len:11.5,wid:4.2,floor:-.27,start:'Full',views:{
 'Full':{t:[0,1.8,0],y:.66,p:.25,w:12},'Side':{t:[0,1.8,0],y:0,p:.03,w:12},'End':{t:[4.9,2,0],y:Math.PI/2-.3,p:.15,w:5},'Bogie':{t:[3.35,.6,0],y:.3,p:.12,w:3.4},'Doors':{t:[1.5,1.6,1.6],y:.35,p:.2,w:5},'Load':{t:[0,2.8,0],y:.5,p:.85,w:11},
 'Cutaway':{t:[0,1.9,0],y:0,p:.3,w:11.5,cut:1}}};
})();

/* Goods auto: cab for the driver, open load deck with drop sides. 3.1 long, 1.48 wide */
(()=>{
const build=()=>B_auto({wheel:'steel',tread:'block',rim:'#e2b53a',color:'#1f63c4',upper:'#1f63c4',stripe:'#f4f6f8',rx:-1.3,hx:-.2,num:'TS 07 TB 9021',rear:({Y,K,ST,rx,power,rearWheels,hood,tailLamps})=>{
  /* cab back wall and doors */
  G=BODY;box(Y,-.14,.96,0,.06,.56,1.22,.02);box(Y,-.14,1.52,0,.06,.12,1.22,.02);for(const d of[-.52,.52])box(Y,-.14,1.33,d,.06,.28,.18,.02);pane(-.14,1.34,0,.01,.26,.86);ring(ST,-.43,1.21,.43,1.47,.05,.016,0,.02,.8).rotation.y=Math.PI/2;G.children.at(-1).position.x=-.175;
  for(const d of[-1,1]){G=d>0?NEAR:FAR;on('Cab doors ▲','Cab doors ▼');
    part(.62,.7,d*.63,{ry:d*1.2},()=>{const z=d*.648;sheet(Y,-.08,.63,.42,1.47,[[-.02,1.06,.57,1.41,.07]],z,.035,.55);ring(K,-.02,1.06,.57,1.41,.07,.014,d*.668,.008,.2);pane(.275,1.235,z,.59,.35,.008);box('#f4f6f8',.275,.7,d*.669,.68,.07,.006,.002,.5);box(ST,.03,.93,d*.672,.1,.025,.014,.005,1);box('#17468c',.275,.7,d*.627,.56,.42,.008,.003,.3);box(K,.2,.82,d*.618,.2,.05,.03,.012,.3)})}
  /* chassis rails, deck and headboard */
  G=BODY;for(const d of[-.32,.32])box('#24232b',-1.1,.4,d,1.9,.09,.07,.012,.3);
  const x0=-2.12,x1=-.24,m=(x0+x1)/2,L=x1-x0;box('#8b909b',m,.53,0,L,.06,1.4,.012,.4);for(let z=-.6;z<=.61;z+=.15)box('#a8adb8',m,.565,z,L-.06,.012,.05,.003,.5);
  box(Y,x1+.01,.86,0,.05,.62,1.44,.015);for(const z of[-.55,-.18,.18,.55])bar(ST,[x1+.01,1.17,z],[x1+.01,1.32,z],.016,.9);bar(ST,[x1+.01,1.32,-.55],[x1+.01,1.32,.55],.016,.9);
  for(const d of[-1,1])for(const x of[x0+.02,x1-.02])box('#17468c',x,.72,d*.71,.07,.36,.06,.012);
  on('Side flaps ▲','Side flaps ▼');for(const d of[-1,1]){G=d>0?NEAR:FAR;part(m,.57,d*.72,{rx:d*2.7},()=>{box(Y,m,.72,d*.72,L-.08,.3,.035,.012);for(let x=x0+.25;x<x1-.1;x+=.3)box('#17468c',x,.72,d*.742,.035,.25,.008,.003,.4);box('#f4f6f8',m,.85,d*.743,L-.12,.03,.006,.002,.5);sign('CITY GOODS CARRIER',m,.72,d*.75,1.1,.12,{bg:'#f4f6f8',fg:'#17468c',ry:d>0?0:Math.PI})})}
  G=BODY;on('Tailgate ▲','Tailgate ▼');part(x0,.57,0,{rz:2.7},()=>{box(Y,x0,.72,0,.04,.3,1.38,.012);for(const z of[-.4,0,.4])box('#17468c',x0-.024,.72,z,.008,.24,.04,.003,.4);sign('SOUND HORN',x0-.032,.72,0,.62,.11,{bg:'#f7bd12',ry:-Math.PI/2,px:256})});
  box(K,x0-.02,.4,0,.08,.08,1.34,.025);for(const d of[-1,1]){lamp('tail',x0-.065,.4,d*.52,.015,.06,.13);lamp('ind',x0-.065,.4,d*.36,.015,.06,.1);box('#111',x0+.3,.22,d*.6,.02,.24,.2,.006,.1)}
  numberPlate('TS 07 TB 9021',x0-.07,.4,0,-Math.PI/2,1);
  /* load on the deck */
  G=INNER;const carton=(x,y,z,w,h,d)=>{box('#c9a066',x,y,z,w,h,d,.02,.1);box('#8a6a42',x,y+h/2+.002,z,w*.16,.006,d*.98,.002,.1)};
  carton(-.55,.75,-.38,.44,.36,.5);carton(-.55,.75,.16,.44,.36,.44);carton(-.55,1.09,-.3,.38,.3,.4);carton(-1.06,.72,-.3,.4,.3,.46);
  for(const[x,z]of[[-1.6,.32],[-1.08,.36]]){cyl('#2b6fb0',x,.79,z,.18,.44,'y',.5);cyl('#1d4d80',x,1.02,z,.19,.03,'y',.5)}
  ball('#e2cfa8',-1.66,.68,-.3,.3,.13,.26);ball('#d9c29a',-1.63,.86,-.27,.24,.11,.22);
  G=BODY;rearWheels();power(-1.0);cyl(ST,-1.85,.3,.4,.035,.3,'x',1);
  G=ROOFG;hood(-.2,.93,K);G=INNER;driver(.24,.74,0,{look:3,s:.62},.61,1.05,.34);G=BODY}});
VEH['Goods auto']={build,len:3.6,wid:1.8,start:'Full',views:B_autoViews({len:3.4,cx:-.45,rx:-1.6,extra:{'Load deck':{t:[-1.2,.8,0],y:-.5,p:.65,w:2.4},'Inside':{inside:[-.04,1.46,-.36],look:Math.PI/2+.12}}})};})();

/* Light utility helicopter: 12 long, 11 m rotor, skids, opening doors, spinning rotors */
(()=>{
const C='#f4f6f8',R_='#d8262f',B_='#1f4f9a',DK=RB.DK,ST=RB.ST;
const W=smooth([[-2.3,.34],[-1.6,.7],[-.6,.9],[1.2,.92],[2.2,.82],[2.9,.55],[3.35,.04]]),
  BOT=smooth([[-2.3,1.66],[-1.6,1.0],[-.8,.7],[1.6,.68],[2.6,.8],[3.0,.98],[3.35,1.32]]),
  TOP=smooth([[-2.3,2.28],[-1.4,2.55],[-.2,2.68],[1.2,2.6],[2.0,2.4],[2.7,2.05],[3.1,1.72],[3.35,1.4]]);
function ring_(x){const w=W(x),b=BOT(x),t=TOP(x),cy=(b+t)/2,h=(t-b)/2;return range(0,Math.PI*2,128).slice(0,-1).map(a=>{const c=Math.cos(a),s=Math.sin(a);return[w*Math.sign(c)*Math.pow(Math.abs(c),.72),cy+h*Math.sign(s)*Math.pow(Math.abs(s),.8)]})}
const front=[1.15,2.1],rear=[-.35,1.05];
function pick(x,y,z){const d=z>0?'R':'L',t=TOP(x),b=BOT(x),q=(y-(t+b)/2)/((t-b)/2);let mat='paint';
  if(q<-.62)mat='red';else if(q<-.46)mat='blue';
  const win=(x0,x1,a,c)=>x>x0&&x<x1&&q>a&&q<c;
  let who=q>.78&&x<2.2?'roof':z>0?'near':'far';
  if(x>front[0]&&x<front[1]&&q>-.46&&q<.78)who='front'+d;else if(x>rear[0]&&x<rear[1]&&q>-.46&&q<.78)who='rear'+d;
  if(win(2.2,3.3,-.06,.84)&&Math.abs(z)>.045)mat='glass';
  if(win(2.48,3.18,-.62,-.22)&&Math.abs(z)>.18)mat='glass';
  if(win(front[0]+.12,front[1]-.1,-.1,.6)||win(rear[0]+.16,rear[1]-.14,-.1,.6))mat='glass';
  return[who,mat]}
function build(){
  const xs=range(-2.3,3.35,220),emit=AIR.skin(xs,ring_,pick,{paint:[C,.8],red:[R_,.8],blue:[B_,.7],glass:AIR.glass()});
  G=NEAR;emit('near');G=FAR;emit('far');G=ROOFG;emit('roof');
  const D=on('Doors ▲','Doors ▼');
  for(const[s,d]of[['R',1],['L',-1]]){G=d>0?NEAR:FAR;Parts=D;
    part(front[1],1.6,d*W(front[1]),{ry:d*1.25},()=>{emit('front'+s);const z=d*(W(1.3)+.03);box(ST,1.3,1.42,z,.14,.035,.03,.008,1)});
    G=d>0?NEAR:FAR;Parts=D;part(rear[0],1.6,d*W(rear[0]),{ry:-d*1.25},()=>{emit('rear'+s);const z=d*(W(.85)+.03);box(ST,.85,1.42,z,.14,.035,.03,.008,1)});
    G=d>0?NEAR:FAR;for(const x of[front[0],front[1],rear[0],rear[1]])tube(DK,range(-.46,.78,10).map(s_=>{const b=BOT(x),t=TOP(x),y=(t+b)/2+s_*(t-b)/2,sn=Math.pow(Math.abs(s_),1.25),c=Math.pow(Math.max(0,1-sn*sn),.36);return[x,y,d*(W(x)*c+.006)]}),.009,.2);
    sign('VT-SMN',-1.0,1.75,d*(W(-1.0)+.04),.8,.2,{bg:C,fg:B_,ry:d>0?-.08:Math.PI+.08,px:256})}
  G=BODY;ball(C,-2.29,1.97,0,.05,.31,.33,.8);
  /* tail boom, fin, stabiliser, tail rotor */
  const boom=range(-7.4,-1.9,30).map(x=>{const t=(x+7.4)/5.5,r=.13+.27*t,cy=2.28-.2*t;return range(0,Math.PI*2,20).map(a=>[x,cy+Math.sin(a)*r,Math.cos(a)*r])});loft(C,boom,.8);
  for(const x of[-6.2,-5.4]){const t=(x+7.4)/5.5,o=new T.TorusGeometry(.145+.27*t,.022,8,28);o.rotateY(Math.PI/2);M_(o,R_,.6,x,2.28-.2*t,0)}
  shell(R_,[[-7.75,2.2,.1],[-7.2,2.15,.1],[-6.9,2.35],[-7.55,3.75,.18],[-8.0,3.75,.18]],.12,{bev:.04,gl:.7});shell(R_,[[-7.65,1.45,.1],[-7.4,1.45],[-7.0,2.2],[-7.5,2.25]],.09,{bev:.03,gl:.7});
  box(C,-5.6,2.2,0,.55,.07,2.5,.03,.6);for(const d of[-1,1]){box(R_,-5.65,2.3,d*1.26,.6,.55,.05,.02,.6);lamp(d>0?'blue':'red',-5.5,2.22,d*1.31,.05)}
  cyl(ST,-7.45,2.28,.2,.09,.3,'z',.8);
  AIR.spinner(-7.45,2.28,.36,0,0,.11,()=>{for(const a of[0,Math.PI]){const b=box(DK,Math.cos(a)*.55,Math.sin(a)*.55,0,1.0,.17,.025,.008,.3);b.rotation.z=a;const c=box('#f4c51c',Math.cos(a)*.98,Math.sin(a)*.98,0,.14,.175,.03,.006,.4);c.rotation.z=a}ball(ST,0,0,.02,.1,.1,.1,.9)});
  /* engine cowling, mast and main rotor */
  G=ROOFG;loft(C,range(-2.2,.9,30).map(x=>{const k=Math.sin(Math.PI*Math.min(1,Math.max(0,(x+2.2)/3.1))),h=.55*Math.pow(k,.45),w=.56*Math.pow(k,.35),y0=TOP(x)-.1;return range(0,Math.PI,16).map(a=>[x,y0+h*Math.pow(Math.sin(a),.7),w*Math.cos(a)])}),.8);
  for(const d of[-1,1]){cyl('#2a2933',-1.25,2.95,d*.4,.15,.5,'x',.4);for(let i=0;i<4;i++)box('#2a2933',-.1-i*.12,2.95,d*.49,.06,.22,.02,.004,.2);cyl('#101015',.55,2.92,d*.3,.13,.06,'x',.1)}
  lamp('red',-1.9,2.7,0,.08);
  G=BODY;cyl(ST,.05,3.3,0,.09,.6,'y',.9);cyl(DK,.05,3.36,0,.2,.1,'y',.4);
  AIR.spinner(.05,3.62,0,-Math.PI/2,0,.55,()=>{cyl(ST,0,0,0,.17,.14,'z',.9);ball(ST,0,0,.1,.13,.13,.1,.9);for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,c=Math.cos(a),s=Math.sin(a);const g=box(DK,c*.4,s*.4,0,.55,.11,.07,.02,.3);g.rotation.z=a;const b=box('#3a3944',c*3.1,s*3.1,0,4.9,.3,.035,.014,.3);b.rotation.z=a;const t=box('#f4c51c',c*5.4,s*5.4,0,.36,.305,.04,.01,.4);t.rotation.z=a}});
  /* skids */
  for(const d of[-1,1]){tube(DK,[[-1.7,.1,d*1.15],[1.9,.1,d*1.15],[2.35,.17,d*1.15],[2.6,.38,d*1.15]],.065,.5);for(const x of[-.9,1.3]){tube(ST,[[x,.12,d*1.15],[x,.5,d*.98],[x,.76,d*.55],[x,.8,0]],.05,.8)}box(DK,1.3,.42,d*1.04,.34,.04,.2,.01,.3)}
  lamp('head',2.9,.86,0,.09);bar(DK,[3.0,2.02,0],[3.62,1.9,0],.014);bar(DK,[-.6,2.68,.3],[-1.0,3.0,.42],.012);
  /* cabin */
  G=INNER;const fy=.98;box('#55525c',.7,fy-.04,0,3.3,.07,1.5,.02,.15);
  const chair=(x,z,c='#2f4f8a',face=1)=>{box(c,x,fy+.42,z,.42,.1,.46,.045,.2);box(c,x-face*.23,fy+.85,z,.1,.8,.46,.045,.2);box(ST,x,fy+.18,z,.3,.38,.36,.01,.6);for(const e of[-.12,.12])bar('#f4c51c',[x-face*.17,fy+1.15,z+e],[x-face*.14,fy+.5,z+e*.4],.012,.4)};
  for(const d of[-1,1]){chair(1.75,d*.38);chair(.45,d*.38,'#8a2f3a',-1);chair(-.45,d*.38,'#8a2f3a')}
  shell('#2a2933',[[2.45,fy+.35],[2.8,fy+.3],[2.82,1.62,.12],[2.55,1.72,.1],[2.4,1.6]],1.15,{bev:.05,gl:.3});for(const z of[-.36,-.18,.18,.36]){cyl('#10101a',2.42,1.57,z,.065,.02,'x',.8);bar('#7ee08a',[2.405,1.57,z],[2.405,1.61,z+.03],.005)}
  for(const d of[-1,1]){tube(DK,[[2.3,fy,d*.38],[2.2,fy+.4,d*.38],[2.12,fy+.66,d*.38]],.024,.3);ball('#111',2.12,fy+.68,d*.38,.04,.05,.04,.4);bar(DK,[1.6,fy+.05,d*.12],[1.95,fy+.45,d*.14],.022,.3);for(const e of[-.12,.12])box(DK,2.55,fy+.08,d*.38+e,.04,.14,.08,.008,.2)}
  box('#c8201c',-1.05,fy+.3,.55,.22,.5,.18,.05,.5);box(C,-1.05,fy+.35,-.55,.2,.34,.3,.02,.5);box('#c8201c',-.94,fy+.35,-.55,.01,.2,.06,.002,.4);box('#c8201c',-.94,fy+.35,-.55,.01,.06,.2,.002,.4);
  rider(1.77,fy+.48,.38,{look:3,s:.72});rider(1.77,fy+.48,-.38,{look:1,s:.72});rider(-.43,fy+.48,-.38,{look:2,s:.72});
}
VEH['Helicopter']={build,len:13,wid:4,start:'Full',views:{
 'Full':{t:[-1.6,2,0],y:.7,p:.18,w:14},'Side':{t:[-2.3,2.1,0],y:0,p:.04,w:13},'Front':{t:[1,2,0],y:Math.PI/2,p:.08,w:6},'Tail':{t:[-6.4,2.4,0],y:.45,p:.15,w:4.4},'Rotor':{t:[0,3.3,0],y:.5,p:.75,w:12},'Cockpit':{t:[2,1.7,0],y:.9,p:.18,w:3.6},
 'Cutaway':{t:[.3,1.8,0],y:0,p:.3,w:6,cut:1},'Inside':{inside:[-.5,2.2,.38],look:Math.PI/2+.12}}};
})();

(()=>{ VEH['Ice cream cycle']={build(){
  const{wheel,steerGroup,spring,fender,K,ST,AL,SEATC,pod}=BK,C='#ffffff',BL='#2aa6d8',PK='#e8548a';
  const r=.31,fx=.55,hx=.12,x0=.14,x1=1.0,y0=.46,y1=.98,w=.36,bb=[-.3,.3],st=[-.45,.86],rx=-.82;G=BODY;
  /* rear half: frame, saddle, pedals, chain, rear wheel */
  const T_=(a,b,q=.019,z0=0,z1=0)=>bar('#1d5f9a',[a[0],a[1],z0],[b[0],b[1],z1],q,.8);
  T_(bb,st);T_(bb,[hx-.02,.6],.024);T_(st,[hx-.02,.74]);
  for(const d of[-1,1]){T_(bb,[rx,r],.012,d*.04,d*.065);T_([-.44,.83],[rx,r],.011,d*.025,d*.065)}
  cyl(AL,bb[0],bb[1],0,.04,.14,'z',.7);bar(ST,[st[0],st[1],0],[-.48,.93,0],.014,1);for(const d of[-1,1])spring([-.55,.91,d*.05],[-.55,.975,d*.05],.022,4,ST,.006);
  pod(SEATC,[[-.6,.995,.022,.085],[-.53,.99,.028,.09],[-.45,.985,.022,.045],[-.36,.98,.014,.018]],.7,.2);
  M_(new T.TorusGeometry(.085,.009,6,36),AL,1,bb[0],bb[1],.075);for(let i=0;i<5;i++){const a=i*1.257;bar(AL,[bb[0],bb[1],.075],[bb[0]+Math.cos(a)*.085,bb[1]+Math.sin(a)*.085,.075],.008,1)}
  tube('#3a3942',[[bb[0],bb[1]+.092,.068],[rx,r+.036,.068],[rx-.034,r,.068],[rx,r-.036,.068],[bb[0],bb[1]-.092,.068],[bb[0]+.092,bb[1],.068],[bb[0],bb[1]+.092,.068]],.007,.4);
  for(const[d,a]of[[1,-.5],[-1,2.64]]){const ex=bb[0]+Math.cos(a)*.17,ey=bb[1]+Math.sin(a)*.17;bar(ST,[bb[0],bb[1],d*.095],[ex,ey,d*.11],.012,1);box(K,ex,ey,d*.155,.09,.028,.075,.008,.3)}
  fender('#1d5f9a',rx,r,r+.045,.3,2.9,.04);lamp('tail',rx-.355,.45,0,.014,.05,.04);wheel(rx,r,.048,{style:'spoke',rim:'#2aa6d8',white:1,spokes:24});
  /* front half turns as one: ice box, two wheels, handle bar, umbrella */
  steerGroup(hx,()=>{
    const m=(x0+x1)/2,L=x1-x0;
    box(C,m,y0+.02,0,L,.04,w*2,.012,.5);for(const d of[-1,1])box(C,m,(y0+y1)/2,d*(w-.03),L,y1-y0,.06,.022,.5);for(const x of[x0+.03,x1-.03])box(C,x,(y0+y1)/2,0,.06,y1-y0,w*2,.022,.5);
    box('#cfd6de',m,y0+.05,0,L-.12,.02,w*2-.12,.004,.9);box(ST,m,(y0+y1)/2,0,.025,y1-y0-.06,w*2-.12,.006,.9);
    /* bars, cups and frost inside */
    const cols=[PK,'#f7bd12','#7a4a2a','#f4efdc','#7bb53a','#f26b1d'];
    for(let i=0;i<5;i++)for(let j=0;j<7;j++){const x=x0+.1+i*.065,z=-.27+j*.09;box(cols[(i+j*2)%6],x,y1-.14,z,.036,.12,.062,.016,.5);box('#d8b27a',x,y1-.06,z,.01,.05,.018,.002,.2)}
    for(let i=0;i<4;i++)for(let j=0;j<6;j++){const x=m+.08+i*.085,z=-.25+j*.1;cyl('#f4f6f8',x,y1-.15,z,.028,.08,'y',.5,undefined,.038);ball(cols[(i*3+j)%6],x,y1-.105,z,.036,.026,.036,.5)}
    for(const d of[-1,1]){sign('KULFI  ICE CREAM',m,y0+.33,d*(w+.002),L-.06,.12,{bg:BL,fg:'#fff',ry:d>0?0:Math.PI});box(PK,m,y0+.11,d*(w+.001),L-.04,.07,.004,.001,.6);
      for(let i=0;i<6;i++){const x=x0+.12+i*.125;const g=new T.ShapeGeometry(new T.Shape().absarc(0,0,.026,0,Math.PI*2));M_(g,['#f7bd12',PK,'#7bb53a'][i%3],.5,x,y0+.215,d*(w+.004)).rotation.y=d>0?0:Math.PI}}
    sign('CHILLED',x1+.002,y0+.33,0,.56,.11,{bg:PK,fg:'#fff',ry:Math.PI/2,px:512});lamp('head',x1+.02,y0+.14,0,.04);
    on('Box lids ▲','Box lids ▼');
    for(const[hinge,a,b,rz,col]of[[x0,x0,m-.004,1.95,BL],[x1,m+.004,x1,-1.95,BL]])part(hinge,y1,0,{rz},()=>{box(col,(a+b)/2,y1+.025,0,b-a,.05,w*2+.02,.018,.6);box('#e8f4fa',(a+b)/2,y1-.002,0,b-a-.07,.012,w*2-.07,.003,.9);cyl(ST,(a+b)/2,y1+.065,0,.012,.12,'z',1);for(const z of[-.05,.05])cyl(ST,(a+b)/2,y1+.052,z,.008,.026,'y',1)});
    for(const d of[-1,1]){bar('#3a3944',[fx,r,d*w],[fx,r,d*(w+.14)],.022,.5);bar('#3a3944',[fx,r,d*(w-.05)],[fx,y0,d*(w-.05)],.02,.5);wheel(fx,r,.052,{style:'spoke',rim:'#2aa6d8',white:1,spokes:24,z:d*(w+.12)});fender(BL,fx,r,r+.04,.35,2.8,.04,d*(w+.12))}
    bar('#3a3944',[fx,r,-w],[fx,r,w],.022,.5);tube('#1d5f9a',[[x0,.62,0],[hx-.02,.6,0]],.028,.8);bar('#1d5f9a',[hx-.02,.56,0],[hx-.02,.78,0],.034,.6);
    for(const d of[-1,1])tube(ST,[[x0,.9,d*.28],[hx-.06,1.04,d*.3],[hx-.18,1.05,d*.32]],.016,1);bar(ST,[hx-.05,1.035,-.3],[hx-.05,1.035,.3],.014,1);for(const d of[-1,1])tube('#111015',[[hx-.12,1.047,d*.31],[hx-.2,1.052,d*.323]],.022,.1);
    ball(ST,hx-.06,1.075,-.18,.032,.022,.032,1);
    /* umbrella on the front corner */
    const ux=x1-.05,uz=-w+.05,top=2.12;bar(ST,[ux,y0+.1,uz],[ux,top,uz],.016,1);
    for(let i=0;i<8;i++){const rows=range(0,1,6).map(t=>range(i,i+1,4).map(k=>{const a=k*Math.PI/4,q=.04+t*.66-(k%1?t*t*.02:0);return[ux+Math.cos(a)*q,top-t*t*.26-(t===1&&k%1?-.02:0),uz+Math.sin(a)*q]}));loft(i%2?'#ffffff':PK,rows,.3);
      tube(AL,range(0,1,5).map(t=>[ux+Math.cos(i*Math.PI/4)*(.04+t*.66),top-t*t*.265,uz+Math.sin(i*Math.PI/4)*(.04+t*.66)]),.006,.6)}
    ball(PK,ux,top+.03,uz,.03,.04,.03,.6);
  });
  G=INNER;driver(-.43,.96,0,{look:3,s:.68,h:Math.PI/2},hx-.16,1.05,.32);rider(1.05,0,-.82,{look:2,sit:0,s:.75,h:0});G=BODY;
},len:2.3,wid:1.3,start:'Full',views:{'Full':{t:[.05,1.05,0],y:.7,p:.2,w:3},'Side':{t:[.05,1.05,0],y:0,p:.03,w:2.9},'Front':{t:[.6,1.05,0],y:Math.PI/2,p:.1,w:2},'Back':{t:[-.6,.8,0],y:-Math.PI/2+.5,p:.2,w:1.9},
  'Ice box':{t:[.56,.9,0],y:.3,p:.85,w:1.25},'Pedals':{t:[-.4,.35,0],y:.12,p:.08,w:1.2},'Front wheel':{t:[.55,.35,.45],y:.4,p:.15,w:1},'Umbrella':{t:[.9,1.85,-.3],y:.6,p:.15,w:1.8}}}; })();

/* Jeep: open 4x4 with soft top. 3.85 long, 1.72 wide, 1.95 high, wheelbase 2.43 */
(()=>{
const C='#5a6b35',CD='#44522a',K='#24232b',ST='#cfd6de',CAN=B_CANVAS,SEAT='#4a3a2c',fx=1.2,rx=-1.23,r=.4,W=1.72,H=W/2;
function build(){
  /* ladder frame, axles, leaf springs, engine to axle drive */
  G=BODY;for(const d of[-.42,.42]){box(K,-.03,.48,d,3.5,.11,.09,.015,.2);for(const x of[fx,rx]){for(let i=0;i<3;i++)tube('#3a3944',[[x-.4,.5-i*.022,d*.92],[x,.43-i*.03,d*.92],[x+.4,.5-i*.022,d*.92]],.011,.4)}}
  for(const x of[-1.7,-.6,.5,1.6])box(K,x,.47,0,.09,.07,.84,.012,.2);
  for(const x of[fx,rx]){bar('#3a3944',[x,r,-.68],[x,r,.68],.045);ball('#3a3944',x,r,x>0?.14:0,.16,.14,.14,.4)}
  bar('#8b909b',[rx,.4,0],[-.15,.55,0],.03);bar('#8b909b',[.1,.55,.05],[fx,.42,.14],.028);box('#55525c',.05,.55,0,.44,.24,.34,.05,.4);
  tube('#8b909b',[[1.3,.62,-.3],[.6,.44,-.32],[-.9,.42,-.34],[-1.9,.44,-.55]],.033,.6);cyl('#7b808c',-.75,.42,-.34,.085,.5,'x',.5);box('#55525c',-1.6,.52,.1,.34,.18,.6,.05,.3);
  for(const[x,front]of[[fx,true],[rx,false]])for(const d of[-1,1]){G=BODY;roadWheel(x,d*.82,r,.28,{rim:'#cfd6de',style:'offroad',tread:'block',front})}
  /* flat front wings */
  for(const d of[-1,1]){G=d>0?NEAR:FAR;fender(C,fx,r,r+.07,d*.74,{t:.065,w:.36,a0:.12,a1:Math.PI-.06,gl:.6});fender(K,fx,r,r+.07,d*.925,{t:.03,w:.02,a0:.12,a1:Math.PI-.06});box(C,fx+.55,.66,d*.6,.1,.16,.2,.03,.6);
    lamp('ind',fx+.1,r+r+.17,d*.76,.04)}
  /* nose with slat grille, round lamps, bumper */
  G=BODY;shell(C,[[1.66,.56,.03],[1.8,.58,.04],[1.8,1.14,.09],[1.66,1.18,.05]],1.0,{bev:.035,gl:.6});
  for(let i=-3;i<=3;i++){box('#17161d',1.806,.86,i*.085,.012,.4,.045,.015,.1)}
  for(const d of[-1,1]){cyl(C,1.78,.9,d*.4,.115,.1,'x',.6);lamp('head',1.84,.9,d*.4,.085);box(K,1.82,.54,d*.3,.1,.1,.06,.015);const t=new T.TorusGeometry(.045,.014,8,16);M_(t,'#c8201c',.5,1.99,.55,d*.3)}
  box(K,1.9,.55,0,.14,.14,1.5,.035);numberPlate('TS 09 JP 4141',1.977,.56,0,Math.PI/2);box(ST,1.8,1.12,0,.02,.04,.18,.008,1);
  /* engine bay, engine, radiator */
  box(K,1.6,.86,0,.07,.5,.82,.015,.2);for(let i=-6;i<=6;i++)box('#6d7280',1.645,.86,i*.058,.008,.44,.012,.003,.5);
  box('#8b909b',1.2,.82,0,.52,.3,.3,.06,.6);box('#c8201c',1.2,1.0,0,.46,.08,.22,.03,.4);for(let i=0;i<4;i++)cyl(ST,1.02+i*.12,1.055,0,.025,.03,'y',1);
  cyl(K,1.48,.82,0,.16,.03,'x',.3);for(let i=0;i<5;i++){const a=i*1.257;box(ST,1.5,.82+Math.cos(a)*.08,Math.sin(a)*.08,.01,.12,.05,.004,.7).rotation.x=a}
  box('#2b2a33',.98,.92,-.34,.24,.2,.2,.02,.3);for(const e of[-.06,.06])cyl(e<0?'#c8201c':'#2b4f9e',.98+e,1.035,-.34,.02,.035,'y',.6);cyl('#2b2a33',1.1,.98,.32,.09,.2,'x',.4);
  tube('#17161d',[[1.56,1.02,.15],[1.44,1.08,.14],[1.34,.98,.12]],.035,.3);tube('#c8201c',[[.92,1.05,-.34],[1.0,1.1,-.2],[1.08,1.02,-.12]],.01,.3);
  for(const d of[-1,1])box(C,1.22,.93,d*.49,.84,.42,.04,.015,.6);
  /* bonnet */
  on('Bonnet ▲','Bonnet ▼');part(.82,1.2,0,{rz:1.0},()=>{loft(C,range(.82,1.76,8).map(x=>range(-1,1,14).map(u=>{const t=(x-.82)/.94,w=.56-.04*t;return[x,1.2-.04*t+.055*(1-u*u*u*u),u*w]})),.7);
    for(const d of[-1,1]){box(K,1.5,1.22,d*.5,.06,.05,.03,.008);tube(CD,[[.86,1.235,d*.3],[1.72,1.2,d*.28]],.01,.5)}});
  /* cowl, windscreen, mirrors */
  G=BODY;box(C,.74,1.06,0,.16,.34,W-.12,.05,.6);box(C,.72,.8,0,.06,.56,W-.14,.015);
  for(const d of[-1,1]){bar(C,[.74,1.2,d*.74],[.62,1.82,d*.72],.028,.6);bar(K,[.74,1.3,d*.76],[.84,1.36,d*.95],.012);box(K,.84,1.42,d*.97,.04,.17,.12,.02);pane(.815,1.42,d*.97,.006,.14,.09)}
  bar(C,[.62,1.82,-.72],[.62,1.82,.72],.028,.6);bar(C,[.74,1.22,-.74],[.74,1.22,.74],.028,.6);bar(C,[.68,1.51,0],[.68,1.82,0],.0,0);
  pane(.68,1.52,0,.01,.57,1.42,.19);for(const z of[.1,-.55]){bar(K,[.71,1.79,z],[.735,1.55,z+.28],.008);bar(K,[.73,1.63,z+.2],[.755,1.42,z+.33],.012)}
  /* tub sides, doors, rear wheel arches */
  for(const d of[-1,1]){G=d>0?NEAR:FAR;const z=d*(H-.09);
    const a=[];for(let i=0;i<=20;i++){const t=Math.PI-.28-i*(Math.PI-.56)/20;a.push([rx+Math.cos(t)*.47,r+Math.sin(t)*.47,.001])}
    shell(C,[[-1.92,.6,.05],...a,[-.62,.54],[-.2,.54,.03],[-.2,1.16,.04],[-1.92,1.16,.06]],.05,{bev:.016,z,gl:.6});
    shell(C,[[.6,.54,.03],[.82,.54],[.82,1.16,.02],[.6,1.16,.02]],.05,{bev:.014,z,gl:.6});box(K,.2,.56,z,.82,.07,.07,.02,.2);
    fender(K,rx,r,.455,d*(H+.02),{t:.06,w:.2,a0:.15,a1:Math.PI-.15});tube(ST,[[-1.85,1.19,z],[-.24,1.19,z]],.015,.9);
    box(ST,.2,.42,d*(H-.02),.7,.035,.18,.012,.8);for(const x of[-.05,.45])bar(K,[x,.42,d*(H-.02)],[x,.54,z],.018);
    on('Doors ▲','Doors ▼');part(.6,.9,z,{ry:d*1.2},()=>{shell(C,[[-.18,.62,.05],[.58,.62,.03],[.58,1.16,.02],[.34,1.14,.1],[.14,1.0,.12],[-.18,1.0,.04]],.045,{bev:.014,z,gl:.6});box(ST,-.08,.9,d*(H-.058),.11,.03,.02,.008,1);for(const y of[.72,.98])box(K,.55,y,d*(H-.058),.1,.035,.02,.006)});
    sign('4×4',-.45,.98,d*(H-.06),.28,.13,{bg:C,fg:'#f4f6f8',ry:d>0?0:Math.PI,px:256})}
  /* floor, dashboard, seats, gear levers */
  G=INNER;box('#3a3944',-.55,.6,0,2.7,.05,W-.24,.012,.2);for(let z=-.6;z<=.61;z+=.15)box('#4b4954',-1.0,.63,z,1.6,.008,.035,.003,.2);
  box(CD,.64,1.08,0,.06,.22,W-.24,.02,.4);for(const[z,s]of[[.42,.065],[.24,.045],[.58,.045]]){cyl(ST,.605,1.1,z,s,.015,'x',1);cyl('#f4f6f8',.596,1.1,z,s*.75,.006,'x',.5);bar('#c8201c',[.592,1.1,z],[.592,1.1+s*.5,z+s*.3],.004)}
  box(K,.605,1.07,-.4,.012,.14,.4,.005);bar(ST,[.6,1.16,-.58],[.6,1.16,-.22],.012,1);
  const sw=new T.TorusGeometry(.2,.024,10,30);sw.rotateY(Math.PI/2);sw.rotateZ(.4);M_(sw,K,.3,.44,1.12,.4);for(const a of[0,2.1,-2.1])bar(K,[.44,1.12,.4],[.44,1.12+Math.cos(a)*.18,.4+Math.sin(a)*.19],.015);bar(K,[.46,1.11,.4],[.68,1.02,.4],.03);
  for(const[z,h]of[[.04,1.02],[-.09,.92]]){bar(ST,[.3,.62,z],[.22,h,z],.016,1);ball(K,.22,h+.03,z,.035,.04,.035,.5)}
  for(const z of[.29,.4,.5])box('#8b909b',.62,.74,z,.04,.14,.06,.008,.5).rotation.z=-.5;box('#55525c',.3,.68,0,.7,.14,.24,.05,.2);
  for(const z of[-.42,.42]){box(K,-.05,.7,z,.34,.16,.4,.02);box(SEAT,-.03,.83,z,.44,.12,.48,.05,.2);const b=box(SEAT,-.3,1.12,z,.11,.54,.46,.05,.2);b.rotation.z=.12}
  for(const d of[-1,1]){box(K,-1.25,.74,d*.62,1.2,.22,.2,.02);box(SEAT,-1.25,.89,d*.54,1.2,.09,.36,.04,.2);box(SEAT,-1.25,1.16,d*.72,1.2,.24,.07,.03,.2)}
  cyl('#c8201c',.5,.76,-.66,.07,.3,'y',.6);
  /* tailgate, tail lamps, spare wheel and fuel can */
  G=BODY;for(const d of[-1,1]){box(C,-1.93,.88,d*.66,.05,.56,.26,.015,.6);lamp('tail',-1.965,.94,d*.68,.015,.12,.08);lamp('ind',-1.965,.8,d*.68,.015,.08,.08)}
  box(K,-1.99,.54,0,.12,.12,1.6,.03);numberPlate('TS 09 JP 4141',-2.056,.55,.45,-Math.PI/2);cyl(ST,-1.95,.42,-.55,.035,.16,'x',1);
  on('Tailgate ▲','Tailgate ▼');part(-1.93,.9,-.52,{ry:-1.75},()=>{box(C,-1.93,.89,0,.05,.54,1.04,.015,.6);for(const y of[.78,.98])box(CD,-1.96,y,0,.008,.04,.92,.002,.4);
    cyl(K,-2.07,.98,-.14,r*.9,.22,'x',.12,G,r*.9,32);cyl('#b9c0ca',-2.19,.98,-.14,r*.55,.03,'x',.8,G,r*.55,24);cyl(C,-2.21,.98,-.14,r*.18,.02,'x',.6);
    box(CD,-2.03,.86,.38,.14,.36,.24,.04,.4);box(K,-2.03,1.07,.38,.05,.05,.12,.012);tube(C,[[-2.102,.73,.3],[-2.102,.99,.46]],.01,.4);tube(C,[[-2.102,.99,.3],[-2.102,.73,.46]],.01,.4)});
  /* soft top on a tube frame; can be taken off */
  G=BODY;for(const x of[-.22,-1.88]){for(const d of[-1,1])bar(K,[x,1.16,d*.76],[x,1.9,d*.72],.024);bar(K,[x,1.9,-.72],[x,1.9,.72],.024)}for(const d of[-1,1])bar(K,[-1.88,1.9,d*.72],[.62,1.83,d*.72],.022);
  G=ROOFG;loft(CAN,range(-1.93,.66,26).map(x=>range(-1,1,18).map(u=>{const a=Math.abs(u),y=1.945-.035*Math.max(0,x+.2)-.09*Math.pow(a,6)+.025*(1-u*u);return[x,y,u*.765]})),.2);
  for(const d of[-1,1]){box(CAN,-1.87,1.54,d*.64,.03,.72,.24,.012,.2);box(CAN,.0-1.7,1.55,d*.755,.34,.7,.02,.008,.2);box(CAN,-1.05,1.84,d*.755,1.7,.13,.02,.008,.2)}
  box(CAN,-1.87,1.84,0,.03,.13,1.5,.012,.2);
  G=INNER;rider(.0,.89,.42,{look:3,s:.62});rider(-1.0,.93,-.5,{look:0,s:.58,h:0});rider(-1.45,.93,.5,{look:2,s:.58,h:Math.PI});G=BODY;
}
VEH['Jeep']={build,len:4.3,wid:2.1,start:'Full',views:{
 'Full':{t:[-.1,1,0],y:.75,p:.22,w:4.5},'Side':{t:[-.1,1,0],y:0,p:.02,w:4.4},'Front':{t:[1.2,1,0],y:Math.PI/2,p:.1,w:2.4},'Back':{t:[-1.6,1,0],y:-Math.PI/2+.35,p:.18,w:2.5},
 'Engine':{t:[1.25,.95,0],y:1.0,p:.7,w:2.2},'Cabin':{t:[-.4,1,0],y:.25,p:.55,w:3.2,cut:1},'Underside':{t:[0,.45,0],y:0,p:0,w:3.6},'Wheel':{t:[1.2,.4,.85],y:.3,p:.1,w:1.2},'Inside':{inside:[-.62,1.45,0],look:Math.PI/2+.1}}};})();

/* Local train (suburban EMU) motor coach with driving cab: 21.3 long, 3.6 wide, pantograph on the roof */
(()=>{
const C='#f3e3b0',V_='#5b3a8c',DK=RC.DK,ST=RC.ST,hw=1.8,fl=1.3,y0=1.12,cant=3.45,top=3.98,X0=-10.6,X1=9.8,DW=1.45;
const DA=[-7.3,-.9,5.5];
function build(){
  RC.track(29);for(const x of[-7.4,6.6]){G=BODY;bogie(x)}
  const doors=DA.map(x=>[x-DW/2,x+DW/2,3.2]),win=[];
  for(const[a,b]of[[X0+.15,DA[0]-DW/2-.2],[DA[0]+DW/2+.2,DA[1]-DW/2-.2],[DA[1]+DW/2+.2,DA[2]-DW/2-.2],[DA[2]+DW/2+.2,7.7]]){const n=Math.max(1,Math.round((b-a)/.98)),s=(b-a)/n;for(let i=0;i<n;i++)win.push([a+i*s+.08,2.12,a+i*s+s-.08,2.92,.1])}
  const cab=[8.25,9.05,3.2];
  const SL=on('Doors ▼ close','Doors ▲ open');
  for(const d of[-1,1]){
    RC.wall(d,{x0:X0,x1:X1,y0,cant,hw,col:C,fl,holes:win,doors:[...doors,cab],bands:[[1.3,1.85,V_],[3.24,3.38,V_]],inner:'#e9e4cf'});
    G=d>0?NEAR:FAR;for(const h of win)for(const k of[1,2,3])bar(ST,[h[0],h[1]+k*.2,d*(hw+.02)],[h[2],h[1]+k*.2,d*(hw+.02)],.01,1);
    for(const[a,b]of doors){const m=(a+b)/2;tube(ST,[[m,fl+.3,d*(hw-.08)],[m,3.0,d*(hw-.08)]],.028,.9);for(const x of[a+.06,b-.06])bar('#f2c230',[x,fl+.35,d*(hw+.02)],[x,2.6,d*(hw+.02)],.022,.6);
      box('#8d93a0',m,fl-.06,d*(hw+.02),DW+.1,.05,.16,.008,.6);box(DK,m,.82,d*(hw-.22),1.0,.04,.3,.008,.3);for(const x of[a+.25,b-.25])bar(DK,[x,.8,d*(hw-.24)],[x,y0,d*(hw-.3)],.02)
      /* sliding shutter leaves: open by day, the button closes them */
      for(const[hx0,hx1,dir]of[[a+.01,m,1],[m,b-.01,-1]]){G=d>0?NEAR:FAR;Parts=SL;const off=-dir*(DW/2-.05),z=d*(hw+.03);RC.slide(dir*(DW/2-.05),()=>{sheet(V_,hx0+off,hx1+off,fl+.02,3.19,[[hx0+off+.09,2.15,hx1+off-.09,2.9,.07]],z,.035,.5);for(const k of[.2,.4,.6])bar(ST,[hx0+off+.09,2.15+k,z],[hx1+off-.09,2.15+k,z],.01,1)})}
      G=d>0?NEAR:FAR}
    part(cab[0],2,d*(hw-.05),{ry:d*1.5},()=>{sheet(C,cab[0]+.01,cab[1]-.01,fl+.02,3.19,[[cab[0]+.14,2.15,cab[1]-.14,2.9,.1]],d*(hw-.035),.045,.55);pane(8.65,2.525,d*(hw-.035),.52,.74,.008);box(ST,cab[1]-.12,1.95,d*(hw+.005),.1,.035,.035,.01,1)});
    for(const x of[cab[0]-.1,cab[1]+.1])bar('#f2c230',[x,1.6,d*(hw+.04)],[x,2.9,d*(hw+.04)],.022,.7);
    sign('HYDERABAD MMTS · LINGAMPALLI',-4.1,3.07,d*(hw+.012),3.6,.2,{bg:'#10101a',fg:'#ffb12e',ry:d>0?0:Math.PI});
    sign('22154',8.65,1.02+.55,d*(hw+.052),.55,.18,{bg:V_,fg:'#fff',ry:d>0?0:Math.PI,px:256});
    for(const x of[2.3])sign(d<0?'LADIES · మహిళలు':'SECOND CLASS',x,1.58,d*(hw+.012),2.0,.22,{bg:d<0?'#c8201c':'#f3e3b0',fg:d<0?'#fff':'#17121a',ry:d>0?0:Math.PI});
    G=BODY;for(const[x,w]of[[-3.9,1.7],[-1.5,2.0],[1.6,2.4]]){box('#3e3c47',x,.7,d*1.1,w,.6,.7,.07,.3);for(let i=0;i<4;i++)box(ST,x-w*.3+i*w*.2,.7,d*1.456,.05,.4,.012,.004,.6)}
  }
  G=BODY;box('#3b3a45',(X0+X1)/2,y0-.04,0,X1-X0,.16,3.3,.03,.2);
  RC.end(X0+.03,hw,y0,cant,top,C,[.6,fl+.02,3.2]);RC.gangway(X0,-1,fl);RC.buffers(X0,-1);
  /* cab front */
  const xf=y=>y<2.1?.45:.45-(y-2.1)*.16,cu=(y,u)=>X1+xf(y)*Math.pow(1-Math.pow(Math.abs(u),5),.5);
  RC.nose('#f2c230',X1,1,hw,range(y0-.05,2.1,8),xf,5);RC.nose(C,X1,1,hw,range(3.08,cant,3),xf,5);
  G=BODY;for(const d of[-1,1]){loft(C,range(2.1,3.08,5).map(y=>range(.87,1,5).map(u=>[cu(y,u),y,d*u*hw])),.55)}
  for(const[a,b]of[[-.87,-.34],[-.3,.3],[.34,.87]]){const rows=range(2.14,3.04,4).map(y=>range(a,b,6).map(u=>[cu(y,u),y,u*hw]));const o=loft('#a9d4f2',rows);const g=o.geometry;G.remove(o);M_(g,paint('#a9d4f2',1,.16));
    const e=[...range(a,b,6).map(u=>[cu(2.14,u)+.008,2.14,u*hw]),...range(b,a,6).map(u=>[cu(3.04,u)+.008,3.04,u*hw])];e.push(e[0]);for(let i=0;i<e.length-1;i++)bar(DK,e[i],e[i+1],.028,.2)}
  for(const d of[-1,1]){bar(C,[cu(2.1,.32),2.1,d*.58],[cu(3.08,.32),3.08,d*.58],.04,.5);bar(DK,[cu(2.16,.55)+.03,2.16,d*.95],[cu(2.6,.6)+.03,2.6,d*1.2],.012);
    lamp('head',cu(1.75,.55)-.01,1.75,d*.98,.12);lamp('tail',cu(1.75,.35),1.75,d*.66,.075)}
  for(let i=-3;i<=3;i++){const u=i*.14;bar('#c8201c',[cu(1.2,u)+.01,1.2,u*hw],[cu(1.55,u+.09)+.01,1.55,(u+.09)*hw],.05,.3)}
  cyl(ST,X1+.2,3.55,0,.16,.14,'x',.8);lamp('head',X1+.29,3.55,0,.11);
  sign('LINGAMPALLI',cu(3.2,0)+.015,3.22,0,1.5,.19,{bg:'#10101a',fg:'#ffb12e',ry:Math.PI/2});
  RC.buffers(X1+.42,1,{beam:'#c8362e'});for(let z=-1.3;z<=1.31;z+=.26)bar(DK,[X1+.35,.85,z],[X1+.65,.25,z*.95],.03);bar(DK,[X1+.65,.25,-1.25],[X1+.65,.25,1.25],.045);
  /* roof: ventilators and pantograph */
  RC.roof(X0,X1,hw,cant,top,'#b4bac4','#f2f1ea');G=ROOFG;
  loft(C,range(0,1,6).map(t=>arc(hw+.02,cant,top-(top-cant-.04)*t*t).map(([z,y])=>[X1+.2*t,y,z])),.55);
  for(let x=-7.5;x<7;x+=2.1){box('#8d95a2',x,top+.03,0,1.0,.14,1.1,.06,.4);for(const e of[-.25,0,.25])box('#565e69',x+e,top+.105,0,.08,.012,.9,.004,.3)}
  Parts=on('Pantograph ▲','Pantograph ▼');RC.pantograph(8.3,top-.03,-1);
  /* saloon: facing bench bays beside the gangway, handles, poles */
  G=INNER;box('#8a8f99',(X0+X1)/2,fl-.04,0,X1-X0-.1,.07,3.45,.01,.15);
  const bench=(x,z,face)=>{box('#2f62a8',x,fl+.45,z,.45,.09,1.2,.035,.3);box('#2f62a8',x-face*.23,fl+.83,z,.07,.62,1.2,.025,.3);for(let k=-.4;k<=.41;k+=.4)box('#24508c',x,fl+.497,z+k,.43,.006,.012,.002,.2);box('#8d93a0',x,fl+.22,z,.06,.42,1.0,.012,.6)};
  const bays=[[X0+.15,DA[0]-DW/2-.25],[DA[0]+DW/2+.25,DA[1]-DW/2-.25],[DA[1]+DW/2+.25,DA[2]-DW/2-.25],[DA[2]+DW/2+.25,7.8]];let n=0;
  for(const[a,b]of bays){const k=Math.max(1,Math.floor((b-a)/1.5)),s=(b-a)/k;for(let i=0;i<k;i++)for(const d of[-1,1]){const p=a+i*s+.26,q=a+(i+1)*s-.26,z=d*1.07;bench(p,z,1);bench(q,z,-1);
      box('#c9ced6',(p+q)/2,3.05,z,q-p+.3,.03,.5,.008,.7);for(let e=-.18;e<=.2;e+=.12)bar(ST,[p-.15,3.075,z+e],[q+.15,3.075,z+e],.008,1);
      if((n+i)%2===0){rider(p,fl+.5,z+.25,{look:n%5,s:.82,h:Math.PI/2});box(n%4?'#8a2f3a':'#2f6b4f',(p+q)/2,3.18,z,.5,.2,.34,.07,.2)}if(n%3!==1)rider(q,fl+.5,z-.2,{look:(n+2)%5,s:.82,h:-Math.PI/2});n++}}
  for(const d of[-.38,.38]){tube(ST,[[X0+.2,3.0,d],[7.9,3.0,d]],.02,.9);for(let x=X0+.6;x<7.8;x+=.45){bar(DK,[x,3.0,d],[x,2.84,d],.008);const t=new T.TorusGeometry(.06,.012,8,14);M_(t,'#c9ced6',.8,x,2.78,d)}}
  for(const x of DA){for(const d of[-.55,.55])bar(ST,[x,fl,d],[x,3.55,d],.025,.95)}
  for(let x=-9;x<8;x+=2.1){box('#fffbe8',x,3.5,.6,1.1,.025,.12,.006,1);box('#fffbe8',x,3.5,-.6,1.1,.025,.12,.006,1);fan(x+1.05,0)}
  rider(DA[1],fl,1.45,{look:1,sit:0,s:1,h:0});rider(DA[2]+.3,fl,-.9,{look:2,sit:0,s:.98,h:Math.PI});rider(DA[0],fl,.2,{look:4,sit:0,s:.98,h:Math.PI/2});
  /* cab */
  box('#c9ced6',8.05,2.42,-1.18,.08,2.3,1.2,.015,.2);box('#c9ced6',8.05,2.42,1.18,.08,2.3,1.2,.015,.2);box('#aab0ba',8.05,2.3,0,.05,2.05,1.1,.012,.3);
  shell('#4f6a5c',[[9.5,fl],[10.05,fl],[10.05,2.05,.12],[9.7,2.12,.1],[9.45,1.95,.05]],2.6,{bev:.06,gl:.3});
  for(const z of[-.3,.5,.8,1.05]){cyl('#f4f6f8',9.6,2.14,z,.07,.02,'y',.5);bar('#e8453c',[9.6,2.16,z],[9.56,2.16,z+.04],.005)}cyl(DK,9.4,2.02,.6,.12,.05,'y',.3);bar(ST,[9.4,2.05,.6],[9.3,2.18,.6],.018,.9);
  cyl(ST,8.85,fl+.28,.7,.06,.55,'y',.8);box('#24508c',8.85,fl+.6,.7,.45,.1,.48,.04,.2);box('#24508c',8.62,fl+1.0,.7,.1,.7,.48,.04,.2);rider(8.87,fl+.66,.7,{look:3,s:.85});
}
const lit=()=>{build();RC.glow(X0+.2,7.7,2.14,2.9,hw)};
VEH['Local train']={build:lit,len:23,wid:4.4,floor:-.27,start:'Full',views:{
 'Full':{t:[0,2.1,0],y:.66,p:.2,w:22},'Side':{t:[-.3,2.1,0],y:0,p:.03,w:23},'Front':{t:[10.3,2.3,0],y:Math.PI/2,p:.08,w:5},'Cab':{t:[9.4,2.4,.4],y:.85,p:.12,w:4.6},'Door':{t:[-.9,2.2,1.7],y:.45,p:.1,w:4},'Roof':{t:[8,4.1,0],y:.6,p:.4,w:5},'Bogie':{t:[-7.4,.7,0],y:.35,p:.12,w:4.6},
 'Cutaway':{t:[0,2.1,0],y:0,p:.5,w:22,cut:1},'Seats':{t:[-4,2,0],y:.4,p:.55,w:5.5,cut:1},'Inside':{inside:[-9.8,2.9,.08],look:Math.PI/2,range:[-9.8,7.4]}}};
})();

/* Luxury sedan: 4.95 x 1.89 x 1.48, wheelbase 3.0 */
(()=>{const build=()=>B_car({wheel:'mesh',color:'#14305e',L:4.95,W:1.89,r:.35,ar:.42,tyre:.22,fx:1.6,rx:-1.4,num:'TS 09 LX 0001',grille:'wide',twinPipe:1,dash:'#2a1f1c',seat:'#c9a27a',seat2:'#8a5f42',
 top:[[-2.475,.98],[-2.35,1.04],[-1.75,1.08],[-1.45,1.2],[-1.05,1.4],[-.6,1.48],[0,1.465],[.4,1.36],[.82,1.13],[1.15,.97],[1.7,.89],[2.2,.79],[2.475,.66]],
 belt:[[-2.475,.93],[-1.9,1.04],[-1.1,.96],[.4,.93],[1.15,.91],[1.7,.84],[2.2,.74],[2.475,.62]],
 floor:[[-2.475,.44],[-2.1,.32],[-1.75,.25],[1.85,.25],[2.25,.28],[2.475,.35]],
 DF0:1.14,DF1:-.02,DR1:-1.12,COWL:1.14,HATCH:-1.66,BOOT:-1.75,ws:[.42,1.11],rw:[-1.66,-1.04],gx:[-1.35,1.04],pillar:[-1.66],fsx:.2,rsx:-.86,aerial:-.95});
VEH['Luxury sedan']={build,len:5.2,wid:2.3,start:'Full',views:B_carViews(4.95,1.48,1.6,{'Inside':{inside:[-.5,1.18,-.05],look:Math.PI/2+.1}})};})();

/* Metro driving coach: 21.7 long, 2.9 wide, 3.9 high; sliding doors, long seats, driver cab at +x */
(()=>{
const BODY_='#d6dde4',BLUE='#1f63c4',GRNL='#2f9e58',DK=RC.DK,ST=RC.ST,hw=1.45,fl=1.15,y0=1.0,cant=3.15,top=3.72,X0=-10.8,X1=9.6;
const DOORS_AT=[-8.0,-3.6,.8,5.2],DW=1.4;
function build(){
  RC.track(29);for(const x of[-7.4,6.6]){const g=newG(BODY);G=g;bogie(x);g.scale.set(1,.93,.92)}
  const SL=on('Doors ▲','Doors ▼');
  const doors=DOORS_AT.map(x=>[x-DW/2,x+DW/2,3.02]);
  const win=[[-10.45,-9.0],[-7.0,-4.6],[-2.6,-.2],[1.8,4.2]].map(([a,b])=>[a,1.95,b,2.82,.14]);win.push([6.2,2.0,7.0,2.82,.12]);
  const cabDoor=[7.5,8.3,3.02];
  for(const d of[-1,1]){
    RC.wall(d,{x0:X0,x1:X1,y0,cant,hw,col:BODY_,fl,holes:win,doors:[...doors,cabDoor],bands:[[1.5,1.72,BLUE],[1.74,1.82,GRNL]],inner:'#e8e6de'});
    G=d>0?NEAR:FAR;Parts=SL;
    for(const[a,b]of doors){const m=(a+b)/2;box(ST,m,3.1,d*(hw+.012),DW*2,.05,.02,.006,.8);
      for(const[x0,x1,dir]of[[a+.01,m-.005,-1],[m+.005,b-.01,1]]){G=d>0?NEAR:FAR;RC.slide(dir*(DW/2-.06),()=>{const z=d*(hw+.028),h=[[x0+.08,1.95,x1-.08,2.82,.1]];sheet(BODY_,x0,x1,fl+.02,3.02,h,z,.035,.6);ring(DK,...h[0].slice(0,4),.1,.025,z+d*.02,.01,.2);pane((x0+x1)/2,2.385,z,x1-x0-.18,.85,.008);box(BLUE,(x0+x1)/2,1.61,z+d*.022,x1-x0-.01,.22,.006,.002,.4);box(DK,dir<0?x1-.018:x0+.018,2.1,z+d*.02,.035,1.85,.01,.002,.1)})}}
    G=d>0?NEAR:FAR;for(const[x0,,x1]of[cabDoor.slice(0,1).concat(0,cabDoor[1])]){part(x0,2,d*(hw-.05),{ry:d*1.5},()=>{sheet(BODY_,x0+.01,x1-.01,fl+.02,3.01,[[x0+.14,2.0,x1-.14,2.82,.1]],d*(hw-.035),.045,.55);pane((x0+x1)/2,2.41,d*(hw-.035),x1-x0-.3,.8,.008);box(ST,x1-.12,1.9,d*(hw+.005),.1,.035,.035,.01,1)})}
    sign('STICKMAN METRO  ·  మెట్రో',-1.4,1.3,d*(hw+.012),3.2,.22,{bg:BODY_,fg:BLUE,ry:d>0?0:Math.PI});sign('DM 1041',8.9,1.3,d*(hw+.012),.9,.18,{bg:BODY_,ry:d>0?0:Math.PI,px:256});
    for(const x of DOORS_AT)lamp('ind',x,3.22,d*(hw+.015),.09,.05,.02);
    G=BODY;for(const[x,w]of[[-4.2,2.2],[-1.2,2.4],[2.2,2.6]]){box('#4a4854',x,.66,d*.9,w,.62,.7,.07,.3);for(let i=0;i<5;i++)box('#77808c',x-w*.3+i*w*.15,.66,d*1.256,.06,.46,.012,.004,.6)}
  }
  G=BODY;box('#3b3a45',(X0+X1)/2,y0-.04,0,X1-X0,.14,2.7,.03,.2);
  RC.end(X0+.03,hw,y0,cant,top,BODY_,[.6,fl+.02,3.05]);RC.gangway(X0,-1,fl);
  /* nose */
  const xf=y=>y<1.9?1.05:1.05-(y-1.9)*.5;
  RC.nose(BODY_,X1,1,hw,range(y0-.1,1.72,6),xf,3);RC.nose(BLUE,X1,1,hw,range(1.72,1.95,3),xf,3);RC.nose(BODY_,X1,1,hw,range(3.05,3.2,2),xf,3);
  G=BODY;for(const d of[-1,1]){const rows=range(1.95,3.05,6).map(y=>range(.86,1,6).map(u=>[X1+xf(y)*Math.pow(1-Math.pow(u,3),.5),y,d*u*hw]));loft(DK,rows,.3);
    lamp('head',X1+1.0,1.45,d*.95,.11);lamp('tail',X1+1.02,1.45,d*.68,.07);bar(DK,[X1+1.01,2.03,d*.55],[X1+.82,2.45,d*.85],.012)}
  const glass=range(1.95,3.05,8).map(y=>range(-.86,.86,20).map(u=>[X1+xf(y)*Math.pow(1-Math.pow(Math.abs(u),3),.5),y,u*hw]));
  M_((()=>{const o=loft('#a9d4f2',glass);const g=o.geometry;G.remove(o);return g})(),paint('#a9d4f2',1,.16));
  for(const y of[1.95,3.05])tube(DK,range(-.86,.86,20).map(u=>[X1+xf(y)*Math.pow(1-Math.pow(Math.abs(u),3),.5)+.005,y,u*hw]),.035,.2);
  bar(DK,[X1+1.03,1.95,0],[X1+.47,3.05,0],.022);
  sign('MIYAPUR',X1+.45,3.125,0,1.3,.14,{bg:'#10101a',fg:'#ffb12e',ry:Math.PI/2});
  G=BODY;RC.buffers(X1+1.0,1,{col:'#c8362e'});box('#2f2e38',X1+.8,.8,0,.3,.35,2.5,.06,.3);
  /* roof with air conditioners */
  RC.roof(X0,X1,hw,cant,top,'#b9c0ca','#f2f1ea');
  G=ROOFG;loft(BODY_,range(0,1,8).map(t=>arc(hw+.02,cant,top-(top-cant-.04)*t*t).map(([z,y])=>[X1+.47*t*Math.pow(1-Math.pow(Math.min(1,Math.abs(z)/(hw+.03)),3),.5),y,z])),.55);
  for(const x of[-6,3.5]){box('#8d95a2',x,top+.05,0,4.2,.2,1.9,.09,.4);for(const e of[-1.2,0,1.2])cyl('#565e69',x+e,top+.16,0,.42,.03,'y',.3);for(const e of[-1.2,0,1.2])for(let a=0;a<3;a++){const b=box(ST,x+e,top+.18,0,.7,.01,.05,.003,.8);b.rotation.y=a*1.05}}
  /* saloon */
  G=INNER;box('#8a8f99',(X0+X1)/2,fl-.04,0,X1-X0-.08,.07,2.76,.01,.15);
  for(const x of DOORS_AT)for(const d of[-1,1])box('#f2c230',x,fl+.001,d*1.22,DW,.006,.2,.002,.2);
  const bays=[[-10.6,-8.85],[-7.15,-4.45],[-2.75,-.05],[1.65,4.35],[6.05,6.75]];
  for(const[a,b]of bays)for(const d of[-1,1]){const m=(a+b)/2,w=b-a;box(BLUE,m,fl+.45,d*1.08,w,.09,.46,.035,.3);box(BLUE,m,fl+.78,d*1.29,w,.5,.07,.03,.3);box('#5d6470',m,fl+.3,d*1.15,w,.22,.3,.03,.2);
    for(let x=a+.45;x<b-.2;x+=.45)box('#174a96',x,fl+.497,d*1.08,.012,.006,.44,.002,.2);
    for(const x of[a-.02,b+.02]){tube(ST,[[x,fl,d*.86],[x,fl+1.2,d*.86],[x,fl+1.35,d*1.1],[x,fl+1.95,d*1.15]],.022,.9);sheet('#cfe6f2',x-.01,x+.01,fl+.5,fl+1.1,[],d*1.1,.45,1)}}
  for(const d of[-.62,.62]){tube(ST,[[X0+.2,3.0,d],[7.2,3.0,d]],.022,.9);for(let x=X0+.6;x<7;x+=.42){bar(DK,[x,3.0,d],[x,2.82,d],.008);const t=new T.TorusGeometry(.065,.013,8,14);M_(t,'#f2c230',.5,x,2.75,d)}}
  for(const x of[...DOORS_AT,-10,-5.8,-1.4,3,6.4]){bar(ST,[x,fl,0],[x,3.45,0],.024,.95)}
  for(let x=-9.5;x<7;x+=2.2){box('#fffbe8',x,3.46,.34,1.6,.025,.14,.006,1);box('#fffbe8',x,3.46,-.34,1.6,.025,.14,.006,1)}
  for(const x of DOORS_AT)for(const d of[-1,1])sign('● ● MIYAPUR — LB NAGAR ● ●',x,3.12,d*1.3,1.3,.11,{bg:'#10101a',fg:'#7ee08a',ry:d>0?Math.PI:0,px:512});
  /* cab */
  box('#c9ced6',7.22,2.2,-.93,.08,2.1,.95,.015,.2);box('#c9ced6',7.22,2.2,.93,.08,2.1,.95,.015,.2);box('#c9ced6',7.22,3.18,0,.08,.14,.92,.015,.2);box('#aab0ba',7.22,2.15,0,.04,1.95,.84,.012,.3);box(ST,7.27,2.1,.3,.03,.04,.12,.008,1);
  box('#55525c',8.55,fl-.035,0,2.1,.07,2.7,.01,.15);
  shell('#3a4250',[[9.35,fl],[10.25,fl],[10.2,1.95,.15],[9.75,2.02,.1],[9.3,1.85,.05]],2.1,{bev:.08,gl:.3});
  for(const z of[-.6,0,.6]){const s=box('#10101a',9.55,2.0,z,.05,.22,.34,.012,.8);s.rotation.z=-.5;box('#4fb4dc',9.52,2.02,z,.012,.16,.28,.002,1).rotation.z=-.5}
  for(let i=-4;i<=4;i++)cyl(i%3?'#f2c230':'#c8201c',9.38,1.92,i*.11,.025,.03,'y',.6);bar(ST,[9.34,1.86,.3],[9.26,2.02,.3],.02,.9);ball(DK,9.26,2.03,.3,.045,.045,.045,.5);
  cyl(ST,8.7,fl+.25,0,.07,.5,'y',.8);box('#24508c',8.7,fl+.56,0,.48,.1,.5,.045,.2);box('#24508c',8.44,fl+.98,0,.11,.72,.5,.045,.2);
  rider(8.72,fl+.62,0,{look:3,s:.85});
  for(const[x,z,l,h]of[[-9.7,1.05,2,-1],[-6.2,-1.05,0,1],[-5.0,1.05,4,-1],[-1.4,-1.05,2,1],[2.4,1.05,1,-1],[3.6,-1.05,4,1]])rider(x,fl+.5,z,{look:l,s:.8,h:h>0?0:Math.PI});
  for(const[x,z,l,h]of[[-6.8,-.2,1,0],[-2.2,.2,3,Math.PI/2],[3.2,-.3,0,-Math.PI/2],[5.6,.25,2,Math.PI]])rider(x,fl,z,{look:l,sit:0,s:1,h});
}
const lit=()=>{build();RC.glow(-10.4,7.0,1.98,2.8,hw)};
VEH['Metro coach']={build:lit,len:23,wid:3.8,floor:-.27,start:'Full',views:{
 'Full':{t:[0,2,0],y:.66,p:.2,w:22},'Side':{t:[-.4,2,0],y:0,p:.03,w:23},'Front':{t:[10.6,2.2,0],y:Math.PI/2,p:.08,w:4.6},'Cab':{t:[9.4,2.3,0],y:.85,p:.14,w:4.5},'Door':{t:[.8,2.1,1.4],y:.4,p:.1,w:3.6},'Bogie':{t:[-7.4,.7,0],y:.35,p:.12,w:4.6},
 'Cutaway':{t:[0,2,0],y:0,p:.45,w:22,cut:1},'Seats':{t:[-1.4,1.9,0],y:.45,p:.5,w:5,cut:1},'Inside':{inside:[-9.4,2.75,.28],look:Math.PI/2,range:[-9.6,6.4]}}};
})();

/* Mini bus: 6.4 long, 2.1 wide, 2.6 high, 2+1 seats, folding door and opening back hatch */
(()=>{
const W_='#eef0f4',G_='#1f8a4f',DK=RB.DK,ST=RB.ST,hw=1.05,flr=.72,x0=-3.0,x1=2.85,doors=[[.62,1.38]];
const holes=()=>{const w=[];for(let x=-2.84;x<.3;x+=.82)w.push([x,1.38,x+.72,2.08,.13]);w.push([1.46,1.38,2.02,2.08,.12],[2.12,1.38,2.7,2.08,.1]);return w};
function build(){
  RB.shell({wheel:'dish',x0,x1,hw,flr,y0:.42,sill:1.28,cant:2.3,h:.28,col:W_,up:W_,doors,fx:1.95,rx:-1.75,r:.37,holes,winTop:2.08,doorTop:2.17,plate:'TS 09 UC 5521',driverLook:1,twin:false,bulge:.34});
  for(const d of[1,-1]){G=d>0?NEAR:FAR;const cuts=d<0?[[x0+.02,.58],[1.42,x1-.02]]:[[x0+.02,x1-.02]];
    for(const[a,b]of cuts){box(G_,(a+b)/2,.98,d*(hw+.005),b-a,.2,.012,.004,.5);box('#f07c1c',(a+b)/2,1.13,d*(hw+.005),b-a,.035,.012,.004,.5)}
    sign('STICKMAN TOURS',-1.3,2.19,d*(hw+.012),2.0,.13,{bg:W_,fg:G_,ry:d>0?0:Math.PI})}
  G=BODY;sign('TOURIST',x1+.33,2.27,0,.8,.11,{bg:'#10101a',fg:'#ffb12e',ry:Math.PI/2,px:256});
  /* back hatch over the luggage space */
  G=BODY;const z0=x0-.338;box('#0f0e14',z0,.94,0,.008,.5,1.3,.002,0);for(const[z,c,h]of[[-.38,'#8a2f3a',.34],[.02,'#2b6fb0',.4],[.42,'#c9772e',.28]])box(c,z0-.008,.71+h/2,z,.012,h,.34,.005,.2);
  Parts=on('Back hatch ▲','Back hatch ▼');part(x0-.36,1.2,0,{rz:-1.9},()=>{box(W_,x0-.362,.94,0,.026,.52,1.34,.01,.6);box(ST,x0-.384,.76,0,.014,.035,.22,.006,1);sign('THANK YOU',x0-.38,1.02,0,.8,.11,{bg:W_,fg:G_,ry:-Math.PI/2,px:256})});
  G=BODY;box('#2c3d5c',x0-.34,1.74,0,.016,.62,1.52,.006,1);RB.frame([[x0-.35,1.42,-.77],[x0-.35,1.42,.77],[x0-.35,2.06,.77],[x0-.35,2.06,-.77]],.022);
  /* roof carrier with bags */
  G=ROOFG;for(const d of[-.7,.7]){tube(ST,[[-2.5,2.7,d],[.9,2.7,d]],.022,.8);for(let x=-2.5;x<=.95;x+=.85)bar(ST,[x,2.54,d],[x,2.7,d],.018,.8)}for(let x=-2.5;x<=.95;x+=.85)bar(ST,[x,2.7,-.7],[x,2.7,.7],.014,.8);
  box('#8a2f3a',-1.9,2.83,-.2,.7,.26,.5,.08,.2);box('#2b3550',-1.1,2.81,.25,.6,.22,.55,.07,.2);box('#8a5a34',-.2,2.8,-.1,.55,.2,.45,.05,.2);
  /* seats and people */
  G=INNER;let i=0;for(let x=-2.55;x<=.2;x+=.69){RB.seat(x,.56,flr,.74);RB.seat(x,-.68,flr,.42);if(i!==2)rider(x+.02,flr+.52,i%2?.4:.66,{look:[0,2,4,1][i%4],s:.62});if(i%2===0)rider(x+.02,flr+.52,-.68,{look:[1,2,0][i%3],s:.6});i++}
  box('#2f62a8',-2.86,flr+.6,0,.18,.3,1.7,.06,.2);
  for(const x of[-2,-.6])box('#fff7d8',x,2.3,0,.7,.025,.12,.008,1);tube(ST,[[-2.7,2.24,-.3],[1.2,2.24,-.3]],.018,.9);
  box('#c8201c',.4,1.95,.98,.24,.14,.05,.012,.6);cyl('#c8201c',1.55,flr+.24,.05,.06,.34,'y',.6);
  RB.seat(1.62,-.68,flr,.42);
}
VEH['Mini bus']={build,len:6.6,wid:2.4,start:'Full',views:{
 'Full':{t:[0,1.45,0],y:2.45,p:.18,w:8},'Side':{t:[0,1.45,0],y:Math.PI,p:.03,w:7},'Driver side':{t:[0,1.45,0],y:0,p:.05,w:7},'Front':{t:[3,1.45,0],y:Math.PI/2,p:.08,w:3.2},'Back':{t:[-3.1,1.45,0],y:-Math.PI/2+.3,p:.15,w:3.2},
 'Door':{t:[1,1.2,-1.1],y:2.8,p:.1,w:2.6},'Cutaway':{t:[0,1.3,0],y:0,p:.55,w:6.6,cut:1},'Inside':{inside:[-2.1,1.98,-.14],look:Math.PI/2,range:[-2.3,.6]}}};
})();

(()=>{ const v=BK.views(2,1.2,.63,.4,{'Engine':{t:[0,.33,0],y:.2,p:.08,w:1},'Front wheel':{t:[.63,.34,0],y:-.55,p:.1,w:.95},'Load':{t:[-.66,.95,0],y:-.85,p:.45,w:1.3}});
VEH['Moped with load']={build(){
  const{pod,fender,wheel,steerGroup,spring,engine,chain,meter,handlebar,blinker,stand,sideStand,K,ST,AL,SEATC}=BK;
  const c='#2f7a3d',fx=.63,rx=-.61,r=.295,hx=.4;G=BODY;
  for(const d of[-1,1]){tube(c,[[hx,.82,d*.02],[.26,.45,d*.06],[.14,.31,d*.09],[-.14,.31,d*.09],[-.3,.45,d*.1],[-.36,.7,d*.11],[-.98,.72,d*.11]],.022,.7);
    tube(K,[[-.2,.34,d*.09],[rx,r,d*.09]],.022,.5);spring([rx+.01,r+.02,d*.13],[rx+.02,.69,d*.12],.03,9,ST)}
  pod(c,[[.19,.4,.04,.035],[.26,.5,.065,.045],[.34,.66,.045,.028],[.37,.74,.025,.018]],.8,.8);
  box('#3a3944',0,.3,0,.3,.03,.24,.01,.3);for(let z=-.09;z<=.1;z+=.045)box('#55545f',0,.32,z,.27,.008,.014,.002,.3);
  /* fuel tank and side boxes under the saddle */
  pod(c,[[-.46,.6,.04,.07],[-.36,.58,.11,.11],[-.18,.57,.11,.11],[-.1,.57,.04,.06]],.65,.85);cyl(ST,-.34,.695,0,.035,.02,'y',1);
  for(const d of[-1,1]){sign('XL 100',-.27,.585,d*.136,.2,.055,{bg:c,fg:'#fff',ry:d>0?0:Math.PI,px:256});tube('#e8c33c',[[-.42,.54,d*.104],[-.26,.515,d*.117],[-.13,.54,d*.096]],.008,.7)}
  engine(-.04,.24,{tilt:-1.25,big:.72});chain(rx,r,-.2,.25,.08,.033);
  pod(c,[[rx-.09,r,.035,.012],[rx,r+.01,.095,.016],[-.38,.29,.055,.016],[-.18,.25,.045,.016]],.7,.7,-.11);
  tube(ST,[[.1,.28,.06],[.12,.18,.12],[-.12,.17,.15],[-.3,.22,.16]],.02,1);pod(ST,[[-.86,.34,.042,.04],[-.74,.33,.05,.048],[-.44,.26,.04,.036],[-.28,.22,.024,.024]],1,1,.17);cyl('#111',-.87,.34,.17,.02,.04,'x',0);
  for(const d of[-1,1]){bar(K,[.08,.28,d*.08],[.08,.28,d*.23],.015);cyl('#111015',.08,.28,d*.24,.022,.08,'z',.1)}
  /* saddle on its springs, long carrier */
  pod(SEATC,[[-.42,.775,.025,.09],[-.3,.77,.045,.125],[-.15,.77,.04,.08],[-.07,.785,.02,.04]],.6,.2);for(const d of[-1,1])spring([-.38,.68,d*.06],[-.38,.75,d*.06],.022,4,ST,.006);bar(ST,[-.2,.66,0],[-.2,.745,0],.016,1);
  for(const z of[-.11,0,.11])bar(K,[-.98,.745,z],[-.47,.745,z],.011,.5);for(let x=-.98;x<-.45;x+=.17)bar(K,[x,.745,-.13],[x,.745,.13],.011,.5);
  tube(ST,[[-.98,.75,-.13],[-1.04,.83,-.1],[-1.04,.83,.1],[-.98,.75,.13]],.012,1);
  fender(c,rx,r,r+.05,.3,2.8,.07);lamp('tail',-1.015,.67,0,.02,.06,.1);for(const d of[-1,1])blinker(-.99,.66,d*.14,-.02);
  sign('TS 12 MP 6067',-1.02,.56,0,.23,.085,{ry:-Math.PI/2,px:256});box(K,-1.01,.57,0,.015,.11,.26,.004,.3);bar(K,[-.95,.72,0],[-1.01,.6,0],.01);
  /* sacks and a can, tied down */
  const sack=(col,x,y,z,a,b,d)=>{pod(col,[[x-a,y,b*.45,d*.5],[x-a*.6,y,b,d],[x+a*.6,y,b*.95,d*.96],[x+a,y+b*.1,b*.35,d*.35]],.6,.15,z);tube('#8a6a3c',[[x+a*.92,y+b*.1,z],[x+a*1.14,y+b*.35,z]],d*.14,.1)};
  sack('#d8c49a',-.74,.875,-.06,.25,.125,.17);sack('#cdb583',-.71,1.075,.02,.23,.1,.155);sack('#e4d3aa',-.76,1.235,-.03,.17,.075,.12);
  for(const x of[-.86,-.62])tube('#20202a',[[x,.74,.14],[x,.92,.13],[x,1.18,.15],[x,1.32,-.03],[x,1.17,-.17],[x,.9,-.24],[x,.74,-.14]],.008,.1);
  for(const d of[-1,1]){box('#2b6fb0',-.75,.55,d*.235,.26,.3,.1,.035,.4);for(const x of[-.84,-.66])bar(K,[x,.69,d*.22],[x,.745,d*.11],.007);cyl('#e8c33c',-.69,.715,d*.235,.022,.035,'y',.5)}
  sideStand(-.1,.27);stand(-.2,.25);wheel(rx,r,.075,{style:'spoke',spokes:36,tread:'lug'});
  steerGroup(hx,()=>{
    for(const d of[-1,1]){bar(K,[hx-.02,.88,d*.075],[.5,.6,d*.085],.025,.5);bar(ST,[.5,.6,d*.085],[fx,r,d*.085],.018,1)}
    bar(K,[hx+.015,.76,0],[hx-.025,.91,0],.032,.4);box(K,.45,.73,0,.07,.03,.22,.008,.4);
    fender(c,fx,r,r+.05,.4,2.6,.058);wheel(fx,r,.062,{style:'spoke',spokes:36,tread:'rib'});
    handlebar(hx-.03,.97,.3,{rise:.04,back:.09});
    pod(c,[[hx-.05,.93,.04,.06],[hx+.03,.93,.085,.1],[hx+.09,.93,.075,.095],[hx+.11,.93,.05,.07]],.5,.8);lamp('head',hx+.116,.93,0,.02,.085,.12);
    meter(hx-.005,1.04,0,.042,.35);for(const d of[-1,1])blinker(hx+.07,.92,d*.16);
    bar(K,[.47,.7,0],[hx+.06,.84,0],.01);sign('TS 12 MP 6067',.535,.7,0,.2,.062,{ry:Math.PI/2,px:256});
  });
  G=INNER;driver(-.25,.775,0,{look:4,s:.72,h:Math.PI/2},hx-.12,1.01,.33);G=BODY;
},len:2.15,wid:.9,start:'Full',views:v}; })();

/* School bus: 9 m, yellow, window guards, stop arm, 2+2 small seats */
(()=>{
const Y='#f7bd12',DK=RB.DK,ST=RB.ST,hw=1.25,flr=.95,x0=-4.2,x1=4.0,doors=[[2.85,3.75]];
const holes=()=>{const w=[];for(let x=-4.02;x<2.2;x+=.86)w.push([x,1.64,x+.74,2.34,.08]);w.push([2.3,1.64,2.76,2.34,.08],[3.82,1.64,3.93,2.34,.03]);return w};
function build(){
  RB.shell({rim:'#e8b62a',x0,x1,hw,flr,y0:.48,sill:1.5,cant:2.66,h:.3,col:Y,up:Y,doors,fx:2.0,rx:-2.1,r:.48,holes,winTop:2.34,plate:'TS 08 SB 1204',roofC:'#fff2c2',driverLook:3});
  for(const d of[1,-1]){G=d>0?NEAR:FAR;const cuts=d<0?[[x0+.02,2.8],[3.8,x1-.02]]:[[x0+.02,x1-.02]];
    for(const[a,b]of cuts){box(DK,(a+b)/2,1.38,d*(hw+.005),b-a,.07,.012,.004,.2);box(DK,(a+b)/2,1.2,d*(hw+.005),b-a,.07,.012,.004,.2)}
    for(const h of holes())for(const y of[1.77,1.9])bar(ST,[h[0],y,d*(hw+.025)],[h[2],y,d*(hw+.025)],.012,.9);
    sign('STICKMAN PUBLIC SCHOOL',d>0?0:-.6,2.5,d*(hw+.012),3.6,.2,{bg:Y,ry:d>0?0:Math.PI})}
  G=BODY;sign('SCHOOL BUS',x1+.232,2.58,0,1.5,.2,{bg:DK,fg:Y,ry:Math.PI/2});sign('SCHOOL BUS',x0-.232,2.48,0,1.6,.24,{bg:DK,fg:Y,ry:-Math.PI/2});
  sign('ON SCHOOL DUTY',x0-.252,1.28,0,1.5,.16,{bg:Y,ry:-Math.PI/2});
  /* rear emergency door and window */
  box('#2c3d5c',x0-.222,1.9,0,.016,.56,1.6,.006,1);RB.frame([[x0-.23,1.61,-.82],[x0-.23,1.61,.82],[x0-.23,2.2,.82],[x0-.23,2.2,-.82]]);
  for(const z of[-.4,0,.4])bar(ST,[x0-.25,1.61,z],[x0-.25,2.2,z],.012,.9);
  for(const d of[-1,1]){lamp('red',x1+.21,2.55,d*.95,.06);lamp('red',x0-.21,2.45,d*1.0,.06)}
  /* stop arm */
  G=NEAR;Parts=on('Stop sign ▲','Stop sign ▼');part(1.7,1.75,hw+.03,{ry:1.57},()=>{const z=hw+.05;bar(DK,[1.7,1.75,z],[1.45,1.75,z],.018);
    const g=new T.CylinderGeometry(.25,.25,.025,8);g.rotateX(Math.PI/2);g.rotateZ(Math.PI/8);M_(g,'#c8201c',.5,1.22,1.75,z);for(const s of[-1,1])sign('STOP',1.22,1.75,z+s*.015,.36,.13,{bg:'#c8201c',fg:'#fff',ry:s>0?0:Math.PI,px:256})});
  /* seats, children, fittings */
  G=INNER;const C='#2f7a52',D_='#25613f';let i=0;
  for(let x=-3.65;x<=2.0;x+=.74){RB.seat(x,.74,flr,.82,C,D_);RB.seat(x,-.74,flr,.82,C,D_);
    if(i%2===0)rider(x+.02,flr+.52,(i%4?.9:.58),{look:[0,2,1,4][i%4],s:.62});if(i%3!==1)rider(x+.02,flr+.52,-(i%2?.92:.6),{look:[2,1,0][i%3],s:.6});i++}
  for(const d of[-.3,.3]){tube(ST,[[-3.9,2.56,d],[2.7,2.56,d]],.02,.9);for(const x of[-3.0,-1.5,0,1.5,2.7])bar(ST,[x,flr,d],[x,2.66,d],.02,.9)}
  for(const x of[-2.5,-.3,1.9])box('#fff7d8',x,2.68,0,.9,.03,.14,.01,1);
  box('#f4f6f8',2.5,2.45,1.17,.34,.24,.06,.02,.6);box('#c8201c',2.5,2.45,1.135,.05,.16,.01,.002,.4);box('#c8201c',2.5,2.45,1.134,.16,.05,.01,.002,.4);cyl('#c8201c',3.7,flr+.3,.1,.08,.42,'y',.6);
  rider(2.45,flr,-.05,{look:2,sit:0,s:.98,h:-Math.PI/2});
}
VEH['School bus']={build,len:9,wid:2.8,start:'Full',views:{
 'Full':{t:[0,1.6,0],y:2.45,p:.18,w:11},'Side':{t:[0,1.6,0],y:Math.PI,p:.03,w:9.6},'Driver side':{t:[0,1.6,0],y:0,p:.05,w:9.6},'Front':{t:[4,1.6,0],y:Math.PI/2,p:.08,w:3.8},'Back':{t:[-4.3,1.6,0],y:-Math.PI/2,p:.1,w:3.8},
 'Door':{t:[3.3,1.4,-1.3],y:2.8,p:.1,w:3},'Cutaway':{t:[0,1.5,0],y:0,p:.6,w:9.5,cut:1},'Inside':{inside:[-3.6,2.35,0],look:Math.PI/2,range:[-3.6,2.2]}}};
})();

(()=>{ VEH['Scooty']={build(){SCOOT({rim:'#aab3bf',c:'#1fa39c',who:2,num:'TS 08 SC 1188'})},len:2,wid:.9,start:'Full',views:SCOOTV}; })();

/* Sedan: 4.45 x 1.74 x 1.50, wheelbase 2.6 */
(()=>{const h=2.225;
const build=()=>B_car({wheel:'alloy10',color:'#aab4c6',L:4.45,W:1.74,r:.31,ar:.38,fx:1.35,rx:-1.25,num:'TS 09 SD 4521',
 top:[[-h,.99],[-2.1,1.05],[-1.62,1.09],[-1.35,1.22],[-1.0,1.42],[-.55,1.495],[0,1.485],[.36,1.38],[.72,1.16],[1.02,.98],[1.5,.9],[1.95,.8],[h,.66]],
 belt:[[-h,.93],[-1.7,1.04],[-1.0,.97],[.4,.94],[1.02,.92],[1.5,.85],[1.95,.75],[h,.62]],
 floor:[[-h,.45],[-1.9,.34],[-1.5,.28],[1.6,.28],[2.0,.3],[h,.37]],
 DF0:1.02,DF1:-.1,DR1:-1.05,COWL:1.0,HATCH:-1.55,BOOT:-1.62,ws:[.36,.98],rw:[-1.55,-.98],gx:[-1.22,.92],pillar:[-1.55],fsx:.08,rsx:-.8,aerial:-.85});
VEH['Sedan']={build,len:4.7,wid:2.1,start:'Full',views:B_carViews(4.45,1.5,1.35,{'Inside':{inside:[-.55,1.2,-.05],look:Math.PI/2+.1}})};})();

/* Share auto: 3.15 long, 1.45 wide, two facing benches and a rear step gate */
(()=>{
const build=()=>B_auto({wheel:'dish',tread:'rib',color:'#26252c',upper:'#f7bd12',stripe:'#f7bd12',rx:-1.4,hx:-1.85,num:'TS 12 TA 5566',rear:({Y,K,GR,ST,SEAT,rx,power,rearWheels,hood,tailLamps,archPts})=>{
  G=BODY;box('#34323b',-1.02,.33,0,1.9,.07,1.2,.02,.2);for(let z=-.3;z<=.31;z+=.1)box('#4b4954',-.95,.37,z,.85,.012,.035,.004,.2);
  for(const d of[-1,1]){const G0=d>0?NEAR:FAR;G=G0;
    shell('#f7bd12',[[-1.95,.34,.08],...archPts(.27),[-1.02,.33],[-.12,.34,.05],[-.12,.56,.04],[-.5,.58,.1],[-.8,.86,.12],[-1.6,.92,.1],[-1.93,.9,.14]],.06,{bev:.022,z:d*.63});
    tube(GR,[[-1.92,.6,d*.67],[-1.6,.68,d*.67],[-1.1,.66,d*.67],[-.7,.52,d*.67],[-.15,.46,d*.67]],.02,.6);tube(ST,[[-.12,.6,d*.65],[-.6,.99,d*.65],[-1.85,1.03,d*.65]],.018,.9);
    for(const x of[-1.88,-.18])bar(ST,[x,x<-1?.9:.56,d*.63],[x,1.47,d*.63],.018,.9);sign('SHARE AUTO',-1.55,.78,d*.667,.5,.09,{bg:'#f7bd12',ry:d>0?0:Math.PI,px:256})}
  G=BODY;const bench=(x,dir)=>{box('#3a3944',x,.54,0,.34,.3,1.14,.03);box(SEAT,x+dir*.02,.74,0,.34,.11,1.14,.05,.25);box(SEAT,x-dir*.17,1.02,0,.09,.42,1.14,.04,.25);for(let z=-.38;z<=.39;z+=.38)box('#6f231f',x+dir*.02,.8,z,.32,.01,.012,.003,.2)};
  bench(-.34,-1);bench(-1.68,1);box(K,-1.87,1.1,0,.05,.1,1.2,.015,.2);
  box(K,-1.92,.42,0,.1,.09,1.34,.03);tailLamps(-1.93,.72);numberPlate('TS 12 TA 5566',-1.985,.42,0,-Math.PI/2,1);cyl(ST,-1.85,.29,.4,.035,.16,'x',1);
  box('#f7bd12',-1.94,.93,0,.05,.08,1.2,.02,.5);
  on('Rear gate ▲','Rear gate ▼');part(-1.95,.44,0,{rz:1.5},()=>{box(Y,-1.955,.65,0,.04,.42,.8,.015);box('#f7bd12',-1.98,.72,0,.008,.08,.74,.002,.4);box(ST,-1.985,.83,0,.012,.025,.14,.004,1)});
  box('#8b909b',-2.02,.3,0,.18,.04,.7,.012,.7);
  rearWheels();power(-1.66);
  G=ROOFG;hood(-1.92,.93,K);pane(-1.9,1.3,0,.008,.2,.7);for(const d of[-1,1])box(K,-1.9,1.29,d*.48,.03,.36,.3,.012);box(K,-1.9,1.47,0,.035,.12,1.28,.012);
  for(const d of[-1,1])cyl('#5a5866',-1.0,1.42,d*.64,.035,1.6,'x',.2);
  tube(ST,[[-1.7,1.6,0],[-.4,1.6,0]],.014,.9);
  G=INNER;driver(.24,.74,0,{look:0,s:.62},.61,1.05,.34);rider(-.36,.8,.3,{look:2,s:.6,h:-Math.PI/2});rider(-.36,.8,-.3,{look:3,s:.6,h:-Math.PI/2});rider(-1.66,.8,.28,{look:4,s:.6});rider(-1.66,.8,-.28,{look:1,s:.6});G=BODY}});
VEH['Share auto']={build,len:3.6,wid:1.8,start:'Full',views:B_autoViews({len:3.2,cx:-.3,rx:-1.4,extra:{'Seats':{t:[-.95,.85,0],y:.15,p:.55,w:2.4,cut:1},'Inside':{inside:[-1.55,1.3,0],look:Math.PI/2}}})};})();

/* AC sleeper bus: 12 m, 3.6 high, two tiers of berths with curtains, luggage bays */
(()=>{
const P='#5b2a86',OR='#f07c1c',DK=RB.DK,ST=RB.ST,hw=1.3,flr=1.45,x0=-5.9,x1=5.7,doors=[[4.45,5.4]];
const BX=[-5.72,-3.78,-1.84,.1,2.04],BL_=1.86;
const holes=()=>{const w=[];for(const a of BX){w.push([a+.08,1.83,a+BL_-.08,2.4,.12],[a+.08,2.72,a+BL_-.08,3.22,.12])}w.push([4.0,1.83,4.34,3.22,.08],[5.48,1.9,5.62,3.2,.04]);return w};
function build(){
  RB.shell({wheel:'steel',tread:'zig',rim:'#dfe6ee',x0,x1,hw,flr,y0:.5,sill:1.65,cant:3.4,h:.28,col:P,up:'#efeaf6',cap:P,doors,fx:3.55,rx:-3.0,r:.52,holes,winTop:3.2,windBot:1.75,doorTop:3.3,plate:'AP 39 SL 4488',roofC:'#e4ddef',driverLook:3});
  for(const d of[1,-1]){G=d>0?NEAR:FAR;const cuts=d<0?[[x0+.02,4.4],[5.45,x1-.02]]:[[x0+.02,x1-.02]];
    for(const[a,b]of cuts){box(OR,(a+b)/2,2.56,d*(hw+.005),b-a,.1,.012,.004,.5);box(OR,(a+b)/2,1.52,d*(hw+.005),b-a,.06,.012,.004,.5)}
    sign('STICKMAN TRAVELS  ·  A/C SLEEPER',d>0?-.2:-.4,3.32,d*(hw+.012),4.2,.15,{bg:'#efeaf6',fg:P,ry:d>0?0:Math.PI})}
  G=BODY;sign('HYDERABAD → BENGALURU',x1+.232,3.33,0,1.9,.17,{bg:'#10101a',fg:'#ffb12e',ry:Math.PI/2});sign('STICKMAN TRAVELS',x0-.232,2.6,0,2.0,.26,{bg:P,fg:'#fff',ry:-Math.PI/2});
  /* luggage bays between the wheels: hollow with bags, lids swing up */
  const L=on('Luggage ▲','Luggage ▼');
  for(const d of[-1,1])for(const[a,b]of[[-2.2,-.65],[-.55,1.0],[1.1,2.65]]){const m=(a+b)/2,z=d*(hw+.012);
    G=d>0?NEAR:FAR;box('#0f0e14',m,.95,d*(hw+.001),b-a-.06,.68,.004,.001,0);
    box(['#8a2f3a','#2f6b4f','#c9772e'][(a>0)+(a>1)],m-.25,.82,d*(hw+.008),.55,.38,.012,.005,.2);box('#2b3550',m+.38,.76,d*(hw+.008),.45,.26,.012,.005,.2);
    Parts=L;part(m,1.31,z,{rx:-d*1.9},()=>{box(P,m,.95,z+d*.008,b-a-.04,.72,.02,.008,.6);box(ST,m,.68,z+d*.022,.2,.035,.012,.005,1)})}
  /* roof AC */
  G=ROOFG;box('#c9ced8',-.8,3.74,0,3.2,.22,1.8,.1,.4);for(const e of[-.9,0,.9])cyl('#565e69',-.8+e,3.86,0,.34,.03,'y',.3);
  /* berths: single on the driver side, double on the door side, two tiers */
  G=INNER;const cur=['#b7468a','#2e86ab'];
  BX.forEach((a,i)=>{const m=a+BL_/2;for(const[tier,y]of[[0,1.66],[1,2.58]]){
      for(const[zc,w]of[[.88,.66],[-.7,1.02]]){
        box('#4a3b66',m,y-.06,zc,BL_,.07,w+.06,.02,.2);box('#d9d2ea',m,y+.04,zc,BL_-.1,.13,w,.05,.2);
        for(const k of w>.8?[-.26,.26]:[0]){box('#f8f6ff',a+BL_-.28,y+.17,zc+k,.3,.11,w>.8?.4:.46,.05,.3);box(cur[(i+tier)%2],a+.5,y+.13,zc+k,.75,.06,w>.8?.42:.5,.025,.2)}
        const za=zc-Math.sign(zc)*(w/2+.02);bar(ST,[a,y+.86,za],[a+BL_,y+.86,za],.012,.9);
        for(const[s,n]of[[a+.05,4],[a+BL_-.35,3]])for(let k=0;k<n;k++)cyl(cur[(i+tier)%2],s+k*.09,y+.47,za,.05,.76,'y',.15);
        box('#fff7d8',a+BL_-.05,y+.55,zc,.02,.08,.16,.008,1);if(tier)bar('#c8201c',[a+.6,y+.3,za],[a+1.4,y+.3,za],.015,.4)}}
    for(const zc of[.88,-.7])box('#6a5a8e',a-.03,2.44,zc,.05,1.9,zc>0?.72:1.08,.012,.2);
    for(const e of[.35,.55])bar(ST,[a+.85+e-.35,flr,zc_(-.17)],[a+.85+e-.35,3.3,zc_(-.17)],.014,.9);for(let y=1.75;y<2.6;y+=.28)bar(ST,[a+.85,y,-.17],[a+1.05,y,-.17],.014,.9);
    box('#8fd2ff',m,flr+.003,.18,BL_-.2,.006,.05,.002,1)});
  box('#6a5a8e',3.93,2.3,.7,.06,1.7,1.0,.015,.2);box('#6a5a8e',3.93,2.3,-.75,.06,1.7,.9,.015,.2);pane(3.93,2.3,-.15,.02,1.6,.28);
  for(const[x,y,z,l,s]of[[-4.9,1.78,.9,0,.6],[-2.8,2.7,.9,2,.55],[-.9,1.78,-.85,1,.6],[1.0,2.7,-.55,4,.55],[2.9,1.78,.9,2,.6],[-4.7,2.7,-.6,3,.55]])rider(x,y,z,{look:l,s,face:0});
  rider(4.2,flr,.1,{look:1,sit:0,s:1,h:Math.PI/2});
}
function zc_(z){return z}
VEH['Sleeper bus']={build,len:12,wid:2.9,start:'Full',views:{
 'Full':{t:[0,2,0],y:2.45,p:.18,w:13.5},'Side':{t:[0,2,0],y:Math.PI,p:.03,w:12.6},'Driver side':{t:[0,2,0],y:0,p:.05,w:12.6},'Front':{t:[5.7,2,0],y:Math.PI/2,p:.08,w:4.2},'Back':{t:[-6,2,0],y:-Math.PI/2,p:.1,w:4.2},
 'Luggage':{t:[.2,1,1.2],y:.35,p:.15,w:5.4},'Cutaway':{t:[0,2,0],y:0,p:.35,w:12.2,cut:1},'Berths':{t:[-1.8,2.3,0],y:.35,p:.3,w:4.4,cut:1},'Inside':{inside:[-3.6,3.0,.18],look:Math.PI/2,range:[-5.3,3.5]}}};
})();

(()=>{ VEH['Sports bike']={build(){MOTO({wf:{style:'tri',rim:'#1d55c8',lip:'#ff9a1f',tread:'slick'},c:'#1d55c8',style:'sport',fx:.66,rx:-.67,rf:.31,rr:.315,seatY:.8,stripe:'#ff9a1f',rider:1,num:'TS 07 KT 0046'})},len:2.15,wid:.85,start:'Full',views:BIKEV(2.1,.66)}; })();

/* Two door sports car: 4.45 x 1.94 x 1.27, wheelbase 2.65 */
(()=>{const build=()=>B_car({rim:'#e8c35a',wheel:'sport',tread:'zig',color:'#ffc21a',L:4.45,W:1.94,r:.35,ar:.42,tyre:.27,fx:1.4,rx:-1.25,num:'TS 09 GT 0911',grille:'low',twinPipe:1,wing:1,spoiler:0,flare:.022,dy:-.16,tw:.84,nw:.72,tumble:.23,engY:.54,seat:'#24232b',seat2:'#d8262f',dash:'#1d1c24',
 top:[[-2.225,.86],[-2.05,.93],[-1.5,1.03],[-.95,1.2],[-.45,1.27],[0,1.24],[.45,1.08],[.95,.85],[1.4,.84],[1.9,.69],[2.225,.5]],
 belt:[[-2.225,.83],[-1.3,.93],[-.4,.83],[.6,.8],[.95,.8],[1.4,.8],[1.9,.65],[2.225,.47]],
 floor:[[-2.225,.36],[-1.9,.26],[-1.6,.2],[1.6,.2],[2.0,.22],[2.225,.27]],
 DF0:.86,DF1:-.55,COWL:.95,HATCH:-.95,ws:[.08,.92],rw:[-1.55,-.95],gx:[-1.05,.8],pillar:[-.95],fsx:-.12,rs:.5,aerial:-.9});
VEH['Sports car']={build,len:4.7,wid:2.3,start:'Full',views:B_carViews(4.45,1.27,1.4,{'Inside':{inside:[-.55,1.02,-.05],look:Math.PI/2+.1}})};})();

(()=>{ VEH['Tea cart']={build(){
  const{K,ST,AL}=BK,c=CARTS.base({tw:.058,tyre:{rim:'#c8262f',spokeC:'#e8c46a',spokes:24,tread:'rib',wall:'#e8e2d0'},deck:'#2b6fb0',paintC:'#1d4f86',y:.76}),y=c.top,{pot,glass,lathe}=CARTS;
  box('#d5dce4',0,y+.006,0,c.L-.04,.012,c.W-.04,.003,1);
  /* stove, boiling tea pan, big milk pot, kettle */
  G=BODY;FIT.burner(-.56,y,.12,.17);pot(-.56,y+.1,.12,.16,.15,{c:'#9aa1ac',food:'#b87a3c'});bar(K,[-.71,y+.22,.12],[-.95,y+.25,.16],.02);
  tube('#8a9099',[[-.55,y+.26,.14],[-.5,y+.42,.16],[-.44,y+.5,.18]],.011,1);cyl('#8a9099',-.43,y+.5,.18,.045,.035,'y',.9);
  for(const[dx,dz,s]of[[0,0,.04],[.03,-.02,.055],[-.02,.02,.07]])ball(paint('#ffffff',.3,.4),-.56+dx*2,y+.31+s*2.2,.12+dz,s,s*.8,s,0);
  pot(-.56,y,-.28,.15,.3,{lid:1,food:'#fdfaf0'});
  pot(-.18,y+.02,-.28,.13,.2,{c:'#c9a04a',lid:1});tube('#c9a04a',[[-.07,y+.08,-.28],[.03,y+.14,-.28],[.08,y+.23,-.28]],.02,1);tube(K,[[-.29,y+.19,-.28],[-.18,y+.34,-.28],[-.07,y+.19,-.28]],.012,.4);
  /* glasses of chai on a tray, empty ones stacked */
  box(AL,.0,y+.022,.3,.42,.012,.22,.004,1);for(let i=0;i<8;i++)glass(-.15+(i%4)*.1,y+.028,.25+Math.floor(i/4)*.1);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)glass(.14+i*.08,y+.012,-.06+j*.08,'#e8f4fa');
  cyl('#f4f6f8',-.22,y+.07,.02,.065,.12,'y',.6);cyl('#fdfdf8',-.22,y+.135,.02,.058,.012,'y',.2);bar(ST,[-.22,y+.13,.02],[-.17,y+.23,.05],.007,1);
  /* biscuit jars */
  const jar=(x,z,col,n)=>{lathe(paint('#cfeaf5',1,.28),[[0,0],[.08,0],[.095,.03],[.095,.19],[.06,.23]],x,y,z,1);for(let i=0;i<n;i++){const a=i*2.4;cyl(col[i%col.length],x+Math.cos(a)*.035,y+.025+i*.011,z+Math.sin(a)*.035,.038,.016,'y',.2).rotation.set((i%3-1)*.25,0,(i%2-.5)*.3)}
    cyl('#d8262f',x,y+.245,z,.065,.032,'y',.7);ball('#d8262f',x,y+.27,z,.02,.016,.02,.6)};
  jar(.36,.3,['#d99a4a','#c98536'],13);jar(.58,.3,['#f0c46a','#e8b050'],11);jar(.8,.3,['#8a5530','#a96c3c'],14);jar(.47,-.3,['#d99a4a','#f0c46a'],9);jar(.73,-.3,['#c98536','#8a5530'],12);
  /* bun box */
  for(let i=0;i<5;i++){ball('#c9873a',.5+(i%3)*.13,y+.055+Math.floor(i/3)*.07,0,.062,.045,.07,.4);ball('#8a5524',.5+(i%3)*.13,y+.082+Math.floor(i/3)*.07,0,.042,.022,.048,.3)}
  FIT.cylinder(-.6,.46,.02,-.56,y+.02,.12);
  FIT.cupboard(.76,'#1d4f86',b=>{for(let i=0;i<4;i++){lathe(AL,[[0,0],[.05,0],[.055,.11],[.06,.12]],-.22+i*.145,b,.05,1)}box('#f2c21f',-.13,b+.08,-.18,.18,.15,.14,.02,.3);box('#d8262f',.14,b+.06,-.18,.2,.11,.14,.02,.3)});
  G=BODY;box('#1d4f86',.62,.45,0,.3,.04,.6,.008,.3);for(const z of[-.27,.27])bar(K,[.62,.45,z],[.62,.7,z],.01);for(let i=0;i<6;i++)glass(.56+(i%2)*.11,.475,-.17+Math.floor(i/2)*.16,'#e8f4fa');
  CARTS.canopy(['#1d4f86','#1d4f86','#2b6fb0'],{y0:.78});
  sign('IRANI CHAI  ₹15',0,1.83,.6,1.15,.17,{bg:'#f7bd12',fg:'#5a1f10'});
  for(const d of[-1,1])sign('CHAI • BISCUIT • BUN MASKA',0,y-.08,d*.517,1.5,.085,{bg:'#f7ecd0',fg:'#1d4f86',ry:d>0?0:Math.PI});
  G=INNER;rider(.05,0,-.78,{look:0,sit:0,s:.9,h:0});rider(1.3,0,.15,{look:4,sit:0,s:.8,h:-Math.PI/2});G=BODY;
},len:2.5,wid:1.4,start:'Full',views:CARTV({'Stove':{t:[-.52,1.0,.05],y:-.35,p:.55,w:1.2},'Jars':{t:[.55,.92,.15],y:.3,p:.4,w:1.1},'Cupboard':{t:[0,.46,.3],y:.15,p:.12,w:1.1}})}; })();

(()=>{ VEH['Tiffin cart']={build(){
  const{K,ST,AL}=BK,c=CARTS.base({tw:.066,r:.29,tyre:{style:'disc',rim:'#f7bd12',tread:'block'},deck:'#c33b2e',paintC:'#8f2a20',y:.78}),y=c.top,{pot,lathe}=CARTS;
  box('#d5dce4',0,y+.008,0,c.L-.04,.016,c.W-.04,.004,1);
  /* dosa tawa on its burner */
  G=BODY;FIT.burner(-.5,y,.16,.2);box('#2a2930',-.5,y+.125,.16,.66,.04,.52,.012,.7);for(const d of[-1,1])box(K,-.5,y+.155,.16+d*.262,.66,.03,.014,.003,.4);
  const dosa=(x,z,r)=>{cyl('#d9962f',x,y+.149,z,r,.008,'y',.3,undefined,r,32);cyl('#eab451',x,y+.155,z,r*.75,.005,'y',.3,undefined,r*.75,32);for(let i=0;i<14;i++){const a=i*2.4,q=r*.85*Math.sqrt((i+1)/15);ball(['#a96420','#2f7a3d','#d8453c'][i%3],x+Math.cos(a)*q,y+.159,z+Math.sin(a)*q,.012,.004,.012,.2)}};
  dosa(-.63,.14,.13);dosa(-.36,.2,.11);tube('#d9a243',[[-.44,y+.175,.0],[-.3,y+.175,.02]],.028,.3);
  bar(AL,[-.3,y+.16,.06],[-.18,y+.23,.02],.008,1);box(AL,-.32,y+.158,.07,.09,.006,.07,.002,1);
  /* idli steamer, sambar pot and chutney bowls */
  FIT.burner(-.53,y,-.28,.14);for(let i=0;i<3;i++){cyl('#c9d1da',-.53,y+.14+i*.075,-.28,.15,.065,'y',1,undefined,.15,28);M_(new T.TorusGeometry(.152,.008,6,32),ST,1,-.53,y+.175+i*.075,-.28).rotation.x=Math.PI/2}
  on('Lids ▲','Lids ▼');part(-.68,y+.33,-.28,{rz:1.9},()=>{lathe(ST,[[.001,.07],[.08,.06],[.14,.028],[.158,0]],-.53,y+.332,-.28,1);ball(K,-.53,y+.42,-.28,.025,.02,.025,.4)});
  for(let i=0;i<5;i++){const a=i*1.257;ball('#fbfaf3',-.53+Math.cos(a)*.08,y+.33,-.28+Math.sin(a)*.08,.052,.024,.052,.3)}
  pot(-.15,y,-.28,.14,.24,{lid:1,food:'#c9691f'});bar(ST,[-.11,y+.2,-.25],[.0,y+.42,-.17],.009,1);
  for(const[x,col]of[[.1,'#f4efdc'],[.27,'#c8382a'],[.44,'#5a8f3a']]){pot(x,y,-.33,.075,.1,{food:col,c:'#d5dce4'})}
  /* plates, cups, batter tub */
  for(let i=0;i<9;i++)cyl(i%2?AL:ST,.68,y+.022+i*.011,-.25,.14,.008,'y',1,undefined,.15,32);
  for(let i=0;i<3;i++){const x=.08+i*.27;cyl(ST,x,y+.022,.26,.12,.01,'y',1,undefined,.125,32);for(const[dx,dz]of[[-.035,-.02],[.04,-.025],[0,.04]])ball('#fbfaf3',x+dx,y+.047,.26+dz,.042,.022,.042,.3);cyl('#f4efdc',x+.07,y+.04,.29,.025,.025,'y',.4)}
  pot(.76,y,.18,.13,.18,{food:'#f7f1de'});bar(ST,[.76,y+.14,.18],[.9,y+.33,.24],.009,1);
  lathe(AL,[[0,0],[.045,0],[.05,.13],[.055,.14]],.4,y,.04,1);for(let i=0;i<7;i++)bar(AL,[.4,y+.02,.04],[.4+Math.cos(i*.9)*.035,y+.22,.04+Math.sin(i*.9)*.035],.005,1);
  FIT.cylinder(-.62,.47,0,-.5,y+.02,.16);
  FIT.cupboard(.78,'#8f2a20',b=>{for(let i=0;i<8;i++)cyl(AL,-.16,b+.015+i*.012,0,.11,.008,'y',1);box('#f4f6f8',.14,b+.1,-.05,.2,.19,.4,.04,.5);cyl('#2b6fb0',.14,b+.205,-.05,.05,.02,'y',.4)});
  CARTS.canopy(['#f7bd12','#f6f1e2'],{y0:.8,y1:2.0});
  sign('SRI SAI TIFFINS',0,1.88,.6,1.2,.18,{bg:'#8f2a20',fg:'#ffe9a8'});
  sign('IDLI ₹30  DOSA ₹40  VADA ₹35',0,y-.08,.517,1.62,.09,{bg:'#fff8d8',fg:'#8f2a20'});sign('HOT & FRESH',0,y-.08,-.517,.9,.09,{bg:'#fff8d8',fg:'#8f2a20',ry:Math.PI});
  G=INNER;rider(-.45,0,-.8,{look:2,sit:0,s:.85,h:0});rider(1.3,0,.15,{look:1,sit:0,s:.8,h:-Math.PI/2});G=BODY;
},len:2.5,wid:1.4,start:'Full',views:CARTV({'Tawa':{t:[-.48,.98,.1],y:-.25,p:.7,w:1.1},'Steamer':{t:[-.35,1.05,-.22],y:.2,p:.3,w:1.1},'Plates':{t:[.4,.9,.05],y:.35,p:.55,w:1.1}},2.15)}; })();

(()=>{ const v=CYCV({'Load':{t:[-.6,.75,0],y:.2,p:.3,w:1.4}});v['Handlebar']=v['Meter'];delete v['Meter'];
VEH['Vendor cycle']={build(){
  CYCLE({c:'#1d1c24',who:3,tyre:{tw:.055,tread:'block',spokes:20,rim:'#44444f',spokeC:'#8b919b'}});const{K,ST,AL}=BK;G=BODY;
  /* two milk cans hung beside the rear wheel */
  const lathe=(c,pts,x,y,z,gl)=>M_(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),26),c,gl,x,y,z);
  for(const d of[-1,1]){const x=-.6,z=d*.23,y=.34;
    lathe('#d5dce4',[[0,0],[.1,0],[.12,.03],[.12,.24],[.11,.29],[.065,.35],[.062,.39],[.08,.405]],x,y,z,1);
    for(const yy of[.05,.23])M_(new T.TorusGeometry(.122,.007,6,30),AL,1,x,y+yy,z).rotation.x=Math.PI/2;
    on(d>0?'Right lid ▲':'Left lid ▲',d>0?'Right lid ▼':'Left lid ▼');
    part(x-.085,y+.41,z,{rz:1.9},()=>{lathe(ST,[[.001,.04],[.055,.035],[.085,.008],[.085,0]],x,y+.402,z,1);ball(K,x,y+.455,z,.016,.014,.016,.4)});
    cyl('#fbfaf3',x,y+.37,z,.058,.012,'y',.3);
    for(const e of[-.09,.09]){bar(K,[x+e,.73,d*.09],[x+e,y+.27,d*.15],.008)}
    tube(AL,[[x-.11,y+.3,z],[x,y+.36,z+d*.12],[x+.11,y+.3,z]],.01,.9)}
  /* crate of curd pots on the carrier */
  box('#a9743f',-.59,.752,0,.36,.02,.24,.005,.15);for(const d of[-1,1]){for(const yy of[.79,.84])box('#a9743f',-.59,yy,d*.115,.36,.028,.012,.003,.15);for(const x of[-.76,-.42])box('#8a5a2c',x,.805,d*.115,.02,.1,.02,.003,.15)}
  for(const x of[-.67,-.51]){lathe('#b4562f',[[0,0],[.045,0],[.07,.045],[.062,.09],[.04,.115],[.048,.13]],x,.762,0,.3);cyl('#fbfaf3',x,.888,0,.04,.008,'y',.3)}
  /* cloth bag and a measuring mug on the handlebar side */
  box('#2b6fb0',.02,.62,.035,.2,.17,.045,.02,.2);for(const x of[-.06,.1])bar('#2b6fb0',[x,.7,.035],[x*.6+.01,.82,.0],.006);
  lathe(AL,[[0,0],[.035,0],[.035,.08],[.04,.085]],-.83,.62,-.1,1);bar(AL,[-.8,.73,-.08],[-.83,.71,-.1],.005,1);
},len:1.95,wid:.9,start:'Full',views:v}; })();

/* Yellow plate taxi: compact sedan 4.0 x 1.73 x 1.52, wheelbase 2.45 */
(()=>{const build=()=>{B_car({wheel:'cover',color:'#f4f5f7',L:4.0,W:1.73,r:.3,ar:.37,fx:1.25,rx:-1.2,num:'TS 09 TX 3456',yellow:1,sign:-.3,aerial:-.95,chrome:false,looks:[3,4],seat:'#37486a',seat2:'#8b909b',
 top:[[-2,1.0],[-1.88,1.07],[-1.5,1.11],[-1.27,1.24],[-.95,1.44],[-.55,1.515],[0,1.505],[.32,1.4],[.66,1.18],[.95,1.0],[1.35,.93],[1.75,.82],[2,.68]],
 belt:[[-2,.94],[-1.5,1.06],[-.9,.98],[.4,.95],[.95,.94],[1.35,.87],[1.75,.77],[2,.63]],
 floor:[[-2,.46],[-1.75,.35],[-1.4,.28],[1.45,.28],[1.8,.31],[2,.39]],
 DF0:.96,DF1:-.12,DR1:-1.02,COWL:.95,HATCH:-1.42,BOOT:-1.5,ws:[.33,.93],rw:[-1.43,-.92],gx:[-1.15,.87],pillar:[-1.43],fsx:.03,rsx:-.76});
 G=INNER;box('#24232b',.56,1.13,.12,.08,.1,.16,.012,.3);box('#3ee08a',.514,1.13,.12,.004,.05,.12,.001,1);
 G=FAR;for(const x of[.42,-.55])sign('CITY CABS  040-4455 6677',x,.66,-.87,.82,.11,{bg:'#f4f5f7',ry:Math.PI});
 G=NEAR;for(const x of[.42,-.55])sign('CITY CABS  040-4455 6677',x,.66,.87,.82,.11,{bg:'#f4f5f7'});G=BODY};
VEH['Yellow plate taxi']={build,len:4.3,wid:2.1,start:'Full',views:B_carViews(4.0,1.52,1.25,{'Inside':{inside:[-.55,1.22,-.05],look:Math.PI/2+.1}})};})();

function merge(o,keep){for(const ch of[...o.children])if(!ch.isMesh)merge(ch,keep);const by=new Map();
  for(const ch of[...o.children]){if(!ch.isMesh||keep.has(ch)||ch.material.transparent||ch.material.map||ch.children.length)continue;ch.updateMatrix();const q=ch.geometry.index?ch.geometry.toNonIndexed():ch.geometry.clone();q.applyMatrix4(ch.matrix);for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal')q.deleteAttribute(k);q.clearGroups();
    if(ch.matrix.determinant()<0){const p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i+=3)for(const a of[p,n]){const x=[a.getX(i+1),a.getY(i+1),a.getZ(i+1)];a.setXYZ(i+1,a.getX(i+2),a.getY(i+2),a.getZ(i+2));a.setXYZ(i+2,...x)}}
    if(!by.has(ch.material))by.set(ch.material,[]);by.get(ch.material).push(q);ch.geometry.dispose();o.remove(ch)}
  for(const[m,list]of by){o.add(new T.Mesh(mergeGeometries(list),m));list.forEach(q=>q.dispose())}}

const LAMP={head:['#e8f2ff','#fffbe0'],tail:['#b0141c','#ff4030'],ind:['#d8861c','#ffb020'],red:['#c8161f','#ff3b3b'],blue:['#1a4fd0','#4f8fff']};
const lampM={},lampMat=(k,n)=>lampM[k+n]||(lampM[k+n]=new T.MeshBasicMaterial({color:LAMP[k][n],toneMapped:false}));
export const VEHICLES=Object.keys(VEH);
/* builds one vehicle, front to +x, standing on y=0, no people on it. setOpen(0..1,setName) opens its doors, wheels have .g and .r */
export function makeVehicle(name){const root=new T.Group();Wh=[];Lm=[];Rd=[];SETS={};Parts=null;const SPR=newG(root);BODY=newG(SPR);NEAR=newG(SPR);FAR=newG(SPR);ROOFG=newG(SPR);INNER=newG(SPR);G=BODY;VEH[name].build();
  root.updateMatrixWorld(true);for(const w of Wh){const q=w.g.parent;if(q===BODY||q===INNER||q===NEAR||q===FAR||q===ROOFG)root.attach(w.g)}merge(root,new Set(Lm.map(l=>l.o)));
  root.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.receiveShadow=!o.material.isMeshBasicMaterial;if(o.material.transparent)o.renderOrder=3}});
  const lamps=Lm,sets=SETS,wheels=Wh;const pose=(s,t)=>{for(const{g,move:m,base}of s.list){g.rotation.set((m.rx||0)*t,(m.ry||0)*t,(m.rz||0)*t);g.position.set(base.x+(m.dx||0)*t,base.y+(m.dy||0)*t,base.z+(m.dz||0)*t);if(m.sy)g.scale.y=1+(m.sy-1)*t}};
  const night=n=>{for(const l of lamps)l.o.material=lampMat(l.kind,n?1:0)};night(false);
  return{group:root,riders:Rd,wheels,opens:Object.keys(sets),len:VEH[name].len,wid:VEH[name].wid,floor:VEH[name].floor||0,setOpen(t,n){for(const k in sets)if(!n||n===k)pose(sets[k],t)},setNight:night}}
