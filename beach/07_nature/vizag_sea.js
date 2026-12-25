/* Vizag coast, nature pieces. Metres, y up, front (+z) = the sea side. Uses the library water, trees and grass. */
import {T,set} from '../00_core/housekit.js';
import {PI,TAU,cl,mix,ss,thing,noise,fbm,nmat,water,sheet,field,many,white,leafMat,leafGeo,mixc,seedS} from '../00_core/kitx.js';

/* ---- Sea with rolling waves and shore foam ---- */
thing('Sea with rolling waves','Nature',{width:set.num('Width, m',30,300,10,80),depth:set.num('Sea depth, m',20,200,10,60),sand:set.num('Sand depth, m',0,30,2,12),wave:set.num('Wave height, m',.2,1.6,.1,.8),...seedS(2)},(B,s,X)=>{
 const w=s.width,d=s.depth,sd=s.sand,z0=-(d+sd)/2,zs=z0+sd,WL=.13,L=13,P=7;
 const shore=x=>.9*Math.sin(x*.11+s.seed)+.5*Math.sin(x*.29+1.3);
 if(sd)X.add(field(-w/2,w/2,z0,zs+4,X.far?16:Math.min(160,Math.round(w*1.4)),X.far?8:40,(x,z)=>{const t=(z-z0)/sd,y=t<1?mix(.75,.12,ss(.25,1,t))*ss(-.02,.1,t+.02)+.05*fbm(x*.35,z*.35,s.seed)*ss(1,.7,t):.12-.55*ss(0,4,z-zs);const wet=ss(.24,.14,y);return[y,mixc(mixc('#e2bd85','#efcf98',cl(.5+noise(x*.5,z*.5))),'#9c7a52',wet)]},nmat('sand')));
 const nx=X.far?36:Math.min(200,Math.round(w*1.8)),nz=X.far?36:Math.min(160,Math.round(d*2.2)),m=water({color:'#17708c',shallow:'#63bfb2',flow:[0,-.09],foam:1.1,opacity:.95});m.envMapIntensity=.7;
 const g=sheet(nx,nz,(u,v)=>[mix(-w/2,w/2,u),WL,mix(zs-1.6,z0+sd+d,v*v*.45+v*.55),null,0],m,{flip:true,cast:false});X.add(g);
 const Pa=g.geometry.attributes.position,Fa=g.geometry.attributes.aF,N=Pa.count,X0=new Float32Array(N),D0=new Float32Array(N),Z0=new Float32Array(N),J=new Float32Array(N),K=new Float32Array(N);
 for(let i=0;i<N;i++){const x=Pa.getX(i),z=Pa.getZ(i);X0[i]=x;Z0[i]=z;D0[i]=z-zs+shore(x)*ss(20,0,z-zs);J[i]=1.9*noise(x*.045,z*.03,s.seed)+.35*noise(x*.2,z*.11);K[i]=.55+.75*noise(x*.07,z*.025,9)}
 const wave=t=>{for(let i=0;i<N;i++){const q=D0[i],ph=TAU*(q/L+t/P)+J[i]*2.2,c=.5+.5*Math.cos(ph),crest=c*c*c,
   grow=ss(0,7,q)*(1-.55*ss(14,38,q)),h=s.wave*K[i]*grow*crest+.09*Math.sin(X0[i]*.33+Z0[i]*.21+t*1.3)*ss(2,10,q)+.07*s.wave*Math.sin(ph*.5+X0[i]*.08)*ss(0,3,q);
   const swash=.085*Math.sin(TAU*t/P+J[i]+1)*ss(3,0,q);Pa.setY(i,Math.max(q>.5?.05:-.05,WL+h+swash));
   /* foam: the wash at the edge, the breaking crest, and the streaks it leaves behind */
   const br=ss(34,16,q)*ss(1,4,q),behind=(((ph/TAU)%1)+1)%1,f=Math.max(ss(3.6,0,q),br*Math.max(ss(.45,.85,c)*1.2*cl(K[i]+.1),.62*ss(.0,.06,behind)*ss(.45,.1,behind)*cl(K[i]-.1)));Fa.setX(i,q<-1.5?1.7:f)}
  Pa.needsUpdate=true;Fa.needsUpdate=true;g.geometry.computeVertexNormals()};
 wave(1.2);g.geometry.computeBoundingSphere();g.geometry.boundingSphere.radius+=2;X.update(t=>{wave(t+1.2);m.userData.U.t.value=t});
 return{info:'Moving waves that break into foam near the sand. Set sand to 0 for open sea',plot:[w,d+sd],view:{az:28,el:14,zoom:1.05}}});

/* ---- Casuarina (the sea-side "sarvi" tree) ---- */
let SPRAY;const spray=()=>{if(SPRAY)return SPRAY;const P=[],K=[];let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647;
 for(let i=0;i<34;i++){const t=i/34,a=R()*TAU,x=Math.cos(a)*.12*R(),y=t*.55+R()*.1,z=Math.sin(a)*.12*R(),dx=Math.cos(a)*(.14+R()*.2),dz=Math.sin(a)*(.14+R()*.2),dy=.02-R()*.3,w=.008;
  P.push(x,y,z-w,x,y,z+w,x+dx,y+dy,z+dz);const k=.75+R()*.45;for(let j=0;j<3;j++)K.push(k,k,k*.9)}
 SPRAY=new T.BufferGeometry();SPRAY.setAttribute('position',new T.Float32BufferAttribute(P,3));SPRAY.setAttribute('color',new T.Float32BufferAttribute(K,3));SPRAY.computeVertexNormals();return SPRAY};
