/* Vizag landmarks, priority 1. Metres, y up, front = +z. Every asset has a light far version.
   Shapes are a visual reconstruction from the map sizes and text descriptions, NOT measured and NOT matched to photos. */
import {T,set} from '../00_core/housekit.js';
import {thing} from '../00_core/kitx.js';
import {Clay} from '../00_core/sculpt.js';
import {storeys,flag,dome} from './public.js';
import {Figures,mould,PLINTH,CORNICE,kalasha,nasi,pilaster,niche,kuta,shala,pillar} from './temple_craft.js';
const PI=Math.PI,TAU=PI*2;
const LM='Landmark parts',CP='City places';
const ball=(B,k,c,x,y,z,r,n=14)=>B.lathe(k,c,x,y,z,Array.from({length:9},(_,i)=>{const a=-PI/2+i*PI/8;return[Math.max(.001,Math.cos(a)*r),Math.sin(a)*r]}),B.far?6:n);
const circle=(y,r,n=48)=>Array.from({length:n+1},(_,i)=>[Math.sin(i*TAU/n)*r,y,Math.cos(i*TAU/n)*r]);
function fence(B,pts,h,col,step=2){for(let i=0;i<pts.length-1;i++){const[ax,ay,az]=pts[i],[bx,by,bz]=pts[i+1],n=Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/step));for(let k=0;k<n;k++){const t=k/n;B.cyl('metal',col,ax+(bx-ax)*t,ay+(by-ay)*t,az+(bz-az)*t,.035,h,.035,6)}for(const q of[h,h*.55])B.pipe('metal',col,[[ax,ay+q,az],[bx,by+q,bz]],.028,5)}}

/* ---- library assets reused here: footpath railing, street lamp, plants, trees, rocks, vehicles ---- */
function rail(B,pts){if(B.far)return;for(let i=0;i<pts.length-1;i++){const[ax,ay,az]=pts[i],[bx,by,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/6.1)),k=L/(n*6.1),ry=Math.atan2(-(bz-az),bx-ax);for(let j=0;j<n;j++){const t=(j+.5)/n;B.prop('Railing - footpath',ax+(bx-ax)*t,ay,az+(bz-az)*t,ry,{scale:k})}}}
const lamp=(B,x,y,z,ry=0)=>B.prop('Street lamp - decorative',x,y,z,ry);
/* broken white rock with flat faces */
function crag(B,x,y,z,r,col){const t=(1+Math.sqrt(5))/2,V0=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]],F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],V=V0.map(v=>{const k=r*B.rnd(.55,1.05)/1.9;return[x+v[0]*k*1.25,y+v[1]*k*.85,z+v[2]*k]});for(const f of F)B.tri('plaster',col,V[f[0]],V[f[1]],V[f[2]])}

/* ---- Victory at Sea war memorial, 15 m: red-brown tapering tower with arched base ---- */
thing('Victory at Sea war memorial',LM,{},(B,s,X)=>{
 const R='#ab6552',R2='#9a5948',H=13.2,y0=.7,a0=2.7,a1=1.45,tilt=Math.atan((a0-a1)/H),SL=H/Math.cos(tilt),hw=v=>a0-(a0-a1)*v/SL;
 B.box('stone','#8f887d',0,.2,0,19,.4,17,{r:.06});B.box('stone','#3c3a38',0,.55,0,7,.3,7,{r:.05});
 const arch=(w,h)=>[[-w,.02],[w,.02],...Array.from({length:11},(_,i)=>{const t=i*PI/10;return[Math.cos(t)*w,h+Math.sin(t)*w]})];
 for(let k=0;k<4;k++)B.at(0,0,0,k*PI/2,()=>B.at(0,y0,a0,0,()=>{
   B.plate('brick',k%2?R:R2,[[-a0,0],[a0,0],[a1,SL],[-a1,SL]],-.3,0,{holes:[arch(1.05,2.5)],back:true,sides:true});
   if(!B.far)B.pipe('cement','#e9e4da',[[-1.12,0,.02],...Array.from({length:11},(_,i)=>{const t=PI-i*PI/10;return[Math.cos(t)*1.12,2.5+Math.sin(t)*1.12,.02]}),[1.12,0,.02]],.07,6);
   if(k===0||k===1){B.sign([['VICTORY',1],['AT SEA',1]],0,8.7,.03,2.2,1.5,'#7c3f33','#f4f0e6',{border:false,dirt:false});B.sign([['1971',1]],0,6.7,.03,1.4,.6,'#7c3f33','#f4f0e6',{border:false,dirt:false})}},-tilt));
 B.box('plaster','#eeeae0',0,1.9,0,2.3,2.4,2.3,{r:.05});
 const T0=y0+H;B.box('brick',R2,0,T0+.12,0,a1*2+.25,.24,a1*2+.25,{r:.04});
 /* gold lion capital */
 const G='#d8a531';B.cyl('metal',G,0,T0+.24,0,.55,.18,.55,B.far?8:24);B.lathe('metal',G,0,T0+.42,0,[[.3,0],[.42,.14],[.34,.28]],B.far?8:20);
 const F=new Figures(X.far);for(let i=0;i<4;i++){const a=i*PI/2;F.add('capital',Math.sin(a)*.26,T0+.66,Math.cos(a)*.26,1.2,a,G)}F.attach(X);
 if(!B.far){B.lathe('metal',G,0,T0+.5,0,[[.5,0],[.62,.05],[.62,.17],[.5,.2]],24);for(let i=0;i<4;i++)B.at(0,0,0,i*PI/2,()=>{B.pipe('metal','#8f6a14',circle(0,.07,12).map(p=>[p[0],T0+.61+p[2],.63]),.012,4)})}else B.lathe('metal',G,0,T0+.7,0,[[.5,0],[.45,.6],[.05,.9]],6);
 
 /* missile on white posts */
 B.at(5.4,.4,2.2,0,()=>{B.box('plaster','#eeeae0',0,1.36,0,.5,2.72,.5,{r:.05});B.box('plaster','#eeeae0',1.8,1.48,0,.5,2.96,.5,{r:.05});const a=[-2.3,2.7,0],b=[2.9,3.35,0];B.pipe('metal','#b9c0c6',[a,b],.3,B.far?6:14);B.pipe('metal','#c63b2e',[a,[-2.65,2.66,0]],.27,8);B.pipe('metal','#c63b2e',[[-2.65,2.66,0],[-2.95,2.62,0]],.13,8);for(const e of[-1,1]){B.quad('metal','#9aa2a8',[.2,3.02,0],[1.5,3.18,0],[1.8,3.18,e*1.3],[1.3,3.12,e*1.3]);B.quad('metal','#9aa2a8',[1.3,3.12,e*1.3],[1.8,3.18,e*1.3],[1.5,3.18,0],[.2,3.02,0])}B.quad('metal','#9aa2a8',[2.2,3.3,0],[2.9,3.4,0],[2.95,4.3,0],[2.65,4.3,0]);B.quad('metal','#9aa2a8',[2.65,4.3,0],[2.95,4.3,0],[2.9,3.4,0],[2.2,3.3,0])});
 /* rocket launcher: a rack of tubes */
 B.at(-4.8,.4,3.4,.15,()=>{B.box('metal','#4a4f52',0,.45,0,1.4,.9,1.2,{r:.1});B.cyl('metal','#dfe0dc',0,.9,0,.45,.55,.4,12);for(let i=0;i<(B.far?3:6);i++)for(let j=0;j<3;j++){const x=(i-(B.far?1:2.5))*(B.far?.7:.36),y=1.65+j*.34;B.pipe('metal','#26292b',[[x,y,-.8],[x,y+.12,.9]],B.far?.3:.15,B.far?5:10)}B.box('metal','#d8d8d2',0,2.0,-.2,2.35,1.15,.12,{r:.03})});
 /* small jet on a stand */
 B.at(-5.6,.4,-3.2,.5,()=>{B.cyl('plaster','#eeeae0',0,0,0,.3,1.9,.24,10);B.pipe('metal','#8fa6ba',[[-2.6,2.25,0],[-1.6,2.3,0],[2.2,2.3,0]],.34,B.far?6:12);B.pipe('metal','#8fa6ba',[[-3.3,2.25,0],[-2.6,2.25,0]],.14,8);for(const e of[-1,1]){const w=[[-.6,2.25,0],[.9,2.25,0],[1.1,2.25,e*2.2],[.5,2.25,e*2.2]];B.quad('metal','#7f97ad',...w);B.quad('metal','#7f97ad',...w.slice().reverse())}const f=[[1.4,2.4,0],[2.3,2.4,0],[2.5,3.6,0],[2.1,3.6,0]];B.quad('metal','#7f97ad',...f);B.quad('metal','#7f97ad',...f.slice().reverse())});
 rail(B,[[-9.3,.4,8.3],[-2,.4,8.3]]);rail(B,[[2,.4,8.3],[9.3,.4,8.3],[9.3,.4,-8.3],[-9.3,.4,-8.3],[-9.3,.4,8.3]]);
 for(const x of[-6,6])B.prop('Hedge',x,.4,7.3,0,{scale:.9});for(const x of[-3,3])B.prop('Flower plants - marigold',x,.4,6.6,0);
 for(const x of[-8,8]){lamp(B,x,.4,7);B.prop('Coconut tree',x,.4,-7,x)}
 for(const x of[-3.8,3.8])B.bulb(x,.6,4.4,.14,{light:true});
 return{info:'Victory at Sea war memorial, 15 m',plot:[20,18],view:{az:20,el:8,zoom:1}}});

