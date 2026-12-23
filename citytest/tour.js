/* The whole tour, scene by scene. Each scene: dur (s), vo [start,end] in the voice file, parts, shadow, build(LIB,world)->tick(t), camera(t)->[pos,look,fov] */
import {build as city,person,driver,setCam} from './city.js';
const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)},mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const bez=(K,u)=>{const v=1-u;return[0,1,2].map(i=>v*v*v*K[0][i]+3*v*v*u*K[1][i]+3*v*u*u*K[2][i]+u*u*u*K[3][i])};
const PARTS=['01_roads','02_vehicles','03_small_things','04_houses','05_city','06_metro','07_nature','08_animals'];
function ground(T,world,col='#7d9a55'){const m=new T.Mesh(new T.PlaneGeometry(900,900),new T.MeshStandardMaterial({color:col,roughness:.95}));m.rotation.x=-Math.PI/2;m.position.y=.035;m.receiveShadow=true;world.add(m)}
function box(T,world,col,x,y,z,w,h,d){const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:col,roughness:.85}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;world.add(m);return m}
function put(LIB,world,code,x,y,z,deg=0,set={},size=1){const a=LIB.make(code,set);LIB.place(a,world,x,y,z,deg,size);return a}
function man(T,world,who,outfit,x,z,h=1.75,y=0){const p=person(T,world,who,outfit,h);p.g.position.set(x,y,z);return p}
function backdrop(LIB,world,z=-26,x0=-36,x1=36){const h=['HC-001','HC-003','HS-004','HC-006','HC-002','HC-004'],tr=['TR-001','TR-007','TR-003','TR-005'];let i=0;
 for(let x=x0;x<=x1;x+=12){put(LIB,world,h[i%h.length],x,0,z-(i%2)*2,0);put(LIB,world,tr[i%tr.length],x+6,0,z+9,i*40,{},.8);i++}}
function wheels(a,dist){if(!a.wheels)return;const T=a.group.constructor;for(const w of a.wheels){w.q0=w.q0||w.g.quaternion.clone();const q=w.q0.clone(),s=Math.sin(-dist/(w.r||.3)/2),c=Math.cos(-dist/(w.r||.3)/2),r=q.clone();r.set(0,0,s,c);w.g.quaternion.copy(q.premultiply(r))}}
const open=(a,u,f=/door|bonnet|boot|hatch/i)=>{if(a.setOpen)for(const n of a.opens||[])if(f.test(n))a.setOpen(u,n)};

