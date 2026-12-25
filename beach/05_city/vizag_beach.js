/* Vizag beach front, man-made pieces. Metres, y up, front (+z) = the sea side.
   Reused from the library: the wooden boat, footpath railing, street lamp, park bench, chairs, dustbin, crate, basket. */
import {T,set} from '../00_core/housekit.js';
import {PI,TAU,cl,mix,thing,many,white,seedS} from '../00_core/kitx.js';
import {woodBoat} from '../07_nature/nature.js';
const C='City places';
const ring=(cx,cy,cz,r,n=14,plane='xz')=>Array.from({length:n+1},(_,i)=>{const a=i/n*TAU,u=Math.cos(a)*r,v=Math.sin(a)*r;return plane==='xz'?[cx+u,cy,cz+v]:plane==='xy'?[cx+u,cy+v,cz]:[cx,cy+v,cz+u]});
const BALL=()=>white(new T.IcosahedronGeometry(1,1));
const gloss=new Map;const mat=(rough=.55)=>gloss.get(rough)||gloss.set(rough,new T.MeshStandardMaterial({roughness:rough,envMapIntensity:.6})).get(rough);
const balls=(X,B,L,rough)=>{if(!L.length)return;const g=many(BALL(),mat(rough),L);g.matrixAutoUpdate=false;g.matrix.copy(B.M);X.add(g)};

/* ---- Promenade edge with railing and steps down to the sand ---- */
thing('Beach promenade with steps',C,{length:set.num('Length, m',12,60,4,24),rise:set.num('Height above sand, m',.6,2,.2,1.2),lamps:set.yes('Lamps and benches',true),...seedS(1)},(B,s,X)=>{const L=s.length,H=s.rise,W=4,sw=4,n=Math.round(H/.2),st=H/n,run=.32;
 const paint=['#f1e9da','#b9543c'];
 B.box('cement','#c9bca6',0,H/2-.05,-W/2,L,H+.1,W,{r:0});
 if(!B.far)for(let x=-L/2;x<L/2-.01;x+=1)for(let z=-W;z<-.01;z+=1)B.box('cement',(Math.round(x+z)&1)?'#c9a591':'#d6cbb7',x+.5,H+.012,z+.5,.97,.024,.97,{r:0});
 /* painted sea wall in two colours */
 for(let x=-L/2,i=0;x<L/2-.01;x+=2,i++)if(Math.abs(x+1)>sw/2+.6)B.box('plaster',paint[i%2],x+1,H/2-.02,.04,2,H-.04,.08,{r:0});
 B.box('cement','#e9e2d2',0,H+.03,-.1,L,.14,.34,{r:B.far?0:.04});
 /* steps with side walls */
 for(let i=0;i<n;i++){const y=H-(i+1)*st,z=.1+i*run;if(y>.02)B.box('cement',i%2?'#cbbfa8':'#d6ccb6',0,y/2-.02,z+run/2,sw,y+.04,run,{r:0});if(!B.far&&y>.02)B.box('cement','#a85a45',0,y+.012,z+run-.03,sw,.024,.06,{r:0})}
 for(const e of[-1,1]){const x=e*(sw/2+.2);B.quad('plaster',paint[1],[x+.2,0,0],[x+.2,0,n*run+.2],[x+.2,.15,n*run+.2],[x+.2,H+.14,0]);B.quad('plaster',paint[1],[x-.2,H+.14,0],[x-.2,.15,n*run+.2],[x-.2,0,n*run+.2],[x-.2,0,0]);
  B.quad('cement','#e9e2d2',[x-.2,H+.14,0],[x+.2,H+.14,0],[x+.2,.15,n*run+.2],[x-.2,.15,n*run+.2]);B.quad('plaster',paint[1],[x-.2,0,n*run+.2],[x+.2,0,n*run+.2],[x+.2,.15,n*run+.2],[x-.2,.15,n*run+.2]);
  B.pipe('metal','#d9dde2',[[x,H+.1,.05],[x,H+1,.05],[x,1.05,n*run],[x,.0,n*run]],.035,B.far?4:8)}
 const half=(L-sw-.8)/2,k=Math.max(1,Math.round(half/6.1)),sc=half/(k*6.1);
 for(const e of[-1,1]){if(B.far){B.box('metal','#d9dde2',e*(sw/2+.4+half/2),H+1.1,-.1,half,.08,.06,{r:0});for(let x=0;x<=half;x+=3)B.box('metal','#d9dde2',e*(sw/2+.4+x),H+.6,-.1,.07,1,.07,{r:0})}
  else for(let j=0;j<k;j++)B.prop('Railing - footpath',e*(sw/2+.4+half*(j+.5)/k),H+.1,-.1,0,{scale:sc})}
 if(s.lamps)for(let x=-L/2+2;x<=L/2-1.9;x+=8){if(Math.abs(x)<sw/2+.5)continue;if(B.far)B.box('metal','#2f4a3c',x,H+2.4,-W+.5,.12,4.8,.12,{r:0});else{B.prop('Street lamp - decorative',x,H,-W+.5,0,{});B.bulb(x,H+4.3,-W+.5,.12,{light:Math.abs(x)<9});if(x+4<L/2-1&&Math.abs(x+4)>sw/2+1){B.prop('Park bench',x+4,H,-W+1,0);B.prop('Green dustbin',x+5.4,H,-W+1,0)}}}
 return{info:'Join end to end along the beach road. Steps face the sea',plot:[L,W+n*run+1],view:{az:30,el:18,zoom:1.05}}});

