/* SEEN. Draws only the parts of an asset that can be seen from where the camera is.
     const s = makeSeen(asset, renderer);      // after LIB.make (and after smooth(), if used)
     while (!s.done) s.bakeStep();             // one view per call: looks at the asset from many sides
     s.update(camera, viewportHeight);         // every frame, after smooth's update
     s.full();                                 // draw everything (shadow pass, cut open, switched off)
   Each mesh is split into small pieces. A piece is drawn when it was visible from a direction close to the camera's.
   See-through surfaces and moving parts are always drawn and never hide anything.
   s.far is a very cheap box model of the asset, for when it is tiny on screen. */
import {T} from './ricks_style_kit.js';
const AZ=16,EL=[-30,-12,0,10,22,38,55,72,90].map(d=>d*Math.PI/180),SIZE=1024,WORDS=Math.ceil(AZ*EL.length/32);
const VIEWS=[];EL.forEach((el,e)=>{for(let a=0;a<(e===EL.length-1?1:AZ);a++)VIEWS.push({e,a,el:Math.min(el,1.5698),az:a/AZ*Math.PI*2})});
const see=m=>!m.transparent&&m.opacity>=1&&!m.alphaTest&&m.depthWrite&&m.visible&&!m.wireframe;

/* saved visibility: bits packed and gzipped, checked against the pieces of the asset as built here */
const zip=async(u8,dir)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new dir('gzip'))).arrayBuffer());
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
export const unpack=async text=>new Uint32Array((await zip(Uint8Array.from(atob(text),c=>c.charCodeAt(0)),DecompressionStream)).buffer);
export const pack=async words=>b64(await zip(new Uint8Array(words.buffer),CompressionStream));