/* ---- Kailasagiri Shiva-Parvati, 12.2 m ---- */
const SK=new Map(),SC=1.36,FIG=[[-3.0,1.42,false],[3.2,1.3,true]];
function couple(far){let g=SK.get(far);if(g)return g;const c=new Clay(far?.13:.055);c.bone('b',null,0,0,0);
 const cone=(a,b,ra,rb,k=.1)=>c.cone('b',k,a,b,ra,rb),egg=(p,r,rot,k=.1)=>c.egg('b',k,p,r,rot);
 for(const[x,s,fem]of FIG){const P=(dx,y,z=0)=>[x+dx*s,y*s,z*s],R=v=>v*s,m=fem?-1:1;
  egg(P(0,.55,-.05),[R(1.05),R(.48),R(.8)],null,.2);
  /* one leg folded across, the other hanging down in front of the rock */
  cone(P(m*.3,.72,0),P(m*1.55,.45,.45),R(.45),R(.29));cone(P(m*1.55,.45,.45),P(-m*.3,.38,1.0),R(.27),R(.15),.06);egg(P(-m*.5,.4,1.02),[R(.3),R(.11),R(.17)],null,.05);
  cone(P(-m*.3,.7,0),P(-m*1.0,.55,1.1),R(.45),R(.3));cone(P(-m*1.0,.55,1.1),P(-m*.85,-.75,1.45),R(.28),R(.15),.06);egg(P(-m*.85,-.86,1.6),[R(.18),R(.12),R(.34)],null,.05);
  cone(P(0,.75,-.1),P(0,1.6,-.12),R(fem?.55:.6),R(fem?.33:.46),.2);cone(P(0,1.6,-.12),P(0,2.75,-.12),R(fem?.33:.46),R(fem?.4:.62),.2);
  egg(P(0,2.9,-.12),[R(fem?.66:.95),R(.5),R(.4)],null,.2);if(fem)for(const e of[-1,1])egg(P(e*.25,2.72,.18),[R(.25),R(.23),R(.22)],null,.08);
  cone(P(0,3.2,-.12),P(0,3.85,-.08),R(.21),R(.2),.08);egg(P(0,4.3,0),[R(.46),R(.62),R(.5)],null,.06);egg(P(0,3.92,.14),[R(.27),R(.2),R(.3)],null,.08);
  cone(P(0,4.42,.47),P(0,4.17,.58),R(.05),R(.085),.04);egg(P(0,3.99,.44),[R(.15),R(.055),R(.08)],null,.03);
  for(const e of[-1,1]){egg(P(e*.47,4.24,-.04),[R(.08),R(.22),R(.12)],null,.03);egg(P(e*.5,3.97,0),[R(.12),R(.12),R(.11)],null,.02)}
  const arm=(sh,el,hand,w,open)=>{cone(sh,el,R(w),R(w*.7),.06);cone(el,hand,R(w*.68),R(.11),.04);egg(hand,open?[R(.21),R(.3),R(.08)]:[R(.17),R(.2),R(.16)],null,.04);if(open)for(let i=-1.5;i<=1.5;i++)cone([hand[0]+i*R(.1),hand[1]+R(.2),hand[2]],[hand[0]+i*R(.12),hand[1]+R(.5),hand[2]],R(.05),R(.04),.02)};
  const sx=fem?.6:.9;
  if(fem){arm(P(-sx,2.98,-.1),P(-1.25,2.0,.2),P(-1.3,2.85,.75),.23,true);arm(P(sx,2.98,-.1),P(1.1,1.85,.1),P(.95,1.0,.95),.23,false)}
  else{arm(P(-sx,2.95,-.05),P(-1.45,1.9,.25),P(-1.75,2.55,.75),.3,false);                /* holds the trident */
   arm(P(sx,2.95,-.05),P(1.35,1.85,.1),P(.75,1.0,.95),.3,true);
   arm(P(-sx,3.05,-.3),P(-1.75,2.55,-.35),P(-1.85,3.55,-.2),.24,false);arm(P(sx,3.05,-.3),P(1.75,2.55,-.35),P(1.75,3.55,-.15),.24,true)}
  if(fem){egg(P(0,4.52,-.12),[R(.52),R(.5),R(.48)],null,.04);cone(P(0,4.85,-.05),P(0,5.15,-.05),R(.44),R(.4),.03);cone(P(0,5.15,-.05),P(0,5.95,-.08),R(.34),R(.05),.05);egg(P(0,3.9,-.42),[R(.55),R(.8),R(.3)],null,.12)}
  else{egg(P(0,4.62,-.14),[R(.51),R(.45),R(.5)],null,.04);cone(P(0,4.95,-.15),P(.03,5.62,-.2),R(.36),R(.22),.08);egg(P(.03,5.75,-.2),[R(.27),R(.2),R(.27)],null,.03);for(const e of[-1,1]){cone(P(e*.4,4.55,-.3),P(e*.68,3.6,-.34),R(.2),R(.17),.1);cone(P(e*.68,3.6,-.34),P(e*.85,3.05,-.25),R(.17),R(.09),.1)}}}
 const white=new T.Color('#f4f3ee'),shade=new T.Color('#cfccc2'),dark=new T.Color('#77726a'),lip=new T.Color('#c9b7ae');
 g=c.build((q,x,y,z)=>{q.copy(white);const[fx,s,fem]=FIG[x<.1?0:1],u=(x-fx)/s,v=y/s,w=z/s;
  if(w>.2&&Math.abs(u)<.5&&v>3.8){for(const e of[-.19,.19]){if(((u-e)/.12)**2+((v-4.38)/.045)**2<1)q.copy(dark);if(Math.abs(v-(4.52-((u-e)/.17)**2*.05))<.018&&Math.abs(u-e)<.17)q.copy(shade)}if((u/.15)**2+((v-3.99)/.055)**2<1)q.copy(lip)}
  /* carved necklaces, belt and cloth folds, white on white */
  if(w>0&&Math.abs(u)<.55&&v<3.6&&v>1.9&&(Math.abs(v-(3.35-.55*Math.max(0,1-(u/.55)**2)))<.055||Math.abs(v-(3.3-1.2*Math.max(0,1-(u/.5)**2)))<.04))q.copy(shade);
  if(v>1.25&&v<1.45&&Math.abs(u)<.65)q.copy(shade);
  if(v<1.2&&Math.sin(u*9+v*(fem?3:13))>.9)q.copy(shade);}).geo[0];
 g.scale(SC,SC,SC);SK.set(far,g);return g}