/* ---- Beach umbrellas with seats ---- */
const UC={red:['#e0432c','#fff6e4'],blue:['#2675c9','#fff6e4'],green:['#1f9a62','#f6e27a'],rainbow:null};
thing('Beach umbrella with seats',C,{colour:set.pick('Cloth',Object.keys(UC),'rainbow'),count:set.int('Umbrellas in a row',1,8,3),seats:set.yes('Chairs',true),...seedS(2)},(B,s,X)=>{const n=s.count,N=B.far?8:16,R=['#e0432c','#f6b21e','#f6e03a','#2fa84a','#2675c9','#7a48b8'];
 for(let u=0;u<n;u++){const x=(u-(n-1)/2)*3.2+B.rnd(-.3,.3),z=B.rnd(-.4,.4),tx=x+B.rnd(-.18,.18),cols=UC[s.colour]||null,y=2.05;B.pipe('metal','#e8e4da',[[x,-.2,z],[tx,y+.32,z]],.028,B.far?4:8);
  const p=(i,r,h)=>{const a=i/N*TAU;return[tx+Math.cos(a)*r,y+h,z+Math.sin(a)*r]};
  for(let i=0;i<N;i++){const c=cols?cols[(i>>1)%2]:R[(i>>(B.far?0:1))%6];B.quad('cloth',c,p(i,1.3,0),p(i,.8,.27),p(i+1,.8,.27),p(i+1,1.3,0));B.quad('cloth',c,p(i+1,1.3,-.012),p(i+1,.8,.258),p(i,.8,.258),p(i,1.3,-.012));B.tri('cloth',c,p(i,.8,.27),[tx,y+.42,z],p(i+1,.8,.27));B.tri('cloth',c,p(i+1,.8,.258),[tx,y+.4,z],p(i,.8,.258));
   if(!B.far){const m=p(i+.5,1.31,-.14);B.tri('cloth',c,p(i,1.3,0),p(i+1,1.3,0),m);B.tri('cloth',c,p(i+1,1.3,0),p(i,1.3,0),m);if(!(i%2))B.pipe('metal','#b8bec6',[[tx,y-.25,z],p(i,1.0,.12)],.008,3)}}
  if(s.seats&&!B.far){B.prop('Plastic chair',x-.75,-.02,z+.15,.25);B.prop('Plastic chair',x+.75,-.02,z+.15,-.25)}}
 return{info:'Set on the sand facing the sea',plot:[n*3.2,3],view:{az:18,el:10,zoom:1.05}}});

