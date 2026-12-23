/* OLD CITY GATEWAY. Piece made only from the house kit's own functions (wall, arch, arcade, parapet, lathe). */
import {T,reseed,rnd} from '../00_core/ricks_style_kit.js';
import {HR,house,common,set} from '../00_core/housekit.js';
import {arcade,parapet} from '../04_houses/house_parts.js';
const PI=Math.PI;
/* gateway standing over a two-lane road; the road runs through the arch */
house('Old city gateway','Landmark parts',common({width:[13.5,18,15],depth:[13.5,18,15],style:'islamic',colour:'cream',towers:set.num('Tower height, m',18,30,1,24)}),(B,s)=>{
  const c=s.c,W=s.width/2-1.2,D=s.depth/2-1.2,P=[[-W,D],[W,D],[W,-D],[-W,-D]],y1=9.6,y2=y1+3.4;
  const big=w=>[{s:w,y:0,w:8,h:8.2,arch:'pointed',rev:1}],band=(y,h=.32,e=.22,k=c.trim)=>B.box('cement',k,0,y,0,W*2+e*2,h,D*2+e*2);
  B.shell('plaster',c.wall,P,-.35,y1,[big(W),big(D),big(W),big(D)].map(a=>a.map(q=>({...q,y:.35}))),{cr:0,wall:{back:true,t:1}});
  B.box('plaster',c.trim,0,y1-.3,0,W*2-.1,.5,D*2-.1);band(y1);band(y1+.35,.18,.4,c.wall2);
  for(const[x,z,ry,w]of[[0,D,0,W],[W,0,PI/2,D],[0,-D,PI,W],[-W,0,-PI/2,D]]){
    B.at(x,0,z,ry,()=>{/* raised frame round the big arch */for(const k of[-1,1])B.box('cement',c.trim,k*4.55,4.6,.05,.4,9.2,.16,{no:'-y -z'});B.box('cement',c.trim,0,9.0,.05,9.5,.34,.16,{no:'-z'})});
    arcade(B,{x:x*.94,y:y1+.45,z:z*.94,ry,w:w*2-2,h:2.8,n:7,arch:'cusped',col:c.wall})}
  B.box('plaster','#7d6f68',0,y1+1.8,0,W*2-2.4,2.7,D*2-2.4);band(y2+.05,.3,.3);parapet(B,{y:y2+.2,pts:P,type:'arcade',h:1.1});
  const H=s.towers;for(const i of[-1,1])for(const j of[-1,1]){const x=i*W,z=j*D,r=1.15,ring=(y,e)=>[[r,y-.25],[r+e,y],[r+e,y+.18],[r,y+.3]];
    B.lathe('plaster',c.wall,x,0,z,[[r+.35,-.35],[r+.35,.9],[r+.1,1.2],[r,1.5],...ring(5,.2),...ring(y1,.32),...ring(y2,.55),[r*.86,y2+.5],...[.45,.75].flatMap(k=>ring(y2+(H-y2-4)*k,.45).map(([a,b])=>[a*.86,b])),[r*.8,H-3.4]],24);
    B.lathe('cement',c.trim,x,H-3.4,z,[[r*.8,0],[r*1.35,.1],[r*1.35,.3],[r*.75,.42],[r*.75,.9]],24);
    B.lathe('plaster',c.wall2,x,H-2.5,z,[[r*.75,0],[r*1.02,.35],[r*1.08,.8],[r*.86,1.4],[r*.4,1.95],[.07,2.3]],24);B.lathe('metal','#e2a93a',x,H-.25,z,[[.05,0],[.16,.2],[.05,.4],[.11,.6],[.01,1.1]],10)}
  for(const x of[-2.4,2.4])B.bulb(x,8.6,0,.14);return{info:'Gateway over the road',plot:[s.width,s.depth]}});