/* garlands, belts, armlets, anklets and crown tiers, laid on the skin of the figures */
function ornaments(B,geo,base){const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster(),O='#e9e5d8',O2='#dcd6c4';
 B.at(-.1,base-.08,0,0,()=>{for(const[fx,s,fem]of FIG){const K=s*SC,cx=fx*SC,m=fem?-1:1;
  const on=(u,v,lim=.75)=>{ray.set(new T.Vector3(cx+u*K,v*K,30),new T.Vector3(0,0,-1));const h=ray.intersectObject(mesh).find(h=>h.point.z<lim*K);return[cx+u*K,v*K,(h?h.point.z:.3*K)+.035*K]};
  const chain=(f,u0,u1,n,r,col,beads)=>{const pts=Array.from({length:n+1},(_,i)=>{const u=u0+(u1-u0)*i/n;return on(u,f(u))});B.pipe('plaster',col,pts,r*K,6);if(beads)for(let i=0;i<=n;i+=beads)ball(B,'plaster',col,pts[i][0],pts[i][1],pts[i][2],r*K*2,8)};
  chain(u=>3.42-.28*(1-(u/.34)**2),-.34,.34,14,.03,O,2);                 /* choker */
  chain(u=>3.3-.78*(1-(u/.45)**2),-.45,.45,18,.022,O2,3);                  /* long necklace */
  chain(u=>3.3-1.62*(1-Math.abs(u/.58)**2.4),-.58,.58,26,.055,O,0);        /* flower garland */
  chain(u=>1.42-.1*(1-(u/.6)**2),-.6,.6,16,.055,O2,4);                     /* waist belt */
  chain(u=>1.24-.42*(1-Math.abs(u/.45)),-.45,.45,12,.025,O,2);             /* hanging loops */
  ball(B,'plaster',O,...on(0,1.33),.13*K,10);
  const ring=(c,d,r,t=.035)=>{const D=new T.Vector3(...d).normalize(),a=new T.Vector3(0,0,1).cross(D).normalize(),b=D.clone().cross(a);B.pipe('plaster',O,Array.from({length:17},(_,i)=>{const q=i*TAU/16;return[0,1,2].map(k=>c[k]+(a.getComponent(k)*Math.cos(q)+b.getComponent(k)*Math.sin(q))*r*K)}),t*K,6)};
  const P=(u,v,w)=>[cx+u*K,v*K,w*K],mix3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  /* armlets on the upper arms, anklet on the hanging leg */
  for(const e of[-1,1]){const sh=P(e*(fem?.6:.9),2.97,-.08),el=fem?(e<0?P(-1.25,2,.2):P(1.1,1.85,.1)):(e<0?P(-1.45,1.9,.25):P(1.35,1.85,.1));ring(mix3(sh,el,.4),el.map((v,i)=>v-sh[i]),fem?.19:.26)}
  ring(mix3(P(-m,.55,1.1),P(-m*.85,-.75,1.45),.82),[m*.15,-1.3,.35],.19,.045);
  /* crown: rings and a front jewel on every tier */
  const tiers=fem?[[4.88,.45],[5.18,.4],[5.4,.29],[5.62,.19],[5.8,.11]]:[[4.92,.38],[5.14,.33],[5.34,.29],[5.54,.24]];
  for(const[v,r]of tiers){ring(P(0,v,fem?-.06:-.17),[0,1,0],r,.04);ball(B,'plaster',O2,...P(0,v+.06,(fem?-.06:-.17)+r),.07*K,8)}
  ball(B,'plaster',O,...P(0,fem?6.04:5.98,fem?-.08:-.2),.11*K,10);
  for(const e of[-1,1]){ring(P(e*.52,3.9,.02),[0,0,1],.12,.035);chain(u=>3.05-.5*Math.abs(u-e*.5),e*.62,e*.34,6,.03,O2,0)}
  if(!fem){/* cobra round the neck, hood raised by the shoulder */B.pipe('plaster',O2,[on(-.55,3.05),on(-.3,3.3),P(-.24,3.45,.2),P(0,3.42,.3),P(.24,3.45,.2),on(.42,3.3),on(.62,3.12),P(.74,3.45,.2),P(.7,3.78,.28)],.075*K,8);
   B.lathe('plaster',O,cx+.7*K,3.7*K,.3*K,[[.03*K,0],[.17*K,.16*K],[.19*K,.26*K],[.1*K,.36*K],[.01,.4*K]],10);for(const e of[-1,1])ball(B,'plastic','#5a564e',cx+(.7+e*.07)*K,3.96*K,.47*K,.028*K,6)}}
  /* lotus petals round the seat */
  for(let i=0;i<46;i++){const x=-7.6+i*15.2/45;B.lathe('plaster',i%2?O:O2,x,-.45,2.45,[[.02,0],[.2,.14],[.16,.34],[.02,.56]],8)}
  B.box('plaster',O2,0,-.55,2.3,15.6,.24,.5,{r:.08})});}
thing('Kailasagiri Shiva-Parvati statue',LM,{pedestal:set.yes('White rock base and garden',true)},(B,s,X)=>{
 const base=s.pedestal?3.6:1.7;
 const m=new T.Mesh(couple(X.far),new T.MeshStandardMaterial({vertexColors:true,roughness:.5,envMapIntensity:.55}));m.castShadow=m.receiveShadow=true;m.position.set(-.1,base-.08,0);X.add(m);
 B.at(-.1,base-.08,0,0,()=>{const K=1.42*SC,x0=-3.0*SC,tx=x0-1.75*K,tz=.85*K,W='#f2f1ec';B.pipe('plaster',W,[[tx,.3*K,tz],[tx,5.2*K,tz]],.12,8);B.pipe('plaster',W,[[tx-.85,6.05*K,tz],[tx-.75,5.45*K,tz],[tx,5.15*K,tz],[tx+.75,5.45*K,tz],[tx+.85,6.05*K,tz]],.14,8);B.pipe('plaster',W,[[tx,5.15*K,tz],[tx,6.3*K,tz]],.13,8);B.cyl('plaster',W,tx,4.35*K,tz,.34,.6,.34,10);
  B.pipe('plaster',W,Array.from({length:11},(_,i)=>{const a=-1.9+i*.2;return[x0+.34*K+Math.cos(a)*.27*K,5.0*K+Math.sin(a)*.27*K,.3*K]}),.09,6)});
 if(!X.far)ornaments(B,couple(false),base);
 if(s.pedestal){/* white carved rock */
  const WH=['#efede6','#e6e3da','#f5f4ef'];B.box('plaster','#e9e7df',0,1.75,-.7,17,3.5,6.4,{r:1.1});
  const n=B.far?22:70;for(let i=0;i<n;i++){const t=(i+.5)/n;crag(B,-9+18*t+B.rnd(-.5,.5),B.rnd(.2,2.4),B.rnd(1.5,2.7),B.rnd(.7,1.4)*(B.far?1.4:1),B.pick(WH))}
  if(!B.far){for(let i=0;i<7;i++)B.prop(i%2?'Flower plants - marigold':'Bush',-9+i*3,0,5.1,i,{scale:i%2?1:.55});rail(B,[[-10.8,0,6.4],[10.8,0,6.4]]);for(const x of[-10.6,10.6]){lamp(B,x,0,4.6);B.prop('Coconut tree',x*1.02,0,-4,x)}}
  else B.box('leaf','#3f7a35',0,.45,5.2,20,.9,1.2,{r:.3})}
 else B.box('plaster','#e9e7df',0,.85,-.5,16,1.7,5,{r:.5});
 return{info:'Shiva-Parvati, Kailasagiri, about 12 m figures',plot:[23,16],view:{az:10,el:5,zoom:1.05}}});

