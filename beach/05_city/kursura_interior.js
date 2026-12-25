/* INS KURSURA interior - seven compartments, each built on its own so only the ones the camera can see are loaded.
   Metres, bow +X, same frame as LM-011. Compartment 1 = forward torpedo room ... 7 = aft torpedo room.
   Order follows the Foxtrot (Project 641) layout. Fittings are a visual reconstruction, not a survey. */
import {T,set,Builder} from '../00_core/housekit.js';
import {thing} from '../00_core/kitx.js';
import {profile} from './kursura.js';
const PI=Math.PI,TAU=PI*2;
export const DECK=3.5,AXIS=4.4,HATCH={y:4.62,r:.76};
export const ROOMS=[
 {n:1,name:'Forward torpedo room',x0:28,x1:40},{n:2,name:'Officers and wardroom',x0:17,x1:28},{n:3,name:'Control room',x0:6,x1:17},
 {n:4,name:'Crew quarters and galley',x0:-5,x1:6},{n:5,name:'Diesel engine room',x0:-17,x1:-5},{n:6,name:'Electric motor room',x0:-28,x1:-17},{n:7,name:'Aft torpedo room',x0:-37,x1:-28}];
export const radius=x=>Math.min(2.32,profile(x)[1]-.14);
/* half width of the pressure hull at height y */
export const half=(x,y)=>Math.sqrt(Math.max(0,radius(x)**2-(y-AXIS)**2));
const CREAM='#d9d6c2',GREEN='#a9b9a2',GREY='#7d8884',DARK='#323a3b',STEEL='#b9c0c2',BRASS='#b8914a',RED='#a63a2e',BLUE='#3d5f82',WOOD='#8a5a36',BLACK='#151a1b';
/* ---------- small parts ---------- */
const ringPts=(x,y,z,r,axis,n=20)=>Array.from({length:n+1},(_,i)=>{const a=i*TAU/n,c=Math.cos(a)*r,s=Math.sin(a)*r;return axis==='x'?[x,y+c,z+s]:axis==='y'?[x+c,y,z+s]:[x+c,y+s,z]});
const ring=(B,k,col,x,y,z,r,t,axis,n)=>B.pipe(k,col,ringPts(x,y,z,r,axis,n),t,6);
/* cylinder lying along x, y or z, centred */
function rod(B,k,col,x,y,z,r,len,axis='x',n=16){const f=()=>B.cyl(k,col,0,-len/2,0,r,len,r,n,{bottom:true});B.at(x,y,z,0,()=>axis==='y'?f():axis==='x'?B.at(0,0,0,0,f,0,-PI/2):B.at(0,0,0,0,f,PI/2,0))}
function wheel(B,x,y,z,r,axis,col=RED){ring(B,'metal',col,x,y,z,r,r*.13,axis,16);for(let i=0;i<3;i++){const a=i*PI/3,c=Math.cos(a)*r,s=Math.sin(a)*r;const p=q=>axis==='x'?[x,y+q*c,z+q*s]:axis==='y'?[x+q*c,y,z+q*s]:[x+q*c,y+q*s,z];B.pipe('metal',col,[p(-1),p(1)],r*.07,5)}rod(B,'steel',STEEL,x,y,z,r*.17,r*.35,axis,10)}
/* dial facing +z of the current frame */
function gauge(B,x,y,z,r=.085){rod(B,'metal',BRASS,x,y,z,r,.05,'z',18);rod(B,'plastic','#f1eedc',x,y,z+.027,r*.78,.006,'z',18);const a=B.rnd(-2.2,2.2);B.pipe('metal',BLACK,[[x,y,z+.034],[x+Math.sin(a)*r*.62,y+Math.cos(a)*r*.62,z+.034]],.006,4)}
function panel(B,w,h,col=GREY){B.box('metal',col,0,0,0,w,h,.14,{r:.025});const nx=Math.max(2,Math.floor(w/.26)),ny=Math.max(2,Math.floor(h/.3));
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=-w/2+(i+.5)*w/nx,y=-h/2+(j+.5)*h/ny,q=B.rnd();
  if(q<.55)gauge(B,x,y,.09,Math.min(.09,w/nx*.36));else if(q<.8){for(const d of[-.05,.05]){rod(B,'steel',STEEL,x+d,y,.1,.016,.07,'z',8);B.box('plastic',B.pick([RED,BLACK,BLACK]),x+d,y+.02,.145,.028,.05,.028,{r:.008})}}
  else{B.box('plastic',BLACK,x,y,.075,.16,.09,.015,{r:.008});for(let k=-1;k<2;k++)B.bulb(x+k*.045,y,.088,.012,{light:false,col:B.pick(['#ff5a3c','#7dff8a','#ffd35a'])})}}}
