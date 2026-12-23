/* ROADKIT - shared road surfaces and road-shaping helpers on top of the approved style kit (kit itself is untouched). */
import {T,tex,rnd,reseed,mat,COLORS,put} from './ricks_style_kit.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {SZ} from './sizes.js';
export {SZ};
/* ---------- surfaces: tileable 6 m x 6 m colour + bump. UV everywhere = metres / 6 ---------- */
export const UVM=6;
const S={ // base, speckle colours, speckles, blotch colours, bump strength, roughness
  asphalt :['#55535c',['#8d8c9b','#6d6b78','#3b3a44','#a9a8b6','#4a4852','#77758a'],15000,['#46444d','#64626d'],2.2,.86],
  asphaltOld:['#66636a',['#9c98a0','#7d7982','#46444d','#b9b3b4','#8a8074'],15000,['#55525a','#7a746f'],2.6,.9],
  cement  :['#b9b2a6',['#a39c91','#cfc9bd','#8f887e','#d9d3c7'],9000,['#a89f92','#c9c1b3'],.9,.88],
  soil    :['#b98d63',['#96683f','#d3aa7e','#8a5c38','#c9a077','#a97a50'],9000,['#a87a50','#cba176'],2.4,.95],
  mud     :['#a06a3f',['#7d4d2b','#c08a5a','#6d4226','#b37a4c'],9000,['#8a5730','#b98155'],3,.93],
  concrete:['#a9a6a0',['#969289','#bdb9b1','#878379'],6000,['#9a968e','#b7b3ab'],.8,.85],
  grass   :['#55873a',['#41702c','#6f9f4a','#365f26','#8aac5a'],16000,['#4a7a33','#6a9446'],3,.95],
  paver   :['#c77a62',['#b0654f','#d98f76'],5000,['#b96d56','#d48a71'],2.6,.85]};
const cache={};
const blob=(g,x,y,r,w)=>{for(const dx of[-w,0,w])for(const dy of[-w,0,w])if(x+dx>-r&&x+dx<w+r&&y+dy>-r&&y+dy<w+r){g.beginPath();g.arc(x+dx,y+dy,r,0,7);g.fill()}};
export function surf(kind,o={}){const key=kind+JSON.stringify(o);if(cache[key])return cache[key];
  const[base,dots,n,blot,bump,rough]=S[kind],W=1024;let bc;
  const map=tex(W,W,g=>{const b=document.createElement('canvas');b.width=b.height=W;const h=b.getContext('2d');bc=b;
    g.fillStyle=base;g.fillRect(0,0,W,W);h.fillStyle='#808080';h.fillRect(0,0,W,W);
    for(let i=0;i<34;i++){const x=rnd(0,W),y=rnd(0,W),r=rnd(60,190);for(const dx of[-W,0,W])for(const dy of[-W,0,W]){const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,blot[i%2]+'66');q.addColorStop(1,blot[i%2]+'00');g.fillStyle=q;g.fillRect(x+dx-r,y+dy-r,2*r,2*r)}}
    for(let i=0;i<n;i++){const x=rnd(0,W),y=rnd(0,W),r=rnd(.7,i%9?2.3:4.2);g.fillStyle=dots[i%dots.length];blob(g,x,y,r,W);h.fillStyle=i%3?'#b8b8b8':'#4a4a4a';blob(h,x,y,r,W)}
    if(kind==='paver'){/* 200 x 100 mm blocks, staggered, rounded */const px=W/UVM,bw=px*.24,bh=px*.12;const nx=Math.round(W/bw),ny=Math.round(W/bh),w=W/nx,hh=W/ny;
      for(let j=0;j<ny;j++)for(let i=-1;i<nx;i++){const x=i*w+(j%2)*w/2,y=j*hh,c=['#c77a62','#bd705a','#d1866d','#c98a6a','#a9604d'][(i*7+j*13+50)%5];g.fillStyle=c+'88';g.fillRect(x,y,w,hh);g.strokeStyle='#6f4335';g.lineWidth=2.4;g.beginPath();g.roundRect(x+1,y+1,w-2,hh-2,4);g.stroke();h.strokeStyle='#101010';h.lineWidth=3;h.beginPath();h.roundRect(x+1,y+1,w-2,hh-2,4);h.stroke()}}
  },[1,1]);
  const bt=new T.CanvasTexture(bc);bt.wrapS=bt.wrapT=T.RepeatWrapping;bt.anisotropy=8;
  return cache[key]=new T.MeshStandardMaterial({map,bumpMap:bt,bumpScale:bump,roughness:rough,vertexColors:true,envMapIntensity:.6,...o});}