/* ---- Beach snack stalls: muri mixture, roasted corn, ice gola ---- */
const STALL={'muri mixture':{sign:[['మురీ మిక్చర్'],['MURI MIXTURE ₹30']],bg:'#1d7a3c',body:'#2f8a4a',cloth:['#f6c927','#d8432c']},'roasted corn':{sign:[['మొక్కజొన్న'],['HOT CORN ₹25']],bg:'#a82a1c',body:'#8a5a32',cloth:['#2f8a4a','#fff2d8']},'ice gola':{sign:[['ఐస్ గోలా'],['ICE GOLA ₹20']],bg:'#1f5fb0',body:'#2b76c4',cloth:['#e8508a','#ffffff']}};
thing('Beach snack stall',C,{kind:set.pick('Sells',Object.keys(STALL),'muri mixture'),roof:set.yes('Cloth roof',true),...seedS(3)},(B,s,X)=>{const q=STALL[s.kind],Y=.86,far=B.far;
 B.box('wood',q.body,0,.66,0,1.9,.34,1,{r:far?0:.02});B.box('wood','#c99a62',0,Y-.015,0,2,.05,1.1,{r:far?0:.012});
 for(const x of[-.68,.68])for(const z of[-.55,.55]){B.pipe('plastic','#26242c',ring(x,.31,z,.27,far?8:18,'xy'),.04,far?4:8);for(let i=0;i<(far?0:8);i++){const a=i/8*PI;B.pipe('metal','#c9ced6',[[x-Math.cos(a)*.26,.31-Math.sin(a)*.26,z],[x+Math.cos(a)*.26,.31+Math.sin(a)*.26,z]],.007,3)}B.pipe('metal','#5a6068',[[x,.31,z*.82],[x,.52,z*.75]],.022,5)}
 B.pipe('metal','#c9ced6',[[-1,.72,-.4],[-1.28,.92,-.4],[-1.28,.92,.4],[-1,.72,.4]],.022,far?4:7);
 if(s.roof){for(const x of[-.92,.92])for(const z of[-.48,.48])B.pipe('metal','#d9dde2',[[x,Y,z],[x,2.12,z]],.018,far?4:7);const N=far?4:10;for(let i=0;i<N;i++){const a=-1.1+i*2.2/N,b=a+2.2/N,c=q.cloth[i%2],h=z=>2.3-z*z*.45;for(let j=0;j<(far?2:5);j++){const m=far?2:5,z=-.65+1.3*j/m,w=-.65+1.3*(j+1)/m;B.quad('cloth',c,[a,h(w),w],[b,h(w),w],[b,h(z),z],[a,h(z),z]);B.quad('cloth',c,[a,h(z)-.012,z],[b,h(z)-.012,z],[b,h(w)-.012,w],[a,h(w)-.012,w])}
   for(const z of[-.65,.65]){const t=[(a+b)/2,h(z)-.16,z];B.tri('cloth',c,[a,h(z),z],t,[b,h(z),z]);B.tri('cloth',c,[b,h(z),z],t,[a,h(z),z])}}}
 B.sign(q.sign,0,.66,.515,1.7,.3,q.bg,'#fff6e0',{});
 if(!far){const L=[],G=[];const pile=(cx,cz,r,n,cols,k)=>{for(let i=0;i<n;i++){const t=B.rnd(),a=B.rnd(0,TAU),rr=r*Math.sqrt(B.rnd());L.push({p:[cx+Math.cos(a)*rr,Y+k+t*(r-rr)*.9,cz+Math.sin(a)*rr],s:k*B.rnd(.85,1.1),c:B.pick(cols)})}};
  const pot=(x,z,r,h,col='#c4cad2')=>{B.lathe('metal',col,x,Y,z,[[.01,0],[r*.9,0],[r,h*.15],[r,h*.95],[r*1.1,h],[r*.95,h],[r*.92,h*.2],[.01,h*.18]],16)};
  if(s.kind==='muri mixture'){ /* big jar of puffed rice */
   B.lathe('plastic','#f4eeda',.62,Y,-.12,[[.01,0],[.19,.02],[.24,.14],[.235,.44],[.17,.55],[.13,.57],[.01,.57]],18);B.lathe('plastic','#b8322a',.62,Y+.57,-.12,[[.135,0],[.135,.05],[.01,.06]],14);
   for(let i=0;i<260;i++){const a=B.rnd(0,TAU),y=B.rnd(.04,.5),r=y<.14?.22+y*.15:y<.44?.242:.242-(y-.44)*.65;G.push({p:[.62+Math.cos(a)*r,Y+y,-.12+Math.sin(a)*r],s:.014,c:B.pick(['#fff8e4','#f2e6c4'])})}
   pile(-.66,.14,.2,70,['#b8486a','#a83a5c','#c8607c'],.045);pile(.62,.3,.15,30,['#e0342a','#c8261e'],.042);pot(-.62,-.24,.19,.24);
   B.box('metal','#d2d8de',0,Y+.01,.22,.62,.022,.42,{r:.008});pile(0,.22,.19,190,['#f6ecca','#e8c468','#c8862e','#d8432c','#4f9a34'],.016);
   for(let i=0;i<90;i++)L.push({p:[.3+B.rnd(-.12,.12),Y+B.rnd(.03,.22),-.3+B.rnd(-.1,.1)],s:[.035,.008,.022],r:[B.rnd(-1,1),B.rnd(0,TAU),B.rnd(-1,1)],c:B.pick(['#3c8230','#4f9a34','#66b040'])});
   for(const[x,c]of[[-.18,'#c8262f'],[0,'#e8a414'],[.18,'#6a4a2a']]){B.lathe('plastic','#e8ece6',x,Y,-.2,[[.01,0],[.065,0],[.065,.16],[.04,.19],[.01,.19]],12);B.lathe('plastic',c,x,Y+.19,-.2,[[.045,0],[.045,.03],[.01,.032]],10)}}
  else if(s.kind==='roasted corn'){ /* charcoal tray with cobs, a stack of fresh corn */
   B.box('metal','#3a3a40',.45,Y+.08,.05,.62,.14,.5,{r:.01});for(let i=0;i<60;i++)L.push({p:[.45+B.rnd(-.26,.26),Y+.155,.05+B.rnd(-.19,.19)],s:B.rnd(.018,.032),c:B.pick(['#231c1a','#2e2522','#e8561a','#f08a22'])});
   for(let i=0;i<6;i++)B.pipe('metal','#8a9099',[[.16+i*.115,Y+.19,-.22],[.16+i*.115,Y+.19,.3]],.007,4);
   const cob=(x,y,z,ry,roast)=>{B.at(x,y,z,ry,()=>{B.pipe('plastic',roast?'#c98a22':'#f4d24a',[[0,0,-.11],[0,0,.09]],.036,9);B.pipe('plastic',roast?'#a8641a':'#f4d24a',[[0,0,.09],[0,0,.13]],.022,7);if(!roast){for(const e of[-1,1])B.quad('leaf','#8ab84a',[e*.02,-.01,-.13],[e*.075,.01,-.02],[e*.03,.04,.07],[0,.035,-.1])}else B.pipe('leaf','#a89a58',[[0,0,-.11],[0,0,-.17]],.016,5)});for(let i=0;i<14;i++){const u=B.rnd(-.1,.08),a=B.rnd(0,PI);L.push({p:[x+Math.sin(ry)*u+Math.cos(a)*.033*Math.cos(ry),y+Math.sin(a)*.035,z+Math.cos(ry)*u-Math.cos(a)*.033*Math.sin(ry)],s:.009,c:roast?B.pick(['#4a2a10','#7a4a16','#e8b038']):'#ffe27a'})}};
   for(let i=0;i<4;i++)cob(.24+i*.14,Y+.23,.04,B.rnd(-.2,.2),true);
   for(let r=0;r<3;r++)for(let i=0;i<6-r;i++)cob(-.82+i*.09+r*.045,Y+.04+r*.068,.12,B.rnd(-.12,.12),false);
   B.lathe('cloth','#d8b878',-.3,Y+.005,-.28,[[.01,0],[.16,.005],[.17,.012],[.01,.014]],14);pot(-.72,-.28,.14,.16,'#8a9099');B.bulb(.45,Y+.2,.05,.035,{light:true})}
  else{ /* ice block, shaving machine, syrup bottles, golas */
   B.box('plastic','#dff2fb',-.62,Y+.14,-.05,.42,.28,.34,{r:.05});B.box('cloth','#8a6a48',-.62,Y+.285,-.05,.46,.04,.38,{r:.02});
   B.box('metal','#c8262f',.0,Y+.03,.1,.34,.06,.28,{r:.01});for(const e of[-.13,.13])B.pipe('metal','#c8262f',[[e,Y+.04,.1],[e,Y+.46,.1]],.022,7);B.box('metal','#c8262f',0,Y+.47,.1,.36,.08,.16,{r:.02});B.pipe('metal','#c4cad2',ring(.24,Y+.47,.1,.13,18,'yz'),.012,6);B.pipe('metal','#c4cad2',[[.17,Y+.47,.1],[.26,Y+.47,.1]],.016,6);B.box('plastic','#eef8fd',0,Y+.14,.1,.16,.14,.14,{r:.03});
   const S=['#e8262f','#f6b21e','#2fa84a','#7a2ac0','#f26a1c','#e8508a','#2675c9','#8a4a1a'];for(let i=0;i<8;i++){const x=.34+(i%4)*.17,z=-.34+Math.floor(i/4)*.17;B.lathe('plastic',S[i],x,Y,z,[[.01,0],[.055,0],[.055,.2],[.02,.27],[.02,.31],[.01,.31]],12);B.lathe('metal','#c4cad2',x,Y+.31,z,[[.022,0],[.012,.04],[.004,.07]],8)}
   for(let i=0;i<4;i++){const x=.34+i*.18,z=.28;B.lathe('plastic','#f4f6f8',x,Y,z,[[.01,0],[.035,0],[.05,.1],[.01,.1]],12);B.pipe('wood','#e8cfa0',[[x,Y+.06,z],[x+.02,Y+.14,z]],.008,4);L.push({p:[x+.025,Y+.19,z],s:[.055,.07,.055],c:S[i*2%8]})}
   pot(-.3,-.32,.12,.15)}
  balls(X,B,L,.5);balls(X,B,G,.8)}
 return{info:'Push cart stall for the beach road',plot:[3,2],view:{az:22,el:14,zoom:1.05}}});

