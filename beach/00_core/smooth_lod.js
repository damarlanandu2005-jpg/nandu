/* SMOOTH DETAIL. One asset, one set of objects: the mesh itself gets lighter as it goes away and fuller as it comes near.
   Nothing is swapped for a different model. Uses meshoptimizer (MIT, meshopt_LICENSE.md) to thin each mesh in many small steps.
     const lod = await smooth(asset);          // once, after LIB.make(code)
     lod.update(camera, viewportHeight);       // every frame: detail follows the distance
     lod.quality = 40;                         // or fix it by hand, 0..100 (null = automatic)            */
import {T} from './ricks_style_kit.js';
import {MeshoptSimplifier as MS} from './meshopt_simplifier.module.js';
/* allowed shape error in metres for each step: step 0 is the full mesh */
const TOL=[0,.006,.012,.02,.03,.045,.065,.09,.125,.17,.23,.31,.4];
const MAXT=TOL[TOL.length-1];
export const tolOf=q=>MAXT*Math.pow(1-q/100,2.5),qOf=t=>100*(1-Math.pow(Math.min(1,t/MAXT),.4));
function ladder(geo,scale,span){MS.useExperimentalFeatures=true;const pos=geo.attributes.position,n=pos.count,P=new Float32Array(n*3);for(let i=0;i<n;i++){P[i*3]=pos.getX(i);P[i*3+1]=pos.getY(i);P[i*3+2]=pos.getZ(i)}
  const I=geo.index?Uint32Array.from(geo.index.array):Uint32Array.from({length:n},(_,i)=>i);
  /* find the separate pieces (a lamp bead, a brick, a column), so ones too small to see can rest */
  const up=new Int32Array(n).map((_,i)=>i),find=a=>{while(up[a]!==a)a=up[a]=up[up[a]];return a},join=(a,b)=>{a=find(a);b=find(b);if(a!==b)up[a]=b};
  const at=new Map;for(let i=0;i<n;i++){const k=Math.round(P[i*3]*2e3)+','+Math.round(P[i*3+1]*2e3)+','+Math.round(P[i*3+2]*2e3),j=at.get(k);if(j===undefined)at.set(k,i);else join(i,j)}
  for(let i=0;i<I.length;i+=3){join(I[i],I[i+1]);join(I[i],I[i+2])}
  const box=new Float32Array(n*6);for(let i=0;i<n;i++){box.set([1e9,1e9,1e9,-1e9,-1e9,-1e9],i*6)}
  for(let i=0;i<n;i++){const r=find(i)*6;for(let k=0;k<3;k++){box[r+k]=Math.min(box[r+k],P[i*3+k]);box[r+3+k]=Math.max(box[r+3+k],P[i*3+k])}}
  const size=v=>{const r=find(v)*6;return Math.hypot(box[r+3]-box[r],box[r+4]-box[r+1],box[r+5]-box[r+2])*scale};
  /* a thin piece (roof slab, step, board) may only move by a part of its thickness, so it never caves in */
  const safe=v=>{const r=find(v)*6,d=[box[r+3]-box[r],box[r+4]-box[r+1],box[r+5]-box[r+2]].sort((a,b)=>a-b);/* and a slanting cable or rail by a part of its real thickness (surface spread over its length) */
    const thick=area[find(v)]/(Math.PI*Math.hypot(...d)||1);return d[0]*scale<.004?.003:Math.min(d[0]*.22,thick*.3)*scale};
  const area=new Float32Array(n),A=new T.Vector3(),Bv=new T.Vector3(),Cv=new T.Vector3();
  for(let i=0;i<I.length;i+=3){A.fromArray(P,I[i]*3);Bv.fromArray(P,I[i+1]*3).sub(A);Cv.fromArray(P,I[i+2]*3).sub(A);area[find(I[i])]+=Bv.cross(Cv).length()/2}
  const AT=new Float32Array(n*6),nor=geo.attributes.normal,col=geo.attributes.color;for(let i=0;i<n;i++){if(nor){AT[i*6]=nor.getX(i);AT[i*6+1]=nor.getY(i);AT[i*6+2]=nor.getZ(i)}if(col){AT[i*6+3]=col.getX(i);AT[i*6+4]=col.getY(i);AT[i*6+5]=col.getZ(i)}}
  const W=[.06,.06,.06,.12,.12,.12];
  let cur=I;const out=[I];
  for(let L=1;L<TOL.length;L++){const e=Math.min(TOL[L],span*.02),keep=[];for(let i=0;i<cur.length;i+=3)if(size(cur[i])>Math.min(e*1.6,span*.025))keep.push(cur[i],cur[i+1],cur[i+2]);
    const group=new Map;for(let i=0;i<keep.length;i+=3){const lim=safe(keep[i]);let k=L;while(k>0&&TOL[k]>Math.min(lim,span*.02))k--;let a=group.get(k);if(!a)group.set(k,a=[]);a.push(keep[i],keep[i+1],keep[i+2])}
    const parts=[];for(const[k,a]of group){let t=Uint32Array.from(a);if(k&&t.length>36){const r=MS.simplifyWithAttributes(t,P,3,AT,6,W,null,0,TOL[k]/scale,['ErrorAbsolute'])[0];if(r.length)t=r}parts.push(t)}
    let next=new Uint32Array(parts.reduce((a,t)=>a+t.length,0));let w=0;for(const t of parts){next.set(t,w);w+=t.length}if(next.length<Math.min(cur.length,36))next=cur;cur=next;out.push(next)}
  const total=out.reduce((a,l)=>a+l.length,0),all=new Uint32Array(total),range=[];let o=0;for(const l of out){all.set(l,o);range.push([o,l.length]);o+=l.length}
  const g=new T.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.setIndex(new T.BufferAttribute(all,1));
  geo.computeBoundingSphere();geo.computeBoundingBox();g.boundingSphere=geo.boundingSphere.clone();g.boundingBox=geo.boundingBox.clone();g.setDrawRange(0,range[0][1]);return{g,range}}