/* road paint: worn, chipped edges */
export function paint(col='#f2efe2',wear=.5){const k='P'+col+wear;if(cache[k])return cache[k];
  const a=tex(512,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<900*wear;i++){g.fillStyle=i%4?'#000':'#777';blob(g,rnd(0,w),rnd(0,h),rnd(.6,i%14?2.6:6),w)}},[1,1]);a.colorSpace=T.NoColorSpace;
  return cache[k]=new T.MeshStandardMaterial({color:col,alphaMap:a,alphaTest:.45,roughness:.6,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,envMapIntensity:.6});}
export const YEL='#f6c927',WHT='#f2efe2';
/* ---------- paths. at(s) -> x,z and direction tx,tz. Across-offset z>0 is to the RIGHT of travel (+z when travelling +x) ---------- */
export const line=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),tx=(x1-x0)/L,tz=(z1-z0)/L;return{len:L,at:s=>({x:x0+tx*s,z:z0+tz*s,tx,tz}),step:1}};
export const straight=(x0=-6,x1=6)=>line(x0,0,x1,0);
/* arc: centre, radius, angles in radians (x=cx+cos a*r, z=cz+sin a*r) */
export const arc=(cx,cz,r,a0,a1)=>{const L=Math.abs(a1-a0)*r,d=Math.sign(a1-a0);return{len:L,at:s=>{const a=a0+d*s/r;return{x:cx+Math.cos(a)*r,z:cz+Math.sin(a)*r,tx:-Math.sin(a)*d,tz:Math.cos(a)*d}},step:Math.min(.6,r*.08)}};
export const P=(p,s,z)=>{const q=p.at(s);return[q.x-q.tz*z,q.z+q.tx*z,q]};
/* ---------- sweep a cross-section [[z,y],...] along a path. The one tool for road tops, shoulders, footpaths, barriers, girders, drains.
   o: s0,s1 part of the path; step; dz = subdivide across; y(s,z,y0) = height function (ramps, humps, potholes, noise);
   shade(s,z) = brightness 0..1.3 (wheel tracks, dirt); caps = close the two ends; flat = hard edges between profile segments ---------- */
export function sweep(parent,path,prof,material,o={}){
  const s0=o.s0??0,s1=o.s1??path.len,st=o.step??path.step,n=Math.max(1,Math.round((s1-s0)/st)),pos=[],uv=[],col=[],idx=[];let rows=[];
  const us=Math.max(1,Math.round(path.len/UVM))*UVM/path.len;
  const segs=[];let run=0;for(let j=0;j<prof.length-1;j++){const[a,b]=[prof[j],prof[j+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=o.dz?Math.max(1,Math.round(l/o.dz)):1;const seg=[];const flat=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]);
    for(let k=0;k<=m;k++){const t=k/m;seg.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,flat?null:run+l*t])}run+=l;segs.push(seg)}
  const strips=o.flat===false?[segs.flatMap((s,i)=>i?s.slice(1):s)]:segs;
  let base=0;for(const seg of strips){const m=seg.length;for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n;for(const[z,y0,v]of seg){const[x,zz]=P(path,s,z);const y=o.y?o.y(s,z,y0):y0;pos.push(x,y,zz);uv.push(s*us/UVM,(v??z)/UVM);const c=o.shade?o.shade(s,z):1;col.push(c,c,c)}}
    for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=base+i*m+j,b=a+1,c=a+m,d=c+1;idx.push(a,b,c,b,d,c)}base+=(n+1)*m}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();{const nn=g.attributes.normal;let q=0;for(let i=0;i<nn.count;i++)q+=nn.getY(i);if(q<-.01*nn.count){for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}g.setIndex(idx);g.computeVertexNormals()}}
  const mt=typeof material==='string'?surf(material):material;if(mt.side!==T.DoubleSide&&!o.keepSide)mt.side=T.DoubleSide;
  const mesh=put(parent,g,mt);
  if(o.caps)for(const s of[s0,s1]){const sh=new T.Shape(prof.map(p=>new T.Vector2(p[0],o.y?o.y(s,p[0],p[1]):p[1]))),c=new T.ShapeGeometry(sh),q=c.attributes.position,u=c.attributes.uv,w=[];for(let i=0;i<q.count;i++){const z=q.getX(i),y=q.getY(i),[x,zz]=P(path,s,z);u.setXY(i,z/UVM,y/UVM);q.setXYZ(i,x,y,zz);w.push(1,1,1)}c.setAttribute('color',new T.Float32BufferAttribute(w,3));c.computeVertexNormals();put(parent,c,mt)}
  return mesh}
