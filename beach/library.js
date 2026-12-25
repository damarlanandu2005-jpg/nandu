/* RICKS LIBRARY - the one front door to every asset.
     import * as LIB from './library.js';
     await LIB.load();                       // or only some parts: await LIB.load('02_vehicles','01_roads')
     const bus = LIB.make('VH-003');         // code or name
     LIB.place(bus, scene, x, y, z, turnInDegrees);
     bus.setOpen(1,'Front door'); bus.setNight(true); bus.roll(metres); bus.update(seconds);
   Never build something new before LIB.search('word') shows it does not exist. */
import {T,ASSETS,reseed} from './00_core/ricks_style_kit.js';
import {PROPS,ROAD,THINGS,VEHICLES,makeVehicle,MISSING,template,placeMany} from './00_core/props.js';
import {HOUSES,PALETTE,set,LITE,withFar} from './00_core/housekit.js';
import {CODES} from './codes.js';
export {T,PALETTE,set,LITE,withFar,MISSING,CODES,template,placeMany};
/* part folder -> files to load. 01, 02 and 03 come in with the core because houses use them */
const imp={'04_houses':[()=>import('./04_houses/house_parts.js'),()=>import('./04_houses/rooms.js'),()=>import('./04_houses/small_homes.js'),()=>import('./04_houses/city_homes.js'),()=>import('./04_houses/apartments.js'),()=>import('./04_houses/street.js')],
'05_city':[()=>import('./05_city/cityfill.js'),()=>import('./05_city/public.js'),()=>import('./05_city/othercity.js'),()=>import('./05_city/landmarks.js'),()=>import('./05_city/kursura.js'),()=>import('./05_city/kursura_interior.js'),()=>import('./05_city/tu142.js'),()=>import('./05_city/vizag_landmarks.js'),()=>import('./05_city/vizag_beach.js'),()=>import('./05_city/vizag_city.js'),()=>import('./05_city/vizag_port.js'),()=>import('./05_city/vizag_parks.js')],
'06_metro':[()=>import('./06_metro/metrotrain.js'),()=>import('./06_metro/metrostation.js')],'07_nature':[()=>import('./07_nature/nature.js'),()=>import('./07_nature/vizag_sea.js')],'08_animals':[()=>import('./08_animals/animals.js')],'09_scenes':[()=>import('./09_scenes/scenes.js')]};
export const PARTS=['01_roads','02_vehicles','03_small_things',...Object.keys(imp)];
/* category -> [part folder, code letters] */
export const KIND={'Port and industry':['05_city','PT'],'Sports and parks':['05_city','SP'],'Roads':['01_roads','RD'],'Road parts':['01_roads','RP'],'Trees and grass':['01_roads','TR'],'Pillars and poles':['01_roads','PL'],'Vehicles':['02_vehicles','VH'],'Small things':['03_small_things','ST'],'House parts':['04_houses','HP'],'Rooms inside':['04_houses','RM'],'Small homes':['04_houses','HS'],'City homes':['04_houses','HC'],'Apartments':['04_houses','AP'],'Street':['04_houses','SR'],'City places':['05_city','CT'],'Public buildings':['05_city','PB'],'Landmark parts':['05_city','LM'],'Homes of other cities':['05_city','OC'],'Metro':['06_metro','MT'],'Nature':['07_nature','NT'],'Animals':['08_animals','AN'],'Ready scenes':['09_scenes','SC']};
const norm=(b,e,settings)=>{const a=b;a.update??=()=>{};a.setNight??=()=>{};a.setOpen??=()=>{};a.dispose??=()=>a.group.traverse(o=>{if(o.isInstancedMesh)o.dispose()});a.code=e.code;a.name=e.name;a.settings??=settings;
  a.opens??=a.leaves?[...new Set(a.leaves.map(l=>l.type))]:[];
  if(a.wheels&&a.wheels.length){for(const w of a.wheels)w.q0=w.g.quaternion.clone();let steer=0,dist=0;const go=()=>{const z=new T.Vector3(0,0,1),y=new T.Vector3(0,1,0);for(const w of a.wheels){w.g.quaternion.copy(w.q0).premultiply(new T.Quaternion().setFromAxisAngle(z,-dist/(w.r||.3)));if(w.front&&steer)w.g.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(y,steer))}};a.roll=m=>{dist=m;go()};a.steer=deg=>{steer=deg*Math.PI/180;go()}}else{a.roll=()=>{};a.steer=()=>{}}
  const sea=[],from=new Map();if(/^(Boat|Ferry)$/.test(e.name))a.group.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(b.max.x-b.min.x>25&&b.max.y-b.min.y<.05)sea.push(o)}});a.sea=sea.length>0;for(const o of sea)from.set(o,o.parent);a.showWater=v=>{for(const o of sea)v?from.get(o).add(o):o.removeFromParent()};
  a.paint=(from,to)=>paint(a,from,to);a.colours=()=>colours(a);return a};