/* ---- Lifeguard watch tower ---- */
thing('Lifeguard tower',C,{height:set.num('Deck height, m',1.6,3.5,.1,2.4),flag:set.pick('Flag',['red','yellow','none'],'red'),...seedS(1)},(B,s,X)=>{const h=s.height,far=B.far,n=far?5:9,W='#f4f1e8',R='#d8362a';
 const leg=(x,z,t)=>[x*mix(1.25,.82,t),t*h,z*mix(1.25,.82,t)];
 for(const x of[-1,1])for(const z of[-1,1]){const a=leg(x,z,0);a[1]=-.2;B.pipe('wood',W,[a,leg(x,z,1)],.07,n);B.pipe('wood',W,[leg(x,z,1),[x*.82,h+2.15,z*.82]],.05,n)}
 if(!far)for(const e of[-1,1]){B.pipe('wood',W,[leg(e,-1,.08),leg(e,1,.72)],.035,6);B.pipe('wood',W,[leg(e,1,.08),leg(e,-1,.72)],.035,6);B.pipe('wood',W,[leg(-1,e,.08),leg(1,e,.72)],.035,6);B.pipe('wood',W,[leg(1,e,.08),leg(-1,e,.72)],.035,6)}
 B.box('wood','#c99a62',0,h+.03,0,2,.1,2,{r:far?0:.02});
 /* railing on three sides, ladder on the fourth (back) */
 for(const[a,b]of[[[-.95,.95],[.95,.95]],[[-.95,-.95],[-.95,.95]],[[.95,.95],[.95,-.95]]]){for(const y of[.55,1.0])B.pipe('wood',y>.9?R:W,[[a[0],h+y,a[1]],[b[0],h+y,b[1]]],.04,n);for(let i=1;i<(far?2:8);i++){const t=i/(far?2:8),x=mix(a[0],b[0],t),z=mix(a[1],b[1],t);B.pipe('wood',W,[[x,h,z],[x,h+1,z]],.025,far?4:6)}}
 for(const x of[-.32,.32])B.pipe('wood',W,[[x,-.1,-1.95],[x,h+.95,-.98]],.045,n);for(let y=.3;y<h;y+=far?.9:.3){const z=-1.95+(y+.1)/(h+1.05)*.97;B.pipe('wood','#c99a62',[[-.32,y,z],[.32,y,z]],.03,far?4:6)}
 const r0=h+2.15;for(const[a,b]of[[[-1.2,1.2],[1.2,1.2]],[[1.2,1.2],[1.2,-1.2]],[[1.2,-1.2],[-1.2,-1.2]],[[-1.2,-1.2],[-1.2,1.2]]]){const p=[a[0],r0,a[1]],q=[b[0],r0,b[1]],t=[0,r0+.6,0];B.tri('cloth',R,p,q,t);B.tri('cloth','#a82a20',q,p,t);B.pipe('wood',W,[p,q],.035,far?4:6)}
 B.box('wood',R,0,h+.62,1.02,1.5,.36,.04,{r:0});B.sign([['LIFE GUARD']],0,h+.62,1.05,1.45,.3,R,'#ffffff',{});
 if(!far)for(const x of[-1.02,1.02]){const P=ring(x,h+.55,.2,.28,24,'yz');for(let i=0;i<4;i++)B.pipe('plastic',i%2?W:'#e8561a',P.slice(i*6,i*6+7),.065,9)}
 if(s.flag!=='none'){B.pipe('metal','#d9dde2',[[.82,r0,-.82],[.82,r0+1.5,-.82]],.025,n);const c=s.flag==='red'?R:'#f6c927',a=[.82,r0+1.48,-.82],b=[1.6,r0+1.3,-.72],d=[.82,r0+1.02,-.82];B.tri('cloth',c,a,d,b);B.tri('cloth',c,a,b,d)}
 return{info:'Watch tower for the busy part of the beach',plot:[4,5],view:{az:30,el:8,zoom:1.05}}});