/* ---- Dolphin's Nose lighthouse: square masonry tower 19 m, black and white bands ---- */
function lantern(B,X,y,r,lit){B.cyl('cement','#d9d5cb',0,y,0,r+.55,.25,r+.55,B.far?8:24);if(!B.far)fence(B,circle(y+.25,r+.45,12),1,'#2a2d2f',1);B.cyl('metal','#e9e6de',0,y+.25,0,r,.5,r,B.far?8:16);
 B.cyl(lit?'bulb':'pane',lit?'#fff3c4':'#87b7d8',0,y+.75,0,r*.86,1.35,r*.86,B.far?8:16);if(!B.far)for(let i=0;i<10;i++){const a=i*TAU/10;B.pipe('metal','#33383a',[[Math.sin(a)*r*.88,y+.75,Math.cos(a)*r*.88],[Math.sin(a)*r*.88,y+2.1,Math.cos(a)*r*.88]],.03,5)}
 dome(B,0,y+2.1,0,r*1.05,{kind:'half',col:'#b3362c',drum:0});B.cyl('metal','#33383a',0,y+2.1+r*1.05,0,.06,.7,.03,6)}
thing("Dolphin's Nose lighthouse",LM,{},(B,s,X)=>{
 return dolphin(B,s,X)});
function dolphin(B,s,X){
 const C='#efe6c9',TR='#a9523d';
 B.box('stone','#9b948a',0,.15,0,15,.3,11,{r:.06});
 /* two-storey keepers' building */
 B.box('plaster',C,0,3.65,0,13,6.7,9,{r:.06});for(const y of[3.55,7.0]){B.box('cement',TR,0,y,0,13.5,.16,9.5,{r:.03});B.box('cement',C,0,y+.16,0,13.3,.18,9.3,{r:.03})}
 for(const[y,hh]of[[2.0,1.5],[5.3,1.5]])for(const f of[0,PI])B.at(0,y,0,f,()=>{for(const x of[-5,-3,3,5]){B.box('cement',C,x,0,4.52,1.35,hh+.2,.08,{r:.02});B.box('pane','#2f4a5c',x,0,4.57,1.1,hh,.03,{r:0});if(!B.far){B.box('wood','#5a4030',x,0,4.6,.07,hh,.03,{r:0});B.box('cement',TR,x,hh/2+.22,4.75,1.6,.1,.5,{r:.02})}}});
 B.box('wood','#4c3626',0,1.55,4.53,1.5,2.5,.08,{r:.02});B.box('pane','#2f4a5c',0,5.3,4.55,3,2,.04,{r:0});if(!B.far)for(const x of[-1,0,1])B.box('cement',C,x,5.3,4.6,.1,2.1,.05,{r:0});B.box('cement',TR,0,3.0,5.0,3.2,.14,1.2,{r:.03});
 /* square tower out of the roof: white below, black above */
 B.box('plaster','#f0eee6',0,8.95,0,3.8,3.6,3.8,{r:.08});B.box('plaster','#1d2126',0,13.0,0,3.7,4.5,3.7,{r:.08});
 if(!B.far)for(const[y,col]of[[9.2,'#8a8f94'],[13.6,'#d8dade']])for(const f of[0,PI/2,PI,-PI/2])B.at(0,y,0,f,()=>{B.box('cement',col,0,0,1.9,.6,.9,.06,{r:.02});B.box('pane','#35566e',0,0,1.945,.4,.7,.02,{r:0})});
 B.box('cement','#e8e5dc',0,15.4,0,4.6,.3,4.6,{r:.08});fence(B,[[-2.2,15.55,2.2],[2.2,15.55,2.2],[2.2,15.55,-2.2],[-2.2,15.55,-2.2],[-2.2,15.55,2.2]],1,'#2a2d2f',B.far?2.2:.8);
 lantern(B,X,15.55,1.05,true);
 if(!X.far){const beam=new T.Group(),m=new T.MeshBasicMaterial({color:'#fff2b8',transparent:true,opacity:.13,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});for(const e of[-1,1]){const c=new T.Mesh(new T.CylinderGeometry(2.2,.3,34,16,1,true),m);c.rotation.z=-e*PI/2;c.position.x=e*17.8;beam.add(c)}beam.position.y=16.95;beam.visible=false;X.add(beam);X.night(on=>beam.visible=!!on);X.update(t=>beam.rotation.y=t*TAU/10)}
 for(const[x,z]of[[-10,3],[10,-2],[-9,-6]])B.prop('Coconut tree',x,0,z,x);for(const x of[-5,-3,3,5])B.prop('Bush',x,.3,5.0,x,{scale:.45});B.prop('Park bench',8.2,0,4.5,-.5);
 return{info:"Dolphin's Nose lighthouse on its building, about 19 m",plot:[17,13],view:{az:20,el:6,zoom:1.05}}}

/* ---- Old lighthouse, Beach Road: straight round tower, red and white bands, flat top, 17.2 m ---- */
thing('Old lighthouse Beach Road',LM,{},(B,s,X)=>{
 const r=1.65,n=B.far?10:36;B.cyl('stone','#8f877c',0,0,0,2.4,.35,2.4,n);
 const hs=[3.0,2.05,2.05,2.05,2.05,2.05,2.05,1.2];let y=.35;hs.forEach((h,i)=>{B.cyl('plaster',i%2?'#e9e5da':'#b23c30',0,y,0,r,h,r,n);y+=h});
 B.cyl('cement','#e9e5da',0,y,0,r+.16,.3,r+.16,n);B.cyl('cement','#cfcabd',0,y+.3,0,r-.12,.1,r-.12,n);
 B.at(0,0,0,.55,()=>{for(const q of[4.5,7.6,10.7,13.8])B.box('plastic','#1f2224',0,q,r+.005,.45,.75,.06,{r:0})});
 B.box('wood','#4a3428',0,1.45,r-.02,.95,2.0,.14,{r:.03});
 if(!B.far){/* one ragged patch of bare brick, following the curve */const N=14,edge=Array.from({length:N+1},()=>[B.rnd(-.3,.3),B.rnd(-.3,.3)]);
  for(let i=0;i<N;i++){const a0=-.34+i*.038,a1=a0+.038,h=k=>{const u=(k/N)*2-1,w=Math.sqrt(Math.max(0,1-u*u))*.7;return[4.9-w+edge[k][0]*(w>0),4.9+w+edge[k][1]*(w>0)]},p=(a,y)=>[Math.sin(a)*(r+.012),y,Math.cos(a)*(r+.012)],[l0,u0]=h(i),[l1,u1]=h(i+1);B.quad('plaster','#b08a74',p(a0,l0),p(a1,l1),p(a1,u1),p(a0,u0))}}
 for(const x of[-3.6,3.6])B.prop('Bush',x,0,-1,x,{scale:.6});
 return{info:'Old lighthouse on Beach Road, about 17 m (no longer lit)',plot:[6,6],view:{az:12,el:6,zoom:1.05}}});

