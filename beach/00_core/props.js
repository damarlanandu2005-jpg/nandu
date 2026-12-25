/* PROPS - your approved assets (road library, small things, vehicles) made placeable many times. Nothing is redesigned: the same shapes and materials are drawn
   again at each place. */
import {T,ASSETS,reseed,calm} from './ricks_style_kit.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/* parts are optional: a zip with only some folders still works. A missing folder is reported, a broken file still stops with its error */
export const MISSING=[];const opt=async(part,f)=>{try{return await f()}catch(e){if(!/fetch|find module|resolve|not found/i.test(String(e.message)))throw e;if(!MISSING.includes(part)){MISSING.push(part);console.warn('Library part not here: '+part)}return null}};
await opt('01_roads',()=>import('../01_roads/roads.js'));await opt('01_roads',()=>import('../01_roads/parts.js'));await opt('01_roads',()=>import('../01_roads/trees.js'));await opt('01_roads',()=>import('../01_roads/poles.js'));
export const ROAD=[...ASSETS];
const ST=await opt('03_small_things',()=>import('../03_small_things/small_things.js')),VE=await opt('02_vehicles',()=>import('../02_vehicles/vehicles.js'));
export const THINGS=ST?ST.THINGS:[],VEHICLES=VE?VE.VEHICLES:[],makeVehicle=VE?VE.makeVehicle:()=>{throw Error('Add the folder 02_vehicles')};
export const PROPS={};for(const a of ROAD)PROPS[a.name]=a.build;for(const a of THINGS)PROPS[a.name]=a.build;for(const n of VEHICLES)PROPS[n]=()=>makeVehicle(n);
export const PROP_NAMES=Object.keys(PROPS);
const C={};
const flip=g=>{for(const k in g.attributes){const a=g.attributes[k],s=a.itemSize;for(let i=0;i<a.count;i+=3)for(let c=0;c<s;c++){const p=(i+1)*s+c,q=(i+2)*s+c,t=a.array[p];a.array[p]=a.array[q];a.array[q]=t}}};
/* template: baked geometry per material + instanced leaves. o.base:false hides the small road sample under road parts */
export function template(name,variant=0,open=0){const key=name+'|'+variant+'|'+open;return C[key]??calm(()=>make(key,name,variant,open))}
function make(key,name,variant,open){const f=PROPS[name];if(!f)throw Error('No approved asset called "'+name+'"');reseed(7+variant*13);const a=f(),g=a.group;if(open&&a.setOpen)a.setOpen(open);if(a.parts&&a.parts.base&&ROAD.some(r=>r.name===name&&r.category==='Road parts'))a.parts.base.visible=false;
  a.update&&a.update(0);g.updateMatrixWorld(true);const before=new Map(),swap=new Set();if(a.setNight){a.setNight(false);g.traverse(o=>o.isMesh&&before.set(o,o.material));a.setNight(true);before.forEach((m,o)=>{if(o.material!==m)swap.add(o)});a.setNight(false)}
  const by=new Map(),out=[],inv=g.matrixWorld.clone().invert();
  (function w(o){if(!o.visible)return;if(o.isInstancedMesh){const n=o.count,ms=[],m=new T.Matrix4(),W=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<n;i++){o.getMatrixAt(i,m);ms.push(new T.Matrix4().multiplyMatrices(W,m))}out.push({geo:o.geometry,mat:o.material,cast:o.castShadow,recv:o.receiveShadow,ms,cols:o.instanceColor,depth:o.customDepthMaterial,order:o.renderOrder})}
    else if(o.isMesh){const W=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);let q=o.geometry.clone();if(Array.isArray(o.material)){q.applyMatrix4(W);out.push({geo:q,mat:o.material,cast:o.castShadow,recv:o.receiveShadow,order:o.renderOrder})}else{if(q.index)q=q.toNonIndexed();q.applyMatrix4(W);if(W.determinant()<0)flip(q);q.clearGroups();q.morphAttributes={};
        if(swap.has(o)||o.customDepthMaterial)out.push({geo:q,mat:o.material,src:o,cast:o.castShadow,recv:o.receiveShadow,depth:o.customDepthMaterial,order:o.renderOrder});else{const k=o.material.uuid+Object.keys(q.attributes).sort().map(n=>n+q.attributes[n].itemSize).join()+o.castShadow+o.renderOrder;(by.get(k)||by.set(k,{l:[],o}).get(k)).l.push(q)}}}
    for(const c of o.children)w(c)})(g);
  for(const{l,o}of by.values()){const m=l.length>1?mergeGeometries(l):l[0];if(m)out.push({geo:m,mat:o.material,cast:o.castShadow,recv:o.receiveShadow,order:o.renderOrder});else for(const q of l)out.push({geo:q,mat:o.material,cast:o.castShadow,recv:o.receiveShadow,order:o.renderOrder})}
  const box=new T.Box3().setFromObject(g);let tris=0;for(const p of out){p.geo.userData.shared=true;const n=(p.geo.index?p.geo.index.count:p.geo.attributes.position.count)/3;tris+=n*(p.ms?p.ms.length:1)}
  return C[key]={name,items:out,box,size:box.getSize(new T.Vector3()),tris,api:a}}