/* ---- Fishing boats pulled up on the sand (library wooden boat, painted Vizag style) ---- */
const HULL=[['#1f6fc4','#f6c927'],['#1d8a6a','#fff0d8'],['#d8432c','#f6c927'],['#0f9ab0','#d8432c'],['#f0b11c','#1f6fc4'],['#2f8a3a','#e8e4da']];
thing('Fishing boats on the beach',C,{count:set.int('Boats',1,14,5),motors:set.yes('Outboard motors and nets',true),...seedS(6)},(B,s,X)=>{const n=s.count,far=B.far,L=[];
 for(let i=0;i<n;i++){const[c,c2]=HULL[(i+s.seed)%HULL.length],x=(i-(n-1)/2)*2.5+B.rnd(-.25,.25),z=B.rnd(-.9,.9),ry=PI/2+B.rnd(-.09,.09);
  B.at(x,.05,z,ry,()=>{const keep=B.M.clone();B.M.multiply(new T.Matrix4().makeScale(1.35,1.08,1.05));
   if(far){const P=[[-2.8,.95,0],[-1.5,.62,.72],[1.5,.62,.72],[2.8,.95,0],[1.5,.62,-.72],[-1.5,.62,-.72]],K=[[-2.2,.25,0],[2.2,.25,0]];B.quad('wood',c,K[0],K[1],P[2],P[1]);B.quad('wood',c,K[1],K[0],P[5],P[4]);B.tri('wood',c2,P[0],K[0],P[1]);B.tri('wood',c2,P[5],K[0],P[0]);B.tri('wood',c2,K[1],P[3],P[2]);B.tri('wood',c2,K[1],P[4],P[3]);B.quad('wood','#8a5a32',P[1],P[2],P[4],P[5])}
   else{woodBoat(B,0,0,0,0,c,c2);/* close both ends of the hull */for(const x of[-2.8,2.8]){const E=Array.from({length:9},(_,j)=>{const a=j/8*PI;return[x,.42+.7*(1-Math.pow(Math.sin(a),.8)),Math.cos(a)*.216]}),m=[x,1.1,0];for(let j=0;j<8;j++){B.tri('wood',c,m,E[j],E[j+1]);B.tri('wood',c,m,E[j+1],E[j])}}}B.M.copy(keep)});
  /* wooden rollers it rests on */
  for(const d of[-1.7,1.7])B.pipe('wood','#8a6a48',[[x-.85,.07,z+d],[x+.85,.07,z+d]],.09,far?5:9);
  if(s.motors&&!far){const mz=z+3.55;if(i%2===0){B.box('plastic','#2a2c34',x,1.12,mz,.3,.36,.34,{r:.08});B.box('plastic',c2,x,1.2,mz,.31,.07,.35,{r:.02});B.pipe('metal','#8a9099',[[x,.95,mz],[x,.3,mz+.14]],.045,7);for(let k=0;k<3;k++){const a=k*TAU/3;B.tri('metal','#c4cad2',[x,.32,mz+.2],[x+Math.cos(a)*.16,.32+Math.sin(a)*.16,mz+.22],[x+Math.cos(a+.8)*.1,.32+Math.sin(a+.8)*.1,mz+.2])}}
    else{for(let k=0;k<110;k++){const a=B.rnd(0,TAU),r=Math.sqrt(B.rnd())*.45;L.push({p:[x+Math.cos(a)*r,.62+B.rnd()*(.46-r)*.55,z+1.3+Math.sin(a)*r*1.5],s:[.09,.035,.09],r:[B.rnd(-.6,.6),B.rnd(0,TAU),B.rnd(-.6,.6)],c:B.pick(['#3a6a5a','#2e5a70','#4a7a62'])})}for(let k=0;k<6;k++)L.push({p:[x+B.rnd(-.35,.35),.85,z+1.3+B.rnd(-.5,.5)],s:.07,c:'#e8561a'})}
    for(const d of[-.2,.22])B.pipe('wood','#b98a4c',[[x+d,.95,z-2.2],[x+d*1.5,1.06,z+2.4]],.028,6);
    B.pipe('wood','#8a6238',[[x+.3,.6,z-1],[x+.3,2.1,z-1]],.025,6);const f=B.pick(['#e8262f','#f6c927','#1f9a62']);B.tri('cloth',f,[x+.3,2.1,z-1],[x+.3,1.82,z-1],[x+.3,1.96,z-.55]);B.tri('cloth',f,[x+.3,1.82,z-1],[x+.3,2.1,z-1],[x+.3,1.96,z-.55])}}
 balls(X,B,L,.8);return{info:'Bows face the sea',plot:[n*2.5+1,10],view:{az:28,el:18,zoom:1.05}}});

