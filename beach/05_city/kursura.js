/* INS KURSURA / LM-011 — exterior study, metres, bow +X.
   Original geometry from public museum photographs; no downloaded meshes/textures.
   The small fittings and museum access stairs are visual approximations, not survey data.
   No interior is loaded. Far retains the silhouette, cradle supports and access stairs.
*/
import {T,set} from '../00_core/housekit.js';
import {thing} from '../00_core/kitx.js';
import * as P from '../04_houses/house_parts.js';
import {flag} from './public.js';
const PI=Math.PI,TAU=PI*2;
const HULL='#242e31',TOP='#303c3f',EDGE='#424d4e',BLACK='#10191b',SILVER='#aeb9b9';
// x, centre height, half beam, vertical radius. Overall hull length exactly 91.3 m.
const PROFILE=[[-45.65,5.8,.025,1.5],[-44.7,5.7,1.05,2.0],[-42,5.35,1.9,2.6],[-38,4.9,2.65,3.35],[-32,4.7,3.35,3.9],[-23,4.65,3.7,4],[-12,4.65,3.75,4],[0,4.65,3.75,4],[14,4.65,3.65,4],[25,4.7,3.38,4.05],[34,4.8,2.9,4.1],[40,4.95,2.2,4.1],[43,5.05,1.5,4.08],[44.8,5.12,.7,3.95],[45.65,5.14,.025,2.9]];
export function profile(x){let i=0;while(i<PROFILE.length-2&&x>PROFILE[i+1][0])i++;const a=PROFILE[i],b=PROFILE[i+1],t=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));return [1,2,3].map(k=>{const prev=PROFILE[Math.max(0,i-1)],next=PROFILE[Math.min(PROFILE.length-1,i+2)],h=b[0]-a[0],m0=(b[k]-prev[k])/(b[0]-prev[0]),m1=(next[k]-a[k])/(next[0]-a[0]);return (2*t*t*t-3*t*t+1)*a[k]+(t*t*t-2*t*t+t)*h*m0+(-2*t*t*t+3*t*t)*b[k]+(t*t*t-t*t)*h*m1})}
const hp=(x,t,off=0)=>{const[y,w,h]=profile(x);return[x,y+(h+off)*Math.cos(t),(w+off)*Math.sin(t)]};
function surface(B,colour,nu,nv,f,kind='metal'){
 const pos=[],uv=[],idx=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){pos.push(...f(i/nu,j/nv));uv.push([i/nu*91.3,j/nv*23.5]);if(i<nu&&j<nv){const a=i*(nv+1)+j,b=a+nv+1;idx.push(a,a+1,b,b,a+1,b+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const ns=g.attributes.normal.array;B.raw(kind,colour,Array.from({length:pos.length/3},(_,i)=>pos.slice(i*3,i*3+3)),Array.from({length:pos.length/3},(_,i)=>Array.from(ns.slice(i*3,i*3+3))),idx,uv);g.dispose();
}
function patch(B,x0,x1,t0,t1,col,off=.014){if(t0>t1)[t0,t1]=[t1,t0];surface(B,col,B.far?3:(x1-x0>2?Math.max(8,Math.ceil((x1-x0)*5)):2),B.far?3:(t1-t0>.3?Math.max(4,Math.ceil((t1-t0)*36)):3),(u,v)=>hp(x0+(x1-x0)*u,t0+(t1-t0)*v,off))}
function disc(B,x,y,z,r,col,axis='x'){
 B.at(x,y,z,0,()=>{if(axis==='x')B.at(0,0,0,0,()=>B.cyl('metal',col,0,-.03,0,r,.06,r,B.far?10:28,{bottom:true}),0,-PI/2);else B.cyl('metal',col,0,0,0,r,.08,r,B.far?10:28,{bottom:true})})
}
function sail(B){
 const rings=[[8.15,2.5,18.5,1.6],[8.8,3.4,18.2,1.45],[10.3,4.3,17.95,1.34],[12.5,5.2,17.65,1.22],[13.65,5.45,17.35,1.15],[14.0,5.25,17.1,1.12]];
 const steps=B.far?16:48;
 const at=(r,t)=>{const[y,a,b,w]=r,c=(a+b)/2,l=(b-a)/2;return[c+l*Math.cos(t),y,w*Math.sin(t)]};
 for(let k=0;k<rings.length-1;k++)surface(B,TOP,1,steps,(u,v)=>at(rings[k].map((n,j)=>n+(rings[k+1][j]-n)*u),-TAU*v));
 const top=rings.at(-1),vs=[[11.175,14,0]],ix=[];for(let i=0;i<=steps;i++){vs.push(at(top,-TAU*i/steps));if(i)ix.push(0,i,i+1)}B.raw('metal',EDGE,vs,[0,1,0],ix);
 if(B.far)return;
 for(const side of[-1,1]){
  // Recessed, framed bridge glazing around the rounded front of the sail.
  for(let i=0;i<5;i++){const t=side*(.28+i*.18),r=[12.95,5.35,17.5,1.21],p=at(r,t);B.at(...p,side*PI/2-t,()=>{B.box('metal','#687572',0,0,0,.44,.54,.09,{r:.04});B.box('metal','#172b30',0,0,.051,.32,.39,.018,{r:.02})})}
  B.at(10.3,11.2,side*1.36,side>0?0:PI,()=>B.sign([['S20',1]],0,0,0,2.3,.85,TOP,'#c7ceca',{border:false,dirt:false}));
  for(let x=6;x<16;x+=1.05){B.box('metal',BLACK,x,9.15,side*1.42,.5,.12,.04,{r:.02});B.pipe('metal',EDGE,[[x,10.1,side*1.36],[x,12.4,side*1.24]],.012,4)}
  for(let y=8.8;y<13.85;y+=.36){const x=5.2+(y-8.8)*.12;B.pipe('metal','#616b67',[[x,y,side*1.05],[x+.4,y,side*1.12]],.023,6)}
 }
 // Short retracted museum fittings; not the full at-sea mast configuration.
 for(const[x,z,h]of[[14.3,-.32,1.3],[12.6,.25,.75]]){B.cyl('metal','#64716e',x,14,z,.09,h,.075,12);B.pipe('metal',SILVER,[[x,14+h,z],[x+.3,14+h,z]],.075,10)}
 P.railing(B,{pts:[[7.2,-.7],[6.4,-.45],[6.4,.45],[7.2,.7]],y:14,h:.75,type:'steel',col:EDGE});
}
function cradle(B,x){
 const[c,w,h]=profile(x),width=Math.min(w*.86,3.2),pts=[[-width,.18],[width,.18]];
 for(let j=0;j<=16;j++){const z=width-2*width*j/16;pts.push([z,c-h*Math.sqrt(Math.max(0,1-(z/w)**2))+.025])}
 B.at(x,0,0,PI/2,()=>B.plate('cement','#9c9a8f',pts,-.52,.52,{back:true,sides:true}));
 B.box('cement','#aaa99e',x,.13,0,1.6,.26,width*2+.6,{r:.06});
 if(!B.far)for(const e of[-1,1])B.box('metal','#494c43',x,.285,e*(width+.12),.25,.05,.2,{r:.01});
}
function fins(B){
 for(const e of[-1,1]){
  // Small swept bow planes, kept inside the 7.5 m overall beam envelope.
  B.at(0,6.8,0,0,()=>B.plate('metal',HULL,[[34.5,2.1],[29,2.9],[29.7,3.65],[33.6,3.5]],-.11,.11,{back:true,sides:true}),PI/2*e);
  // Broad stern planes. x-y outline rotated to the horizontal plane.
  B.at(0,3.2,0,0,()=>B.plate('metal',HULL,[[-43,1.15],[-37.2,1.5],[-38,3.7],[-42.4,3.65]],-.14,.14,{back:true,sides:true}),PI/2*e);
 }
 B.plate('metal',HULL,[[-44.8,5.2],[-41.8,4.8],[-42.4,.55],[-45.3,.55]],-.15,.15,{back:true,sides:true});
 // Three decorative museum screws. No engineering representation.
 for(const[z,y,x]of[[-1.85,2.25,-41.7],[1.85,2.25,-41.7],[0,1.9,-44]]){
  B.pipe('steel','#777d75',[[x+3,y,z],[x,y,z]],.15,B.far?6:12);disc(B,x,y,z,.3,'#c9c5ac');
  for(let k=0;k<6;k++)B.at(x,y,z,0,()=>{
   const t=k*TAU/6,p=[];for(let j=0;j<12;j++){const a=j*TAU/12,rad=.7+.49*Math.cos(a),tan=.23*Math.sin(a)+.16;const yy=Math.cos(t)*rad-Math.sin(t)*tan,zz=Math.sin(t)*rad+Math.cos(t)*tan;p.push([yy,zz])}
   B.at(0,0,0,PI/2,()=>B.plate('metal','#c4c7ad',p,-.045,.045,{back:true,sides:true}))
  });
 }
}
function museumStairs(B,x,side,open){
 const z=side*3.3,h=3.5,L=6.1,w=1.5;
 B.box('metal','#79796d',x,h-.12,z+side*1.05,2.4,.24,2.1,{r:.025});
 for(const dx of[-.95,.95])for(const dz of[.2,1.85])B.box('metal','#75766d',x+dx,h/2,z+side*dz,.1,h,.1,{r:.01});
 // Local stair rises towards the hull. Finish top platform and rails.
 B.at(x,h,z+side*2.1,side>0?0:PI,()=>{
  for(let i=0;i<20;i++)B.box('cement','#b5b2a2',0,-h+(i+.5)*h/20,(20-i-.5)*L/20,w,h/20,L/20+.015,{r:.018});
  for(const e of[-1,1]){const ps=[];for(let i=0;i<=20;i+=4){const y=-h+i*h/20,zz=(20-i)*L/20;B.pipe('metal','#d6d1bd',[[e*.8,y,zz],[e*.8,y+.92,zz]],.034,6);ps.push([e*.8,y+.92,zz])}B.pipe('metal','#d6d1bd',ps,.045,8);B.pipe('metal','#9a9e91',ps.map(p=>[p[0],p[1]-.45,p[2]]),.024,6)}
 });
 // Museum alteration: framed closed access hatch (no fabricated room behind it).
 B.at(x,h+.98,side*3.47,side>0?0:PI,()=>{
  B.box('metal','#a6a18b',0,0,-.12,1.25,2.1,.4,{r:.08});
  if(open){B.box('metal','#0b0f10',0,0,.085,1.05,1.88,.02,{r:0});B.at(-.56,0,.12,-1.75,()=>B.box('metal','#595f58',.53,0,0,1.05,1.88,.06,{r:.03}));return}
  B.box('metal','#595f58',0,0,.1,1.05,1.88,.07,{r:.07});
  if(!B.far){B.box('steel','#c0c2b5',.35,0,.19,.04,.28,.05);B.sign([['MUSEUM',1],['ACCESS',.8]],0,.56,.15,.68,.35,'#475b57','#e4e4cf',{border:false,dirt:false})}
 });
}
thing('INS Kursura submarine museum','Landmark parts',{
 museum:set.yes('Museum supports and stairs',true),flag:set.yes('Indian flag',true),pennants:set.yes('Ceremonial pennants',false),doorsOpen:set.yes('Entry doors open',false),weathering:set.num('Weathering',0,1,.1,.35),seed:set.int('Variation seed',1,99,7)
},(B,s,X)=>{
 const far=X.far;
 // Hull skin is continuous and closed, including ends and underside.
 surface(B,HULL,far?24:150,far?12:64,(u,v)=>hp(-45.65+91.3*u,TAU*v));
 for(const[x,e]of[[-45.65,-1],[45.65,1]]){const vs=[[x,profile(x)[0],0]],ix=[];for(let j=0;j<=32;j++){vs.push(hp(x,j*TAU/32));if(j)e>0?ix.push(0,j+1,j):ix.push(0,j,j+1)}B.raw('metal',HULL,vs,[e,0,0],ix)}
 // Silver sonar fairings seen in museum bow photographs.
 for(const e of[-1,1]){patch(B,40.9,45.64,0,e*1.15,SILVER,.065);patch(B,42.3,45.64,e*2.12,e*PI,'#97a7aa',.065)}
 // Narrow raised free-flooding deck with rounded ends.
 B.box('metal',TOP,-.5,8.55,0,72,.2,1.35,{r:.08});
 sail(B);fins(B);
 if(s.museum){for(const x of[-32,-20,-6,9,23,35])cradle(B,x);museumStairs(B,27,1,s.doorsOpen);museumStairs(B,-33,1,s.doorsOpen)}
 if(s.flag)B.at(9.5,13.42,0,0,()=>flag(B,0,0,4));
 if(!far){
  // Rows of dark recessed-looking flood slots follow the actual curved skin.
  for(const e of[-1,1]){
   for(let x=-41;x<40;x+=1.05){if(x>3&&x<18)continue;const t=e*.74;patch(B,x,x+.63,t-e*.025,t+e*.025,BLACK,.023);for(let j=1;j<4;j++)B.pipe('metal',EDGE,[hp(x+j*.15,t-e*.026,.03),hp(x+j*.15,t+e*.026,.03)],.012,4)}
   for(let x=-38;x<39;x+=2.1)patch(B,x,x+.42,e*1.87,e*1.93,BLACK,.02);
   // Weld seams lie against the hull, with subtle salt streaks beneath slots.
   for(let x=-40;x<43;x+=3.6){const pts=[];for(let j=0;j<=40;j++)pts.push(hp(x,e*(.12+j*(PI-.24)/40),.016));B.pipe('metal','#343e3e',pts,.011,4)}
   for(let k=0;k<95*s.weathering;k++){const x=B.rnd(-39,41),t=e*B.rnd(.8,1.3),len=B.rnd(.05,.22);patch(B,x,x+B.rnd(.015,.05),t,t+e*len,B.pick(['#3e433b','#3e3c31','#35433f']),.026)}
   // White draft ticks on the bow, aft end and under the sail.
   for(const x of[43.5,-43.5,8])for(let y=2;y<8;y+=.48){if(x===43.5&&(y<3.5||y>6.6))continue;const [cy,w,h]=profile(x),v=(y-cy)/h;if(Math.abs(v)>.95)continue;const t=e*Math.acos(v),p=hp(x,t,.04);B.at(...p,e>0?0:PI,()=>B.sign([[String(Math.round(y*10)),1]],0,0,0,.28,.18,HULL,'#e7e5cf',{border:false,dirt:false}));}
  }
  // Deck hatches, hinges, bollards, cable runs and lashing eyes.
  for(const x of[-32,-23,-13,23,34]){const yy=hp(x,0)[1]+.1;disc(B,x,yy,0,.53,EDGE,'y');B.box('metal',BLACK,x,yy+.09,0,.44,.025,.34,{r:.04});for(const dx of[-.36,.36])B.box('steel','#646e69',x+dx,yy+.12,0,.08,.08,.24)}
  for(const x of[-35,-29,-20,21,30,37])for(const z of[-.5,.5]){const y=hp(x,0)[1]+.1;B.cyl('metal',EDGE,x,y,z,.07,.35,.07,8);B.box('metal',EDGE,x,y+.35,z,.36,.08,.12,{r:.03})}
  for(const z of[-.7,.7])B.pipe('metal','#525d57',[[-30,8.79,z],[0,8.79,z],[20,8.79,z],[33,8.7,z]],.018,5);
  if(s.pennants){for(const end of[-38,39]){const path=[];const start=10;for(let i=0;i<=30;i++){const t=i/30,x=start+(end-start)*t,y=17.2+(9-17.2)*t-Math.sin(t*PI)*1.2;path.push([x,y,0]);if(i>1&&i<29&&i%2===0){const c=B.pick(['#b94b3e','#d8c995','#4c7274','#e8e3d1']);B.tri('cloth',c,[x,y,0],[x+.65,y-.18,0],[x+.25,y-.85,.1])}}B.pipe('metal','#646a61',path,.014,4)}}
  if(s.museum){for(const x of[-28,-10,12,31])for(const z of[-4.7,4.7]){B.box('metal','#5e655f',x,.16,z,.45,.32,.35);B.bulb(x,.34,z,.12,{light:false});if(z>0){const light=new T.SpotLight('#ffe6bd',0,22,PI/3,.65,2);light.position.set(x,.5,z);light.target.position.set(x,5,0);light.castShadow=false;X.add(light);X.add(light.target);X.night(on=>{light.intensity=on?800:0;light.visible=!!on})}}}
 }
 return{info:'INS Kursura • 91.3 m hull / 7.5 m beam • exterior reference study, no interior',plot:[94,s.museum?26:9],view:{az:30,el:14,zoom:1.05}};
});
