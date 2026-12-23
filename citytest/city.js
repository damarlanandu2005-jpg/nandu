import {drawMani,wear,act} from './mani/nandu/index.js';
let CAM;
import {thin,pair,forest,building} from './lod.js';
export function person(T,world,who,outfit,h){const cv=document.createElement('canvas');cv.width=900;cv.height=1100;const c=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const g=new T.Group(),s=h/(2400*.36/1100*1);const H=1100/(2400*.38)*h,W=H*900/1100;
 const m=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.05,toneMapped:false,color:'#eee6dc'}));m.position.y=H/2-H*(50/1100);g.add(m);
 const sc=document.createElement('canvas');sc.width=sc.height=128;const q=sc.getContext('2d'),r=q.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(0,0,128,128);
 const d=new T.Mesh(new T.PlaneGeometry(h*.75,h*.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}));d.rotation.x=-Math.PI/2;d.position.y=.012;g.add(d);world.add(g);
 return{g,pose(name,t,extra){c.clearRect(0,0,900,1100);c.save();c.translate(450,1050);c.scale(.38,.38);drawMani(c,wear(who,outfit),act(name,t,extra),t);c.restore();tex.needsUpdate=true;m.rotation.y=Math.atan2(CAM[0]-g.position.x,CAM[2]-g.position.z)}}}