/* ---- Fishing nets on poles and fish drying racks ---- */
thing('Fishing nets and drying racks',C,{nets:set.int('Net frames',0,4,2),racks:set.int('Drying racks',0,4,2),...seedS(7)},(B,s,X)=>{const far=B.far,L=[],bam='#a98450';
 for(let i=0;i<s.nets;i++){const x0=(i-(s.nets-1)/2)*4.4-1.9,x1=x0+3.8,z=-2,col=B.pick(['#2f6f5a','#2c5a80','#6a4a32']);
  for(const x of[x0,x1])B.pipe('wood',bam,[[x,-.2,z],[x+B.rnd(-.06,.06),2.3,z]],.055,far?5:8);B.pipe('wood',bam,[[x0-.15,2.2,z],[x1+.15,2.18,z]],.04,far?4:7);
  const at=(u,v)=>[mix(x0,x1,u),2.18-v*(1.85+.25*Math.sin(u*9+i))-.12*Math.sin(u*PI)*v,z+.04+.2*Math.sin(u*14+v*5)*v+.45*v*v*v];
  if(far){for(let a=0;a<4;a++)for(let b=0;b<2;b++)if((a+b)%2===0)B.quad('cloth',col,at(a/4,b/2),at((a+1)/4,b/2),at((a+1)/4,(b+1)/2),at(a/4,(b+1)/2))}
  else{const nu=30,nv=15;for(let a=0;a<=nu;a++)B.pipe('cloth',col,Array.from({length:nv+1},(_,b)=>at(a/nu,b/nv)),.006,3);for(let b=0;b<=nv;b++)B.pipe('cloth',col,Array.from({length:nu+1},(_,a)=>at(a/nu,b/nv)),.006,3);for(let a=0;a<=8;a++){const p=at(a/8,1);L.push({p:[p[0],p[1],p[2]],s:.07,c:a%2?'#e8561a':'#f6e03a'})}}}
 for(let i=0;i<s.racks;i++){const x=(i-(s.racks-1)/2)*3.4,z=1.6;for(const a of[-1.4,1.4])for(const b of[-.55,.55])B.pipe('wood',bam,[[x+a,-.15,z+b],[x+a,.92,z+b]],.04,far?4:7);for(const b of[-.55,.55])B.pipe('wood',bam,[[x-1.5,.9,z+b],[x+1.5,.9,z+b]],.032,far?4:6);
  if(far){B.box('cement','#b9c2c8',x,.95,z,2.7,.04,1,{r:0});continue}
  for(let k=0;k<=14;k++)B.pipe('wood',bam,[[x-1.4+k*.2,.93,z-.62],[x-1.4+k*.2,.93,z+.62]],.016,4);
  for(let a=0;a<15;a++)for(let b=0;b<7;b++){const p=[x-1.3+a*.186+B.rnd(-.03,.03),.962,z-.46+b*.153+B.rnd(-.02,.02)],ry=B.rnd(-.35,.35),c=B.pick(['#c3ccd2','#aab6bd','#d6d2c0','#96a4ae']);L.push({p,s:[.078,.014,.026],r:[0,ry,0],c},{p:[p[0]-Math.cos(ry)*.088,p[1],p[2]+Math.sin(ry)*.088],s:[.022,.006,.032],r:[0,ry,0],c})}}
 if(!far){for(let k=0;k<3;k++){const x=B.rnd(-3.5,3.5),z=B.rnd(-.4,.2);for(let j=0;j<4;j++)B.pipe('cloth','#c9a866',ring(x,.03+j*.035,z,.3-j*.015,18),.022,5)}B.prop('Vegetable basket',2.4,0,.1,1);B.prop('Vegetable basket',-2.9,0,.3,2);B.prop('Wooden crate',3.2,0,-.5,.4);B.prop('Wooden crate',-3.6,0,-.6,-.2)}
 balls(X,B,L,.35);return{info:'For the fishing hamlet end of the beach',plot:[Math.max(s.nets*4.4,s.racks*3.4)+1,6],view:{az:22,el:20,zoom:1.1}}});
