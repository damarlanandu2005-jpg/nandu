/* RK Beach, Vizag. One straight frame laid on the real Beach Road: u (x) runs along the road east-north-east, v (z) runs towards the sea.
   Submarine, TU-142 and war memorial sit about where the map has them. Port, lighthouse and temple-free skyline are brought closer for the tour. */
import * as LIB from './library.js';
import {T,reseed,makeRenderer} from './00_core/ricks_style_kit.js';
import {makeStage} from './00_core/stage.js';
import {smooth} from './00_core/smooth_lod.js';
import {makeSeen,unpack} from './00_core/seen.js';
import {kursura} from './05_city/kursura_lod.js';
import {tu142} from './05_city/tu142_lod.js';
import {drawMani,wear,act} from './mani/nandu/index.js';
window.LIB=LIB;
export const dbg={};

export const W=960,H=540,FPS=24;
const LAND=1.35,SAND=.75,SEA=.13;
const V3=(x,y,z)=>new T.Vector3(x,y,z);

/* ---------- camera: shots, each a list of [seconds-fraction, eye, look] joined by a smooth curve ---------- */
const sub=[0,28]; // submarine middle
const Y=h=>LAND+h;
const SHOTS=[
 ['opening',6,54,[[[-330,85,185],[-250,0,20]],[[-140,70,165],[-90,3,10]],[[40,55,135],[20,5,0]]]],
 ['port',5,52,[[[-205,34,125],[-280,8,45]],[[-290,32,120],[-300,8,35]],[[-385,30,95],[-310,8,25]]]],
 ['street from port',8,55,[[[-215,Y(4.6),2],[-180,Y(2),-3]],[[-135,Y(4.2),2],[-100,Y(2),-3]],[[-52,Y(4.2),2],[-18,Y(2.5),4]]]],
 ['beach road, sea side',6,55,[[[35,Y(5.5),-6],[60,Y(1),16]],[[90,Y(5),-5],[115,Y(1),18]],[[150,Y(5),-6],[176,Y(1),18]]]],
 ['houses and footpath',6,55,[[[-140,Y(2.3),-4],[-126,Y(3),-18]],[[-92,Y(2.4),-4],[-78,Y(3),-18]],[[-45,Y(2.8),-3],[-30,Y(3.5),-18]]]],
 ['TU-142 museum',5,50,[[[-22,Y(26),12],[28,Y(3),-42]],[[28,Y(30),22],[28,Y(3),-44]],[[78,Y(24),8],[28,Y(3),-42]]]],
 ['war memorial',4,50,[[[232,Y(9),14],[264,Y(7),-21]],[[264,Y(13),18],[264,Y(7),-21]],[[298,Y(9),10],[264,Y(7),-21]]]],
 ['beach walk',6,55,[[[52,4.6,66],[82,1.2,47]],[[122,4.2,65],[152,1.2,46]],[[200,4.8,67],[232,1.2,44]]]],
 ['submarine outside',6,50,[[[72,Y(17),74],[5,Y(4),28]],[[4,Y(13),80],[0,Y(4),28]],[[-52,Y(8),52],[-30,Y(4),29]]]],
 ['submarine door',2,50,[[[-44,Y(7.5),50],[-33,Y(3.8),30]],[[-35,Y(5.4),37],[-33,Y(3.6),29]]]],
 ['submarine inside',14,68,null],
 ['from above',4,50,[[[-190,150,42],[-188,0,0]],[[10,150,42],[12,0,0]],[[200,150,42],[202,0,0]]]],
 ['closing',6,54,[[[20,9,100],[0,6,20]],[[60,55,175],[-10,3,0]],[[150,120,285],[-60,0,-20]]]],
];
/* walk through the boat: in by the stern door, along every compartment, out by the bow door (positions relative to the submarine) */
const IN=[[-31.5,4.62,0],[-27,4.62,0],[-23,4.62,0],[-11,4.62,0],[0,4.62,0],[11,4.62,0],[22,4.62,0],[25,4.62,0]];
export const shots=[];{let f=0;for(const[name,s,fov,keys]of SHOTS){const n=Math.round(s*FPS);shots.push({name,from:f,n,fov,keys});f+=n}}
export const FRAMES=shots.reduce((a,s)=>a+s.n,0);
const curve=pts=>new T.CatmullRomCurve3(pts.map(p=>V3(...p)),false,'centripetal');
const inCurve=curve(IN.map(([x,y,z])=>[x+sub[0],y+LAND,z+sub[1]]));
export function view(frame){const s=shots.find(q=>frame<q.from+q.n)||shots.at(-1),t=(frame-s.from)/Math.max(1,s.n-1);
 if(!s.keys){const u=Math.max(0,Math.min(1,t)),eye=inCurve.getPointAt(u),look=inCurve.getPointAt(Math.min(1,u+.055));   /* look left and right a little on the way */
   look.z+=Math.sin(u*Math.PI*9)*1.6*Math.min(1,Math.max(0,(u-.05)*8))*Math.min(1,Math.max(0,(.9-u)*8));return{s,eye,look}}
 const e=t*t*(3-2*t)*.5+t*.5;return{s,eye:curve(s.keys.map(k=>k[0])).getPoint(e),look:curve(s.keys.map(k=>k[1])).getPoint(e)}}