/* flat filled area from [x,z] outline (junction middles, islands). o.y height, o.holes */
export function area(parent,pts,material,o={}){const sh=new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])));for(const h of o.holes||[])sh.holes.push(new T.Path(h.map(p=>new T.Vector2(p[0],-p[1]))));
  const g=new T.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const q=g.attributes.position,u=g.attributes.uv,w=[];for(let i=0;i<q.count;i++){u.setXY(i,q.getX(i)/UVM,q.getZ(i)/UVM);w.push(1,1,1)}g.setAttribute('color',new T.Float32BufferAttribute(w,3));return put(parent,g,typeof material==='string'?surf(material):material,0,o.y??SZ.ROAD,0)}
/* painted line along a path. z = across offset, w width, dash [on,off] with start gap */
export function mark(parent,path,z,o={}){const w=o.w??SZ.LINE,y=o.y??SZ.ROAD,m=paint(o.col??WHT,o.wear??.5),f=(a,b)=>sweep(parent,path,[[z-w/2,y+.004],[z+w/2,y+.004]],m,{s0:a,s1:b,y:o.yf?(s,zz,yy)=>o.yf(s,zz)+.006:undefined,step:o.step});
  if(!o.dash)return f(o.s0??0,o.s1??path.len);const[on,off]=o.dash;for(let s=(o.s0??0)+(o.start??off/2);s<(o.s1??path.len)-.01;s+=on+off)f(s,Math.min(s+on,o.s1??path.len))}
/* painted shape from [x,z] outline: arrows, zebra bars, stop lines, letters */
export const stencil=(parent,pts,o={})=>area(parent,pts,paint(o.col??WHT,o.wear??.5),{y:(o.y??SZ.ROAD)+.005,holes:o.holes});
/* wheel-track shading for lanes centred at each z in cs */
export const tracks=(...cs)=>(s,z)=>{let k=1;for(const c of cs)for(const d of[-.85,.85]){const q=Math.abs(z-c-d);if(q<.45)k-=.13*(1-q/.45)}return k+.03*Math.sin(s*1.7+z*2.3)};
/* ---------- kerb stones: rounded, alternating colours, follow any path. z = centre line of the kerb ---------- */
const kerbMat=c=>mat.matte(c,{roughness:.6});
export function kerb(parent,path,z,o={}){const w=o.w??SZ.KERB_W,top=o.top??SZ.FOOT,bot=o.bot??.02,cols=o.cols??[COLORS.yellow,COLORS.dark],s0=o.s0??0,s1=o.s1??path.len;
  const[a]=[P(path,s0,z)],b=P(path,s0+.01,z),k=Math.hypot(b[0]-a[0],b[1]-a[1])/.01,n=Math.max(1,Math.round((s1-s0)*k/SZ.KERB_LEN)),L=(s1-s0)*k/n,geo=new RoundedBoxGeometry(L-.012,top-bot,w,3,.035),M=new T.Matrix4(),q=new T.Quaternion(),U=new T.Vector3(0,1,0);
  return cols.map((c,ci)=>{const ids=[];for(let i=ci;i<n;i+=cols.length)ids.push(i);if(!ids.length)return;const m=new T.InstancedMesh(geo,kerbMat(c),ids.length);ids.forEach((i,j)=>{const s=s0+(s1-s0)*(i+.5)/n,[x,zz,t]=P(path,s,z);q.setFromAxisAngle(U,-Math.atan2(t.tz,t.tx)+rnd(-.008,.008));M.compose(new T.Vector3(x,(top+bot)/2+(o.yf?o.yf(s):0)+rnd(-.004,.004),zz),q,new T.Vector3(1,1,1));m.setMatrixAt(j,M)});m.castShadow=m.receiveShadow=true;parent.add(m);return m})}
/* ---------- loose stones: smooth lumpy pebbles, instanced. where() -> [x,y,z] or null; size range in metres ---------- */
const pebG=()=>cache.peb||(cache.peb=[0,1,2].map(k=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.2*Math.sin(x*2.6+k*2)*Math.sin(z*3.1+k)+.14*Math.sin(y*4+k*5);p.setXYZ(i,x*f*1.25,y*f*.7,z*f)}g.computeVertexNormals();
  /* icosahedron is non-indexed: use the radial direction for smooth shading */const n=g.attributes.normal;for(let i=0;i<p.count;i++){const v=new T.Vector3(p.getX(i)/1.56,p.getY(i)/.49,p.getZ(i)).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g}));