export const CUE=[0,1.1,1.75,2.55,3.33,3.83,4.5,4.8,5.1,5.4],cue=t=>{let i=0;while(i<9&&t>=CUE[i+1])i++;return[i,Math.min(1,(t-CUE[i])/((CUE[i+1]||5.7)-CUE[i]))]};
export const scenes={
 empty:{dur:3.6,vo:[0,3.03],shadow:{at:[0,0,0],half:14},
  async build(LIB,w){const T=LIB.T;ground(T,w);const m=man(T,w,'mani',undefined,-6,0);
   return t=>{const u=ease(t/1.3);m.g.position.x=-6+6*u;m.pose(t<1.3?'walk':t<2.3?'idle':'shrug',t)}},
  camera:t=>[[0,1.9,7.2-t*.35],[0,1.2,0],42]},
 clap:{dur:3.0,vo:[3.45,5.86],shadow:{at:[0,0,0],half:60,map:4096},
  async build(LIB,w){const T=LIB.T,sub=new T.Group();w.add(sub);const tick=await city(LIB,sub,{full:0,top:false,lod:false});const m=man(T,w,'mani',undefined,-12,0,1.75,.25);
   const items=sub.children.filter(o=>!(o.isMesh&&!o.isInstancedMesh)&&!(Math.abs(o.position.x+12)<3&&Math.abs(o.position.z)<3)),late=sub.children.filter(o=>o.isInstancedMesh),base=items.map(o=>o.scale.clone());
   return t=>{tick(t);for(const o of late)o.visible=t>1.3;items.forEach((o,i)=>{if(o.isInstancedMesh)return;const d=Math.hypot(o.position.x+12,o.position.z),u=Math.min(1,Math.max(0,(t-.7-d/70)/.35)),k=u<=0?0:u+Math.sin(u*Math.PI)*.18;o.visible=u>0;o.scale.copy(base[i]).multiplyScalar(k)});m.pose(t<1?'clap':'cheer',t)}},
  camera:t=>{const u=ease((t-.6)/2.4);return[mix([-20,2,3],[-44,22,16],u),mix([-12,1.4,0],[2,2,0],u),44+6*u]}},
 zoom:{dur:8.6,vo:[6.24,14.25],city:{full:999,top:true,lod:true},shadow:{at:[5,0,0],half:120,map:4096,near:.6},
  camera:t=>{const s=Math.min(1,t/7.8),u=s*s*(3-2*s);const P=[[-90,235,150],[-150,75,-20],[-90,17,-22],[-27,4.6,0]],L=[[25,0,0],[5,4,-35],[20,6,-30],[30,3.4,0]];return[bez(P,u),bez(L,u),46+6*u]}},
 bazaar:{dur:3.4,vo:[14.56,17.47],shadow:{at:[75,0,0],half:40,map:4096,near:.6},
  async build(LIB,w){const T=LIB.T,tick=await city(LIB,w,window.OPT?.cityOpt?{full:0,top:false,lod:false}:{full:999,top:false,lod:true});put(LIB,w,'VH-058',66,.2,5.2,180);const a=man(T,w,'mani',undefined,64.2,5.6,1.75,.21),b=man(T,w,'babai','tea_master',67.8,5.4,1.75,.21);
   return t=>{tick(t);a.pose('drink',t);b.pose('talk',t+.4)}},
  camera:t=>{const u=ease(t/3.4);return[mix([60,3.4,1],[61.5,2.1,2.6],u),mix([104,9,0],[68,1.5,5.6],ease((t-.7)/1.6)),48]}},
 homes:{dur:3.8,vo:[17.9,21.24],shadow:{at:[0,0,0],half:60,map:4096},
  async build(LIB,w){const T=LIB.T;ground(T,w,'#8fa05a');box(T,w,'#b7917c',0,.05,8,200,.1,4);const L=['HS-001','HS-006','HS-004','HC-005','AP-001','AP-003'],who=['raju','lakshmi','thatha','pushpa','satish','vicky'];let x=-34;const xs=[],P=[];
   L.forEach((c,i)=>{const a=LIB.make(c),b=LIB.measure(a),wd=b.max[0]-b.min[0];LIB.place(a,w,x-b.min[0],.05,-b.max[2]+2,0);const cx=x+wd/2;xs.push(cx);P.push(man(T,w,who[i],undefined,cx+1,7.6,1.75,.1));put(LIB,w,['TR-005','TR-007'][i%2],x+wd+2,0,-9,i*30,{},.6);x+=wd+4});
   scenes.homes.xs=xs;backdrop(LIB,w,-34,-40,x+8);return t=>P.forEach((p,i)=>p.pose(i%2?'wave':'namaste',t+i*.2))},
  camera:t=>{const xs=scenes.homes.xs||[0,0,0,0,0,0],f=Math.min(4.999,Math.max(0,(t-.2)/3.3*5)),i=Math.floor(f),x=xs[i]+(xs[i+1]-xs[i])*ease(f-i),h=2+f*f*.55;return[[x-5,h+2,19+f*3],[x,h,0],46]}},
 getin:{dur:3.6,vo:[21.57,22.55],shadow:{at:[0,0,0],half:16,map:4096},
  async build(LIB,w){const T=LIB.T;ground(T,w,'#8fa05a');box(T,w,'#45454d',20,.03,.4,120,.06,6);backdrop(LIB,w,-14,-24,48);const car=LIB.make('VH-053');LIB.place(car,w,0,.06,0,0);
   const p=man(T,w,'vijay',undefined,-3.4,3,1.72,.06),seat=(car.riders||[]).filter(r=>r.sit)[0]||{x:.2,y:.35,z:.35},d=driver(T,'vijay',undefined,.8);d.position.set(seat.x,seat.y,seat.z);car.group.add(d);
   return t=>{const u=ease(t/1.3);p.g.position.set(-3.6+2.9*u,.06,3-1.55*u);p.pose(t<1.3?'walk':'idle',t);const o=ease((t-1.25)/.35)*(1-ease((t-2.15)/.35));open(car,o,/Doors/);p.g.visible=t<1.9;d.visible=t>=1.9;const s=Math.max(0,t-2.6),m=3.5*s*s;car.group.position.x=m;wheels(car,m)}},
  camera:t=>{const u=ease((t-1.7)/.8);return[mix([1.6,1.9,7],[7,1.9,4.6],u),mix([-.6,1,0],[.4+Math.max(0,t-2.6)**2*3,.9,0],u),40]}},
 switch:{dur:5.0,vo:[22.98,27.65],shadow:{at:[0,0,0],half:18,map:4096},
  async build(LIB,w){const T=LIB.T;ground(T,w,'#8fa05a');box(T,w,'#45454d',0,.03,.4,160,.06,7);backdrop(LIB,w,-14);
   const C=['VH-004','VH-053','VH-010','VH-007','VH-057','VH-061','VH-038','VH-056','VH-009','VH-002','VH-003','VH-013'].map(c=>put(LIB,w,c,0,.06,0,0));
   const who=man(T,w,'sharma',undefined,-4.2,3.2,1.75,.06);
   return t=>{const i=Math.min(C.length-1,Math.floor(t/(5/C.length))),f=t/(5/C.length)-i;C.forEach((c,k)=>{c.group.visible=k===i;if(k===i)c.group.scale.setScalar(1+.07*Math.max(0,1-f*4))});who.pose(t<4?'point':'think',t)}},
  camera:t=>{const k=ease((t-3.6)/1.2);return[mix([6.5,2.6,9.5],[10.5,3.6,15],k),[0,1.2,0],40]}},
 garage:{dur:7.8,vo:[28.0,35.44],shadow:{at:[4,0,0],half:36,map:4096},
  async build(LIB,w){const T=LIB.T;ground(T,w,'#8a857c');box(T,w,'#6d6a66',4,.03,0,64,.06,14);
   for(let x=-28;x<=36;x+=8){box(T,w,'#c9c2b4',x,2.4,-6.4,.3,4.8,.3)}box(T,w,'#3d6c9e',4,5,-6.6,66,.7,1.2);box(T,w,'#d8d0c0',4,2.4,-7.2,66,4.8,.2);backdrop(LIB,w,-20,-30,40);
   const codes=['VH-053','VH-010','VH-007','VH-038','VH-057','VH-004','VH-061','VH-003'],C=[],P=[];let x=-24;
   codes.forEach((c,i)=>{const a=LIB.make(c),b=LIB.measure(a),wd=b.max[0]-b.min[0];LIB.place(a,w,x-b.min[0],.06,-1,0);C.push(a);const cx=x+wd/2;
     const who=[['raju','worker'],['mani','worker'],['satish','worker'],['chintu','worker']][i%4];const p=man(T,w,who[0],who[1],cx+(i%2?1.4:-.6),1.9,1.7,.06);P.push([p,['carry','talk','point','thumbsup'][i%4]]);
     put(LIB,w,i%2?'ST-100':'ST-050',cx+(i%2?-.8:1.2),.06,2.3,i*40);x+=wd+2.6});
   scenes.garage.end=x;return t=>{C.forEach((c,i)=>open(c,ease((t-.5-i*.55)/.6)));P.forEach(([p,a],i)=>p.pose(a,t+i*.3))}},
  camera:t=>{const e=(scenes.garage.end||40)-17,x=-20+(e+20)*ease(t/7.8),near=Math.sin(Math.PI*Math.min(1,Math.max(0,(t-3)/2.2)));return[[x-5+near*2,3.6-near*1.4,11.5-near*4.2],[x+1,1,-.6],46]}},
 slides:{dur:5.7,vo:[29.9,35.3],shadow:{at:[0,0,0],half:5},
  async build(LIB,w){const T=LIB.T;ground(T,w,'#8fa05a');backdrop(LIB,w,-18,-18,18);const L=[['ST-013',1],['ST-014',1],['ST-015',1],['AN-001',0],['AN-007',0],['AN-004',0],['AN-003',0],['ST-016',1],['AN-002',0],['ST-003',1]];
   const t0=box(T,w,'#7a4a2a',0,.72,0,1.3,.07,.9);const G=L.map(([c,food])=>{const a=LIB.make(c),b=LIB.measure(a),g=new T.Group(),s=food?.75/Math.max(.05,b.max[0]-b.min[0],b.max[2]-b.min[2]):1;a.group.position.set(-(b.min[0]+b.max[0])/2*s,(food?.76:0)-b.min[1]*s,-(b.min[2]+b.max[2])/2*s);a.group.scale.setScalar(s);g.add(a.group);w.add(g);g.userData={food,h:(b.max[1]-b.min[1])*s,r:Math.max(b.max[0]-b.min[0],b.max[2]-b.min[2])*s};return g});scenes.slides.G=G;
   return t=>{const[i,f]=cue(t);G.forEach((g,k)=>g.visible=k===i);t0.visible=!!G[i].userData.food;G[i].rotation.y=f*.5-.2}},
  camera:t=>{const G=scenes.slides.G;if(!G)return[[0,2,4],[0,1,0],40];const[i,f]=cue(t),d=G[i].userData;if(d.food)return[[0,1.55,1.5-f*.15],[0,.85,0],40];const r=Math.max(d.r,d.h)*2.1+.6;return[[r*.6,d.h*.9+.4,r-f*.2],[0,d.h*.5,0],40]}},
 end:{dur:6.2,vo:[35.3,41.17],city:{full:999,top:true,lod:true},shadow:{at:[5,0,0],half:120,map:4096,near:.6},
  camera:t=>{const u=ease(t/4.6);return[bez([[-27,4.6,0],[-60,20,4],[-110,110,90],[-120,200,190]],u),bez([[30,3.4,0],[40,4,0],[30,0,0],[20,0,0]],u),52-6*u]}},
};
export const parts=PARTS;
