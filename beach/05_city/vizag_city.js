/* Vizag streets: a row of shops with name boards, and a painted (non-glass) office block.
   Built from the library's own parts: storeys, rooms, shutters, awnings, name boards, AC units, tanks, vehicles. */
import {house,common,set} from '../00_core/housekit.js';
import * as P from '../04_houses/house_parts.js';
import {PI,mix} from '../00_core/kitx.js';
import {plot,box,rowRooms} from './cityfill.js';
import {storeys} from './public.js';
const C='City places';
house('Shop row with name boards',C,common({floors:[1,3,2],width:[12,40,24],depth:[9,16,12],style:'traditional',colour:'yellow',awning:set.yes('Cloth shades',true),parked:set.yes('Scooters in front',true)}),(B,s)=>{const c=s.c,n=s.floors,W=s.width-1,F=3.3,z1=s.depth/2-3,z0=-s.depth/2+.6,zm=z0+(z1-z0)*.55,k=Math.max(3,Math.round(W/3.4)),u=W/k;
  /* open forecourt on the road side, no wall */box(B,'cement','#b9b2a6',-s.width/2,s.width/2,-.3,.04,-s.depth/2,s.depth/2,{r:0,no:'-y'});
  const top=storeys(B,s,{x0:-W/2,x1:W/2,z0,z1,n,F,bay:u,rooms:false,sideWin:false,parapet:'plain',band:c.trim,roofCol:c.accent,
    front:(f,i)=>f===0?{...P.shutter(i*u,{w:u-.5,h:2.5,awning:s.awning,open0:(i*7+s.seed)%5===0?.6:0}),y:0}:undefined,
    rear:(f,i)=>f===0&&i===0&&n>1?{...P.door(s,{type:'panel',w:1,lit:true}),y:0}:undefined});
  if(!B.far)for(let f=0;f<n;f++){const y=.45+f*F+.01,h=F-.13;
    /* back rooms with the stair at the same place on every floor, office fronts above the shops */
    rowRooms(B,s,{x0:-W/2,x1:W/2,z0,z1:zm,y,h,n:k-1,types:f?['office','study','store']:['store'],q:2,in1:.06,stairW:n>1?2.8:u,link:f?'f':undefined});
    if(f)rowRooms(B,s,{x0:-W/2,x1:W/2,z0:zm,z1,y,h,n:k,types:['office','study'],q:1,in0:.06,link:'b'})}
  /* name of the complex, things on the walls and roof */
  box(B,'plaster',c.wall2,-4.2,4.2,top,top+1.5,z1-.3,z1-.02,{r:.04,no:'-y'});B.sign([['శ్రీ వెంకటేశ్వర కాంప్లెక్స్',1.2],['SRI VENKATESWARA COMPLEX',.8]],0,top+.78,z1,7.6,1.2,'#8a1f2c','#ffe9b8');
  P.tank(B,{x:W*.3,y:top,z:z0+2,type:'plastic',size:1});P.tank(B,{x:-W*.3,y:top,z:z0+2,type:'plastic',size:.9});
  if(!B.far){for(let f=1;f<n;f++)for(let i=0;i<k;i+=3)P.ac(B,{x:-W/2+(i+.5)*u+1.05,y:.45+f*F+.4,z:z1,q:1});
    P.steps(B,{x:0,y:.45,z:z1,n:3,w:W-.4});if(s.parked)for(let i=0;i<Math.floor(W/4);i++)B.prop(['Scooty','Commuter bike','Electric scooter'][i%3],-W/2+2+i*4,.04,z1+2.1,(i%2?.15:-.1)+PI/2)}
  else box(B,'cement','#cfc6b6',-W/2,W/2,-.3,.45,z1,z1+.9,{no:'-y -z'});
  return{info:k+' shops, '+(n-1)+' floor(s) of offices above',plot:[s.width,s.depth],view:{az:22,el:12,zoom:1.1}}});

house('Office block',C,common({floors:[2,8,4],width:[18,42,27],depth:[18,33,24],style:'modern',colour:'white',fins:set.yes('Upright sun fins',true)}),(B,s)=>{const c=s.c,n=s.floors,W=s.width-5,F=3.3,z1=s.depth/2-7,z0=-s.depth/2+1.6,k=Math.max(3,Math.round(W/3.4)),u=W/k,mid=Math.floor(k/2),dx=-W/2+(mid+.5)*u;
  plot(B,s,{gate:{x:s.width*.2,w:5},type:'plain'});
  const top=storeys(B,s,{x0:-W/2,x1:W/2,z0,z1,n,F,types:['office'],back:['office','office','store'],parapet:'plain',band:c.accent,roofCol:c.trim,win:{type:'sliding',w:Math.min(2.2,u-.8),h:1.4,grill:'none',shade:'box'},
    front:(f,i)=>f===0&&i===mid?{...P.door(s,{type:'glass',w:1.9,lit:true}),y:0}:undefined});
  if(s.fins)for(let i=0;i<=k;i++)box(B,'plaster',c.wall2,-W/2+i*u-.11,-W/2+i*u+.11,.45,top+.55,z1,z1+.38,{r:.02,no:'-z'});
  /* entrance porch with steps and the building's name */
  box(B,'cement',c.accent,dx-2.6,dx+2.6,3.3,3.65,z1,z1+2.6,{r:.05,no:'-z'});for(const x of[-2.3,2.3])P.pillar(B,{x:dx+x,z:z1+2.3,y0:-.3,y1:3.3,size:.36,type:'square',col:c.trim});box(B,'cement','#cfc6b6',dx-2.6,dx+2.6,-.3,.45,z1,z1+2.6,{r:.03,no:'-z -y'});P.steps(B,{x:dx,y:.45,z:z1+2.6,n:3,w:3.8});
  B.sign([['విశాఖ బిజినెస్ సెంటర్',1.2],['VIZAG BUSINESS CENTRE',.8]],dx,4.1,z1+2.62,5,.8,'#17479e','#ffffff');box(B,'metal','#2a2c34',dx-2.55,dx+2.55,3.66,4.52,z1+2.45,z1+2.6,{r:.02});
  P.tank(B,{x:W*.28,y:top,z:z0+2,type:'cement',size:1.1});box(B,'plaster',c.wall2,-W/2+1,-W/2+4,top,top+2.2,z0+1,z0+4,{r:.03,no:'-y'});
  if(!B.far){for(let f=1;f<n;f++)for(let i=1;i<k;i+=2)P.ac(B,{x:-W/2+(i+.5)*u,y:.45+f*F+.1,z:z1,q:1});for(let i=0;i<3;i++)B.prop(['Hatchback car','Sedan','Compact SUV'][i],-W/2+2+i*3,.05,z1+4.6,-PI/2);for(let i=0;i<4;i++)B.prop('Commuter bike',W/2-.8-i*.9,.05,z1+4.6,PI/2,{variant:i%2});B.prop('Park bench',dx+4.4,.04,z1+1,0);for(const e of[-1,1])B.prop('Pot - cement planter',dx+e*3,.04,z1+2.4,0);for(let i=0;i<3;i++)B.prop('Ashoka tree',s.width/2-1.3,.04,z0+2+i*5,i,{scale:.9})}
  return{info:n+' floors of offices, stair from the ground to the top',plot:[s.width,s.depth],view:{az:24,el:12,zoom:1.15}}});