/* ---------- people: flat drawn family, turned to the camera ---------- */
const CAM=new T.Vector3();
const shadowTex=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),g=q.createRadialGradient(64,64,8,64,64,63);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,128,128);return t=new T.CanvasTexture(c)}})();
function person(who,h=1.75){const cv=document.createElement('canvas');cv.width=450;cv.height=550;const c=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const g=new T.Group(),Hh=1100/(2400*.38)*h,Ww=Hh*900/1100,m=new T.Mesh(new T.PlaneGeometry(Ww,Hh),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.05,color:'#eee6dc',toneMapped:false}));
 m.position.y=Hh/2-Hh*(50/1100);g.add(m);const d=new T.Mesh(new T.PlaneGeometry(h*.75,h*.4),new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false}));d.rotation.x=-Math.PI/2;d.position.y=.012;g.add(d);
 let still=false;return{g,pose(name,t){const away=CAM.distanceTo(g.position)>120;if(!(away&&still)){still=away;if(away)t=0;c.clearRect(0,0,450,550);c.save();c.translate(225,525);c.scale(.19,.19);drawMani(c,wear(who),act(name,t),t);c.restore();tex.needsUpdate=true}m.rotation.y=Math.atan2(CAM.x-g.position.x,CAM.z-g.position.z)}}}
const driverTex=new Map;
function driver(who,h=.8){let t=driverTex.get(who);if(!t){const cv=document.createElement('canvas');cv.width=300;cv.height=235;const c=cv.getContext('2d');c.save();c.translate(150,345);c.scale(.135,.135);drawMani(c,wear(who),act('idle',.4),.4);c.restore();t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;driverTex.set(who,t)}
 const g=new T.Group(),geo=new T.PlaneGeometry(h*600/470,h);for(const[col,side]of[['#eee6dc',T.FrontSide],['#9a948c',T.BackSide]]){const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:t,alphaTest:.5,side,color:col,toneMapped:false}));m.position.y=h/2;m.rotation.y=Math.PI/2;g.add(m)}return g}
const WHO=['mani','vijay','pushpa','amma','babai','sharma','satish','vicky','nanna','bujji','chintu','lakshmi','raju','constable','thatha','auto','doctor','rangarao'];