/* ---- Simhachalam temple: cream carved west gate tower, carved granite hall and sanctum, gold-domed vimana ---- */
const CR='#ecdcae',CR2='#d2b87e',GY='#9c9a94',GY2='#bab7ae',WHITE='#f6f2e6',GOLD='#d9a93c',DARK='#4a3c2c';
/* run f(x,side) on each of the four faces of a w x d block: B is turned for you, at(x,y,off) gives world coordinates for figures */
function faces(B,ox,oz,w,d,f){for(let k=0;k<4;k++){const a=k*PI/2,len=k%2?d:w,dist=(k%2?w:d)/2,c=Math.cos(a),n=Math.sin(a);B.at(0,0,0,a,()=>f({k,len,z:dist,a,at:(x,y,o=0)=>[ox+x*c+(dist+o)*n,y,oz-x*n+(dist+o)*c]}))}}
/* one storey of a tower: carved wall with niches and figures, cornice, then a row of miniature shrines */
function tier(B,F,ox,oz,w,d,y,h,col,col2,{door=false,shrines=true}={}){
 const wh=h*.56,cw=w-1.1,cd=d-1.1;
 B.box('cement',col,0,y+wh/2,0,cw,wh,cd,{r:.02});if(!B.far)mould(B,cw,cd,y,[[.14,0],[.14,.09],[.04,.13],[0,.13]],col2);
 mould(B,cw,cd,y+wh,CORNICE(.38,h*.12),col2);
 if(!B.far)faces(B,ox,oz,cw,cd,({k,len,z,a,at})=>{
  const n=Math.max(3,Math.floor(len/1.05))|1,st=(len-.3)/n;
  for(let i=0;i<=n;i++)pilaster(B,-len/2+.15+i*st,y+.13,z+.05,wh-.13,.085,CR2,CR);
  for(let i=0;i<n;i++){const x=-len/2+.15+(i+.5)*st,mid=i===(n-1)/2;
   if(mid&&door&&k%2===0){B.box('cement',DARK,x,y+wh*.55,z+.04,st*.75,wh*.86,.04,{r:0});for(const e of[-1,1]){B.box('cement',col2,x+e*st*.42,y+wh*.55,z+.1,.11,wh*.9,.14,{r:.02});F.add('guard',...at(x+e*st*.66,y+.13,.26),wh*.78,a,CR,.95)}nasi(B,x,y+wh+h*.1,z+.42,st*.34,CR,CR2)}
   else if(i%2===(n>>1)%2){niche(B,x,y+.2,z+.03,st*.55,wh*.56,CR2,CR);F.add(mid?'seat':'stand',...at(x,y+.2,.14),wh*.56,a,mid?'#f2e8c8':CR)}
   else F.add(i%3?'stand':'guard',...at(x,y+.13,.13),wh*.66,a,i%3?'#e3d2a2':'#efe3bd')}
  for(let x=-len/2+.5;x<len/2-.3;x+=.9)nasi(B,x,y+wh+h*.015,z+.4,.13,CR,DARK);
  for(const e of[-1,1])F.add('lion',...at(e*(len/2-.05),y+wh+h*.12,.12),h*.2,a,'#e6d6a8')});
 if(!shrines)return;const yy=y+wh+h*.12,s=h*.4;
 for(const x of[-1,1])for(const z of[-1,1])kuta(B,x*(w/2-.55),yy,z*(d/2-.55),s,CR,CR2);
 faces(B,ox,oz,w-1,d-1,({len,z,a,at})=>{const L=len-2.2*s;if(L<1)return;shala(B,0,yy,z-.15,Math.min(L*.46,3.2),s,CR,CR2);
  const gap=(L-Math.min(L*.46,3.2))/2;if(gap>.7)for(const e of[-1,1]){const x=e*(Math.min(L*.46,3.2)/2+gap/2);B.box('cement',CR2,x,yy+s*.22,z-.3,gap*.5,s*.44,.4,{r:.02});nasi(B,x,yy+s*.4,z-.06,gap*.22,CR,CR2);F.add('seat',...at(x,yy,.0),s*.72,a,'#efe3bd')}})}
function barrel(B,F,ox,oz,y,len,wid,hgt){const n=B.far?6:20,L=len/2,A=Array.from({length:n+1},(_,i)=>{const a=i*PI/n;return[Math.cos(a)*wid/2*(1+.14*Math.sin(2*a)**2),y+Math.sin(a)*hgt]});
 mould(B,len-.2,wid-.1,y-.35,CORNICE(.34,.35),CR2);
 for(let i=0;i<n;i++){const p=A[i],q=A[i+1];B.quad('cement',CR,[-L,p[1],p[0]],[L,p[1],p[0]],[L,q[1],q[0]],[-L,q[1],q[0]]);for(const e of[-1,1]){const t=[[e*L,y,0],[e*L,p[1],p[0]],[e*L,q[1],q[0]]];e>0?B.tri('cement',CR2,...t):B.tri('cement',CR2,t[0],t[2],t[1])}}
 for(const e of[-1,1]){B.pipe('cement',CR,A.map(p=>[e*L,p[1],p[0]]),.2,8);B.pipe('cement',GOLD,A.map(p=>[e*(L+.06),y+(p[1]-y)*.8,p[0]*.8]),.07,6);if(!B.far){F.add('seat',ox+e*(L+.14),y+.1,oz,hgt*.62,e*PI/2,'#f2e8c8');F.add('lion',ox+e*(L+.05),y+hgt-.1,oz,.6,e*PI/2,CR)}}
 if(!B.far)for(let x=-L+.7;x<L-.4;x+=1.1)for(const f of[1,-1])B.pipe('cement',CR2,A.slice(0,n/2+1).map(p=>[x,p[1]+.02,p[0]*f]),.06,5);
 const m=7;for(let i=0;i<m;i++)kalasha(B,-L+.5+i*(len-1)/(m-1),y+hgt,0,.85)}
function gateTower(B,F,oz){B.at(0,0,oz,0,()=>{
 /* two granite piers of the doorway storey */
 for(const e of[-1,1]){const cx=e*4.1;B.at(cx,0,0,0,()=>{mould(B,4.6,6.8,.3,PLINTH(1.5),GY);B.box('cement',GY,0,4.3,0,4.5,5,6.7,{r:.02});mould(B,4.5,6.7,6.8,CORNICE(.5,.5),GY2);
  if(!B.far)faces(B,cx,oz,4.5,6.7,({k,len,z,a,at})=>{if((e>0&&k===3)||(e<0&&k===1))return;const n=k%2?5:3,st=(len-.4)/n;for(let i=0;i<=n;i++)pilaster(B,-len/2+.2+i*st,1.8,z+.07,5,.13,GY2,GY);
   for(let i=0;i<n;i++){const x=-len/2+.2+(i+.5)*st;if(i%2===0){niche(B,x,2.5,z+.03,st*.52,2.1,GY2,GY);F.add(n===3&&i===1?'seat':'stand',...at(x,2.5,.18),2.05,a,GY2)}else{for(const q of[2.2,3.7,5.2]){B.box('cement',GY2,x,q+.55,z+.05,st*.62,1.15,.1,{r:.02});F.add(q>3?'seat':'stand',...at(x,q+.04,.13),.95,a,'#c9c6bc')}}}
   for(let x=-len/2+.45;x<len/2-.25;x+=.72){F.add('elephant',...at(x,.52,.36),.62,a,GY2);nasi(B,x,6.85,z+.52,.14,GY2,DARK)}})})}
 /* doorway: jambs with scrollwork, lintel, open brass-studded doors, guardians */
 B.box('cement',GY,0,6.55,0,3.7,1.1,6.7,{r:.03});mould(B,3.6,6.7,6.8,CORNICE(.5,.5),GY2);
 for(const f of[1,-1]){const z=f*3.4;for(const e of[-1,1]){for(const[dx,w,dz]of[[1.95,.2,.14],[2.2,.16,.26]])B.box('cement',dx>2?GY2:GY,e*dx,3.2,z+f*dz,w,5.8,.2,{r:.04});
   if(!B.far){for(let q=.7;q<6;q+=.42)ball(B,'cement',GY2,e*1.95,q,z+f*.26,.1,8);F.add('bigguard',e*2.95,1.0,oz+z+f*.62,3.5,f>0?0:PI,'#cfccc2',.95);B.box('cement',GY2,e*2.95,.65,z+f*.62,1.3,.7,.8,{r:.06})}}
  B.box('cement',GY2,0,6.2,z+f*.22,4.8,.4,.4,{r:.05});if(!B.far){F.add('seat',0,6.4,oz+z+f*.42,.95,f>0?0:PI,'#e6e3da');for(const e of[-1,1])F.add('elephant',e*1.1,6.42,oz+z+f*.38,.7,f>0?0:PI,GY2)}}
 for(const e of[-1,1])B.at(e*1.65,0,3.0,e*1.35,()=>{B.box('wood','#5a3a28',-e*.8,3.2,0,1.6,5.2,.16,{r:.03});if(!B.far)for(let q=1;q<5.6;q+=.55)for(const x of[.3,.8,1.3])ball(B,'metal',GOLD,-e*x,q,.1,.07,8)});
 /* the carved tiers */
 let y=7.3;[[13.2,7.4,3.35],[11.8,6.5,3.05],[10.5,5.7,2.8],[9.3,4.9,2.55],[8.2,4.3,2.3]].forEach(([w,d,h],i)=>{B.box('cement',CR2,0,y+h*.82,0,w-2.1,h*.36,d-1.7,{r:.02});tier(B,F,0,oz,w,d,y,h,CR,CR2,{door:true});y+=h});
 B.box('cement',CR2,0,y+.3,0,6.6,.6,3,{r:.03});barrel(B,F,0,oz,y+.9,7,3.6,2.1);
 /* white board with the red and white mark */
 B.box('cement',WHITE,0,8.35,3.38,1.5,1.75,.14,{r:.1});for(const x of[-.3,.3])B.box('cement','#ffffff',x,8.42,3.47,.16,1.35,.05,{r:.05});B.box('cement','#c4302b',0,8.3,3.47,.17,1.25,.06,{r:.05})});}