/* opt.data: {n, sig, m (Uint32Array), wide, off} from an earlier bake: nothing is worked out again */
export function makeSeen(asset,R,opt={}){
  let data=opt.data||null;
  const root=asset.group;root.updateMatrixWorld(true);
  const all=[];root.traverse(o=>{if(o.isMesh)all.push(o)});
  /* what moves: open everything, run the animation, and see what changed */
  const state=()=>all.map(m=>{let v=m.geometry.attributes.position.version+(m.instanceMatrix?.version||0)*1000;return v+':'+m.matrixWorld.elements.join()});
  const s0=state();asset.setOpen?.(1);root.updateMatrixWorld(true);const s1=state();asset.setOpen?.(0);root.updateMatrixWorld(true);
  const s2=state();asset.update?.(2.9);root.updateMatrixWorld(true);const s3=state();asset.update?.(0);root.updateMatrixWorld(true);
  /* doors, bonnets and lids hide what is behind them while shut */
  const doors=all.filter((m,i)=>s0[i]!==s1[i]&&s2[i]===s3[i]&&!Array.isArray(m.material)&&see(m.material)&&m.visible),shutters=[];
  /* measured from where the asset stands, so placing it in a scene is not mistaken for a door opening */
  const PM=new T.Matrix4(),DM=new T.Matrix4(),pose=()=>{let h=0;if(root.parent)PM.copy(root.parent.matrixWorld).invert();else PM.identity();for(const m of doors){const a=m.isInstancedMesh?m.instanceMatrix.array:DM.multiplyMatrices(PM,m.matrixWorld).elements;for(let i=0;i<a.length;i++)h+=a[i]*((i%31)+1)}return h};
  const box=new T.Box3().setFromObject(root),dim=box.getSize(new T.Vector3()),radius=Math.max(.3,dim.length()/2),CELL=Math.max(.45,radius/22);
  const centre=[],boxes=[],size=[],meshes=[],idScene=new T.Scene(),v=new T.Vector3(),w=new T.Vector3(),M=new T.Matrix4(),W=new T.Matrix4(),col=new T.Color();
  const newPiece=()=>{boxes.push(new T.Box3());return boxes.length-1};
  const idMat=(vc,side)=>new T.MeshBasicMaterial({vertexColors:vc,side,fog:false,toneMapped:false});
  const rgb=(n)=>[(n&255)/255,(n>>8&255)/255,(n>>16&255)/255];
  all.forEach((m,mi)=>{const geo=m.geometry,pos=geo.attributes.position;
    if(!pos||Array.isArray(m.material)||s0[mi]!==s1[mi]||s2[mi]!==s3[mi]||m.isSkinnedMesh||geo.groups.length||!see(m.material)||!m.visible)return;
    const n=pos.count,I=geo.index?geo.index.array:Uint32Array.from({length:n},(_,i)=>i),start=geo.drawRange.start,count=Math.min(geo.drawRange.count,I.length-start);
    if(m.isInstancedMesh){const first=boxes.length,mat=idMat(false,m.material.side),q=new T.InstancedMesh(geo.clone(),mat,m.count);q.geometry.setDrawRange(start,count);geo.computeBoundingBox();
      for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);const id=newPiece();size[id]=count/3;q.setMatrixAt(i,M);q.setColorAt(i,col.setRGB(...rgb(id+1)));boxes[id].copy(geo.boundingBox).applyMatrix4(W.multiplyMatrices(m.matrixWorld,M))}
      q.matrixAutoUpdate=false;q.matrix.copy(m.matrixWorld);q.frustumCulled=false;idScene.add(q);
      meshes.push({m,inst:true,first,n:m.count,range:[start,count],matrix:m.instanceMatrix.array.slice(),color:m.instanceColor?.array.slice(),tris:count/3});return}
    /* connected pieces, long ones cut by ground cell */
    const up=new Int32Array(n).map((_,i)=>i),find=a=>{while(up[a]!==a)a=up[a]=up[up[a]];return a},join=(a,b)=>{a=find(a);b=find(b);if(a!==b)up[a]=b};
    const at=new Map;for(let i=0;i<n;i++){const k=Math.round(pos.getX(i)*2e3)+','+Math.round(pos.getY(i)*2e3)+','+Math.round(pos.getZ(i)*2e3),j=at.get(k);if(j===undefined)at.set(k,i);else join(i,j)}
    for(let i=start;i<start+count;i+=3){join(I[i],I[i+1]);join(I[i],I[i+2])}
    const ids=new Map,vert=new Int32Array(n).fill(-1),P=[],C=[],J=new Uint32Array(count),dup=new Map;
    for(let i=0;i<count;i+=3){let cx=0,cy=0,cz=0;for(let k=0;k<3;k++){v.fromBufferAttribute(pos,I[start+i+k]);cx+=v.x/3;cy+=v.y/3;cz+=v.z/3}
      const key=find(I[start+i])+':'+Math.floor(cx/CELL)+','+Math.floor(cy/CELL)+','+Math.floor(cz/CELL);let id=ids.get(key);if(id===undefined){ids.set(key,id=newPiece());size[id]=0}size[id]++;
      for(let k=0;k<3;k++){const x=I[start+i+k];v.fromBufferAttribute(pos,x);if(vert[x]<0)vert[x]=id;boxes[id].expandByPoint(w.copy(v).applyMatrix4(m.matrixWorld));
        /* one copy of a corner for each piece that uses it */
        const dk=x*1e6+id;let j=dup.get(dk);if(j===undefined){dup.set(dk,j=P.length/3);P.push(v.x,v.y,v.z);const c=id+1;C.push(c&255,c>>8&255,c>>16&255)}J[i+k]=j}}
    if(!data){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(Uint8Array.from(C),3,true));g.setIndex(new T.BufferAttribute(J,1));
      const q=new T.Mesh(g,idMat(true,m.material.side));q.matrixAutoUpdate=false;q.matrix.copy(m.matrixWorld);q.frustumCulled=false;idScene.add(q)}
    meshes.push({m,src:geo,vert,I:Uint32Array.from(I),tris:count/3})});
  /* shut doors stand in the ID picture as blanks: they hide, and are never hidden */
  if(!data)for(const m of doors){const mat=new T.MeshBasicMaterial({color:0,side:m.material.side,fog:false,toneMapped:false});let q;
    if(m.isInstancedMesh){q=new T.InstancedMesh(m.geometry.clone(),mat,m.count);for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);q.setMatrixAt(i,M)}}else q=new T.Mesh(m.geometry.clone(),mat);
    q.matrixAutoUpdate=false;q.matrix.copy(m.matrixWorld);q.frustumCulled=false;idScene.add(q);shutters.push(q)}
  const shut=pose();
  const np=boxes.length,show=new Uint8Array(np).fill(1);let sig=np|0;for(let p=0;p<np;p++)sig=(Math.imul(sig,31)+size[p])|0;
  /* where the pieces are, as one number: the same pieces in other places must not pass */
  let at=0;boxes.forEach((b,p)=>{at+=((p%13)+1)*(b.min.x+b.max.x+3*(b.min.y+b.max.y)+7*(b.min.z+b.max.z))/2});at=Math.round(at*10)/10;
  if(data&&(data.n!==np||data.sig!==sig||data.m.length!==np*WORDS||data.at!==undefined&&Math.abs(data.at-at)>1+np*.05))data=null;
  const bad=!!opt.data&&!data,mask=data?data.m:new Uint32Array(np*WORDS);
  for(const b of boxes)centre.push(b.getCenter(new T.Vector3()));
  const rt=new T.WebGLRenderTarget(SIZE,SIZE),px=new Uint8Array(SIZE*SIZE*4),cam=new T.OrthographicCamera(),corner=new T.Vector3(),mid=box.getCenter(new T.Vector3());
  let step=0;
  function bakeStep(){const V=VIEWS[step];
    const d=new T.Vector3(Math.sin(V.az)*Math.cos(V.el),Math.sin(V.el),Math.cos(V.az)*Math.cos(V.el));
    cam.position.copy(mid).addScaledVector(d,radius*3);cam.lookAt(mid);cam.updateMatrixWorld();
    /* frame the asset tightly from this side, for the finest pixels */
    let x=0,y=0;for(let i=0;i<8;i++){corner.set(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).applyMatrix4(cam.matrixWorldInverse);x=Math.max(x,Math.abs(corner.x));y=Math.max(y,Math.abs(corner.y))}
    Object.assign(cam,{left:-x,right:x,top:y,bottom:-y,near:.01,far:radius*6});cam.updateProjectionMatrix();
    const old=R.getRenderTarget(),clear=R.getClearColor(new T.Color()),alpha=R.getClearAlpha(),auto=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;
    R.setRenderTarget(rt);R.setClearColor(0,1);
    const azs=V.e===EL.length-1?AZ:1;
    R.clear();R.render(idScene,cam);R.readRenderTargetPixels(rt,0,0,SIZE,SIZE,px);mark(mask,V,azs);
    R.setRenderTarget(old);R.setClearColor(clear,alpha);R.shadowMap.autoUpdate=auto;
    if(++step===VIEWS.length)finish()}
  function mark(into,V,azs){const u=new Uint32Array(px.buffer);let last=0;
    for(let i=0;i<u.length;i++){const id=u[i]&0xffffff;if(!id||id===last)continue;last=id;const p=id-1;for(let k=0;k<azs;k++){const bit=V.e*AZ+(azs>1?k:V.a);into[p*WORDS+(bit>>5)]|=1<<(bit&31)}}}
  let far=null;const stats={full:0,drawn:0,pieces:np,hiddenPieces:0};
  function finish(){idScene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});rt.dispose();
    for(const x of meshes){if(x.inst)continue;const g=new T.BufferGeometry();for(const k in x.src.attributes)g.setAttribute(k,x.src.attributes[k]);
      x.out=new T.BufferAttribute(new Uint32Array(x.tris*3),1);x.out.setUsage(T.DynamicDrawUsage);g.setIndex(x.out);x.src.boundingSphere||x.src.computeBoundingSphere();x.src.boundingBox||x.src.computeBoundingBox();g.boundingSphere=x.src.boundingSphere;g.boundingBox=x.src.boundingBox;x.view=g;x.seen=''}
    far=makeFar();api.done=true}
  /* very far: coloured boxes on a coarse grid, only where something can be seen */
  function makeFar(){const size=Math.max(dim.x,dim.y,dim.z)/12,cells=new Map,A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),n1=new T.Vector3(),n2=new T.Vector3(),tone=new Map;
    const texTone=m=>{if(!m.map?.image)return null;let c=tone.get(m.map);if(c===undefined){try{const k=document.createElement('canvas');k.width=k.height=1;const x=k.getContext('2d');x.drawImage(m.map.image,0,0,1,1);const d=x.getImageData(0,0,1,1).data;c=new T.Color().setRGB(d[0]/255,d[1]/255,d[2]/255,T.SRGBColorSpace)}catch(e){c=null}tone.set(m.map,c)}return c};
    const used=p=>{for(let k=0;k<WORDS;k++)if(mask[p*WORDS+k])return true;return false};
    const put=(x,y,z,c)=>{const key=Math.floor(x/size)+','+Math.floor(y/size)+','+Math.floor(z/size);let q=cells.get(key);if(!q)cells.set(key,q={r:0,g:0,b:0,n:0,box:new T.Box3()});q.r+=c.r;q.g+=c.g;q.b+=c.b;q.n++;q.box.expandByPoint(w.set(x,y,z))};
    const tri=(pos,color,a,b,c,m,world,inst)=>{A.fromBufferAttribute(pos,a).applyMatrix4(world);B.fromBufferAttribute(pos,b).applyMatrix4(world);C.fromBufferAttribute(pos,c).applyMatrix4(world);
      const k=new T.Color().copy(m.color||col.set('#888'));const t=texTone(m);if(t)k.multiply(t);if(color&&m.vertexColors)k.multiply(col.setRGB(color.getX(a),color.getY(a),color.getZ(a)));if(inst)k.multiply(inst);
      const area=n1.subVectors(B,A).cross(n2.subVectors(C,A)).length()/2,s=Math.min(40,1+Math.floor(area/(size*size*.12)));
      for(let i=0;i<s;i++){const u=(i*.618+.33)%1,v2=(i*.414+.33)%1,f=u+v2>1,p=f?1-u:u,q=f?1-v2:v2;put(A.x+(B.x-A.x)*p+(C.x-A.x)*q,A.y+(B.y-A.y)*p+(C.y-A.y)*q,A.z+(B.z-A.z)*p+(C.z-A.z)*q,k)}};
    for(const x of meshes){const g=x.m.geometry,pos=g.attributes.position,color=g.attributes.color;
      if(x.inst){const I=g.index?.array,ic=new T.Color();for(let i=0;i<x.n;i++){if(!used(x.first+i))continue;M.fromArray(x.matrix,i*16);W.multiplyMatrices(x.m.matrixWorld,M);const inst=x.color?ic.fromArray(x.color,i*3):null;
          for(let j=x.range[0];j<x.range[0]+x.range[1];j+=3)tri(pos,color,I?I[j]:j,I?I[j+1]:j+1,I?I[j+2]:j+2,x.m.material,W,inst)}}
      else for(let j=0;j<x.tris*3;j+=3){const a=x.I[j];if(used(x.vert[a]))tri(pos,color,a,x.I[j+1],x.I[j+2],x.m.material,x.m.matrixWorld)}}
    const out=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),Math.max(1,cells.size));let i=0;const s=new T.Vector3(),p=new T.Vector3(),none=new T.Quaternion();
    for(const q of cells.values()){q.box.getSize(s);q.box.getCenter(p);s.set(Math.max(s.x,size*.3),Math.max(s.y,size*.12),Math.max(s.z,size*.3));out.setMatrixAt(i,M.compose(p,none,s));out.setColorAt(i,col.setRGB(q.r/q.n,q.g/q.n,q.b/q.n));i++}
    out.count=i;out.computeBoundingSphere();out.visible=false;return out}
  const eye=new T.Vector3(),lastEye=new T.Vector3();let allOn=true,lastR=0,lastS=0;
  function apply(){let drawn=0,total=0;
    for(const x of meshes){
      if(x.inst){const m=x.m;total+=x.n*x.tris;let key=0,c=0;for(let i=0;i<x.n;i++)if(show[x.first+i]){c++;key=(key*31+i+1)|0}drawn+=c*x.tris;key+=':'+c;
        if(key!==x.seen){x.seen=key;let j=0;for(let i=0;i<x.n;i++){if(!show[x.first+i])continue;m.instanceMatrix.array.set(x.matrix.subarray(i*16,i*16+16),j*16);if(x.color)m.instanceColor.array.set(x.color.subarray(i*3,i*3+3),j*3);j++}m.count=j;m.instanceMatrix.needsUpdate=true;if(x.color)m.instanceColor.needsUpdate=true}continue}
      const{start}=x.src.drawRange,I=x.src.index?x.src.index.array:x.I,count=Math.min(x.src.drawRange.count,I.length-start),a=x.out.array,V=x.vert;let n=0,h=0;
      /* which triangles: any corner on a visible piece */
      for(let i=start;i<start+count;i+=3){const p=I[i],q=I[i+1],r=I[i+2];if(show[V[p]]||show[V[q]]||show[V[r]]){a[n++]=p;a[n++]=q;a[n++]=r;h=(h*31+i)|0}}
      total+=count/3;drawn+=n/3;const key=h+':'+n+':'+start;x.view.setDrawRange(0,n);
      if(key!==x.seen){x.seen=key;x.out.needsUpdate=true}x.m.geometry=x.view}
    stats.full=total;stats.drawn=drawn}
  function full(){if(!api.done||allOn)return;for(const x of meshes){if(x.inst){const m=x.m;m.instanceMatrix.array.set(x.matrix);m.instanceMatrix.needsUpdate=true;if(x.color){m.instanceColor.array.set(x.color);m.instanceColor.needsUpdate=true}m.count=x.n;x.seen=''}else x.m.geometry=x.src}allOn=true;stats.drawn=stats.full;stats.hiddenPieces=0}
  const near=Math.max(1.2,Math.min(6,radius*.12));
  function update(camera){if(!api.done)return;camera.getWorldPosition(eye);
    /* a door, bonnet or lid is open: draw everything */
    if(data?.off||box.distanceToPoint(eye)<api.near||doors.length&&Math.abs(pose()-shut)>1e-3){full();return}
    /* nothing to do while the camera and the detail step stay the same */
    let ranges=0;for(const x of meshes)if(!x.inst)ranges=(ranges*31+x.src.drawRange.count)|0;
    const W1=api.wide?3:2,H1=api.wide?1:0;
    if(!allOn&&ranges===lastR&&eye.distanceTo(lastEye)<box.distanceToPoint(eye)*.01)return;
    lastEye.copy(eye);let hidden=0,sig=0;for(let p=0;p<np;p++){const c=centre[p],dx=eye.x-c.x,dy=eye.y-c.y,dz=eye.z-c.z,el=Math.atan2(dy,Math.hypot(dx,dz));let az=Math.atan2(dx,dz)/(Math.PI*2)*AZ;if(az<0)az+=AZ;
      let e=0;while(e<EL.length-2&&el>EL[e+1])e++;const a=Math.floor(az);let on=0;
      /* the two heights and four headings around the camera's direction */
      for(let j=Math.max(0,e-H1);j<=Math.min(EL.length-1,e+1+H1)&&!on;j++)for(let k=1-W1;k<=W1;k++){const bit=j*AZ+(a+k+AZ)%AZ,at=p*WORDS+(bit>>5);if(mask[at]>>>(bit&31)&1){on=1;break}}
      show[p]=on;if(!on)hidden++;else sig=(sig*31+p)|0}
    stats.hiddenPieces=hidden;if(!allOn&&ranges===lastR&&sig===lastS)return;lastR=ranges;lastS=sig;
    apply();allOn=false}
  const api={done:false,at,pieceSig:sig,wide:!!data?.wide,near:data?.near??near,bad,views:VIEWS.length,stats,get step(){return step},get far(){return far},box,bakeStep,update,full,meshes,doors:doors.length,
    async save(){return{n:np,sig,at,m:await pack(mask)}},
    /* draw with the margins as they are now, even if the camera has not moved */reset(){full();lastR=lastS=0}};
  if(data)finish();
  return api}