export function driver(T,who,outfit,H){const cv=document.createElement('canvas');cv.width=600;cv.height=470;const c=cv.getContext('2d');c.save();c.translate(300,690);c.scale(.27,.27);drawMani(c,wear(who,outfit),act('idle',.4),.4);c.restore();
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const g=new T.Group(),geo=new T.PlaneGeometry(H*600/470,H),mk=(col,side)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:t,alphaTest:.5,side,color:col,toneMapped:false}));m.position.y=H/2;m.rotation.y=Math.PI/2;g.add(m)};mk('#d8d0c8',T.FrontSide);mk('#2b2426',T.BackSide);return g}
export async function build(LIB,world,O){globalThis.night=false;await LIB.load('06_metro','02_vehicles','05_city','01_roads');const T=LIB.T,used=[],list=[],ppl=[],cache={},walk=[];let drive=null;
 const plane=(col,x,z,w,d,y)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({color:col,roughness:.95}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;world.add(m)};
 const get=(code,set,lite,variant=0)=>{const k=code+JSON.stringify(set)+lite+variant;if(!cache[k]){const a=LIB.make(code,set,{far:lite,variant});cache[k]={a,b:LIB.measure(a)}}return cache[k]};
 const rect=(b,x,z,deg,s)=>{const c=Math.cos(deg*Math.PI/180),n=Math.sin(deg*Math.PI/180),P=[];for(const i of[b.min[0],b.max[0]])for(const k of[b.min[2],b.max[2]])P.push([x+(i*c+k*n)*s,z+(-i*n+k*c)*s]);return[Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[1]))]};
 const free=(r,g)=>!used.some(u=>r[0]<u[1]+g&&r[1]>u[0]-g&&r[2]<u[3]+g&&r[3]>u[2]-g);
 /* place only where nothing else stands; slide along the street to find room */
 function put(code,x,z,deg=0,y=0,{set={},lite=false,variant=0,size=1,gap=.25,slide=4,box}={}){const q=get(code,set,lite,variant);
  for(let d=0;d<=slide;d+=.5)for(const sg of d?[1,-1]:[1]){const px=x+d*sg,r=box?[px-box[0],px+box[0],z-box[1],z+box[1]]:rect(q.b,px,z,deg,size);if(!free(r,gap))continue;
   let g;if(/^AN/.test(code)){g=LIB.make(code,set).group}else if(O.lod&&/^TR-00[1-8]$/.test(code)){const k='thin'+code+variant;cache[k]=cache[k]||thin(T,q.a.group,6);g=pair(T,q.a.group.clone(),cache[k].clone(),45)}else if(O.lod&&/^(HS|HC|AP|PB|CT)-/.test(code)&&!/^CT-00[36]$/.test(code)){const full=get(code,set,false,variant),light=get(code,set,true,variant),b=full.b;g=building(T,full.a.group,light.a.group.clone(),Math.max(60,(b.max[1]-b.min[1])*3))}else g=q.a.group.clone();if(q.a.riders){const R=q.a.riders.filter(r=>r.sit),crew=[['mani'],['satish'],['sharma'],['vicky'],['nanna'],['rangarao']];R.slice(0,4).forEach((r,i)=>{const w=crew[(list.length+i)%6],d=driver(T,w[0],w[1],Math.max(.55,(r.s||.66)*1.12));d.position.set(r.x,r.y,r.z);g.add(d)})}g.position.set(px,y,z);g.rotation.y=deg*Math.PI/180;g.scale.setScalar(size);world.add(g);if(q.a.wheels?.length&&drive){const idx=q.a.wheels.map(w=>[q.a.group.children.indexOf(w.g),w.r||.3]).filter(v=>v[0]>=0);drive.push({g,x:px,dir:deg?-1:1,w:idx.map(([i,r])=>({o:g.children[i],q:g.children[i].quaternion.clone(),r}))})}const core=/^TR-00[1-8]$/.test(code)?[px-.6,px+.6,z-.6,z+.6]:r;used.push(core);list.push([code,core]);return true}
  return false}
 plane('#6f8f4a',0,0,1600,1600,.05);
 for(let x=-252;x<=180;x+=12){const a=get('RD-003',{},false).a.group.clone();a.position.set(x,0,0);world.add(a)}
 for(const s of[-1,1]){{const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');c.fillStyle='#8d7f74';c.fillRect(0,0,256,256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=['#b7917c','#c2a08a','#ad8a78','#bc9b86'][(i*3+j)%4];c.fillRect(j*64+(i%2)*32+2,i*64+2,60,60);if(i%2&&j==3)c.fillRect(-30,i*64+2,60,60)}const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(300,4.6);t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(480,7.3),new T.MeshStandardMaterial({map:t,roughness:.95}));m.rotation.x=-Math.PI/2;m.position.set(-68,.2,s*7.4);m.receiveShadow=true;world.add(m)}plane('#8fa05a',12,s*24,320,26,.1);
  for(let x=-250;x<=170;x+=1.2){const k=new T.Mesh(new T.BoxGeometry(1.15,.18,.22),new T.MeshStandardMaterial({color:Math.round(x/1.2)%2?'#e8bc30':'#2a2830'}));k.position.set(x,.2,s*3.75);world.add(k)}}
 /* landmarks first, so that houses leave room for them */
 const trains=[],crossCars=[];
 if(O.top){
  const add=(code,set,x,y,z,deg=0)=>{const g=get(code,set,false).a.group.clone();g.position.set(x,y,z);g.rotation.y=deg*Math.PI/180;world.add(g);return g};
  /* overhead metro behind the street: deck, station, one train on each track */
  for(let x=-249;x<250;x+=26){if(x+13>-18&&x-13<58)continue;add('PL-003',{},x,0,-44)}
  add('MT-002',{train:'one',length:72},20,0,-44);used.push([-262,262,-50,-38],[-18,58,-58,-30]);
  for(const[x,z,v]of[[-150,-42,14],[190,-46,-14]]){const g=add('MT-001',{track:false,coaches:3},x,10.25,z,v<0?180:0);trains.push({g,x,v})}
  /* railway line and station on the near side */
  for(let x=-240;x<=240;x+=24)add('CT-008',{},x,0,60);add('CT-009',{train:'none',length:96},20,0,72);used.push([-262,262,54.5,66],[-32,72,65,79]);
  {const g=new T.Group();for(let i=0;i<4;i++){const c=get('VH-046',{},false).a.group.clone();c.position.x=i*29.4;g.add(c)}g.position.set(70,.65,60);world.add(g);trains.push({g,x:70,v:-9})}
  /* bus station */
  add('CT-007',{},34,0,37);used.push([12,56,21.5,52.5]);
  /* side streets: two cross roads and lanes between the far rows */
  const tar=(x,z,w,d,y=.12)=>plane('#4a4a52',x,z,w,d,y),dash=(x,z,w,d)=>plane('#d8d4c8',x,z,w,d,.14);
  for(const x of[-78,150]){tar(x,0,8,7.4,.19);for(const s of[-1,1]){tar(x,s*94,8,180);for(let z=8;z<182;z+=5)dash(x,s*z,.2,2)}used.push([x-4.4,x+4.4,-184,-3.8],[x-4.4,x+4.4,3.8,184]);
   for(const[c,z,v,dx]of[['VH-002',-120,7,-2],['VH-003',-20,7,-2],['VH-010',90,-7,2],['VH-038',150,-7,2],['VH-009',34,7,-2]]){const g=add(c,{},x+dx,.12,z,v>0?-90:90);crossCars.push({g,z,v})}}
  for(const z of[-71,-109,-145,100,138]){tar(2,z,490,3.6);used.push([-243,247,z-1.9,z+1.9])}
 }
 put('PB-004',68,-33,0,.1,{lite:!O.full,slide:0});
 used.push([91,118,-13,13]);{const g=get('LM-003',{},false).a.group.clone();g.position.set(104,0,0);g.rotation.y=Math.PI/2;world.add(g)}
 const kinds=[['HC-002',{floors:3,colour:'yellow'}],['HC-006',{floors:2,colour:'mint'}],['HC-001',{}],['HS-003',{}],['HC-003',{}],['AP-005',{}],['HC-004',{}],['HC-005',{}],['HC-002',{floors:2}],['HS-004',{}]];
 for(const[s,off,end]of[[-1,0,50],[1,5,84]]){let x=-58,i=off;while(x<end){const[c,set]=kinds[i++%kinds.length],lite=!(O.full&&x<O.full),q=get(c,set,lite),b=q.b,deg=s<0?0:180,w=b.max[0]-b.min[0];
   const px=s<0?x-b.min[0]:x+b.max[0],pz=s<0?-11-b.max[2]:11+b.max[2];put(c,px,pz,deg,.1,{set,lite,slide:2,gap:.05});x+=w+.6}}
 /* poles at the kerb, then stalls, trees, small things, each in its own strip */
 for(let x=-100;x<=80;x+=25)put('PL-006',x,-4.45,0,.2,{box:[.35,.35],gap:0,slide:0});
 for(const[c,x,z,d]of[['CT-003',-14,-9,0],['VH-058',-4,-9.6,0],['CT-003',17,9,180],['VH-040',6,9.6,180],['VH-059',31,-9.6,0],['CT-006',27,9.2,180],['CT-003',40,-9,0]])put(c,x,z,d,.2);
 const trees=['TR-001','TR-002','TR-003','TR-004','TR-005','TR-007','TR-008','TR-006'];
 let n=0;for(let x=-44;x<80;x+=8.5)for(const s of[-1,1]){const c=trees[(n*3+1)%8],q=get(c,{},false,n%2),rad=Math.max(-q.b.min[0],q.b.max[0],-q.b.min[2],q.b.max[2]),size=Math.min(1,2.55/rad);put(c,x+(s>0?4:0),s*7.95,n*47,.2,{variant:n%2,size,box:[2.55,2.55],gap:.1});n++}
 const small=['TR-019','TR-020','ST-084','ST-081','ST-085','TR-017','ST-021','ST-022','ST-093','ST-095','ST-094','TR-012','ST-088','ST-087','ST-092','TR-011'];
 for(const[c,x,z,d]of[['VH-006',-9,-9.8,0],['VH-052',1,9.8,180],['VH-009',9,-9.8,0],['VH-044',13,9.8,180],['VH-060',22,-9.8,0],['VH-012',-18,9.6,180],['VH-002',23,9.6,180],['CT-003',52,9,180],['CT-003',5,-9,0]])put(c,x,z,d,.2,{gap:.15,slide:6});
 let k=0;for(let x=-40;x<72;x+=1.7)for(const s of[-1,1]){put(small[(k*5)%small.length],x+(k%3)*.4,s*10.25,s<0?0:180,.2,{slide:1,gap:.15});k++}
 drive=[];
 /* traffic: keeps left (+x on the -z side), each in its lane with space between */
 for(const[c,x]of[['VH-002',-17],['VH-053',-3],['VH-003',13],['VH-010',27],['VH-013',47],['VH-038',60]])put(c,x,-1.7,0,.1,{gap:.1,slide:0});
 for(const[c,x]of[['VH-061',-9],['VH-054',7],['VH-007',21],['VH-051',43],['VH-047',57]])put(c,x,1.7,180,.1,{gap:.1,slide:0});
 const cars=drive;drive=null;
 put('AN-004',-7,-4.55,0,.2);put('AN-003',9,-4.55,0,.2);put('AN-001',14,4.55,180,.2);put('AN-007',1,9.4,60,.2);
 /* people: on the footpath only, one clear spot each */
 const who=[['vijay'],['pushpa'],['amma'],['babai','tea_master'],['mani'],['sharma'],['nanna'],['satish'],['rangarao'],['bujji'],['vicky'],['pushpa','festival_f'],['vijay','worker'],['nanna','police']];
 const acts=['wave','idle','talk','carry','laugh','namaste','hips','phone','drink','clap'];
 /* walkers: one lane each side, one direction and one speed, so they never meet. standers stay behind them */
 for(const s of[-1,1])used.push([-30,80,s*5.7-.35,s*5.7+.35]);
 let p_=0;for(let i=0;i<44;i++){const s=i%2?1:-1,x0=-19+i*1.7+(i%5);for(let d=0;d<8;d+=.5){const x=x0+d,z=s*6.85,r=[x-.65,x+.65,z-.3,z+.3];if(free(r,.1)){const w=who[i%who.length],p=person(T,world,w[0],w[1],1.75);p.g.position.set(x,.21,z);used.push(r);list.push(['person '+w[0],r]);ppl.push([p,acts[i%acts.length],.3+i*.37]);p_++;break}}}
 for(const s of[-1,1])for(let i=0;i<9;i++){const w=who[(i*3+(s>0?5:1))%who.length],p=person(T,world,w[0],w[1],1.75),x=-22+i*7+(s>0?3:0);p.g.position.set(x,.21,s*5.7);walk.push([p,x,s<0?1:-1,i*.29])}
 for(const x of[132,150,168])for(const s of[-1,1])put(x%36?'AP-002':'AP-001',x,s*16,s<0?0:180,.05,{lite:true,gap:.3,slide:8});for(const x of[128,140])put('TR-001',x,0,x,.1,{size:.8,slide:0,gap:0});
 for(const[c,z]of[['AP-001',-30],['AP-005',-10],['AP-002',10],['AP-003',30]])put(c,196,z,-90,.05,{lite:true,gap:.3,slide:0});
 for(const[c,z]of[['AP-002',-46],['AP-001',-22],['AP-003',2],['AP-005',26],['AP-001',50]])put(c,226,z,-90,.05,{lite:true,gap:.3,slide:0});
 /* the wider city behind (seen small, so the simple versions) */
 const far=['HC-001','HS-004','HC-003','PB-001','AP-001','HS-003','HC-004','CT-001','PB-005','HC-006','AP-002','PB-006','HS-005','CT-002','AP-003','PB-007'];
 let j=0;for(const z of O.top?[-31,38,-60,-82,-96,-120,-133,-157,-171,47,89,111,125,150,165,-17,17]:[-52,52]){for(let x=-236;x<=250;x+=13){if(O.top&&Math.abs(z)===17&&x>-66&&x<94)continue;const c=far[(j*5+Math.floor(j/7))%far.length];j++;put(c,x,z,z<0?0:180,.05,{lite:true,gap:.6,slide:5})}}
 const ts=[];for(const z of O.top?[-40,-60,-90,-105,-122,-145,-175,40,60,90,105,122,145,175]:[-42,42])for(let x=-240;x<=250;x+=9){const r=[x-2,x+2,z-2,z+2];if(free(r,0))ts.push([x,0,z,x*13,.7])}
 if(O.lod){const t=LIB.make('TR-007').group;forest(T,world,ts,t,thin(T,t,4),70)}else LIB.crowd('TR-007',world,ts);
 for(const[x,z,c]of[[230,-90,'NT-006'],[250,60,'NT-005'],[180,-190,'NT-005'],[190,180,'NT-006'],[-40,-230,'NT-005'],[30,240,'NT-004']]){if(O.lod){const h=LIB.make(c).group,L=pair(T,h,thin(T,h,8),150);L.position.set(x,0,z);world.add(L)}else{const a=LIB.make(c);LIB.place(a,world,x,0,z,0)}}
 /* report */
 let bad=[];for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const[a,r]=list[i],[b,u]=list[j];if(r[0]<u[1]-.01&&r[1]>u[0]+.01&&r[2]<u[3]-.01&&r[3]>u[2]+.01)bad.push(a+' x '+b)}
 console.error('REPORT placed '+list.length+' overlaps '+bad.length+' '+bad.slice(0,10).join(' | '));
 const qz=new T.Quaternion(),zax=new T.Vector3(0,0,1);
 return(t=0)=>{for(const q of trains)q.g.position.x=q.x+q.v*t;for(const q of crossCars)q.g.position.z=q.z+q.v*t;for(const c of cars){const m=4*t;c.g.position.x=c.x+c.dir*m;for(const w of c.w)w.o.quaternion.copy(w.q).premultiply(qz.setFromAxisAngle(zax,-m/w.r))}
  for(const[p,x,dir,u]of walk){p.g.position.x=x+dir*1.1*t;p.pose('walk',t+u)}
  for(const[p,a,u]of ppl)p.pose(a,u+t)}}
export const setCam=c=>{CAM=c};