export const STONE_COLS={asphalt:['#7b7986','#5f5d69','#a3a1ad','#46444d'],soil:['#c7ab8a','#9b7a5a','#8b8078','#d8c4a4','#75604c'],grey:['#8f8b86','#b3aea6','#6f6b68','#c9c3b8']};
export function stones(parent,n,where,o={}){const cols=(Array.isArray(o.cols)?o.cols:STONE_COLS[o.cols??'soil']).map(c=>new T.Color(c)),[r0,r1]=o.r??[.008,.035],M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
  pebG().forEach((g,k)=>{const L=[];for(let i=k;i<n;i+=3){const p=where();if(p)L.push(p)}if(!L.length)return;const m=new T.InstancedMesh(g,mat.matte('#ffffff',{roughness:.8}),L.length);L.forEach((p,i)=>{const r=r0+(r1-r0)*Math.pow(rnd(),2.4);q.setFromEuler(e.set(rnd(-.4,.4),rnd(0,6.3),rnd(-.4,.4)));M.compose(new T.Vector3(p[0],p[1]+r*.35,p[2]),q,new T.Vector3(r,r,r));m.setMatrixAt(i,M);m.setColorAt(i,cols[i%cols.length])});m.castShadow=r1>.02;m.receiveShadow=true;parent.add(m)})}
