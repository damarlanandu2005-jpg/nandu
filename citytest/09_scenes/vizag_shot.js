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
    for(const[x,z,dx,dz]of s){const l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;for(const e of[off-w/2,off+w/2]){const X=x+nx*e,Z=z+nz*e;v.push(X,H(x,z)+lift,Z)}if(n)ix.push(2*n-2,2*n,2*n-1,2*n-1,2*n,2*n+1);n++}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setIndex(ix);q.computeVertexNormals();const r=new T.Mesh(q,m);r.receiveShadow=true;m.side=T.DoubleSide;world.add(r)};
  const tar=lam('#3a3840'),path=lam('#b9aa95'),white=lam('#eee9dc'),yellow=lam('#e8b92a');
  for(const r of roads){const w=Math.max(r.width||4,r.name==='Beach Road'?10:4);strip(r.points,0,w+4,.14,path);strip(r.points,0,w,.2,tar);if(r.name==='Beach Road'){strip(r.points,0,.2,.23,yellow);strip(r.points,-w/2+.35,.15,.23,white);strip(r.points,w/2-.35,.15,.23,white)}}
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
  console.log('STATS',JSON.stringify({...stat,palms:spots.length,variants:cache.size}))}
