/* TU-142 by camera:  far  ->  detailed outside  ->  cabin (outside is switched off).  Same calls as kursura_lod.js. */
import {T} from '../00_core/housekit.js';
import {cabinSpace} from './tu142.js';
export function tu142(LIB,o={}){
 const farAt=o.farAt??140,nearAt=o.nearAt??130,group=new T.Group(),cache=new Map(),p=new T.Vector3();let night=false,level=null;
 const get=k=>{let a=cache.get(k);if(a)return a;a=LIB.make('CT-010',{level:k});a.setNight(night);a.group.visible=false;group.add(a.group);cache.set(k,a);return a};
 const levelFor=cam=>{const c=p.copy(cam.position).sub(group.position);if(cabinSpace(c))return'interior';const d=c.length();return d>farAt?'far':d<nearAt?'near':level==='far'?'far':'near'};
 return{group,
  update(cam){level=levelFor(cam);get(level);for(const[k,a]of cache)a.group.visible=k===level;return level},
  preload(cams){const need=new Set(cams.map(levelFor));need.forEach(get);return[...need]},
  setNight(n){night=n;for(const a of cache.values())a.setNight(n)},
  info(){let t=0;cache.get(level)?.group.traverse(m=>{if(m.isMesh){const g=m.geometry;t+=(g.index?g.index.count:g.attributes.position.count)/3*(m.isInstancedMesh?m.count:1)}});return{level,shown:[level],triangles:Math.round(t)}}}}