function wallRun(B,F,x,z,len,ry){B.at(x,0,z,ry,()=>{const c=Math.cos(ry),n=Math.sin(ry);
 mould(B,len,.8,.3,PLINTH(.8),GY);B.box('cement',CR,0,2.85,0,len,3.5,.75,{r:.02});B.box('cement','#b4462f',0,1.45,0,len+.02,.5,.78,{r:0});mould(B,len,.75,4.6,CORNICE(.34,.36),CR2);
 if(B.far)return;const m=Math.floor(len/2.4),st=len/m;for(let i=0;i<=m;i++)for(const f of[1,-1])pilaster(B,-len/2+i*st,1.7,f*.42,2.9,.1,CR2,CR);
 for(let i=0;i<m;i++){const q=-len/2+(i+.5)*st;for(const f of[1,-1])nasi(B,q,3.0,f*.44,.3,CR2,CR);if(i%2){B.box('cement',CR2,q,5.25,0,1.1,.6,.55,{r:.06});shala(B,q,5.45,0,1.3,.7,CR,CR2)}else{B.box('cement',CR2,q,5.1,0,.7,.3,.6,{r:.04});F.add('lion',x+q*c,5.22,z-q*n,.85,ry,'#e6d6a8')}}})}
thing('Simhachalam temple',LM,{},(B,s,X)=>{
 const F=new Figures(X.far);
 B.box('stone','#a89a80',0,.15,0,44,.3,60,{r:.05});
 wallRun(B,F,0,-29,42,0);wallRun(B,F,-20.5,0,57,-PI/2);wallRun(B,F,20.5,0,57,PI/2);wallRun(B,F,-13.6,29,14.2,0);wallRun(B,F,13.6,29,14.2,0);
 for(const x of[-20.5,20.5])for(const z of[-29,29]){B.box('cement',CR2,x,5.2,z,1.5,.8,1.5,{r:.05});kuta(B,x,5.6,z,1.5,CR,CR2)}
 gateTower(B,F,29);
 /* pillared hall */
 B.at(0,0,5,0,()=>{mould(B,16.4,14.4,.3,PLINTH(1.1),GY);if(!B.far)faces(B,0,5,16.4,14.4,({len,a,at})=>{for(let x=-len/2+.5;x<len/2-.3;x+=.95)F.add('elephant',...at(x,.48,.3),.5,a,GY2)})});
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){if(B.far&&j>0&&j<4&&i>0&&i<5)continue;pillar(B,F,-7.5+i*3,1.4,-1+j*3,3.6,GY,GY2)}
 B.at(0,0,5,0,()=>{B.box('cement',GY,0,5.2,0,16.4,.45,14.4,{r:.03});mould(B,16.4,14.4,5.4,CORNICE(.75,.6),GY2);B.box('cement',CR2,0,6.25,0,15.6,.5,13.6,{r:.03});
  if(!B.far)faces(B,0,5,16.4,14.4,({len,z,a,at})=>{for(let x=-len/2+.6;x<len/2-.4;x+=1.3){nasi(B,x,5.45,z+.77,.24,CR,DARK);F.add('seat',...at(x+.65,6.0,-.15),.6,a,CR)}})});
 B.at(0,0,5,0,()=>faces(B,0,5,14.6,12.6,({len,z})=>{for(const e of[-1,1])kuta(B,e*(len/2-.5),6.5,z-.5,1,CR,CR2);const m=Math.floor((len-3)/3.4);for(let i=0;i<m;i++)shala(B,-(len-3)/2+(i+.5)*(len-3)/m,6.5,z-.45,2,.9,CR,CR2)}));
 for(const x of[-5,5]){B.cyl('cement',CR,x,6.5,8,1.55,.7,1.55,B.far?8:8);dome(B,x,7.2,8,1.5,{kind:'half',col:WHITE,drum:0});kalasha(B,x,8.65,8,.8)}
 /* sanctum with its carved walls and tiered vimana */
 B.at(0,0,-13,0,()=>{mould(B,11,11,.3,PLINTH(1.7),GY);B.box('cement',GY,0,4.6,0,10.4,5.4,10.4,{r:.02});mould(B,10.4,10.4,7.3,CORNICE(.85,.75),GY2);
  if(!B.far)faces(B,0,-13,10.4,10.4,({k,len,z,a,at})=>{const n=7,st=(len-.4)/n;for(let i=0;i<=n;i++)pilaster(B,-len/2+.2+i*st,2,z+.09,5.3,.15,GY2,GY);
    for(let i=0;i<n;i++){const x=-len/2+.2+(i+.5)*st;if(i===3){if(k===0){B.box('cement',DARK,x,3.5,z+.05,1.15,3,.05,{r:0});for(const e of[-1,1]){B.box('cement',GOLD,x+e*.66,3.5,z+.12,.14,3.1,.16,{r:.03});F.add('guard',...at(x+e*1.02,2,.34),2.6,a,GY2)}B.box('cement',GOLD,x,5.15,z+.14,1.6,.24,.2,{r:.04});F.add('seat',...at(x,5.27,.26),.8,a,GY2)}else{niche(B,x,3,z+.04,1.0,2.4,GY2,GY);F.add('seat',...at(x,3,.2),2.2,a,GY2)}}
     else if(i%2){niche(B,x,3,z+.04,.7,1.9,GY2,GY);F.add('stand',...at(x,3,.18),1.85,a,'#c4c1b8')}
     else for(const q of[2.35,3.85,5.35]){B.box('cement',GY2,x,q+.6,z+.05,st*.6,1.2,.08,{r:.02});F.add(q===3.85?'seat':'stand',...at(x,q+.08,.12),1.02,a,'#bfbcb2')}}
    for(let x=-len/2+.4;x<len/2-.2;x+=.8){F.add('elephant',...at(x,.55,.4),.7,a,GY2);nasi(B,x,7.35,z+.88,.17,GY2,DARK)}});
  let y=8.05;[[11,2.5],[9.4,2.3],[7.8,2.1],[6.2,1.9]].forEach(([w,h],i)=>{B.box('cement',CR2,0,y+h*.82,0,w-2.1,h*.36,w-2.1,{r:.02});tier(B,F,0,-13,w,w,y,h,CR,CR2);y+=h});
  /* neck, gold dome and finial */
  B.cyl('cement',CR,0,y,0,1.9,1,1.9,8);if(!B.far)for(let i=0;i<8;i++){const a=i*PI/4;B.at(0,0,0,a,()=>nasi(B,0,y+.1,1.86,.42,CR2,DARK));F.add('seat',Math.sin(a+PI/8)*2.05,y,-13+Math.cos(a+PI/8)*2.05,.85,a+PI/8,CR)}
  B.lathe('cement',CR2,0,y+1,0,[[1.9,0],[2.5,.2],[2.45,.38],[1.9,.45]],B.far?8:32);
  B.lathe('metal',GOLD,0,y+1.45,0,[[1.75,0],[2.12,.35],[2.18,.75],[1.98,1.2],[1.55,1.6],[1.0,1.9],[.55,2.05],[.4,2.2]],B.far?8:32);
  if(!B.far)for(let i=0;i<16;i++){const a=i*TAU/16;B.pipe('metal','#eec25a',[[1.76,0],[2.14,.35],[2.2,.75],[2.0,1.2],[1.57,1.6],[1.02,1.9],[.5,2.1]].map(p=>[Math.sin(a)*p[0],y+1.45+p[1],Math.cos(a)*p[0]]),.05,5)}
  kalasha(B,0,y+3.6,0,1.6)});
 /* gold flag post in front of the hall */
 B.at(0,0,17,0,()=>{mould(B,1.6,1.6,.3,PLINTH(1),GY);B.cyl('metal',GOLD,0,1.3,0,.24,11,.14,B.far?6:14);for(let y=2;y<11.6;y+=.7)B.lathe('metal','#b98a2a',0,y,0,[[.2,0],[.31,.07],[.2,.14]],B.far?6:14);B.box('metal',GOLD,.55,12.1,0,1.2,.5,.08,{r:.03});kalasha(B,0,12.3,0,.55)});
 for(const x of[-15,15])for(const z of[-20,0,20]){lamp(B,x,.3,z,x<0?PI/2:-PI/2);if(z===20)B.bulb(x,4.6,z,.14)}
 for(const x of[-5,5]){B.bulb(x,3.2,32.9,.22);B.bulb(x*.9,2.4,-7,.2,{light:x>0})}
 for(const x of[-12,12])for(const z of[-22,13])B.prop('Coconut tree',x*1.45,.3,z+4,x+z);
 F.attach(X);
 return{info:'Simhachalam temple: carved gate tower, hall and vimana (compact layout)',plot:[45,62],view:{az:34,el:14,zoom:1}}});