/* fixture against the hull: side +1 port(+z) / -1 */
const onSide=(B,x,y,side,f,inset=.16)=>B.at(x,y,side*(half(x,y)-inset),side>0?PI:0,f);
function torpedo(B,x0,x1,y,z){const L=x1-x0,r=.265;rod(B,'metal','#46564a',(x0+x1)/2-.2,y,z,r,L-.5,'x',22);B.at(x1-.45,y,z,0,()=>B.lathe('steel','#c9ced0',0,0,0,[[r,0],[r*.93,.14],[r*.72,.3],[r*.4,.41],[.01,.46]],22),0,-PI/2);
 for(const d of[.7,L*.45,L-.9])ring(B,'metal',BRASS,x0+d,y,z,r+.006,.012,'x',22);ring(B,'metal',RED,x1-.75,y,z,r+.004,.022,'x',22);
 for(let i=0;i<4;i++)B.at(x0+.05,y,z,0,()=>B.box('metal','#8b908a',.15,.18,0,.3,.22,.025,{r:.008}),i*PI/2+PI/4);rod(B,'steel',STEEL,x0+.02,y,z,.09,.18,'x',10)}
function bunk(B,x,y,side,len=1.9,d=.68){const z=side*(half(x,y)-d/2-.1);B.box('metal',GREY,x,y,z,len,.05,d,{r:.015});B.box('cloth',B.pick(['#3f5874','#46617d','#5a6b52']),x,y+.085,z,len-.08,.12,d-.06,{r:.05});B.box('cloth','#e6e3d6',x-len/2+.28,y+.18,z,.36,.09,d-.16,{r:.045});
 B.pipe('steel',STEEL,[[x-len/2+.5,y+.08,z-side*d/2],[x-len/2+.5,y+.24,z-side*d/2],[x+len/2-.1,y+.24,z-side*d/2],[x+len/2-.1,y+.08,z-side*d/2]],.016,6);
 for(const e of[-1,1])B.pipe('steel',STEEL,[[x+e*(len/2-.08),y+.02,z-side*(d/2-.02)],[x+e*(len/2-.08),y+.55,z+side*(d/2-.12)]],.01,4)}