/* BLOCKS. A big mesh is cut into ground squares, so squares out of view are skipped and each gets its own quality.
   A piece (a column, a slab) always stays whole, in the square where its middle is. */
const CELL=14,BIG=3000;
const cellOf=v=>Math.floor(v.x/CELL)+','+Math.floor(v.z/CELL);
const trisOf=g=>(g.index?g.index.count:g.attributes.position.count)/3;
function cut(m){const geo=m.geometry,pos=geo.attributes.position,n=pos.count,I=geo.index?geo.index.array:Uint32Array.from({length:n},(_,i)=>i);
  const up=new Int32Array(n).map((_,i)=>i),find=a=>{while(up[a]!==a)a=up[a]=up[up[a]];return a},join=(a,b)=>{a=find(a);b=find(b);if(a!==b)up[a]=b};
  const at=new Map;for(let i=0;i<n;i++){const k=Math.round(pos.getX(i)*2e3)+','+Math.round(pos.getY(i)*2e3)+','+Math.round(pos.getZ(i)*2e3),j=at.get(k);if(j===undefined)at.set(k,i);else join(i,j)}
  for(let i=0;i<I.length;i+=3){join(I[i],I[i+1]);join(I[i],I[i+2])}
  const boxes=new Map,v=new T.Vector3();for(let i=0;i<n;i++){const r=find(i);let b=boxes.get(r);if(!b)boxes.set(r,b=new T.Box3());b.expandByPoint(v.fromBufferAttribute(pos,i))}
  const key=new Map;for(const[r,b]of boxes)key.set(r,cellOf(b.getCenter(v).applyMatrix4(m.matrixWorld)));
  const cells=new Map;for(let i=0;i<I.length;i+=3){const k=key.get(find(I[i]));let a=cells.get(k);if(!a)cells.set(k,a=[]);a.push(I[i],I[i+1],I[i+2])}
  if(cells.size<2)return[geo];
  return[...cells.values()].map(ids=>{const map=new Map,from=[],index=ids.map(i=>{let j=map.get(i);if(j===undefined){map.set(i,j=from.length);from.push(i)}return j});
    const g=new T.BufferGeometry();for(const name in geo.attributes){const a=geo.attributes[name],s=a.itemSize,arr=new a.array.constructor(from.length*s);from.forEach((i,j)=>{for(let c=0;c<s;c++)arr[j*s+c]=a.array[i*s+c]});g.setAttribute(name,new T.BufferAttribute(arr,s,a.normalized))}
    g.setIndex(index);return g})}