/* ---- Stranded cargo ship at Tenneti Park: about 80 m, leaning to starboard on the rocks ---- */
thing('Stranded ship Tenneti Park',LM,{lean:set.num('Lean, degrees',0,12,1,8),rocks:set.yes('Rocks around the hull',true),rust:set.num('Rust',0,1,.1,.7)},(B,s,X)=>{
 const L=80,P=[[-40,4.6],[-37,6],[-28,6.8],[0,6.9],[22,6.8],[30,5.6],[36,3.3],[40,.15]];
 const bw=x=>{let i=0;while(i<P.length-2&&x>P[i+1][0])i++;const t=(x-P[i][0])/(P[i+1][0]-P[i][0]);return P[i][1]+(P[i+1][1]-P[i][1])*t};
 const deck=x=>7.4+(x>26?1.9:0)+(x>30?(x-30)*.06:0);
 B.at(0,0,0,0,()=>{
  const nx=B.far?16:80,xs=Array.from({length:nx+1},(_,i)=>-40+L*i/nx).concat([26,26.01]).sort((a,b)=>a-b);
  const sec=x=>{const w=bw(x),d=deck(x),k=x>30?(x-30)/10:0;return[[0,.1+k*1.8],[w*.72,.25+k*1.8],[w*.95,1.2+k*1.6],[w,3.2+k*.8],[w,5.0+k*.4],[w*1.02,d]]},COL=['#7a3326','#86392a','#94462f','#9a5034','#2a4a6e'];
  for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],A=sec(a),C=sec(b);for(const e of[-1,1])for(let k=0;k<5;k++){const p=[a,A[k][1],e*A[k][0]],q=[b,C[k][1],e*C[k][0]],r=[b,C[k+1][1],e*C[k+1][0]],t=[a,A[k+1][1],e*A[k+1][0]];e>0?B.quad('metal',COL[k],p,q,r,t):B.quad('metal',COL[k],q,p,t,r)}
   B.quad('metal','#6f5a4a',[a,deck(a)-.35,bw(a)],[b,deck(b)-.35,bw(b)],[b,deck(b)-.35,-bw(b)],[a,deck(a)-.35,-bw(a)])}
  {const A=sec(-40);for(let k=0;k<5;k++)B.quad('metal',COL[k],[-40,A[k][1],-A[k][0]],[-40,A[k][1],A[k][0]],[-40,A[k+1][1],A[k+1][0]],[-40,A[k+1][1],-A[k+1][0]])}
  /* long hatch cover, one deck crane amidships, tall foremast */
  B.box('metal','#8d857a',3,7.6,0,40,1.1,8.8,{r:.12});if(!B.far)for(let x=-16;x<=22;x+=3.2)B.box('metal','#6f685f',x,8.2,0,.3,.12,8.9,{r:.02});
  B.cyl('metal','#e4e0d2',2,8.1,0,.85,3.6,.7,B.far?6:14);B.box('metal','#e4e0d2',2,12.2,0,2.6,1.4,2.4,{r:.2});B.pipe('metal','#d9d4c2',[[2.8,12.6,0],[13,11.2,0]],.3,6);B.pipe('metal','#2b2f33',[[2,13,0],[13,11.3,0]],.05,4);
  B.cyl('metal','#e2ded2',34,9.2,0,.25,10,.1,8);for(const y of[14,17])B.box('metal','#e2ded2',34,y,0,.14,.12,2.4,{r:.02});B.pipe('metal','#3a3f45',[[34,19,0],[40,9.8,0]],.03,4);
  /* white accommodation block aft */
  let y=7.05;for(const[x0,x1,w]of[[-37,-22,11.4],[-36,-25,10.4],[-35.5,-26,10],[-34.5,-26,11]]){B.box('metal','#f0eee6',(x0+x1)/2,y+1.3,0,x1-x0,2.6,w,{r:.12});B.box('metal','#d6d2c2',(x0+x1)/2,y+2.66,0,x1-x0+.8,.16,w+.8,{r:.04});
   if(!B.far){for(let x=x0+.9;x<x1-.6;x+=1.7)for(const e of[-1,1])B.box('pane','#24465c',x,y+1.5,e*(w/2+.012),.6,.7,.03,{r:0});for(let z=-w/2+1;z<w/2-.6;z+=1.4)B.box('pane','#24465c',x1+.012,y+1.5,z,.03,.7,.65,{r:0});fence(B,[[x0-.3,y+2.74,w/2+.3],[x1+.3,y+2.74,w/2+.3],[x1+.3,y+2.74,-w/2-.3],[x0-.3,y+2.74,-w/2-.3],[x0-.3,y+2.74,w/2+.3]],1,'#e2ded2',1.8)}y+=2.74}
  B.box('metal','#b8482e',-30.2,y-.5,0,8.8,.5,11.4,{r:.08});B.at(-21.95,8.9,0,PI/2,()=>B.sign([['SAFETY FIRST',1]],0,0,0,7,1.1,'#f0eee6','#b23a2a',{border:false,dirt:false}));
  B.cyl('metal','#2a4a6e',-34,y,0,1.4,1.9,1.2,B.far?8:20);B.cyl('metal','#1c1f22',-34,y+1.9,0,1.22,.45,1.22,B.far?8:20);B.cyl('metal','#e2ded2',-28,y,0,.2,18.6-y,.08,8);for(const q of[16.4,17.6])B.box('metal','#e2ded2',-28,q,0,.15,.15,3.6,{r:.03});
  if(!B.far){for(const e of[-1,1]){const pts=[];for(let x=-19;x<=38;x+=3)pts.push([x,deck(x),e*(bw(x)-.1)]);fence(B,pts,1.05,'#d8d4c6',2);
     B.pipe('metal','#1c1f22',[[33,7.6,e*bw(33)*1.03],[33,5.6,e*bw(33)*1.06]],.14,6);B.pipe('metal','#1c1f22',[[32.2,5.9,e*bw(33)*1.07],[33,5.3,e*bw(33)*1.08],[33.8,5.9,e*bw(33)*1.07]],.16,6);
     B.at(24,6.1,e*(bw(24)*1.022+.06),e>0?0:PI,()=>B.sign([['M.V. MAA',1]],0,0,0,5,1,'#2a4a6e','#eeeade',{border:false,dirt:false}))}
    /* rust runs down the sides */
    for(let i=0;i<150*s.rust;i++){const x=B.rnd(-38,27),e=B.rnd()<.5?-1:1,y0=B.rnd(5.4,7.2),h=B.rnd(.4,1.8),w=B.rnd(.04,.22),z=e*(bw(x)*1.022+.012);B.box('metal',B.pick(['#7a4326','#8d5330','#5e3420']),x,y0-h/2,z,w,h,.012,{r:0})}}
 },s.lean*PI/180);
 /* the rocks have their own number list, so the far version keeps them in the same places */
 if(s.rocks){let k=(s.seed||1)*97+11;const R=(a,b)=>{k=(k*16807)%2147483647;return a+(k/2147483647)*(b-a)};
  for(let i=0;i<70;i++){const a=i/70*TAU,x=Math.cos(a)*R(37,44),z=Math.sin(a)*R(7.6,12.5),turn=R(0,TAU),sc=R(.6,1.7);
   if(!B.far)B.prop('Single rock',x,-.3,z,turn,{scale:sc,variant:i%3});else if(i%2===0){const r=1.4*sc;B.lathe('stone',i%4?'#bda08a':'#ab907c',x,-.3,z,[[r,0],[r*.8,r*.55],[.01,r*.8]],5)}}}
 return{info:'Stranded cargo ship MV Maa, about 80 m',plot:[90,28],view:{az:38,el:13,zoom:1.05}}});