/* ---------- the pressure hull of one compartment ---------- */
function hull(B,R){const{x0,x1,n}=R,nu=Math.ceil((x1-x0)*2),nv=40;
 const th=x=>Math.acos((DECK-AXIS)/radius(x)),p=(x,f)=>{const r=radius(x),a=-th(x)+2*th(x)*f;return[x,AXIS+r*Math.cos(a),r*Math.sin(a)]};
 const vs=[],ns=[],ix=[],uv=[];for(let i=0;i<=nu;i++){const x=x0+(x1-x0)*i/nu;for(let j=0;j<=nv;j++){const q=p(x,j/nv);vs.push(q);ns.push([0,AXIS-q[1],-q[2]]);uv.push([x,j/nv*9]);if(i<nu&&j<nv){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,a+1,b,b+1)}}}
 B.raw('plaster',n===3||n===5||n===6?GREEN:CREAM,vs,ns,ix,uv);
 for(let x=x0+.45;x<x1-.3;x+=.75){const pts=Array.from({length:25},(_,j)=>{const q=p(x,j/24);return[x,AXIS+(q[1]-AXIS)*.975,q[2]*.975]});const d=DOORS[n];if(d!=null&&Math.abs(x-d)<.75){for(const part of[pts.filter(q=>q[2]<=0),pts.filter(q=>q[2]>0&&q[1]>DECK+2.15)])if(part.length>1)B.pipe('metal','#bfbcaa',part,.035,4)}else B.pipe('metal','#bfbcaa',pts,.035,4)}
 /* deck plates, walkway and grating strips */
 for(let x=x0;x<x1-1e-6;x+=1){const a=x,b=Math.min(x1,x+1),wa=half(a,DECK),wb=half(b,DECK);B.quad('metal','#6c4a3c',[a,DECK,wa],[b,DECK,wb],[b,DECK,-wb],[a,DECK,-wa]);
  B.box('metal','#59605e',(a+b)/2,DECK+.008,0,b-a-.03,.016,.92,{r:0});for(let k=.08;k<b-a-.05;k+=.14)B.box('steel','#8d9594',a+k,DECK+.021,0,.035,.012,.84,{r:0})}
 /* pipe and cable runs overhead */
 const len=x1-x0-.3,xc=(x0+x1)/2;
 for(const[t,r,col]of[[.20,.055,'#6f8f6a'],[.33,.035,BLUE],[.44,.03,RED],[.58,.07,'#c9c6b4'],[1.04,.04,BLACK],[1.11,.025,BLACK]])for(const s of[-1,1]){if(B.rnd()<.12)continue;
  const at=x=>{const q=radius(x)-r-.11;return[x,AXIS+q*Math.cos(t),s*q*Math.sin(t)]},pts=[];for(let x=x0+.15;x<x1-.15;x+=1.5)pts.push(at(x));pts.push(at(x1-.15));const dx=DOORS[n];if(dx!=null&&s>0&&t>.9){for(const[a,b]of[[x0+.15,dx-.85],[dx+.85,x1-.15]])if(b-a>.3){const q=[];for(let x=a;x<b;x+=1.5)q.push(at(x));q.push(at(b));B.pipe('metal',col,q,r,8)}}else B.pipe('metal',col,pts,r,8);
  for(let x=x0+.9;x<x1-.4;x+=1.9){if(dx!=null&&s>0&&t>.9&&Math.abs(x-dx)<.9)continue;const q=at(x);ring(B,'steel',STEEL,x,q[1],q[2],r+.008,.012,'x',10);if(B.rnd()<.22&&t>.25&&t<.7)wheel(B,x+.3,q[1]-r-.11,q[2],.09,'y',B.pick([RED,RED,BLUE,BRASS]))}}
 /* lamps in wire cages */
 for(let x=x0+1.2;x<x1-.5;x+=2.4){const y=AXIS+radius(x)-.17;rod(B,'metal',GREY,x,y+.06,0,.13,.06,'y',12);B.bulb(x,y-.03,0,.075,{light:false});for(const s of[0,1])B.pipe('steel',GREY,[[x-(s?0:.11),y+.03,-(s?.11:0)],[x,y-.14,0],[x+(s?0:.11),y+.03,(s?.11:0)]],.008,4)}
 /* small boxes, extinguishers, valves along the walls */
 for(let x=x0+.8;x<x1-.8;x+=1.3)for(const s of[-1,1]){if(s>0&&DOORS[n]!=null&&Math.abs(x-DOORS[n])<1.1)continue;const y=DECK+B.rnd(1.55,2.0);onSide(B,x,y,s,()=>{const q=B.rnd();if(q<.4){B.box('metal',B.pick([GREY,GREEN,DARK]),0,0,0,.34,.24,.11,{r:.03});for(let k=-1;k<2;k++)rod(B,'metal',BLACK,k*.09,-.17,0,.018,.1,'y',6)}else if(q<.6)gauge(B,0,0,.02,.1);else if(q<.72){rod(B,'metal',RED,0,0,.02,.085,.42,'y',12);rod(B,'metal',BLACK,0,.25,.02,.03,.08,'y',8)}},.12)}
}
/* watertight bulkhead at x, facing into the room (dir +1 = room is on the +x side) */
function bulkhead(B,x,dir,open){const r=radius(x),t=Math.acos((DECK-AXIS)/r),pts=[];for(let i=0;i<=36;i++){const a=-t+2*t*i/36;pts.push([r*Math.sin(a),AXIS+r*Math.cos(a)])}
 const hole=Array.from({length:32},(_,i)=>[Math.cos(i*TAU/32)*HATCH.r,HATCH.y+Math.sin(i*TAU/32)*HATCH.r]);
 B.at(x+dir*.09,0,0,PI/2,()=>B.plate('metal','#b9b8a6',pts,-.025,.025,{back:true,sides:false,holes:open?[hole]:[]}));
 const f=x+dir*.13;
 if(open){const vs=[],ns=[],ix=[];for(let i=0;i<=32;i++){const a=i*TAU/32,c=Math.cos(a),s=Math.sin(a);for(const d of[0,.12]){vs.push([x+dir*d,HATCH.y+s*HATCH.r,c*HATCH.r]);ns.push([0,-s,-c])}if(i<32){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2,k,k+2,k+1,k+1,k+2,k+3)}}B.raw('metal',GREY,vs,ns,ix);
  ring(B,'metal',GREY,f,HATCH.y,0,HATCH.r+.035,.05,'x',32);for(let i=0;i<12;i++){const a=i*TAU/12;rod(B,'steel',STEEL,f,HATCH.y+Math.sin(a)*(HATCH.r+.12),Math.cos(a)*(HATCH.r+.12),.022,.07,'x',8)}
  /* the door swung back flat against the bulkhead */
  const z=-HATCH.r*2-.02,px=x+dir*.21;if(radius(x)>1.9){rod(B,'metal','#8f9690',px,HATCH.y,z*.93,HATCH.r*.86,.09,'x',30);ring(B,'metal',DARK,px+dir*.05,HATCH.y,z*.93,HATCH.r*.62,.03,'x',24);wheel(B,px+dir*.11,HATCH.y,z*.93,.22,'x',RED)}
  B.pipe('steel',STEEL,[[f,HATCH.y+1.02,-.35],[f+dir*.08,HATCH.y+1.02,-.35],[f+dir*.08,HATCH.y+1.02,.35],[f,HATCH.y+1.02,.35]],.022,6)}
 /* fittings beside the hatch */
 B.at(f,DECK+1.35,Math.min(1.35,r-.6),dir*PI/2,()=>panel(B,.55,.8));
 B.at(f,HATCH.y+1.35,0,dir*PI/2,()=>B.sign([[B.roomName.toUpperCase(),1]],0,0,0,1.35,.24,'#233c57','#eee8d4',{dirt:false}));
}
function tubes(B,x,dir,cols,rows){for(const z of cols)for(const y of rows){const f=x+dir*.14;rod(B,'metal','#8f9690',f,y,z,.34,.18,'x',26);ring(B,'metal',BRASS,f+dir*.1,y,z,.29,.028,'x',26);rod(B,'metal',GREY,f+dir*.1,y,z,.24,.08,'x',22);wheel(B,f+dir*.19,y,z,.11,'x',BRASS);
  for(let i=0;i<8;i++){const a=i*TAU/8+.39;rod(B,'steel',STEEL,f+dir*.1,y+Math.sin(a)*.33,z+Math.cos(a)*.33,.022,.07,'x',7)}B.box('plastic',RED,f+dir*.12,y-.36,z,.02,.07,.16,{r:.008})}
 for(const s of[-1,1])B.at(x+dir*.16,DECK+2.15,s*.95,dir*PI/2,()=>panel(B,.5,.45))}
