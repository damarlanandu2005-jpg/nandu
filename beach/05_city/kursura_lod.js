/* One object that shows the right INS Kursura for the camera:  far  ->  detailed outside  ->  inside (outside is switched off).
   Only what the camera can see is built and drawn.
     const sub = await kursura(LIB, {stage});   scene.add(sub.group);
     sub.preload(cameraPositions);              // optional: build only what a camera path will need
     sub.update(camera);                        // every frame, before rendering                                                        */
import {T} from '../00_core/housekit.js';
import {ROOMS,HATCH,AXIS,DECK,radius,doorPoints} from './kursura_interior.js';
export function kursura(LIB,o={}){
 const stage=o.stage,farAt=o.farAt??135,nearAt=o.nearAt??120,keep=o.keep??4,group=new T.Group(),cache=new Map();
 let night=false,level=null,shown=[];
 const centre=new T.Vector3(0,5,0),frustum=new T.Frustum(),M=new T.Matrix4(),p=new T.Vector3(),dir=new T.Vector3(),ball=new T.Sphere();
 /* a fixed set of lamps moved from room to room, so shaders are never rebuilt while filming */
 const lamps=Array.from({length:6},()=>{const l=new T.PointLight('#ffe4bc',0,9,1.6);group.add(l);return l});
 const get=key=>{let a=cache.get(key);if(a)return a;
  a=key==='near'?LIB.make('LM-011',{doorsOpen:!!o.doorsOpen,...o.settings}):key==='far'?LIB.make('LM-011',o.settings||{},{far:true}):LIB.make('INS Kursura interior',{compartment:+key.slice(1)});
  if(key[0]==='r'){a.group.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false}});a.setNight(night);if(!night)a.group.traverse(m=>{if(m.isMesh&&m.name==='bulb')m.material.emissiveIntensity=2.2})}else a.setNight(night);
  a.group.visible=false;group.add(a.group);cache.set(key,a);return a};
 const drop=key=>{const a=cache.get(key);if(!a)return;group.remove(a.group);a.dispose?.();cache.delete(key)};
 const inside=c=>(c.x>-36.8&&c.x<39.8&&c.y>DECK&&Math.hypot(c.y-AXIS,c.z)<radius(c.x)+.12)||doorPoints().some(d=>Math.abs(c.x-d.x)<.65&&c.y>DECK&&c.y<DECK+2.1&&c.z>0&&c.z<3.6);
 /* inside the hull, or stepping through one of the two museum doorways */
 const roomAt=x=>ROOMS.findIndex(r=>x>=r.x0&&x<=r.x1)+1||(x>0?1:7);
 /* rooms in view: the one the camera is in, then outwards only while the hatch between is on screen */
 function roomsFor(cam){const c=p.copy(cam.position).sub(group.position),n=roomAt(c.x),set=[n];
  cam.updateMatrixWorld();frustum.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const step of[-1,1])for(let k=n,d=0;d<3;d++,k+=step){const next=k+step;if(next<1||next>7)break;const x=step<0?ROOMS[k-1].x1:ROOMS[k-1].x0;
   ball.center.set(x,HATCH.y,0).add(group.position);ball.radius=HATCH.r;if(!(frustum.intersectsSphere(ball)||(d===0&&Math.abs(c.x-x)<.5)))break;set.push(next)}
  return set}
 function levelFor(cam){const c=p.copy(cam.position).sub(group.position);if(inside(c))return'interior';const d=c.distanceTo(centre);return d>farAt?'far':d<nearAt?'near':level==='far'?'far':'near'}
 function light(on,rooms,cam){if(!on){for(const l of lamps)l.intensity=0;return}
  const spots=[];for(const n of rooms){const r=ROOMS[n-1],m=(r.x0+r.x1)/2,q=(r.x1-r.x0)/4;spots.push(m-q,m+q)}
  const cx=cam.position.x-group.position.x;spots.sort((a,b)=>Math.abs(a-cx)-Math.abs(b-cx));
  lamps.forEach((l,i)=>{if(spots[i]==null){l.intensity=0;return}l.position.set(spots[i],AXIS+1.45,0);l.intensity=7})}
 function stageLight(on){if(!stage)return;stage.setNight(night);if(on){stage.sun.intensity=0;const h=stage.S.children.find(q=>q.isHemisphereLight);h.intensity=.55;h.color.set('#fff2dc');h.groundColor.set('#8a7a68')}}
 const api={group,
  update(cam){const next=levelFor(cam),rooms=next==='interior'?roomsFor(cam):[],changed=next!==level;
   const want=next==='interior'?rooms.map(n=>'r'+n):[next];
   for(const k of want)get(k).group.visible=true;
   for(const[k,a]of cache)if(!want.includes(k))a.group.visible=false;
   if(changed)stageLight(next==='interior');level=next;shown=want;light(level==='interior',rooms,cam);
   /* free rooms that are far from the camera */
   const built=[...cache.keys()].filter(k=>k[0]==='r');if(built.length>keep&&rooms.length){built.sort((a,b)=>Math.abs(+b.slice(1)-rooms[0])-Math.abs(+a.slice(1)-rooms[0]));for(const k of built){if([...cache.keys()].filter(q=>q[0]==='r').length<=keep)break;if(!want.includes(k))drop(k)}}
   return level},
  /* cams = list of THREE cameras sampled along the shot */
  preload(cams){const need=new Set();for(const c of cams){const l=levelFor(c);if(l==='interior')for(const n of roomsFor(c))need.add('r'+n);else need.add(l)}for(const k of need)get(k);return[...need]},
  setNight(n){night=n;for(const[k,a]of cache){a.setNight(n);if(k[0]==='r'&&!n)a.group.traverse(m=>{if(m.isMesh&&m.name==='bulb')m.material.emissiveIntensity=2.2})}level=null},
  info(){let tris=0;const count=g=>g.traverse(m=>{if(m.isMesh){const q=m.geometry;tris+=(q.index?q.index.count:q.attributes.position.count)/3*(m.isInstancedMesh?m.count:1)}});for(const k of shown)count(cache.get(k).group);return{level,shown,built:[...cache.keys()],triangles:Math.round(tris)}}};
 return api}