/* stones along a path between offsets z0..z1; y number or (s,z)=>y */
export const stonesAlong=(parent,path,n,z0,z1,y,o)=>stones(parent,n,()=>{const s=rnd(0,path.len),z=rnd(z0,z1),[x,zz]=P(path,s,z);return[x,typeof y==='function'?y(s,z):y,zz]},o);
/* ragged dust / soil creeping over a road edge: from offset z0 (solid) to z1 (gone) */
export function dust(parent,path,z0,z1,y,kind='soil',o={}){const k='D'+kind;const m=cache[k]||(cache[k]=(()=>{const a=tex(1024,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=Math.pow(rnd(),1.9),r=rnd(1.5,7)*(1.1-v);const X=rnd(0,w);g.fillStyle='#fff';for(const d of[-w,0,w]){g.beginPath();g.arc(X+d,h-v*h,r,0,7);g.fill()}}},[1,1]);a.colorSpace=T.NoColorSpace;a.wrapT=T.ClampToEdgeWrapping;const b=surf(kind).clone();b.alphaMap=a;b.alphaTest=.5;b.map=surf(kind).map;b.polygonOffset=true;b.polygonOffsetFactor=-2;b.polygonOffsetUnits=-2;b.side=T.DoubleSide;a.channel=1;return b})());
  const n=Math.max(1,Math.round(path.len/(o.step??.5))),pos=[],uv=[],u1=[],col=[],idx=[],rep=Math.max(1,Math.round(path.len/6));for(let i=0;i<=n;i++){const s=path.len*i/n;for(const[z,v]of[[z0,0],[z1,1]]){const[x,zz]=P(path,s,z);pos.push(x,(typeof y==='function'?y(s,z):y)+.003,zz);uv.push(s/UVM,z/UVM);u1.push(s/path.len*rep,v);col.push(1,1,1)}if(i){const a=i*2-2;z1>z0?idx.push(a,a+1,a+2,a+1,a+3,a+2):idx.push(a,a+2,a+1,a+1,a+2,a+3)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('uv1',new T.Float32BufferAttribute(u1,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);const q=put(parent,g,m);q.castShadow=false;return q}
/* branching crack: thin dark ribbon, wandering */
export function crack(parent,x,z,len,ang,y=SZ.ROAD,w=.018){const m=cache.crk||(cache.crk=new T.MeshStandardMaterial({color:'#25232b',roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));const pos=[],idx=[];let k=0;
  const go=(x,z,a,L,w)=>{const n=Math.max(3,Math.round(L/.09)),st=k;for(let i=0;i<=n;i++){const q=w*(1-i/n)*(.6+rnd(0,.8))/2+.001,nx=-Math.sin(a),nz=Math.cos(a);pos.push(x+nx*q,y+.003,z+nz*q,x-nx*q,y+.003,z-nz*q);if(i){const b=st+i*2;idx.push(b-2,b-1,b,b-1,b+1,b)}k+=2;if(L>.6&&i>1&&i<n-2&&rnd()<.13)br.push([x,z,a+(rnd()<.5?-1:1)*rnd(.5,1.1),L*rnd(.2,.45),w*.7]);a+=rnd(-.42,.42);x+=Math.cos(a)*L/n;z+=Math.sin(a)*L/n}};
  const br=[];go(x,z,ang,len,w);for(let i=0;i<br.length&&i<7;i++)go(...br[i]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));g.setIndex(idx);const q=put(parent,g,m);q.castShadow=false;return q}
/* ---------- the standard edges, so every piece joins ---------- */
/* asphalt/cement slab from z=-hw..hw, top at ROAD, sides to 0 */
export const roadTop=(parent,path,z0,z1,kind='asphalt',o={})=>sweep(parent,path,[[z0,0],[z0,SZ.ROAD],[z1,SZ.ROAD],[z1,0]],surf(kind),{dz:.25,caps:true,...o});
/* earth shoulder from road edge down to the ground, with dust and stones. side=+1/-1 */
export function shoulder(parent,path,side,z0,z1,o={}){const h=(s,z)=>{const t=Math.min(1,Math.max(0,(Math.abs(z)-z0)/(z1-z0)));return (SZ.ROAD-.015)*(1-t*t*.8)+.012*Math.sin(s*2.1+z*3)*Math.sin(Math.PI*t)*Math.min(1,s,path.len-s)};
  sweep(parent,path,[[side*(z0-.02),0],[side*(z0-.02),.08],[side*(z0+z1)/2,.05],[side*z1,.02],[side*z1,0]],surf(o.kind??'soil'),{dz:.2,step:.4,caps:true,y:(s,z,y0)=>y0===0?0:h(s,z)});dust(parent,path,side*(z0-.03),side*(z0-(o.creep??.45)),SZ.ROAD,o.kind??'soil');
  stonesAlong(parent,path,Math.round(path.len*(o.stones??26)),side*(z0-.35),side*z1,(s,z)=>Math.abs(z)<z0?SZ.ROAD:h(s,z),{r:[.008,.045]})}
/* footpath: kerb + paver top + back edge. side=+1/-1, from z0 (kerb face) to z1 */
export function footpath(parent,path,side,z0,z1,o={}){kerb(parent,path,side*(z0+SZ.KERB_W/2),o);sweep(parent,path,[[side*(z0+SZ.KERB_W-.02),0],[side*(z0+SZ.KERB_W-.02),SZ.FOOT-.008],[side*z1,SZ.FOOT-.008],[side*z1,0]],surf(o.kind??'paver'),{caps:true,shade:(s,z)=>.94+.06*Math.sin(s*1.3+z*2)})}
/* divider body: two kerbs + fill between -hw..hw */
export function median(parent,path,hw=SZ.MEDIAN/2,fill='soil',o={}){for(const d of[-1,1])kerb(parent,path,d*(hw-SZ.KERB_W/2),o);sweep(parent,path,[[-(hw-SZ.KERB_W+.02),0],[-(hw-SZ.KERB_W+.02),SZ.FOOT-.03],[0,SZ.FOOT+(o.crown??.05)],[hw-SZ.KERB_W+.02,SZ.FOOT-.03],[hw-SZ.KERB_W+.02,0]],surf(fill),{dz:.3,step:.4,caps:true})}
/* merge helper: many small meshes with the same material -> one, keeps things fast. Call on a group of static parts */
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export function mergeStatic(group,keep=[]){group.updateMatrixWorld(true);const inv=group.matrixWorld.clone().invert(),by=new Map(),K=new Set(keep),del=[];
  (function w(o){if(K.has(o))return;if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)){const at=Object.keys(o.geometry.attributes).sort().join(),k=o.material.uuid+at+o.castShadow;(by.get(k)||by.set(k,[]).get(k)).push(o);del.push(o)}for(const c of o.children)w(c)})(group);
  for(const l of by.values()){if(l.length<2)continue;const gs=l.map(o=>{let g=o.geometry.clone();if(g.index)g=g.toNonIndexed();return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))});const m=mergeGeometries(gs);if(!m)continue;const q=new T.Mesh(m,l[0].material);q.castShadow=l[0].castShadow;q.receiveShadow=true;q.renderOrder=l[0].renderOrder;for(const o of l){if(o.children.length){const e=new T.Group();e.position.copy(o.position);e.quaternion.copy(o.quaternion);e.scale.copy(o.scale);[...o.children].forEach(c=>e.add(c));o.parent.add(e)}o.parent.remove(o)}group.add(q)}return group}