/* ---------- contents ---------- */
const FILL={
 1(B){tubes(B,40,-1,[-.42,.42],[3.98,4.72,5.46]);for(const s of[-1,1]){const z=s*1.42;for(const y of[3.95,4.62]){torpedo(B,29.6,36.6,y,z)}
   for(let x=30.2;x<36.5;x+=1.55)for(const y of[3.95,4.62]){B.box('metal',DARK,x,y-.3,z,.12,.07,.66,{r:.015});B.box('metal',DARK,x,y-.45,z+s*.33,.1,.34,.08,{r:.015})}
   bunk(B,32,5.35,s,1.85,.6);bunk(B,34.3,5.35,s,1.85,.6)}
  B.box('steel',STEEL,34,AXIS+1.88,.62,8,.1,.12,{r:.02});rod(B,'metal','#c79a2c',33,AXIS+1.72,.62,.11,.3,'y',12);B.pipe('steel',DARK,[[33,AXIS+1.57,.62],[33,AXIS+1.3,.62]],.012,5);ring(B,'steel',DARK,33,AXIS+1.25,.62,.05,.014,'z',12)},
 2(B){/* cabins to starboard, wardroom to port */for(const x of[18.3,20.8,23.3]){const z=-.78;B.box('wood',WOOD,x-.62,4.55,z,.78,2.1,.07,{r:.02});B.box('wood',WOOD,x+.82,4.55,z,.34,2.1,.07,{r:.02});B.box('wood','#9a6a42',x+.13,5.72,z,2.5,.24,.08,{r:.02});
    B.box('cloth','#4d6a58',x-.02,4.52,z-.04,.46,2.06,.05,{r:.02});for(let k=-2;k<3;k++)rod(B,'cloth','#557560',x-.02+k*.1,4.52,z,.032,2.06,'y',7);B.box('wood','#754a2c',x+1.3,4.6,(z-half(x,4.6))/2,.07,2.2,z+half(x,4.6)-.08,{r:.02});bunk(B,x+.1,4.05,-1,1.8,.62);B.sign([[x<19?'CAPTAIN':x<22?'EXEC OFFICER':'CHIEF ENGINEER',1]],x+.82,5.3,z+.045,.3,.09,'#2a2016','#e8cf92',{border:false,dirt:false})}
  const tz=1.28;B.box('wood','#8d5c38',21.5,4.27,tz,2.4,.07,.78,{r:.025});rod(B,'steel',STEEL,21.5,3.88,tz,.05,.75,'y',10);for(const s of[-1,1]){B.box('cloth','#7a2f2a',21.5,3.96,tz+s*.6,2.3,.14,.36,{r:.06});B.box('wood',WOOD,21.5,3.72,tz+s*.6,2.3,.34,.34,{r:.02})}
  for(let k=0;k<5;k++){const x=20.6+k*.45,z=tz+(k%2?-.18:.18);rod(B,'plastic','#eeeae0',x,4.315,z,.11,.012,'y',18);rod(B,'steel',STEEL,x+.14,4.36,z,.033,.11,'y',10)}
  onSide(B,24.6,5.0,1,()=>panel(B,1.3,.85,'#8a6a48'),.3);onSide(B,19,5.0,1,()=>{B.box('wood',WOOD,0,0,0,.9,.7,.22,{r:.03});for(let k=0;k<9;k++)B.box('cloth',B.pick(['#7b3a32','#38536f','#5c6b45','#b09a62']),-.34+k*.085,.02,.12,.07,B.rnd(.3,.44),.06,{r:.008})},.3)},
 3(B){for(const[x,z]of[[12.4,.12],[10.6,-.12]]){rod(B,'steel',STEEL,x,(DECK+AXIS+2.3)/2,z,.13,AXIS+2.3-DECK,'y',20);rod(B,'metal',DARK,x,4.95,z,.2,.34,'y',18);B.box('metal',BLACK,x-.24,4.98,z,.16,.14,.14,{r:.04});for(const s of[-1,1]){rod(B,'steel',STEEL,x,4.86,z+s*.27,.028,.22,'z',10);rod(B,'plastic',BLACK,x,4.86,z+s*.39,.038,.12,'z',10)}ring(B,'metal',BRASS,x,DECK+.05,z,.2,.04,'y',24)}
  /* ladder to the conning tower */for(const z of[-.22,.22])B.pipe('steel',STEEL,[[14.4,DECK,z+.55],[13.8,AXIS+2.1,z+.55]],.03,8);for(let y=.3;y<3;y+=.3){const x=14.4-.6*y/3.0;B.pipe('steel',STEEL,[[x,DECK+y,.33],[x,DECK+y,.77]],.018,6)}ring(B,'metal',GREY,13.8,AXIS+2.12,.55,.42,.06,'y',26);
  /* depth and rudder controls, port side */for(const x of[13.6,15.1]){onSide(B,x,4.95,1,()=>panel(B,1.2,.9),.34);const z=half(x,4.2)-.72;wheel(B,x,4.3,z,.3,'z',BRASS);B.box('metal',DARK,x,3.95,z+.14,.16,.9,.16,{r:.04});rod(B,'cloth',BLACK,x,3.98,z-.55,.18,.1,'y',18);rod(B,'steel',STEEL,x,3.73,z-.55,.03,.45,'y',8)}
  onSide(B,8.0,4.95,1,()=>panel(B,1.8,1.1),.34);onSide(B,10.1,4.7,1,()=>{panel(B,1.0,1.4,DARK);rod(B,'metal',BLACK,0,.95,.05,.27,.1,'z',26);rod(B,'bulb','#3dbb68',0,.95,.11,.22,.008,'z',26);ring(B,'metal','#164a2c',0,.95,.12,.13,.006,'z',22);B.pipe('metal','#d8ffe0',[[0,.95,.122],[.16,1.08,.122]],.006,4)},.36);
  /* high pressure air manifold, starboard */onSide(B,11.8,4.75,-1,()=>{B.box('metal',GREEN,0,0,0,3.2,1.25,.12,{r:.03});for(let i=0;i<8;i++)for(let j=0;j<3;j++){const x=-1.4+i*.4,y=-.4+j*.38;wheel(B,x,y,.17,.105,'z',j===2?BLUE:RED);rod(B,'steel',STEEL,x,y,.09,.028,.12,'z',8)}for(const y of[-.21,.17,.55])rod(B,'metal','#c9c6b4',0,y,.1,.035,3.1,'x',10);for(let i=0;i<7;i++)gauge(B,-1.2+i*.4,.82,.1,.11)},.34);
  /* chart table */const z=-(half(8.2,4.3)-.62);B.box('wood',WOOD,8.2,4.33,z,1.7,.09,.95,{r:.025});B.box('plastic','#e9e6d2',8.2,4.385,z,1.45,.008,.74,{r:0});for(let k=0;k<5;k++)B.pipe('plastic','#4b6c8a',[[7.55+k*.2,4.392,z-.3],[7.75+k*.24,4.392,z+B.rnd(-.1,.3)]],.004,3);B.box('metal',DARK,8.2,3.9,z,1.5,.8,.75,{r:.04});onSide(B,15.6,4.9,-1,()=>panel(B,1.4,1.0),.34)},
 4(B){for(const x of[-3.6,-1.5,.6])for(const y of[3.85,4.6,5.35])bunk(B,x,y,1,1.9,.68);for(const x of[-3.6,-1.5])for(const y of[3.85,4.6,5.35])bunk(B,x,y,-1,1.9,.68);
  /* galley */const z=-(half(2.9,4)-.52);B.box('steel',STEEL,2.9,3.95,z,2.4,.9,.72,{r:.035});for(let k=-1;k<2;k++){B.box('metal',GREY,2.9+k*.76,3.92,z+.37,.68,.74,.03,{r:.02});rod(B,'steel',DARK,2.9+k*.76,4.2,z+.41,.016,.22,'x',8)}
  for(const x of[2.2,2.8]){ring(B,'metal',BLACK,x,4.42,z,.17,.018,'y',20);rod(B,'steel',STEEL,x,4.55,z,.16,.24,'y',22);rod(B,'steel',STEEL,x,4.69,z,.17,.025,'y',22);rod(B,'plastic',BLACK,x,4.73,z,.035,.05,'y',8)}B.box('metal',DARK,3.65,4.41,z,.55,.02,.45,{r:.01});B.pipe('steel',STEEL,[[3.65,4.42,z-.25],[3.65,4.72,z-.25],[3.65,4.72,z-.05],[3.65,4.66,z-.05]],.022,8);
  onSide(B,2.9,5.35,-1,()=>{B.box('steel',STEEL,0,0,0,2.2,.05,.35,{r:.01});for(let k=0;k<7;k++)rod(B,'metal',B.pick([STEEL,'#d8d2bc','#7c3b30']),-.9+k*.3,.16,0,.1,.26,'y',14)},.3);
  B.box('wood','#8d5c38',3.2,4.25,1.3,1.8,.07,.66,{r:.025});rod(B,'steel',STEEL,3.2,3.87,1.3,.045,.74,'y',10);for(const s of[-1,1])B.box('cloth',BLUE,3.2,3.92,1.3+s*.52,1.7,.14,.3,{r:.06})},
 5(B){for(const s of[-1,1]){const z=s*1.28;B.box('metal','#596a62',-11,3.93,z,8.6,.86,.86,{r:.12});B.box('metal','#6d7f75',-11,4.55,z,8.2,.4,.66,{r:.1});
   for(let i=0;i<8;i++){const x=-14.6+i*1.03;rod(B,'metal','#7f9186',x,4.9,z,.24,.34,'y',18);rod(B,'metal',DARK,x,5.1,z,.19,.09,'y',18);for(let k=0;k<4;k++)rod(B,'steel',STEEL,x+Math.cos(k*PI/2+.8)*.19,5.17,z+Math.sin(k*PI/2+.8)*.19,.022,.07,'y',7);
     B.pipe('metal',BRASS,[[x,5.2,z],[x+.1,5.42,z],[x+.3,5.45,z+s*.18]],.02,6);B.box('metal','#465650',x,3.95,z-s*.45,.62,.55,.04,{r:.03});for(const dx of[-.25,.25])for(const dy of[-.21,.21])rod(B,'steel',STEEL,x+dx,3.95+dy,z-s*.48,.02,.03,'z',7)}
   rod(B,'metal','#8a6b55',-11,5.48,z+s*.22,.14,8.4,'x',18);for(const e of[-15.22,-6.78]){rod(B,'metal',DARK,e,5.48,z+s*.22,.19,.07,'x',20);for(let i=0;i<6;i++)rod(B,'steel',STEEL,e+Math.sign(e+11)*.05,5.48+Math.sin(i*PI/3)*.14,z+s*.22+Math.cos(i*PI/3)*.14,.02,.04,'x',7)}for(let x=-14.8;x<-6.8;x+=1.03)ring(B,'metal',DARK,x,5.48,z+s*.22,.15,.018,'x',16);wheel(B,-6.45,4.4,z,.27,'x',RED);
   B.pipe('steel',STEEL,[[-15.3,4.5,s*.62],[-6.7,4.5,s*.62]],.025,8);for(let x=-15.3;x<=-6.6;x+=1.72)B.pipe('steel',STEEL,[[x,DECK,s*.62],[x,4.5,s*.62]],.022,6)}
  for(const x of[-15.8,-6.2])for(const s of[-1,1])onSide(B,x,5.0,s,()=>panel(B,.9,.9),.3)},
 6(B){for(const s of[-1,1]){const z=s*1.25;for(const x of[-25,-20.8]){rod(B,'metal','#667a78',x,4.05,z,.62,2.6,'x',30);for(const d of[-1.3,-.65,0,.65,1.3])ring(B,'metal',DARK,x+d,4.05,z,.64,.035,'x',30);rod(B,'metal',GREY,x-1.45,4.05,z,.38,.3,'x',24);B.box('metal',DARK,x,3.62,z,2.3,.24,1.0,{r:.05});for(const e of[-1,1]){const f=x+e*(e<0?1.62:1.32),R0=e<0?.38:.62;ring(B,'metal',GREY,f,4.05,z,R0*.82,.04,'x',28);rod(B,'metal','#8a9a94',f,4.05,z,R0*.45,.1,'x',20);rod(B,'steel',STEEL,f+e*.06,4.05,z,R0*.16,.12,'x',14);for(let i=0;i<8;i++){const q=i*TAU/8;rod(B,'steel',STEEL,f+e*.02,4.05+Math.sin(q)*R0*.64,z+Math.cos(q)*R0*.64,.028,.07,'x',8)}}B.box('metal','#8a9a94',x,4.72,z,.7,.2,.5,{r:.05});B.sign([['ELECTRIC MOTOR',1],['DANGER 440 V',.7]],x,4.3,z-s*.64,.5,.2,'#e2c54a','#1b1b1b',{dirt:false})}
    onSide(B,-22.9,5.0,s,()=>{panel(B,1.7,1.3,DARK);for(let k=-2;k<3;k++){B.box('metal',BLACK,k*.28,-.75,.02,.09,.24,.08,{r:.02});B.pipe('steel',STEEL,[[k*.28,-.75,.06],[k*.28,-.6,.24]],.016,6);rod(B,'plastic',RED,k*.28,-.585,.255,.03,.09,'x',8)}},.36);onSide(B,-18.3,4.9,s,()=>panel(B,.9,1.1),.3);onSide(B,-27,4.9,s,()=>panel(B,.8,1.0),.3)}},
 7(B){tubes(B,-37,1,[-.46,.46],[4.18,5.02]);for(const s of[-1,1]){bunk(B,-30.2,4.35,s,1.8,.6);bunk(B,-30.2,5.1,s,1.8,.6);torpedo(B,-36,-30.6,3.9,s*1.38);for(const x of[-35.2,-33.6,-31.8])B.box('metal',DARK,x,3.6,s*1.38,.14,.1,.66,{r:.015})}}
};
/* daylight doorway where the museum stairs come in (compartments 2 and 7) */
const DOORS={2:27,7:-33};
function doorway(B,x){const y=DECK+1.0,z=half(x,DECK+2.05)-.06;B.box('metal','#a6a18b',x-.66,y,z+.12,.14,2.1,.42,{r:.03});B.box('metal','#a6a18b',x+.66,y,z+.12,.14,2.1,.42,{r:.03});B.box('metal','#a6a18b',x,y+1.06,z+.12,1.46,.14,.42,{r:.03});
 /* short passage out through the hull to the stair landing, so there is no see-through while stepping in */
 const L=3.85-z,cz=z+L/2;for(const e of[-1,1])B.box('metal','#8d897a',x+e*.66,y,cz,.12,2.1,L,{r:.02});B.box('metal','#8d897a',x,y+1.05,cz,1.44,.12,L,{r:.02});B.box('metal','#59605e',x,DECK-.02,cz,1.44,.08,L,{r:.02});
 B.box('steel',STEEL,x,DECK+.04,z+.05,1.2,.08,.4,{r:.02});B.sign([['WAY IN / OUT',1]],x,y+1.28,z-.12,.8,.2,'#2f6b3f','#ffffff',{dirt:false})}