const simple=(name,cat,sub,f)=>({name,cat,sub,schema:{},defs:()=>({}),build:(s={},o={})=>{reseed(7+(o.variant||0)*13);return f()}});
let L=null;const seen=new Set();
/* every asset that is loaded now: {code,name,part,cat,sub,schema,defs(),build()} */
export function list(){if(L&&L.n===HOUSES.length)return L;const a=[...ROAD.map(r=>simple(r.name,r.category,r.category,r.build)),...VEHICLES.map(n=>simple(n,'Vehicles','Vehicles',()=>makeVehicle(n))),...THINGS.map(t=>simple(t.name,'Small things',t.category,t.build)),...HOUSES.map(h=>({name:h.name,cat:/^Metro (train|station)$/.test(h.name)?'Metro':h.category,sub:h.category,schema:h.schema,defs:h.defs,build:h.build}))];
  for(const e of a){e.part=(KIND[e.cat]||['00_core','XX'])[0];e.code=CODES[e.cat+'|'+e.name]||'NEW';const b=e.build;e.build=(s={},o={})=>norm(b(s,o),e,s)}L=a;L.n=HOUSES.length;return L}
export async function load(...parts){for(const p of parts.length?parts:Object.keys(imp)){if(seen.has(p)||!imp[p])continue;try{for(const f of imp[p])await f();seen.add(p)}catch(e){if(!/fetch|find module|resolve|not found/i.test(String(e.message)))throw e;MISSING.includes(p)||MISSING.push(p)}}return list()}
export const search=w=>{const q=String(w).toLowerCase().split(/\s+/);return list().filter(e=>q.every(k=>(e.code+' '+e.name+' '+e.cat+' '+e.sub).toLowerCase().includes(k))).map(e=>e.code+'  '+e.name)};
export function get(key){const k=String(key).toLowerCase(),e=list().find(e=>e.code.toLowerCase()===k)||list().find(e=>e.name.toLowerCase()===k);if(!e)throw Error('No asset "'+key+'" is loaded. Close names: '+(search(String(key).split(' ')[0]).slice(0,6).join(', ')||'none')+(MISSING.length?'. Missing parts: '+MISSING:''));return e}
/* settings: only the ones you want to change. A wrong setting name stops with a clear message, so nothing is ignored silently.
   o.far simple version for the distance, o.variant 0,1,2.. another random look for trees and things */
export function make(key,settings={},o={}){const e=get(key);for(const k in settings){if(k==='lit'||k==='_lights')continue;const q=e.schema[k];if(!q)throw Error(e.code+' '+e.name+' has no setting "'+k+'". It has: '+(Object.keys(e.schema).join(', ')||'none'));if(q.type==='pick'&&!q.options.includes(settings[k]))throw Error(e.code+' '+k+' can be: '+q.options.join(', '))}return e.build(settings,o)}
export function place(a,parent,x=0,y=0,z=0,deg=0,size=1){a.group.position.set(x,y,z);a.group.rotation.y=deg*Math.PI/180;a.group.scale.setScalar(size);parent.add(a.group);return a}
/* many copies of one asset, cheap to draw: spots = [[x,y,z,deg,size],...]. returns setNight */
export function crowd(key,parent,spots,o={}){const e=get(key),d=new T.Object3D();return placeMany(parent,template(e.name,o.variant||0),spots.map(([x,y=0,z=0,r=0,s=1])=>{d.position.set(x,y,z);d.rotation.set(0,r*Math.PI/180,0);d.scale.setScalar(s);d.updateMatrix();return{m:d.matrix.clone()}}))}
/* plain body colours: colours(a) lists them by use, paint(a,'#from','#to') changes one on this copy only */
export function colours(a){const c={};a.group.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.material.color||o.material.map||o.material.vertexColors||o.material.transparent)return;const g=o.geometry;g.boundingSphere||g.computeBoundingSphere();const k='#'+o.material.color.getHexString();c[k]=(c[k]||0)+(g.index?g.index.count:g.attributes.position.count)/3*g.boundingSphere.radius});return Object.entries(c).sort((x,y)=>y[1]-x[1]).map(x=>x[0])}
export function paint(a,from,to){const f=new T.Color(from).getHex(),M=new Map();let n=0;a.group.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.material.color||o.material.map||o.material.color.getHex()!==f)return;if(!M.has(o.material)){const m=o.material.clone();m.color.set(to);M.set(o.material,m)}o.material=M.get(o.material);n++});return n}
/* size in metres, for fitting things together */
export function measure(a){a.group.updateMatrixWorld(true);const b=new T.Box3();a.group.traverse(o=>{if(o.isMesh&&o.visible){const own=o.isInstancedMesh||o.isSkinnedMesh;if(own)o.computeBoundingBox();else o.geometry.boundingBox||o.geometry.computeBoundingBox();b.union((own?o.boundingBox:o.geometry.boundingBox).clone().applyMatrix4(o.matrixWorld))}});const s=b.getSize(new T.Vector3()),r=v=>+v.toFixed(2);return{size:[r(s.x),r(s.y),r(s.z)],min:b.min.toArray().map(r),max:b.max.toArray().map(r)}}
