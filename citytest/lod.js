/* Level of detail: your original when the camera is near, a light version when far. three.js T.LOD swaps them by distance. */
/* light tree: keep every k-th leaf and make it bigger, so the crown keeps its shape and cover */
export function thin(T,group,k){const g=group.clone(true),list=[];g.traverse(o=>{if(o.isInstancedMesh&&o.count>=12)list.push(o)});
 const M=new T.Matrix4(),C=new T.Color(),S=new T.Vector3().setScalar(Math.sqrt(k));
 for(const o of list){const n=Math.ceil(o.count/k),m=new T.InstancedMesh(o.geometry,o.material,n);for(let i=0;i<n;i++){o.getMatrixAt(Math.min(o.count-1,i*k),M);m.setMatrixAt(i,M.scale(S));if(o.instanceColor){o.getColorAt(Math.min(o.count-1,i*k),C);m.setColorAt(i,C)}}
  m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;o.parent.add(m);o.removeFromParent()}
 return g}
export function pair(T,full,light,at){const L=new T.LOD();L.addLevel(full,0);L.addLevel(light,at);return L}
/* many trees, cut into square blocks so that off-camera blocks are skipped and near blocks get the full tree.
   Each part of the tree keeps its own material and leaf colours. */
export function forest(T,world,spots,full,light,at,cell=40){const cells=new Map();for(const s of spots){const k=Math.floor(s[0]/cell)+','+Math.floor(s[2]/cell);(cells.get(k)||cells.set(k,[]).get(k)).push(s)}
 full.updateMatrixWorld(true);light.updateMatrixWorld(true);const d=new T.Object3D(),I=new T.Matrix4(),M=new T.Matrix4(),C=new T.Color();
 for(const list of cells.values()){const cx=list.reduce((a,s)=>a+s[0],0)/list.length,cz=list.reduce((a,s)=>a+s[2],0)/list.length;
  const trees=list.map(([x,y,z,r,sc])=>{d.position.set(x-cx,y,z-cz);d.rotation.set(0,r*Math.PI/180,0);d.scale.setScalar(sc);d.updateMatrix();return d.matrix.clone()});
  const level=tree=>{const g=new T.Group();tree.traverse(o=>{if(!o.isMesh)return;const n=o.isInstancedMesh?o.count:1,m=new T.InstancedMesh(o.geometry,o.material,n*trees.length);let j=0;
     for(const tm of trees)for(let i=0;i<n;i++){if(o.isInstancedMesh){o.getMatrixAt(i,I);M.multiplyMatrices(o.matrixWorld,I);if(o.instanceColor){o.getColorAt(i,C);m.setColorAt(j,C)}}else M.copy(o.matrixWorld);m.setMatrixAt(j++,I.multiplyMatrices(tm,M))}
     m.castShadow=m.receiveShadow=true;g.add(m)});return g};
  const L=pair(T,level(full),level(light),at);L.position.set(cx,0,cz);world.add(L)}}
/* a building: full version casting its own shadow when close; full version with a light stand-in for its shadow a bit farther; light version when small on screen */
export function building(T,full,light,at,shadowAt=35){const L=new T.LOD(),ghost=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
 const mid=new T.Group(),f=full.clone(),proxy=light.clone();f.traverse(o=>{if(o.isMesh)o.castShadow=false});proxy.traverse(o=>{if(o.isMesh){o.material=ghost;o.receiveShadow=false}});proxy.scale.multiplyScalar(.97);mid.add(f,proxy);
 L.addLevel(full.clone(),0);L.addLevel(mid,shadowAt);L.addLevel(light,at);return L}