/* a light copy of a laddered geometry: same data, its own step */
const twin=(g,range)=>{const c=new T.BufferGeometry();for(const k in g.attributes)c.setAttribute(k,g.attributes[k]);c.setIndex(g.index);c.boundingSphere=g.boundingSphere.clone();c.boundingBox=g.boundingBox.clone();c.setDrawRange(...range[0]);return c};
const dress=(q,m)=>{q.castShadow=m.castShadow;q.receiveShadow=m.receiveShadow;q.renderOrder=m.renderOrder;q.customDepthMaterial=m.customDepthMaterial;q.name=m.name;q.userData=m.userData;return q};
/* these looked different when thinned (before/after picture test, over 2% of their pixels), so they stay exactly as built */
export const KEEP=new Set('CT-014 HC-005 HP-002 HP-017 HP-023 HP-034 HS-001 HS-002 LM-016 NT-002 NT-003 NT-018 PL-006 PL-007 RP-042 RP-043 SP-006 ST-004 ST-006 ST-010 ST-011 ST-012 ST-015 ST-017 ST-018 ST-019 ST-020 ST-021 ST-022 ST-026 ST-027 ST-029 ST-030 ST-031 ST-032 ST-035 ST-039 ST-045 ST-046 ST-050 ST-051 ST-068 ST-077 ST-078 ST-080 ST-084 ST-085 ST-087 ST-088 ST-089 ST-090 ST-094 ST-095 ST-098 ST-102 TR-012 TR-018 TR-019 TR-020 TR-023'.split(' '));
const untouched=a=>{a.group.updateMatrixWorld(true);let t=0,n=0;a.group.traverse(o=>{if(o.isMesh){n++;t+=trisOf(o.geometry)*(o.isInstancedMesh?o.count:1)}});t=Math.round(t);return{kept:true,quality:null,fullWithin:0,box:new T.Box3().setFromObject(a.group),full:t,triangles:t,percent:100,blocks:n,inView:n,update(){}}};
export async function smooth(asset,onStep){await MS.ready;if(KEEP.has(asset.code))return untouched(asset);const list=[],meshes=[];asset.group.updateMatrixWorld(true);asset.group.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&o.geometry.attributes.position)meshes.push(o)});
  /* surfaces the asset reshapes every frame (water, flags) are left exactly as they are */
  const ver=()=>meshes.map(m=>m.geometry.attributes.position.version);asset.update?.(1.3);const v0=ver();asset.update?.(2.9);const v1=ver();asset.update?.(0);
  const still=meshes.filter((m,i)=>v0[i]===v1[i]&&!m.userData.noLod&&!m.isSkinnedMesh&&!m.geometry.morphAttributes.position&&!m.geometry.groups.length&&Object.entries(m.geometry.attributes).every(([k,a])=>a.isInstancedBufferAttribute||['position','normal','uv','color'].includes(k)));
  /* only big things with no doors are cut into blocks; the rest keep their own mesh objects, so doors and wheels work as before */
  const span=new T.Box3().setFromObject(asset.group).getSize(new T.Vector3()).length()||1,split=span>30&&!asset.leaves?.length;
  const M=new T.Matrix4(),W=new T.Matrix4(),C=new T.Color(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();let done=0,t0=performance.now();
  const rest=async()=>{if(performance.now()-t0>60){onStep?.(done/still.length);await new Promise(r=>setTimeout(r));t0=performance.now()}};
  /* put the blocks where the one big mesh was */
  const swap=(m,parts)=>{const h=new T.Group();h.position.copy(m.position);h.quaternion.copy(m.quaternion);h.scale.copy(m.scale);for(const x of parts)h.add(x);m.parent.add(h);m.parent.remove(m);h.updateMatrixWorld(true)};
  const add=(mesh,range,src)=>{const inst=mesh.isInstancedMesh;if(inst){mesh.computeBoundingBox();mesh.computeBoundingSphere()}const box=(inst?mesh.boundingBox:mesh.geometry.boundingBox).clone().applyMatrix4(mesh.matrixWorld);
    list.push({m:mesh,g:mesh.geometry,range,box,n:inst?mesh.count:1,L:0,src})};
  for(const m of still){const ws=m.getWorldScale(new T.Vector3()),world=Math.max(ws.x,ws.y,ws.z);
    if(m.isInstancedMesh){let scale=0;for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);M.decompose(p,q,s);scale=Math.max(scale,Math.abs(s.x),Math.abs(s.y),Math.abs(s.z))}
      const{g,range}=ladder(m.geometry,(scale||1)*world,span);
      const own=Object.values(m.geometry.attributes).some(a=>a.isInstancedBufferAttribute),cells=new Map;
      if(split&&!own&&trisOf(m.geometry)*m.count>BIG)for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);const k=cellOf(p.setFromMatrixPosition(W.multiplyMatrices(m.matrixWorld,M)));let a=cells.get(k);if(!a)cells.set(k,a=[]);a.push(i)}
      if(cells.size<2){m.geometry=g;add(m,range)}
      else{const parts=[...cells.values()].map(ids=>{const x=dress(new T.InstancedMesh(twin(g,range),m.material,ids.length),m);ids.forEach((i,j)=>{m.getMatrixAt(i,M);x.setMatrixAt(j,M);if(m.instanceColor){m.getColorAt(i,C);x.setColorAt(j,C)}});return x});swap(m,parts);for(const x of parts)add(x,range,m)}}
    else{const pieces=split&&trisOf(m.geometry)>BIG&&!m.children.length?cut(m):[m.geometry];
      if(pieces.length<2){const{g,range}=ladder(m.geometry,world,span);m.geometry=g;add(m,range)}
      else{const made=[];for(const piece of pieces){const{g,range}=ladder(piece,world,span);made.push([dress(new T.Mesh(g,m.material),m),range]);await rest()}swap(m,made.map(a=>a[0]));for(const[x,range]of made)add(x,range,m)}}
    done++;await rest()}
  const full=list.reduce((a,l)=>a+l.range[0][1]/3*l.n,0),eye=new T.Vector3(),view=new T.Frustum(),VP=new T.Matrix4();
  const whole=list.reduce((b,l)=>b.union(l.box),new T.Box3());
  const lod={quality:null,fullWithin:0,box:whole,full:Math.round(full),triangles:Math.round(full),percent:100,blocks:list.length,inView:list.length,
    update(cam,H){cam.updateMatrixWorld();cam.getWorldPosition(eye);view.setFromProjectionMatrix(VP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
      const px=2*Math.tan(cam.fov*Math.PI/360)/(cam.zoom*H);let tris=0,seen=0,near=1e9;
      /* close to the object (within fullWithin metres of it) everything is 100%; it eases into thinning by twice that distance */
      const F=this.fullWithin,x=F?Math.min(1,Math.max(0,(whole.distanceToPoint(eye)-F)/F)):1,ease=x*x*(3-2*x);
      for(const l of list){const d=l.box.distanceToPoint(eye),tol=this.quality==null?d*px*1.1*ease:tolOf(this.quality);
        let L=0;while(L+1<TOL.length&&TOL[L+1]<=tol)L++;
        if(L!==l.L){l.L=L;l.g.setDrawRange(...l.range[L])}
        /* day and night changes are made on the original mesh */
        if(l.src){if(l.m.material!==l.src.material)l.m.material=l.src.material;l.m.visible=l.src.visible}
        /* the renderer skips blocks outside the view by itself; this only counts what is left */
        if(view.intersectsBox(l.box)){tris+=l.range[L][1]/3*l.n;seen++;near=Math.min(near,d)}}
      this.triangles=Math.round(tris);this.inView=seen;this.percent=Math.round(this.quality??(near<1e9?qOf(near*px*1.1*ease):0))}};
  return lod}
