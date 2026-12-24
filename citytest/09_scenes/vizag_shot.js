/* RK Beach test: map as base; near buildings = full library assets, farther = simple versions, far = plain blocks */
import {T} from '../00_core/ricks_style_kit.js';
export const size=[540,960],fps=24,seconds=10,parts=['01_roads','04_houses'],night=false;
const A=[-532,237],B=[-690,313],NEAR=75,MID=170,FAR=480,GAME=true; // GAME=false: no distance detail, no merging
const L=Math.hypot(B[0]-A[0],B[1]-A[1]),D=[(B[0]-A[0])/L,(B[1]-A[1])/L];
let PATH=[A,B],S0=0;
const at=v=>{let s=v+S0;for(let i=0;i<PATH.length-1;i++){const a=PATH[i],b=PATH[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=l||i===PATH.length-2){const d=[(b[0]-a[0])/l,(b[1]-a[1])/l];return{x:a[0]+d[0]*s,z:a[1]+d[1]*s,d,n:[-d[1],d[0]]}}s-=l}}; // n = inland side
let H=()=>0;
export const shadow={at:[-590,8,235],half:90};
const ROUTE=null; // drone route: [[x, z, height above ground, look-at x, look-at z], ...] ; null = drive along the road
const spline=(p,u,k)=>{const i=Math.min(p.length-2,Math.floor(u)),f=u-i,a=p[Math.max(0,i-1)][k],b=p[i][k],c=p[i+1][k],d=p[Math.min(p.length-1,i+2)][k];return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f)};
export const camera=t=>{if(ROUTE){const u=Math.min(1,t/seconds)*(ROUTE.length-1),[x,z,h,lx,lz]=[0,1,2,3,4].map(k=>spline(ROUTE,u,k));return[x,H(x,z)+h,z,lx,H(lx,lz)+4,lz,58]}const s=8*t,c=at(s),f=at(s+35),x=c.x-c.n[0]*5,z=c.z-c.n[1]*5;return[x,H(x,z)+9,z, f.x+f.n[0]*24,H(f.x,f.z)+8,f.z+f.n[1]*24,58]};
const inPoly=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return[Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz),a[0]+u*dx,a[1]+u*dz]};
const rect=p=>{let best;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1)continue;const u=[(b[0]-a[0])/l,(b[1]-a[1])/l],v=[-u[1],u[0]];let q=[1e9,-1e9,1e9,-1e9];for(const c of p){const s=c[0]*u[0]+c[1]*u[1],t=c[0]*v[0]+c[1]*v[1];q=[Math.min(q[0],s),Math.max(q[1],s),Math.min(q[2],t),Math.max(q[3],t)]}const w=q[1]-q[0],d=q[3]-q[2];if(!best||w*d<best.w*best.d){const s=(q[0]+q[1])/2,t=(q[2]+q[3])/2;best={w,d,u,v,c:[u[0]*s+v[0]*t,u[1]*s+v[1]*t]}}}return best};
const area=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0))/2;
export async function build(LIB,world){
  const get=async u=>(await fetch('./vizag/'+u)).json(),city=await get('vizag_city.json'),G=city.terrain,o=G.grid_origin,o0=Array.isArray(o)?o:[o.x,o.z],hm=G.heights_m,st=G.grid_step_m;
  H=(x,z)=>{const fx=(x-o0[0])/st,fz=(z-o0[1])/st,i=Math.floor(fx),j=Math.floor(fz),g=(r,c)=>hm[Math.max(0,Math.min(G.rows-1,r))][Math.max(0,Math.min(G.columns-1,c))],a=fx-i,b=fz-j;return Math.max(0,(g(j,i)*(1-a)+g(j,i+1)*a)*(1-b)+(g(j+1,i)*(1-a)+g(j+1,i+1)*a)*b)};
  const pts=ROUTE||[A,B],bx=[Math.min(...pts.map(q=>q[0])),Math.max(...pts.map(q=>q[0]))],bz=[Math.min(...pts.map(q=>q[1])),Math.max(...pts.map(q=>q[1]))];
  const files=city.tiles.filter(t=>t.x[0]<bx[1]+600&&t.x[1]>bx[0]-600&&t.z[0]<bz[1]+600&&t.z[1]>bz[0]-600),tiles=await Promise.all(files.map(f=>get(f.file))),roads=tiles.flatMap(t=>t.roads),bld=tiles.flatMap(t=>t.buildings);
  const lam=c=>new T.MeshStandardMaterial({color:c,roughness:.95});
  const br=roads.find(r=>r.name==='Beach Road'&&Math.hypot(r.points[0][0]-599.2,r.points[0][1]+478.9)<3).points;
  PATH=br;let s0=0,best=1e9,acc=0;for(let k=0;k<br.length-1;k++){const q=segD(A[0],A[1],br[k],br[k+1]),l=Math.hypot(br[k+1][0]-br[k][0],br[k+1][1]-br[k][1]);if(q[0]<best){best=q[0];s0=acc+Math.hypot(q[1]-br[k][0],q[2]-br[k][1])}acc+=l}S0=s0;
  /* ground, sand and sea */
  const mid=[(bx[0]+bx[1])/2,(bz[0]+bz[1])/2],S=Math.max(1100,bx[1]-bx[0]+1000,bz[1]-bz[0]+1000),N=275,g=new T.PlaneGeometry(S,S,N,N);g.rotateX(-Math.PI/2);g.translate(mid[0],0,mid[1]);
  const sea=city.areas.find(a=>a.type==='sea').footprint,sand=city.areas.filter(a=>a.type==='beach'||a.type==='sand').map(a=>a.footprint),P=g.attributes.position,col=[],C=new T.Color();
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),w=inPoly(x,z,sea),s=!w&&sand.some(p=>inPoly(x,z,p));P.setY(i,w?.05:Math.max(.06,H(x,z)));C.set(w?'#2f7f9e':s?'#e3c58c':'#b08a62');col.push(C.r,C.g,C.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const gm=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.9}));gm.receiveShadow=true;world.add(gm);
  /* roads */
  const strip=(pts,off,w,lift,m)=>{const v=[],ix=[];let n=0;const s=[];for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1],c=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let i=0;i<=c;i++)s.push([a[0]+(b[0]-a[0])*i/c,a[1]+(b[1]-a[1])*i/c,b[0]-a[0],b[1]-a[1]])}
    for(const[x,z,dx,dz]of s){const l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;/* cut across the width too, and take each point's own ground height, so the ground cannot poke through */
      const M=Math.max(1,Math.ceil(w/1.2));for(let j=0;j<=M;j++){const e=off-w/2+w*j/M,X=x+nx*e,Z=z+nz*e;v.push(X,Math.max(.06,H(X,Z))+lift,Z)}if(n)for(let j=0;j<M;j++){const p0=(n-1)*(M+1)+j,p1=n*(M+1)+j;ix.push(p0,p1,p0+1,p0+1,p1,p1+1)}n++}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setIndex(ix);q.computeVertexNormals();const r=new T.Mesh(q,m);r.receiveShadow=true;m.side=T.DoubleSide;world.add(r)};
  const tar=lam('#3a3840'),path=lam('#b9aa95'),white=lam('#eee9dc'),yellow=lam('#e8b92a');
  for(const r of roads){if(r.name==='Beach Road')continue;const w=Math.max(r.width||4,r.name==='Beach Road'?7.6:4);strip(r.points,0,w+4,.14,path);strip(r.points,0,w,.2,tar);if(r.name==='Beach Road'){strip(r.points,0,.2,.23,yellow);strip(r.points,-w/2+.35,.15,.23,white);strip(r.points,w/2-.35,.15,.23,white)}}
  /* the beach road is the library's own road with divider (RD-002, 24 m pieces), laid along the middle of the two mapped carriageways */
  const MIDR=4.25;let surf=.1;
  {const near_=LIB.make('RD-002'),lite=LIB.make('RD-002',{},{far:true}),m=LIB.measure(near_);
   const mid=v=>{const c=at(v);return[c.x+c.n[0]*MIDR,c.z+c.n[1]*MIDR]},ground=(x,z)=>Math.max(.06,H(x,z));
   near_.group.updateMatrixWorld(true);const hit=new T.Raycaster(new T.Vector3(2,9,2.95),new T.Vector3(0,-1,0)).intersectObject(near_.group,true)[0];if(hit)surf=hit.point.y;
   for(let v=-132;v<470;v+=24){const p=mid(v-12),q=mid(v+12),dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,y0=ground(p[0],p[1]),y1=ground(q[0],q[1]),over=Math.max(0,...[-9,0,9].map(e=>ground(x-dz/len*e,z+dx/len*e)-(y0+y1)/2));
     const g=(v>-60&&v<200?near_:lite).group.clone();g.scale.x*=(Math.hypot(len,y1-y0)+.15)/m.size[0];g.rotation.order='YXZ';g.rotation.set(0,Math.atan2(-dz,dx),Math.atan2(y1-y0,len));g.position.set(x,(y0+y1)/2+over+.02,z);g.traverse(o=>{if(o.isMesh){o.receiveShadow=true}});world.add(g)}}
  console.log('STATS road surface height',surf.toFixed(2));
  {const c=camera(seconds/2);shadow.at=[c[3],c[4],c[5]]}
  /* buildings */
  const beach=roads.filter(r=>r.name==='Beach Road'),near=(x,z,list)=>{let m=[1e9];for(const r of list)for(let i=0;i<r.points.length-1;i++){const q=segD(x,z,r.points[i],r.points[i+1]);if(q[0]<m[0])m=q}return m};
  const cols=['mint','yellow','pink','cream','blue','white'],cache=new Map(),stat={full:0,simple:0,plain:0,skipped:0,unfit:0},path2=Array.from({length:21},(_,i)=>{const c=camera(i*seconds/20);return[c[0],c[2]]});
  const far_=[[],[],[],[]];
  const block=(b,y,keep)=>{const sh=new T.Shape(b.footprint.map(p=>new T.Vector2(p[0],-p[1]))),q=new T.ExtrudeGeometry(sh,{depth:b.height_m||3.5,bevelEnabled:false});q.rotateX(-Math.PI/2);const m=new T.Mesh(q,block.m[(b.footprint.length+Math.round(b.height_m))%4]);m.position.y=y;m.castShadow=m.receiveShadow=true;
    if(keep)return m;if(GAME){q.translate(0,y,0);far_[(b.footprint.length+Math.round(b.height_m))%4].push(q)}else world.add(m);return m};
  block.m=['#e9dcc6','#dcc7b0','#c9d5cc','#e6cfc4'].map(lam);
  const fit=(b,r)=>{const f=Math.max(1,Math.round((b.height_m||3.5)/3.2));
    if(f>10)return;if((b.type==='apartment'||b.type==='office'||r.w>20)&&f>=3&&r.w>=15&&r.d>=15)return f<=5?['AP-001',f,18,30,18,30]:['AP-002',Math.max(6,f),18,30,21,36];
    if(f>4)return;if(b.type==='shop'&&f>=2)return['HC-002',f,6,13.5,10.5,16.5];if(f===4)return['HC-002',4,6,13.5,10.5,16.5];
    if(r.w>12.5)return['HC-003',Math.max(2,Math.min(3,f)),10.2,19.5,10.5,16.5];if(f===1)return['HS-002',0,6,12,9,15];return['HC-006',Math.min(3,f),7.2,13.5,12,19.5]};
  for(const b of bld){const p=b.footprint,cx=p.reduce((s,q)=>s+q[0],0)/p.length,cz=p.reduce((s,q)=>s+q[1],0)/p.length,dist=Math.min(...path2.slice(1).map((q,i)=>segD(cx,cz,path2[i],q)[0]));
    if(dist>FAR||inPoly(cx,cz,sea)){stat.skipped++;continue}const y=Math.max(.06,H(cx,cz));
    if(beach.some(r=>r.points.slice(1).some((q,i)=>{const a=r.points[i];return [0,.2,.4,.6,.8].some(u=>inPoly(a[0]+(q[0]-a[0])*u,a[1]+(q[1]-a[1])*u,p))}))){stat.onRoad=(stat.onRoad||0)+1;continue}
    if(Math.max(...p.map(q=>q[0]))-Math.min(...p.map(q=>q[0]))>60&&b.height_m<4){stat.onRoad=(stat.onRoad||0)+1;continue}
    if(dist>MID){block(b,y);stat.plain++;continue}
    const r=rect(p);let spec=null,F,W,Dp;
    if(r&&area(p)/(r.w*r.d)>.55){const q=near(cx,cz,roads),to=[q[1]-cx,q[2]-cz];
      const sides=[[r.v,r.w,r.d],[[-r.v[0],-r.v[1]],r.w,r.d],[r.u,r.d,r.w],[[-r.u[0],-r.u[1]],r.d,r.w]].sort((a,c)=>(c[0][0]*to[0]+c[0][1]*to[1])-(a[0][0]*to[0]+a[0][1]*to[1]));[F,W,Dp]=sides[0];spec=fit(b,{w:W,d:Dp})}
    if(!spec){block(b,y);stat.plain++;stat.unfit++;continue}
    const[code,fl,w0,w1,d0,d1]=spec,snap=(v,a,c)=>+(a+Math.round((Math.max(a,Math.min(c,v))-a)/1.5)*1.5).toFixed(1),w=Math.min(w1,snap(W,w0,w1)),d=Math.min(d1,snap(Dp,d0,d1)),far=dist>NEAR,colour=cols[Math.abs(Math.round(cx/7+cz/5))%cols.length];
    if(W/w<.6||W/w>1.4||Dp/d<.6||Dp/d>1.4){block(b,y);stat.plain++;stat.unfit++;continue}
    const variant=simple=>{const key=[code,fl,w,d,colour,simple].join();let c=cache.get(key);
      if(!c){const set={width:w,depth:d,colour};if(fl)set.floors=fl;const o=LIB.make(code,set,{far:simple});c={g:o.group,m:LIB.measure(o)};cache.set(key,c)}
      const inner=c.g.clone(),m=c.m,holder=new T.Group();inner.position.set(-(m.min[0]+m.size[0]/2),0,-(m.min[2]+m.size[2]/2));holder.add(inner);holder.scale.set(W/m.size[0],1,Dp/m.size[2]);holder.rotation.y=Math.atan2(F[0],F[1]);return holder};
    if(!GAME){const h=variant(false);h.position.set(r.c[0],y,r.c[1]);world.add(h);stat.full++;continue}
    const lod=new T.LOD();lod.position.set(r.c[0],y,r.c[1]);
    if(!far){lod.addLevel(variant(false),0);lod.addLevel(variant(true),NEAR,.06);stat.full++}else{lod.addLevel(variant(true),0);stat.simple++}
    const bm=block(b,y,true);bm.position.set(-r.c[0],0,-r.c[1]);lod.addLevel(bm,MID,.06);world.add(lod)}
  if(far_.some(a=>a.length)){const{mergeGeometries}=await import('../node_modules/three/examples/jsm/utils/BufferGeometryUtils.js');far_.forEach((a,i)=>{if(!a.length)return;const m=new T.Mesh(mergeGeometries(a),block.m[i]);m.castShadow=m.receiveShadow=true;world.add(m)})}
  /* palms added by rule along the sea side */
  const spots=[];for(let s=10;s<330;s+=13){const c=at(s),X=c.x-c.n[0]*10,Z=c.z-c.n[1]*10;if(!inPoly(X,Z,sea))spots.push([X,Math.max(.06,H(X,Z)),Z,(s*47)%360,.85+(s%5)*.06])}
  LIB.crowd('TR-008',world,spots);
  /* fill the empty ground: walls and houses, trees, poles, vehicles. Nothing may touch a road, a map building or another added thing */
  const added=[],num={house:0,tree:0,pole:0,wall:0,parked:0,moving:0};
  const local=bld.filter(b=>Math.min(...path2.map(q=>Math.hypot(b.footprint[0][0]-q[0],b.footprint[0][1]-q[1])))<260);
  const free=(x,z,r)=>!inPoly(x,z,sea)&&!roads.some(o=>o.points.slice(1).some((q,i)=>segD(x,z,o.points[i],q)[0]<Math.max(o.width||4,o.name==='Beach Road'?7.6:4)/2+2+r))
    &&!local.some(b=>inPoly(x,z,b.footprint)||b.footprint.some((q,i)=>segD(x,z,q,b.footprint[(i+1)%b.footprint.length])[0]<r+.5))&&!added.some(a=>Math.hypot(x-a[0],z-a[1])<r+a[2]);
  const Y=(x,z)=>Math.max(.06,H(x,z)),spot=(s,off)=>{const c=at(s);return[c.x+c.n[0]*off,c.z+c.n[1]*off,c]},made=new Map();
  const asset=(code,far)=>{const k=code+far;let c=made.get(k);if(!c){const o=LIB.make(code,{},{far});c={g:o.group,m:LIB.measure(o)};made.set(k,c)}return c};
  const rnd=i=>{const v=Math.sin(i*91.7)*43758.5;return v-Math.floor(v)};
  /* electric poles with wires along the inland kerb */
  for(let s=-10;s<270;s+=25){const[x,z,c]=spot(s,15.3);if(inPoly(x,z,sea))continue;const o=asset('PL-006',false).g.clone();o.position.set(x,Y(x,z),z);o.rotation.y=Math.atan2(-c.d[1],c.d[0]);world.add(o);added.push([x,z,.6]);num.pole++}
  /* houses in rows, each facing the road */
  const HOMES=['HC-001','HC-006','HS-003','HC-003','HS-002','HC-002','HS-006'];let n=0;
  for(const off of[18.5,37,56,76,96])for(let s=-22+(off%5);s<272;){const code=HOMES[n++%HOMES.length],far=asset(code,true),m=far.m,w=m.size[0],d=m.size[2],k=Math.min(1,12.5/w,15/d),W=w*k,D=d*k;
    const mid=s+W/2,c=at(mid),pts=[];for(let i=0;i<5;i++)for(let j=0;j<5;j++){const u=(i/4-.5)*W,v=off+j/4*D;pts.push([c.x+c.d[0]*u+c.n[0]*v,c.z+c.d[1]*u+c.n[1]*v])}
    if(!pts.every(p=>free(p[0],p[1],.4))){s+=3;continue}const[x,z]=spot(mid,off+D/2);s+=W+1.5;
    const hold=g=>{const q=g.clone(),h=new T.Group();q.position.set(-(m.min[0]+w/2),0,-(m.min[2]+d/2));h.add(q);h.scale.setScalar(k);h.rotation.y=Math.atan2(-c.n[0],-c.n[1]);return h};
    const dist=Math.min(...path2.map(q=>Math.hypot(x-q[0],z-q[1]))),lod=new T.LOD();lod.position.set(x,Y(x,z),z);if(dist<NEAR+20){lod.addLevel(hold(asset(code,false).g),0);lod.addLevel(hold(far.g),NEAR,.06)}else lod.addLevel(hold(far.g),0);world.add(lod);for(const p of pts)added.push([p[0],p[1],1.8]);num.house++}
  /* compound walls with a coping along the front of empty plots */
  const paint=['#d9c3a5','#c7d3c0','#e2b9a8','#c4cfe0'].map(lam),cap=lam('#8d8378');
  for(let s=-20;s<260;s+=7){const[x,z,c]=spot(s,16.8);if(![-3,0,3].every(u=>free(x+c.d[0]*u,z+c.d[1]*u,.4))||rnd(s+3)<.1)continue;const a=Math.atan2(-c.d[1],c.d[0]),y=Y(x,z);for(const[h,t,ly,mt]of[[1.5,.22,.75,paint[num.wall%4]],[.14,.34,1.57,cap]]){const q=new T.Mesh(new T.BoxGeometry(6.4,h,t),mt);q.position.set(x,y+ly,z);q.rotation.y=a;q.castShadow=q.receiveShadow=true;world.add(q)}for(const u of[-2.5,0,2.5])added.push([x+c.d[0]*u,z+c.d[1]*u,.5]);num.wall++}
  /* vehicles standing in the open ground */
  const PARK=['VH-002','VH-004','VH-009','VH-010','VH-006','VH-044'];
  for(let s=-5,i=0;s<230;s+=9,i++){const[x,z,c]=spot(s,i%3?33+rnd(i)*3:52+rnd(i)*3);if(!free(x,z,2.4))continue;const o=asset(PARK[i%PARK.length],false).g.clone();o.position.set(x,Y(x,z),z);o.rotation.y=Math.atan2(-c.d[1],c.d[0])+(i%2?Math.PI:0);world.add(o);added.push([x,z,2.4]);num.parked++}
  /* trees fill what is left, with grass under them */
  const KINDS=[['TR-007',2.6],['TR-008',2.6],['TR-005',3.6],['TR-003',3.8],['TR-011',1.3],['TR-012',1.6],['TR-010',2]],trees=KINDS.map(()=>[]),grass=lam('#7e9a55');let t=0;
  for(let off=17;off<112;off+=6)for(let s=-25;s<275;s+=6){t++;const k=(t*5+Math.floor(rnd(t)*3))%KINDS.length,[x,z]=spot(s+rnd(t)*4-2,off+rnd(t+7)*4-2),r=KINDS[k][1];if(!free(x,z,r*.8)||(off>60&&rnd(t+2)<.4))continue;
    trees[k].push([x,Y(x,z),z,(t*47)%360,.75+rnd(t+1)*.2]);added.push([x,z,r*.8]);num.tree++;const g=new T.Mesh(new T.CircleGeometry(r*.9,14),grass);g.rotation.x=-Math.PI/2;g.position.set(x,Y(x,z)+.08,z);g.receiveShadow=true;world.add(g)}
  trees.forEach((a,k)=>a.length&&LIB.crowd(KINDS[k][0],world,a));
  /* moving traffic, keeping left. Shadows are calculated once, so moving things carry their own soft shadow instead */
  const cv=document.createElement('canvas');cv.width=cv.height=128;const q=cv.getContext('2d'),gr=q.createRadialGradient(64,64,20,64,64,63);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gr;q.fillRect(0,0,128,128);
  const soft=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}),movers=[];
  [['VH-002',25,6,1],['VH-004',48,9,1],['VH-009',68,11,1],['VH-003',105,7,1],['VH-010',150,8,1],['VH-007',60,9,-1],['VH-002',95,6,-1],['VH-009',125,10,-1],['VH-038',175,8,-1],['VH-004',230,9,-1]].forEach(([code,s,v,dir])=>{const A=asset(code,false),g=new T.Group(),body=A.g.clone();body.traverse(o=>{if(o.isMesh)o.castShadow=false});g.add(body);
    const sh=new T.Mesh(new T.PlaneGeometry(A.m.size[0]*1.15,A.m.size[2]*1.3),soft);sh.rotation.x=-Math.PI/2;sh.position.y=.04;g.add(sh);world.add(g);movers.push({g,s,v,dir});num.moving++});
  const tick=t=>{for(const m of movers){const[x,z,c]=spot(m.s+m.dir*m.v*t,MIDR-m.dir*2.95);m.g.position.set(x,Math.max(.06,H(x,z))+surf+.03,z);m.g.rotation.y=Math.atan2(-c.d[1]*m.dir,c.d[0]*m.dir)}};tick(0);
  console.log('STATS',JSON.stringify({...stat,palms:spots.length,variants:cache.size,added:num}));return tick}