/* glowing copy of a material for things standing in a lit room */
const LM=new Map();const litMat=m=>{if(Array.isArray(m))return m.map(litMat);if(m.isMeshBasicMaterial||m.transparent)return m;if(LM.has(m))return LM.get(m);const c=m.clone();c.emissive.set('#ffc890');c.emissiveIntensity=0;const old=m.onBeforeCompile;c.onBeforeCompile=(s,r)=>{old&&old.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=diffuseColor.rgb;')};const pk=m.customProgramCacheKey?m.customProgramCacheKey():'';c.customProgramCacheKey=()=>'lit'+pk;LM.set(m,c);return c};
/* leaves carry per-leaf data: repeat it for every copy */
const rep=(it,n,k)=>{if(n<2||!it.ms)return it.geo;const names=Object.keys(it.geo.attributes).filter(a=>it.geo.attributes[a].isInstancedBufferAttribute);if(!names.length)return it.geo;const g=it.geo.clone();g.userData={};for(const a of names){const o=it.geo.attributes[a],l=k*o.itemSize,arr=new o.array.constructor(l*n);for(let i=0;i<n;i++)arr.set(o.array.subarray(0,l),i*l);g.setAttribute(a,new T.InstancedBufferAttribute(arr,o.itemSize,o.normalized))}return g};
/* places: [{m:Matrix4,lit}] of one template -> meshes added to group. returns setNight */
export function placeMany(group,t,places,o={}){const M=new T.Matrix4(),hooks=[];for(const lit of[false,true]){const P=places.filter(p=>!!p.lit===lit);if(!P.length)continue;for(const it of t.items){const k=it.ms?it.ms.length:1,mat=lit?litMat(it.mat):it.mat,q=new T.InstancedMesh(rep(it,P.length,k),mat,P.length*k);let i=0;for(const p of P)for(let j=0;j<k;j++){it.ms?M.multiplyMatrices(p.m,it.ms[j]):M.copy(p.m);q.setMatrixAt(i,M);if(it.cols){const c=new T.Color();c.fromArray(it.cols.array,j*3);q.setColorAt(i,c)}i++}
      q.castShadow=it.cast&&!P[0].inside;q.receiveShadow=it.recv;q.renderOrder=it.order||0;if(it.depth)q.customDepthMaterial=it.depth;q.name='prop '+t.name;q.userData.prop=true;group.add(q);
      if(it.src&&!lit)hooks.push(()=>q.material=it.src.material);if(lit)hooks.push(n=>{for(const m of[].concat(mat))if(LM.has(it.mat)||Array.isArray(it.mat))m.emissiveIntensity=m.isMeshBasicMaterial||m.transparent?m.emissiveIntensity:(n?.55:0)})}}
  return n=>{t.api.setNight&&t.api.setNight(n);for(const h of hooks)h(n)}}