export async function build(){
 const note=(...a)=>console.log('STATS',...a),T0=performance.now(),took=()=>((performance.now()-T0)/1000).toFixed(0)+'s';
 await LIB.load();note('library loaded',took());
 const R=makeRenderer(W,H),st=makeStage(R),world=new T.Group(),cam=st.cam;cam.aspect=W/H;cam.near=.08;
 st.ground.visible=false;
 const ticks=[],smart=[];let bad=0;

 /* ---------- ground, sand, sea ---------- */
 const lam=c=>new T.MeshStandardMaterial({color:c,roughness:.95});
 const slab=(u0,u1,v0,v1,top,col,depth=2)=>{const m=new T.Mesh(new T.BoxGeometry(u1-u0,depth,v1-v0),lam(col));m.position.set((u0+u1)/2,top-depth/2,(v0+v1)/2);m.receiveShadow=true;world.add(m);return m};
 const tex=(base,dots,rep)=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle=base;q.fillRect(0,0,256,256);for(let i=0;i<2600;i++){q.fillStyle=dots[i%dots.length];q.fillRect((i*97.3)%256,(i*i*.731)%256,1+i%3,1+i%2)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep);return t};
 const ground=slab(-800,800,-700,10.3,LAND-.03,'#ffffff');ground.material.map=tex('#a99574',['#97845f','#bda988','#8d8a63'],[220,100]);
 const paving=(u0,u1,v0,v1,top)=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#9a8e80';q.fillRect(0,0,256,256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){q.fillStyle=['#c3ab95','#b99f8c','#cdb8a2','#b3a190'][(i*3+j)%4];q.fillRect(i*64+2,j*64+2,60,60)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set((u1-u0)/2.4,(v1-v0)/2.4);const m=slab(u0,u1,v0,v1,top,'#ffffff');m.material.map=t};
 paving(-440,390,-12.8,-10.25,LAND+.1);paving(-440,390,10.25,13.35,LAND+.1);
 /* museum forecourt and port quay, level with the road */
 paving(-52,52,13.3,42,LAND+.08);slab(-52,52,42,42.6,LAND+.35,'#c9bca6');
 slab(-440,-200,13.3,56,LAND+.05,'#8f8a82',5);for(let u=-436;u<-202;u+=12)slab(u,u+1,55,56.2,LAND+.55,'#d9b23a',.6);
 /* sand from the promenade to the water's sand */
 const sandMat=lam('#ffffff');sandMat.map=tex('#e2bd85',['#d6b078','#eecb95','#c9a671'],[130,8]);
 {const m=new T.Mesh(new T.BoxGeometry(640,1.6,33),sandMat);m.position.set(120,SAND-.8-.004,29.6);m.receiveShadow=true;world.add(m)}
 /* the library's sea with rolling waves; every second tile is mirrored so the edges meet */
 const sea=LIB.make('NT-021',{width:80,depth:60,sand:12});for(let i=0,u=-160;u<=400;u+=80,i++){const g=sea.group.clone();g.position.set(u,0,82);if(i%2)g.scale.x=-1;world.add(g)}
 ticks.push(t=>sea.update?.(t));
 const deep=new T.MeshStandardMaterial({color:'#17708c',roughness:.25,metalness:.1});
 for(const[u0,u1,v0]of[[-200,440,117],[-1400,-200,56],[440,1400,45],[-200,440,700]]){const m=new T.Mesh(new T.PlaneGeometry(u1-u0,1400),deep);m.rotation.x=-Math.PI/2;m.position.set((u0+u1)/2,SEA-.03,v0+700);world.add(m)}

 /* ---------- assets: repeated ones have a near and a far form; single big ones use smooth detail and hidden-part skipping ---------- */
 const{mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js');
 /* one draw for each paint instead of one for each part: the picture stays the same, the computer asks the graphics far fewer times */
 const compact=root=>{root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),groups=new Map;root.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||!m.visible||Array.isArray(m.material)||m.material.transparent||m.geometry.groups.length||m.children.length)return;let p=m.parent,shown=true;while(p&&p!==root){shown&&=p.visible;p=p.parent}if(!shown)return;
   const key=m.material.uuid+Object.keys(m.geometry.attributes).sort().join()+m.castShadow+m.receiveShadow;let a=groups.get(key);if(!a)groups.set(key,a=[]);a.push(m)});
  for(const list of groups.values()){if(list.length<2)continue;const geos=list.map(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld))});const g=mergeGeometries(geos);if(!g)continue;const x=new T.Mesh(g,list[0].material);x.castShadow=list[0].castShadow;x.receiveShadow=list[0].receiveShadow;for(const m of list)m.removeFromParent();root.add(x);geos.forEach(q=>q.dispose())}return root};
 const made=new Map,form=(code,set,far)=>{const k=code+JSON.stringify(set)+far;let c=made.get(k);if(!c){const o=LIB.make(code,set,{far});o.group.traverse(m=>{if(m.isMesh){m.castShadow=!far;m.receiveShadow=true}});o.group.userData.tag=code;const m=LIB.measure(o);compact(o.group);c={o,g:o.group,m};made.set(k,c)}return c};
 const put=(code,u,v,{y=LAND,deg=0,set={},near=75,farOnly=false,scale=1}={})=>{const far=form(code,set,true),lod=new T.LOD();lod.userData.tag=code;lod.position.set(u,y,v);lod.rotation.y=deg*Math.PI/180;lod.scale.setScalar(scale);
   if(farOnly){const g=far.g.clone();g.position.set(u,y,v);g.rotation.y=deg*Math.PI/180;g.scale.setScalar(scale);joinList.push(g);return g}else{lod.addLevel(form(code,set,false).g.clone(),0);lod.addLevel(far.g.clone(),near*Math.max(1,far.m.size[1]/12))}world.add(lod);return lod};
 const joinList=[];
 const big=async(code,u,v,{y=LAND,deg=0,set={}}={})=>{let data;try{data=(await import('./seen/'+code.split('-')[0]+'.js')).default[code]}catch{}
   reseed(7);LIB.make(code,set);reseed(7);const a=LIB.make(code,set),holder=new T.Group();holder.add(a.group);a.group.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});
   const lod=await smooth(a);let seen=null;if(data&&!data.off){seen=makeSeen(a,R,{data:{...data,m:await unpack(data.m)}});if(seen.bad){bad++;seen=null}}
   holder.position.set(u,y,v);holder.rotation.y=deg*Math.PI/180;world.add(holder);const eye=new T.PerspectiveCamera();smart.push(c=>{holder.updateMatrixWorld(true);eye.fov=c.fov;eye.aspect=c.aspect;eye.near=c.near;eye.far=c.far;eye.updateProjectionMatrix();
     eye.matrix.copy(holder.matrixWorld).invert().multiply(c.matrixWorld);eye.matrix.decompose(eye.position,eye.quaternion,eye.scale);lod.update(eye,H);seen?.update(eye)});
   if(a.update)ticks.push(t=>a.update(t));note('big',code,seen?'skips hidden parts':'draws all',took())};

 /* ---------- the road: the library's divided city road, end to end ---------- */
 const road=LIB.make('RD-002'),RL=24;road.group.updateMatrixWorld(true);
 const top=z=>{const h=new T.Raycaster(V3(2,9,z),V3(0,-1,0)).intersectObject(road.group,true)[0];return h?h.point.y:.1},ROADY=LAND+top(4.5),WALKY=LAND+top(9.4);
 const paint=(()=>{const c=document.createElement('canvas');c.width=512;c.height=436;const q=c.getContext('2d'),px=436/20.6,band=(z0,z1,col)=>{q.fillStyle=col;q.fillRect(0,(z0+10.3)*px,512,(z1-z0)*px)};
   band(-10.3,10.3,'#a9705c');band(-8.4,8.4,'#3d3b44');band(-1.25,1.25,'#5d8a35');for(const z of[-8.45,8.3,-1.35,1.2])band(z,z+.15,'#d9b52c');q.fillStyle='#e8e4da';for(let x=0;x<512;x+=128)for(const z of[-4.7,4.55])q.fillRect(x,(z+10.3)*px,64,.15*px);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})();
 const flat=new T.PlaneGeometry(RL,20.6);flat.rotateX(-Math.PI/2);flat.translate(0,top(4.5),0);const flatM=new T.MeshStandardMaterial({map:paint,roughness:.95});
 for(const q of[road])q.group.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=false}});
 for(let u=-432;u<=384;u+=RL){const l=new T.LOD();l.userData.tag='road';l.position.set(u,LAND,0);l.addLevel(road.group.clone(),0);const f=new T.Mesh(flat,flatM);f.receiveShadow=true;l.addLevel(f,85);world.add(l)}
 note('road',ROADY.toFixed(2),WALKY.toFixed(2),took());

 /* ---------- inland front row: footpath, poles, wall, then the building, with no gap ---------- */
 const FRONT=-12.8,ROW=['HC-001','CT-018','HC-006','HS-003','CT-019','HC-002','HC-003','HS-006','CT-018','AP-001','HS-002','HC-006','HC-001','HC-003'];
 const COL=['mint','yellow','pink','cream','blue','white'],taken=[[-4,61],[251,277]],wallPaint=['#d9c3a5','#c7d3c0','#e2b9a8','#c4cfe0'];
 const wall=(u0,u1,col)=>{const L=u1-u0;if(L<.3)return;slab(u0,u1,FRONT-.22,FRONT,LAND+1.55,col,1.6).castShadow=true;slab(u0,u1,FRONT-.28,FRONT+.06,LAND+1.7,'#8d8378',.15)};
 let n=0;for(let u=-226;u<372;){const code=ROW[n%ROW.length],shop=/^CT-/.test(code),set=/^CT-/.test(code)?{}:{colour:COL[n%COL.length]},f=form(code,set,true).m,w=f.size[0];
  const hit=taken.find(([a,b])=>u<b&&u+w>a);if(hit){wall(u,hit[0],wallPaint[n%4]);u=hit[1];continue}
  put(code,u-f.min[0],FRONT-.3-(f.min[2]+f.size[2]),{set,near:code==='AP-001'?35:55});
  if(!shop){wall(u,u+w*.34,wallPaint[n%4]);wall(u+w*.66,u+w,wallPaint[n%4])}
  u+=w+.05;n++}
 note('front row',n,took());
 /* second and third rows */
 const BACK=['HC-003','HS-002','HC-002','HS-006','HC-006','HS-003','HC-001'];
 for(const[front,off]of[[-33,0],[-54,3]])for(let u=-224+off,i=off;u<366;i++){const code=BACK[i%BACK.length],set={colour:COL[(i*5)%COL.length]},f=form(code,set,true).m,w=f.size[0];
  if(u<64&&u+w>-7){u=64;continue}if(front>-40&&u<280&&u+w>248){u=280;continue}put(code,u-f.min[0],front-(f.min[2]+f.size[2]),{set,near:55});u+=w+1.2}
 /* farther out: buildings where the city map has them */
 const map=await(await fetch('./map/buildings.json')).json(),cell=new Set;let far=0;
 for(const[u,v,w,d,h]of map){if(v>-78||v<-240||u<-440||u>400)continue;const k=Math.round(u/15)+','+Math.round(v/15);if(cell.has(k))continue;cell.add(k);
  const code=h>9?'AP-001':BACK[far%BACK.length],set={colour:COL[far%COL.length]},m=form(code,set,true).m,s=Math.min(1,Math.max(.6,Math.max(w,d)/Math.max(m.size[0],m.size[2])));put(code,u,v,{set,farOnly:true,scale:s});far++}
 note('map buildings',far,took());
 /* the far hills of the town: rows again, farther away, so that the horizon is never bare */
 for(const v of[-90,-125,-165,-210])for(let u=-420,i=-v|0;u<400;u+=19,i+=3){if(cell.has(Math.round(u/15)+','+Math.round(v/15))||(u>-12&&u<68&&v>-100))continue;const code=BACK[i%BACK.length],set={colour:COL[i%COL.length]};put(code,u,v+((i*7)%9)-4,{set,farOnly:true,scale:.9})}
 note('skyline',took());
 {const{mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js'),groups=new Map;let kept=0;
  for(const g of joinList){g.updateMatrixWorld(true);const cell=Math.floor(g.position.x/110)+','+Math.floor(g.position.z/90);
   g.traverse(m=>{if(!m.isMesh)return;if(m.isInstancedMesh||Array.isArray(m.material)||m.geometry.groups.length){const c=m.clone();m.matrixWorld.decompose(c.position,c.quaternion,c.scale);c.children=[];world.add(c);kept++;return}
    let q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrixWorld);const key=cell+'|'+m.material.uuid+'|'+Object.keys(q.attributes).sort().join();let a=groups.get(key);if(!a)groups.set(key,a={mat:m.material,list:[]});a.list.push(q)})}
  for(const{mat,list}of groups.values()){const geo=mergeGeometries(list);if(!geo)throw Error('could not join far buildings');const m=new T.Mesh(geo,mat);m.receiveShadow=true;m.userData.tag='joined';world.add(m);list.forEach(q=>q.dispose())}
  note('far buildings',joinList.length,'joined into',groups.size,'meshes, kept apart',kept,took())}

 /* ---------- poles, lamps, trees, bushes ---------- */
 const leaf=[lam('#4f7a35'),lam('#5f8a3c')],ball=new T.IcosahedronGeometry(1,1),blob=i=>{const g=new T.Group();for(const[x,y,z,r]of[[0,5.2,0,2.6],[1.3,4.3,.6,1.7],[-1.2,4.5,-.7,1.8]]){const m=new T.Mesh(ball,leaf[i%2]);m.position.set(x,y,z);m.scale.setScalar(r);g.add(m)}const t=new T.Mesh(new T.CylinderGeometry(.18,.25,4,6),lam('#6b4a32'));t.position.y=2;g.add(t);return g};
 const pole=form('PL-006',{},false);for(let u=-425;u<=375;u+=25){const g=pole.g.clone();g.position.set(u,LAND+.1,-11.2);world.add(g)}
 for(let u=-418;u<=372;u+=24)put('PL-013',u,10.9,{y:LAND+.1,near:60});
 for(let u=-196;u<=372;u+=12)if((u+425)%24>3)put('TR-008',u+6,11.9,{y:LAND+.1,deg:u*37%360,near:65,scale:.82+(u%5+5)%5*.03});
 for(let u=-416,i=0;u<=372;u+=12.5,i++)if(Math.abs(((u+425)%25+25)%25)>3){const l=put(i%2?'TR-011':'TR-012',u,-11.5,{y:LAND+.1,deg:i*71%360,near:35,scale:.75});l.addLevel(new T.Group(),60)}
 for(let u=-210,i=0;u<=370;u+=11.5,i++){if(u>-10&&u<66)continue;const l=put(['TR-005','TR-007','TR-003'][i%3],u,-30.5-(i%3),{deg:i*83%360,near:40,scale:.85});l.addLevel(blob(i),105)}
 note('planting',took());

 /* ---------- seafront ---------- */
 for(let u=-188;u<=372;u+=24){if(u+12>-52&&u-12<52)continue;put('CT-012',u,17.8,{y:SAND,set:{rise:.6},near:85})}
 for(const[a,b]of[[-76,-52],[52,68]])paving(a,b,13.3,17.9,LAND+.08);
 for(let u=-180,i=0;u<=280;u+=19,i++){if(u>-58&&u<58)continue;put('TR-007',u+(i%3)*2,22.5+(i%2)*1.6,{y:SAND,deg:i*97%360,near:65,scale:.8})}
 put('CT-006',-62,11.9,{y:LAND+.1,deg:180});
 const stalls=[-128,-100,-68,66,94,126,158];for(const u of stalls)put('CT-014',u,15.4,{deg:180,near:55});
 for(const[u,v]of[[-118,36],[-88,40],[68,35],[92,41],[134,36],[158,43],[-150,34]])put('CT-013',u,v,{y:SAND,near:60});
 put('CT-015',112,44,{y:SAND});put('CT-015',-135,44,{y:SAND});
 for(const[u,v]of[[178,39],[198,43],[222,40]])put('CT-016',u,v,{y:SAND,near:80});
 for(const[u,v]of[[190,27],[214,29],[240,27]])put('CT-017',u,v,{y:SAND,near:55});
 for(let i=0;i<22;i++)put('NT-022',292+(i*13.7)%72,23+(i*7.3)%20,{y:SAND,deg:i*53,near:170,scale:.8+(i%4)*.07});
 for(let i=0,u=-184;u<=280;u+=16,i++){if(u>-58&&u<58)continue;put('NT-023',u,25+(i%3)*1.4,{y:SAND,deg:(i%2)*180,near:45,scale:.8})}
 note('seafront',took());

 /* ---------- landmarks ---------- */
 const boat=kursura(LIB,{stage:st,doorsOpen:true,nearAt:135});boat.group.position.set(sub[0],LAND,sub[1]);world.add(boat.group);
 const plane=tu142(LIB,{nearAt:140});plane.group.position.set(28,LAND,-41.5);world.add(plane.group);
 await big('LM-013',264,-21.5);
 await big('LM-016',300,30,{y:SAND});

 /* ---------- port ---------- */
 for(const u of[-252,-318]){const g=form('PT-002',{},false).g.clone();g.position.set(u,LAND,47);world.add(g)}
 {const g=form('PT-003',{},false).g.clone();g.position.set(-285,SEA,69);world.add(g);const h=form('PT-003',{},true).g.clone();h.position.set(-40,SEA,160);h.rotation.y=-.35;world.add(h)}
 for(const[u,v]of[[-232,27],[-272,27],[-312,27],[-252,36],[-296,36],[-410,45]])put('PT-001',u,v,{near:110});
 await big('PT-006',-362,27);
 await big('PT-004',-318,-34);
 await big('PT-005',-392,-34);
 {const g=form('PT-007',{},false).g.clone();g.position.set(-262,LAND,-34);world.add(g)}
 {const g=form('PT-008',{},false).g.clone();g.position.set(-197,SEA,80);g.rotation.y=-Math.PI/2;world.add(g)}
 put('PT-009',-420,66,{y:SEA,deg:-90,near:120});
 for(const u of[-345,-290,-238])put('VH-021',u,18.5,{deg:u%2?0:180,near:70});
 note('port',took());

 /* ---------- traffic: keeps left; one speed per lane, so nothing runs into anything ---------- */
 const KINDS=['VH-002','VH-004','VH-053','VH-010','VH-003','VH-009','VH-007','VH-038','VH-002','VH-047','VH-052','VH-054','VH-051','VH-035'];
 const LANES=[[-3.3,1,9],[-6.3,1,6.5],[3.3,-1,9.5],[6.3,-1,6]],movers=[],SPAN=800;
 let k=0;for(const[v,dir,speed]of LANES)for(let i=0;i<13;i++,k++){const code=KINDS[(k*5+i)%KINDS.length],near=form(code,{},false),farF=form(code,{},true);
  const lod=new T.LOD();lod.userData.tag='traffic';const body=near.g.clone(),seat=(near.o.riders||[]).find(r=>r.sit)||(near.o.riders||[])[0];
  if(seat){const d=driver(WHO[k%WHO.length]);d.position.set(seat.x,seat.y,seat.z);body.add(d)}
  lod.addLevel(body,0);lod.addLevel(farF.g.clone(),55);{const b=new T.Group(),n=near.m,col=['#c9403a','#e8e4da','#e8b92a','#2f5f8a','#4a4a52'][k%5];for(const[w,h,y,c]of[[1,.55,.33,col],[.62,.4,.78,'#3a4652']]){const q=new T.Mesh(new T.BoxGeometry(n.size[0]*w,n.size[1]*h,n.size[2]*.92),lam(c));q.position.y=n.size[1]*y;b.add(q)}lod.addLevel(b,150)}world.add(lod);movers.push({lod,v,dir,speed,s:i*SPAN/13+(k*13)%23})}
 ticks.push(t=>{for(const m of movers){const u=-420+(((m.s+m.dir*m.speed*t)%SPAN)+SPAN)%SPAN;m.lod.position.set(u,ROADY+.01,m.v);m.lod.rotation.y=m.dir>0?0:Math.PI;m.lod.visible=u<388}});
 note('traffic',k,took());

 /* ---------- people ---------- */
 const people=[];const add=(u,v,y,action,{speed=0,dir=1,h=1.72,range=40}={})=>{const i=people.length,p=person(WHO[(i*7+3)%WHO.length],/chintu|bujji/.test(WHO[(i*7+3)%WHO.length])?1.25:h);p.g.position.set(u,y,v);world.add(p.g);people.push({p,u,v,y,action,speed,dir,range,off:i*.37})};
 for(let i=0,u=-200;u<300;u+=13,i++){add(u,i%2?-9.3:-10.7,i%2?WALKY:LAND+.1,i%3?'walk':'oldwalk',{speed:i%3?1.15:.6,dir:i%2?1:-1});add(u+6,i%2?9.3:12.6,i%2?WALKY:LAND+.1,'walk',{speed:1.05,dir:i%2?-1:1})}
 for(let i=0,u=-170;u<290;u+=17,i++){if(u>-54&&u<54)continue;add(u,14.6+(i%3),LAND+.05,['talk','phone','walk','wave','drink','laugh'][i%6],{speed:i%6===2?.9:0})}
 for(const u of stalls){add(u,16.5,LAND,'talk');add(u-1.4,14.1,LAND+.05,'money')}
 for(const[u,v]of[[-118,36],[-88,40],[68,35],[92,41],[134,36],[158,43]]){add(u-2.4,v+2,SAND,'talk');add(u+2.3,v+1.6,SAND,'laugh')}
 for(let i=0;i<22;i++)add(60+(i*29.3)%170,44+(i%3)*1.2,SAND,['walk','throwball','cheer','dance','point','umbrella','run'][i%7],{speed:i%7===0?1:i%7===6?2.2:0,dir:i%2?1:-1,range:14});
 for(let i=0;i<14;i++)add(-48+i*7.2,17+(i%3)*1.8,LAND+.08,['point','phone','walk','talk','wave'][i%5],{speed:i%5===2?.8:0,range:10});
 for(let i=0;i<8;i++)add(10+i*5,-12-.0+2.4,LAND+.1,['talk','point','phone','namaste'][i%4]);
 ticks.push(t=>{for(const q of people){let u=q.u,d=q.dir;if(q.speed){const L=q.range,x=(t*q.speed+q.off*5)%(2*L);u+=q.dir*((x<L?x:2*L-x)-L/2)}q.p.g.position.x=u;q.p.pose(q.action,t+q.off)}});
 note('people',people.length,took());

 st.show({group:world,setNight(){},update(){}});st.setNight(false);
 st.sun.shadow.mapSize.set(2048,2048);st.sun.shadow.map?.dispose();st.sun.shadow.map=null;
 const sunDir=st.sun.position.clone().sub(st.c).normalize(),gl=R.getContext(),px=new Uint8Array(4);
 note('built',took(),'hidden-part data mismatched:',bad);

 Object.assign(dbg,{world,cam,R,st,ticks,smart,plane,boat,CAM});
 return f=>{const{s,eye,look}=view(f),t=f/FPS;cam.fov=s.fov;cam.position.copy(eye);cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);CAM.copy(eye);
  for(const k of ticks)k(t);
  /* shadows follow the view: tight near the ground, wide from the air */
  const half=Math.min(190,Math.max(45,eye.y*1.6)),focus=look.clone().sub(eye).setY(0);focus.setLength(Math.min(focus.length(),half*.7)).add(eye).setY(LAND);
  Object.assign(st.sun.shadow.camera,{left:-half,right:half,top:half,bottom:-half,near:1,far:520});st.sun.shadow.camera.updateProjectionMatrix();st.sun.shadow.normalBias=Math.max(.02,half/2048*2.3);
  st.sun.target.position.copy(focus);st.sun.position.copy(focus).addScaledVector(sunDir,260);st.sun.target.updateMatrixWorld();
  st.sync();st.S.fog.near=260;st.S.fog.far=1100;
  const inside=boat.update(cam)==='interior';for(const c of world.children)if(c!==boat.group){c.userData.was??=c.visible;c.visible=!inside&&c.userData.was}
  st.sun.castShadow=!inside;if(!inside){plane.update(cam);for(const k of smart)k(cam)}
  st.render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(gl.isContextLost())throw Error('graphics context lost');return R.domElement.toDataURL('image/jpeg',.92)}}