/* ---- Visakhapatnam railway station: today's front, ground arches and patterned upper panels ---- */
thing('Visakhapatnam railway station building',CP,{seed:set.int('Random number',1,99,5)},(B,s,X)=>{
 const cream='#eee4d2',pink='#d9a898',tan='#c07a3e',white='#faf6ec';B.box('cement','#a9a49a',0,.15,5,104,.3,30,{r:.05});
 const arc=(w,h,n=10)=>[[-w,.3],[w,.3],...Array.from({length:n+1},(_,i)=>{const t=i*PI/n;return[Math.cos(t)*w,h+Math.sin(t)*w*.55]})];
 /* one stretch of front: bays of width bw between x0 and x1 */
 const front=(x0,x1,bw,H1,H2,col,up,z)=>{const n=Math.round((x1-x0)/bw),w=(x1-x0)/n;
  for(let i=0;i<n;i++){const x=x0+(i+.5)*w;B.at(x,0,z,0,()=>{
   B.plate('plaster',col,[[-w/2,.3],[w/2,.3],[w/2,H1],[-w/2,H1]],-.5,0,{holes:[arc(w*.4,H1-1.9)],back:true,sides:true});
   if(B.far)B.plate('wood','#2e2620',arc(w*.4,H1-1.9),.01,.04,{});
   B.box('wood','#2e2620',0,(H1-.5)/2,-2.6,w,H1-.5,.1,{r:0});if(!B.far)B.pipe('cement',white,Array.from({length:11},(_,k)=>{const t=PI-k*PI/10;return[Math.cos(t)*w*.41,H1-1.9+Math.sin(t)*w*.23,.03]}),.09,6);
   B.box('plaster',up,0,(H1+H2)/2,-.25,w,H2-H1,.5,{r:0});
   if(!B.far){for(let a=-w/2+.35;a<w/2-.2;a+=.45)for(let b=H1+.45;b<H2-.3;b+=.45)if(Math.abs(a)>.85||b>H1+2.6)B.at(a,b,.02,0,()=>B.box('plaster','#8f4f2c',0,0,0,.2,.2,.05,{r:0}),0,PI/4)}
   B.plate('cement',white,arc(.72,H1+1.9).map(p=>[p[0],p[1]<1?H1+.55:p[1]]),0,.08,{});B.plate('pane','#3c6078',arc(.56,H1+1.85).map(p=>[p[0],p[1]<1?H1+.7:p[1]]),.08,.11,{});
   B.box('plaster',white,-w/2,(H2+.3)/2,.08,.45,H2-.3,.5,{r:.06})})}
  B.box('plaster',white,x1,(H2+.3)/2,z+.08,.45,H2-.3,.5,{r:.06});
  for(const[y,p]of[[H1,.35],[H2,.5]])B.box('cement',white,(x0+x1)/2,y,z-.2,x1-x0+.5,.3,.9+p,{r:.06});
  B.box('plaster',cream,(x0+x1)/2,H2+.65,z-.25,x1-x0,1,.4,{r:.06});if(!B.far)for(let x=x0+.4;x<x1;x+=.8)B.box('cement',white,x,H2+1.22,z-.25,.3,.18,.45,{r:.05});
  B.box('plaster',cream,(x0+x1)/2,H2/2,z-6.2,x1-x0,H2-.3,7,{r:.05});B.box('cement','#b9ab90',(x0+x1)/2,H2-.05,z-3,x1-x0,.2,6,{r:0})};
 front(-15,15,5,5.2,9.6,cream,tan,4);front(-33,-15,4.5,4.4,8.2,pink,pink,2.6);front(15,33,4.5,4.4,8.2,cream,tan,2.6);front(-49,-33,4,3.9,7,pink,cream,1.6);front(33,49,4,3.9,7,cream,cream,1.6);
 /* raised middle with name boards on the roof */
 B.box('plaster',cream,0,11.3,3.6,13,2.4,.6,{r:.08});B.box('cement',white,0,12.6,3.6,13.6,.3,1,{r:.06});
 B.box('metal','#1c1c1e',0,11.3,3.95,4.2,1.3,.12,{r:.03});B.sign([['16:30',1]],0,11.3,4.02,3.8,1.0,'#141416','#ff4a2e',{glow:true,border:false,dirt:false});
 for(const[x,t]of[[-10.2,'విశాఖపట్నం'],[0,'विशाखपट्टणम'],[10.2,'VISAKHAPATNAM']]){const y=x?11.2:13.4;B.box('metal','#3a3d42',x,y,3.8,7.4,1.25,.15,{r:.04});B.sign([[t,1]],x,y,3.9,7.1,1.05,'#23262b','#ffffff',{glow:true,dirt:false});for(const e of[-2.8,2.8])B.cyl('metal','#3a3d42',x+e,x?10.5:12.7,3.7,.06,.3,.06,6)}
 B.box('metal','#2457b8',14.4,3.4,4.15,1,1,.1,{r:.04});B.sign([['1',1]],14.4,3.4,4.21,.9,.9,'#2457b8','#ffffff',{border:false,dirt:false});
 for(const x of[-10,0,10])B.bulb(x,4.6,4.6,.14,{light:x===0});
 if(!B.far){for(let x=-48;x<=48;x+=12){if(Math.abs(x)<11)continue;lamp(B,x,.3,14)}rail(B,[[-50,.3,18],[-13,.3,18]]);rail(B,[[13,.3,18],[50,.3,18]]);
  for(const x of[-42,-30,30,42])B.prop('Coconut tree',x,.3,16,x,{scale:.6});for(let i=0;i<5;i++)B.prop('Passenger auto',-28+i*3.2,.3,10.5,PI/2+(i%2)*.06);for(let i=0;i<3;i++)B.prop('Hatchback car',20+i*4.2,.3,10.5,PI/2);for(const x of[-9,9])B.prop('Park bench',x,.3,8.6,0)}
 return{info:"Visakhapatnam railway station front, today's building",plot:[105,32],view:{az:14,el:7,zoom:1.1}}});
export const VIZAG=['Victory at Sea war memorial','Kailasagiri Shiva-Parvati statue',"Dolphin's Nose lighthouse",'Old lighthouse Beach Road','Simhachalam temple','Stranded ship Tenneti Park','Visakhapatnam railway station building'];