const GR=['#5d7f3c','#6f9046','#4f7238','#7e9a4e','#65883f'];
export function casuarina(B,X,x,z,H,L){const lean=B.rnd(-.25,.25),at=t=>[x+lean*t*t*1.6,t*H,z+lean*t*.5];
 for(let i=0;i<5;i++){const a=i/5,b=(i+1)/5;B.pipe('wood',i<3?'#8a5238':'#7c5c40',[[...at(a).map((v,k)=>k===1&&!i?-.15:v)],at(b)],H*.014*(1-a*.75),B.far?5:8)}
 const n=B.far?9:30;for(let i=0;i<n;i++){const t=mix(.34,.96,i/n),p=at(t),a=i*2.4+B.rnd(-.3,.3),len=H*.19*(1-t*.72)+.25,up=B.rnd(.25,.65),e=[p[0]+Math.cos(a)*len,p[1]+len*up,p[2]+Math.sin(a)*len];
  if(!B.far)B.pipe('wood','#7c5c40',[p,[(p[0]+e[0])/2,(p[1]+e[1])/2-.05,(p[2]+e[2])/2],e],.028,4);
  const m=B.far?2:24;for(let j=0;j<m;j++){const u=B.far?.5+j*.45:B.rnd(.25,1.05);L.push({p:[mix(p[0],e[0],u)+B.rnd(-.2,.2),mix(p[1],e[1],u)+B.rnd(-.35,.15),mix(p[2],e[2],u)+B.rnd(-.2,.2)],r:[B.rnd(-.25,.25),B.rnd(0,TAU),B.rnd(-.25,.25)],s:(B.far?2.6:B.rnd(.9,1.5))*cl(H/11,.6,1.4),c:B.pick(GR)})}}
 const top=at(1);for(let j=0;j<(B.far?2:14);j++)L.push({p:[top[0]+B.rnd(-.2,.2),top[1]-B.rnd(0,.9),top[2]+B.rnd(-.2,.2)],r:[0,B.rnd(0,TAU),0],s:B.far?2:B.rnd(.7,1.1),c:B.pick(GR)})}
let NL;const needleMat=()=>NL||(NL=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8,envMapIntensity:.5}));
thing('Casuarina tree','Nature',{height:set.num('Height, m',6,18,1,11),count:set.int('Trees in the clump',1,9,1),...seedS(4)},(B,s,X)=>{const L=[],n=s.count;
 for(let i=0;i<n;i++){const a=i*2.4,r=i?2.1*Math.sqrt(i):0;casuarina(B,X,Math.cos(a)*r,Math.sin(a)*r,s.height*(i?B.rnd(.75,1.05):1),L)}
 X.add(many(spray(),needleMat(),L));return{info:'Feathery beach tree, one or a grove',plot:[4+n*1.2,4+n*1.2],view:{az:20,el:6,zoom:1.05}}});

/* ---- Beach shrubs and creeper on sand (library bush and grass, new goat's-foot creeper) ---- */
thing('Beach shrubs','Nature',{width:set.num('Width, m',3,30,1,8),flowers:set.yes('Creeper flowers',true),...seedS(5)},(B,s,X)=>{const w=s.width,d=Math.max(3,w*.45);
 if(B.far){for(let i=0;i<Math.round(w/2);i++)B.lathe('leaf',B.pick(GR),B.rnd(-w/2,w/2),-.05,B.rnd(-d/3,d/3),[[.7,0],[.55,.45],[.01,.7]],6);return{info:'Beach shrubs',plot:[w,d],view:{az:20,el:14,zoom:1.1}}}
 for(let i=0;i<Math.max(1,Math.round(w/4));i++)B.prop('Bush',-w/2+1.3+i*4+B.rnd(-.6,.6),-.05,B.rnd(-d*.35,0),i*2,{scale:B.rnd(.4,.7)});
 for(let i=0;i<Math.round(w/2.5);i++)B.prop('Grass tufts',B.rnd(-w/2,w/2),-.02,B.rnd(-d*.4,d*.4),i,{scale:B.rnd(.6,1)});
 const L=[],F=[];for(let r=0;r<w*3;r++){let x=B.rnd(-w/2,w/2),z=B.rnd(-d*.2,d*.45),a=B.rnd(0,TAU);const pts=[[x,.02,z]];for(let i=0;i<9;i++){a+=B.rnd(-.5,.5);x+=Math.cos(a)*.17;z+=Math.sin(a)*.17;pts.push([x,.025,z]);L.push({p:[x,.05,z],r:[B.rnd(-.3,.3),B.rnd(0,TAU),B.rnd(-.3,.3)],s:B.rnd(.09,.16),c:B.pick(['#4f9a34','#66b040','#3c8230'])});if(s.flowers&&B.rnd()<.07)F.push({p:[x+.05,.11,z],r:[B.rnd(-.3,.3),0,B.rnd(-.3,.3)],s:B.rnd(.05,.07)})}B.pipe('wood','#7a5a46',pts,.008,3)}
 X.add(many(leafGeo(.48,.2,.2),leafMat(),L,{cast:false}));
 X.add(many(white(new T.ConeGeometry(1,.7,9,1,true).rotateX(PI)),new T.MeshStandardMaterial({color:'#b465c4',side:T.DoubleSide,roughness:.6}),F,{cast:false}));
 X.update(t=>leafMat().userData.t.value=t);return{info:'Low shrubs, grass and creeper for the top of the beach',plot:[w,d],view:{az:20,el:22,zoom:1.1}}});