export function doorPoints(){return Object.entries(DOORS).map(([n,x])=>({room:+n,x,y:DECK+.98,z:half(x,DECK+2.05)+.1,w:1.18,h:1.95}))}
export function drawRoom(B,n){const R=ROOMS[n-1];B.leafMode=true;B.roomName=R.name;hull(B,R);
 bulkhead(B,R.x0,1,n<7);bulkhead(B,R.x1,-1,n>1);FILL[n](B);if(DOORS[n]!=null)doorway(B,DOORS[n])}
thing('INS Kursura interior','Landmark parts',{compartment:set.int('Compartment (1 bow - 7 stern)',1,7,3),seed:set.int('Variation seed',1,99,7)},(B,s,X)=>{
 const R=ROOMS[s.compartment-1];drawRoom(B,s.compartment);
 for(const d of doorPoints())if(d.room===s.compartment){const m=new T.Mesh(new T.PlaneGeometry(d.w,d.h),new T.MeshBasicMaterial({color:'#cfe4f2',toneMapped:false}));m.position.set(d.x,d.y,d.z-.05);m.rotation.y=PI;X.add(m);X.night(on=>m.material.color.set(on?'#141d38':'#cfe4f2'))}
 return{info:'INS Kursura interior • '+R.name,plot:[R.x1-R.x0,5],view:{az:90,el:5,zoom:1}}});
