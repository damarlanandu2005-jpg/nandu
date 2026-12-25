/* Vizag sports, parks and other places. Metres, y up, ground y = 0, front = +z.
   Reused from the library: park bench, street lamp, trees, bushes, hedge, flower plants, dustbin, helicopter. */
import {T,set,Builder} from '../00_core/housekit.js';
import {PI,TAU,cl,mix,thing,seedS,water} from '../00_core/kitx.js';
const C='Sports and parks';
const bx=(B,k,c,x0,x1,y0,y1,z0,z1,o={})=>B.box(k,c,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,{r:0,...o});
const bar=(B,c,a,b,r,n)=>B.pipe('metal',c,[a,b],r,B.far?4:(n||7));
const circ=(cx,y,cz,r,n,a0=0,a1=TAU)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+Math.cos(a)*r,y,cz+Math.sin(a)*r]});
/* a painted line on the ground: ribbon along points */
const line=(B,pts,y,w=.1,col='#f6f4ee')=>{for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2;B.quad('cement',col,[a[0]+nx,y,a[2]+nz],[b[0]+nx,y,b[2]+nz],[b[0]-nx,y,b[2]-nz],[a[0]-nx,y,a[2]-nz])}};
const rect=(x0,x1,z0,z1)=>[[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1],[x0,0,z0]];
/* rope net: a grid of thin bars between four corners */
const net=(B,p00,p10,p11,p01,nu,nv,col='#e8e6e0',r=.008)=>{if(B.far)return;const L=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];for(let i=0;i<=nu;i++)B.pipe('plastic',col,[L(p00,p10,i/nu),L(p01,p11,i/nu)],r,3);for(let j=0;j<=nv;j++)B.pipe('plastic',col,[L(p00,p01,j/nv),L(p10,p11,j/nv)],r,3)};

thing('Football goal posts',C,{width:set.num('Width, m',3,7.32,.02,7.32),height:set.num('Height, m',2,2.44,.02,2.44),nets:set.yes('Net',true),...seedS(1)},(B,s,X)=>{const w=s.width/2,h=s.height,w2='#f6f6f2';
  for(const e of[-1,1]){bar(B,w2,[e*w,-.2,0],[e*w,h,0],.06,12);bar(B,w2,[e*w,h,0],[e*w,h,-.9],.035);bar(B,w2,[e*w,h,-.9],[e*w,.03,-2],.035);bar(B,w2,[e*w,.03,0],[e*w,.03,-2],.035);if(s.nets){net(B,[e*w,.03,-2],[e*w,.03,0],[e*w,h,0],[e*w,h,-.9],10,10)}}
  bar(B,w2,[-w-.06,h,0],[w+.06,h,0],.06,12);bar(B,w2,[-w,.03,-2],[w,.03,-2],.035);bar(B,w2,[-w,h,-.9],[w,h,-.9],.035);
  if(s.nets){net(B,[-w,h,0],[w,h,0],[w,h,-.9],[-w,h,-.9],30,4);net(B,[-w,h,-.9],[w,h,-.9],[w,.03,-2],[-w,.03,-2],30,10);if(B.far)for(let k=1;k<6;k++)bar(B,'#e8e6e0',[-w+k*w/3,h,-.9],[-w+k*w/3,.03,-2],.012,4)}
  return{info:'One goal; set two facing each other',plot:[w*2,2],view:{az:24,el:12,zoom:1.05}}});

thing('Cricket pitch with practice nets',C,{lanes:set.int('Net lanes',1,6,3),nets:set.yes('Nets',true),kit:set.yes('Stumps',true),...seedS(2)},(B,s,X)=>{const n=s.lanes,u=3.8,W=n*u,L=24;
  bx(B,'mud','#6f9a45',-W/2-1,W/2+1,-.3,.04,-L/2-1,L/2+1,{no:'-y'});
  for(let i=0;i<n;i++){const x=-W/2+(i+.5)*u;bx(B,'mud','#c9a874',x-1.525,x+1.525,.04,.056,-11,11,{no:'-y'});for(const z of[-10.06,10.06]){const e=Math.sign(z);line(B,[[x-1.5,0,z],[x+1.5,0,z]],.059,.05);line(B,[[x-1.52,0,z-e*1.22],[x+1.52,0,z-e*1.22]],.059,.05);for(const a of[-1.32,1.32])line(B,[[x+a,0,z-e*1.22],[x+a,0,z+e*.8]],.059,.05);
      if(s.kit)for(const k of[-.11,0,.11]){B.cyl('wood','#e8c98a',x+k,.056,z,.019,.71,.019,B.far?5:10);if(k<.1&&!B.far)bx(B,'wood','#d8b070',x+k+.005,x+k+.105,.768,.79,z-.012,z+.012)}}}
  if(s.nets){const h=3.2,z0=-12,z1=2;for(let i=0;i<=n;i++){const x=-W/2+i*u;for(let z=z0;z<=z1+.1;z+=3.5)bar(B,'#2f5a46',[x,0,z],[x,h,z],.045);bar(B,'#2f5a46',[x,h,z0],[x,h,z1],.03);net(B,[x,.05,z0],[x,.05,z1],[x,h,z1],[x,h,z0],28,9,'#2a3a32',.006);if(B.far)for(const y of[1.1,2.2])bar(B,'#2a3a32',[x,y,z0],[x,y,z1],.02,4)}
    bar(B,'#2f5a46',[-W/2,h,z0],[W/2,h,z0],.03);net(B,[-W/2,.05,z0],[W/2,.05,z0],[W/2,h,z0],[-W/2,h,z0],Math.round(W*3),9,'#2a3a32',.006);net(B,[-W/2,h,z0],[W/2,h,z0],[W/2,h,z1],[-W/2,h,z1],Math.round(W*2),24,'#2a3a32',.005)}
  return{info:'Practice pitches side by side',plot:[W+2,L+2],view:{az:30,el:22,zoom:1.05}}});

thing('Basketball court',C,{floor:set.pick('Floor',['red and green','blue','plain concrete'],'red and green'),hoops:set.yes('Hoops',true),fence:set.yes('Fence',true),...seedS(3)},(B,s,X)=>{const L=28,W=15,c={'red and green':['#b4553c','#3f7a54'],blue:['#3a6fb0','#2a4a70'],'plain concrete':['#b4aea2','#9c968c']}[s.floor];
  bx(B,'cement',c[1],-L/2-2,L/2+2,-.3,.05,-W/2-2,W/2+2,{no:'-y'});bx(B,'cement',c[0],-L/2,L/2,.05,.062,-W/2,W/2,{no:'-y'});const y=.066;
  line(B,rect(-L/2,L/2,-W/2,W/2),y);line(B,[[0,0,-W/2],[0,0,W/2]],y);line(B,circ(0,0,0,1.8,48),y);
  for(const e of[-1,1]){const b=e*L/2,bxx=b-e*1.575;line(B,rect(Math.min(b,b-e*5.8),Math.max(b,b-e*5.8),-2.45,2.45),y);line(B,circ(b-e*5.8,0,0,1.8,32,e>0?PI/2:-PI/2,e>0?PI*1.5:PI/2),y);
    line(B,[[b,0,-6.6],[b-e*3,0,-6.6]],y);line(B,[[b,0,6.6],[b-e*3,0,6.6]],y);const a=Math.asin(6.6/6.75);line(B,circ(bxx,0,0,6.75,44,e>0?PI-a:-a,e>0?PI+a:a),y);
    if(s.hoops){const px=b+e*.9;bar(B,'#2c3350',[px,0,0],[px,3.1,0],.11,12);bar(B,'#2c3350',[px,3.1,0],[b-e*1.2,3.35,0],.07);bx(B,'plastic','#eef4f8',b-e*1.2-.03,b-e*1.2+.03,2.9,3.95,-.9,.9);bx(B,'metal','#d8442a',b-e*1.24-.008,b-e*1.24+.008,3.05,3.5,-.3,.3);bx(B,'plastic','#eef4f8',b-e*1.252-.008,b-e*1.252+.008,3.09,3.46,-.26,.26);
      B.pipe('metal','#e8641e',circ(bxx-0,3.05,0,.23,B.far?10:28),.014,6);bar(B,'#e8641e',[b-e*1.23,3.05,0],[bxx+e*.23,3.05,0],.018,5);if(!B.far){const top=circ(bxx,3.05,0,.225,12),bot=circ(bxx,2.62,0,.14,12);for(let i=0;i<12;i++){B.pipe('cloth','#f6f4ee',[top[i],bot[(i+1)%12]],.005,3);B.pipe('cloth','#f6f4ee',[top[(i+1)%12],bot[i]],.005,3)}B.pipe('cloth','#f6f4ee',bot,.005,3)}}}
  if(s.fence){const X0=-L/2-1.8,X1=L/2+1.8,Z0=-W/2-1.8,Z1=W/2+1.8,run=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),m=Math.round(l/2.5);for(let i=0;i<=m;i++){const x=mix(x0,x1,i/m),z=mix(z0,z1,i/m);bar(B,'#4a5a54',[x,0,z],[x,3.2,z],.04)}bar(B,'#4a5a54',[x0,3.2,z0],[x1,3.2,z1],.03);net(B,[x0,.1,z0],[x1,.1,z1],[x1,3.2,z1],[x0,3.2,z0],Math.round(l/.3),10,'#8a9690',.005)};run(X0,Z0,X1,Z0);run(X0,Z0,X0,Z1);run(X1,Z0,X1,Z1);run(X0,Z1,-1.2,Z1);run(1.2,Z1,X1,Z1)}
  if(!B.far)for(const x of[-6,6])B.prop('Park bench',x,.05,-W/2-1.1,0);
  return{info:'Full size court',plot:[L+4,W+4],view:{az:28,el:28,zoom:1.05}}});

thing('Stadium stand',C,{length:set.num('Length, m',12,60,3,30),rows:set.int('Rows',4,18,10),roof:set.yes('Roof',true),seats:set.pick('Seats',['blue and yellow','red','green'],'blue and yellow'),...seedS(4)},(B,s,X)=>{const L=s.length,n=s.rows,dp=.8,rs=.42,base=1.2,Z=n*dp/2,col={'blue and yellow':['#2563b8','#f2c230'],red:['#c8382c','#c8382c'],green:['#2f8a50','#2f8a50']}[s.seats],aisle=8;
  const ax=[];for(let x=-L/2+4;x<L/2-3;x+=aisle)ax.push(x);const isA=x=>ax.some(a=>Math.abs(x-a)<.75);
  for(let i=0;i<n;i++){const z1=Z-i*dp,y=base+i*rs;bx(B,'cement',i%2?'#c2bcb0':'#cac4b8',-L/2,L/2,0,y,z1-dp,z1,{no:'-y'});
    if(B.far){bx(B,'plastic',col[Math.floor(i/3)%2],-L/2+.2,L/2-.2,y+.28,y+.55,z1-dp+.08,z1-dp+.3)}else{for(let x=-L/2+.45;x<L/2-.3;x+=.56){if(isA(x))continue;const c=col[Math.floor((x+L/2)/aisle+i/3)%2];bx(B,'plastic',c,x-.22,x+.22,y+.3,y+.36,z1-dp+.14,z1-dp+.52,{r:.02});bx(B,'plastic',c,x-.22,x+.22,y+.36,y+.72,z1-dp+.1,z1-dp+.17,{r:.02});bx(B,'metal','#5a5e66',x-.03,x+.03,y,y+.3,z1-dp+.28,z1-dp+.34)}
      for(const a of ax)bx(B,'cement','#d9d2c4',a-.6,a+.6,y,y+rs/2,z1-dp,z1-dp+.4)}}
  const top=base+(n-1)*rs,zb=Z-n*dp;bx(B,'plaster','#e9d9b0',-L/2,L/2,0,top+1.1,zb-.25,zb);
  /* front wall with rail, side walls, entrance steps */bx(B,'plaster','#2563b8',-L/2,L/2,0,.45,Z,Z+.06);bar(B,'#d9dde2',[-L/2,base+1,Z-.05],[L/2,base+1,Z-.05],.04);for(let x=-L/2;x<=L/2+.01;x+=2)bar(B,'#d9dde2',[x,base,Z-.05],[x,base+1,Z-.05],.03);
  for(const e of[-1,1]){const x=e*L/2;for(let i=0;i<n;i++)bx(B,'plaster','#e9d9b0',x-(e>0?0:.2),x+(e>0?.2:0),0,base+i*rs+.9,Z-(i+1)*dp,Z-i*dp);bar(B,'#d9dde2',[x+e*.1,base+.9,Z],[x+e*.1,top+.9,zb+dp],.03)}
  if(s.roof){const h=top+3.6,m=Math.round(L/6);for(let i=0;i<=m;i++){const x=-L/2+i*L/m;bar(B,'#4a5058',[x,0,zb-.5],[x,h+.6,zb-.5],.16,9);bar(B,'#4a5058',[x,h+.5,zb-.5],[x,h-.4,Z+.8],.12);bar(B,'#4a5058',[x,top+1,zb-.5],[x,h+.0,zb+(Z-zb)*.55],.09)}
    const q=[[-L/2-.4,h-.3,Z+1.1],[L/2+.4,h-.3,Z+1.1],[L/2+.4,h+.72,zb-.8],[-L/2-.4,h+.72,zb-.8]];B.quad('sheet','#d9dde2',...q);const u=q.map(p=>[p[0],p[1]-.08,p[2]]);B.quad('sheet','#8a9098',u[1],u[0],u[3],u[2]);bx(B,'metal','#c8382c',-L/2-.4,L/2+.4,h-.55,h-.25,Z+1.05,Z+1.15)}
  B.at(0,top+1.9,zb-.12,0,()=>B.sign([['విశాఖ క్రీడా మైదానం',1.2],['VIZAG SPORTS STADIUM',.8]],0,0,.14,9,1.3,'#17479e','#ffffff'));bx(B,'metal','#2a2c34',-4.6,4.6,top+1.2,top+2.6,zb-.14,zb+.0);
  return{info:'Faces the ground (+z); join end to end',plot:[L,n*dp+1.5],view:{az:26,el:18,zoom:1.1}}});

thing('Park entrance gate',C,{width:set.num('Opening, m',4,10,.5,6),name:set.pick('Name',['KAILASAGIRI','VUDA PARK','TENNETI PARK','CENTRAL PARK'],'KAILASAGIRI'),open:set.yes('Gates open',true),...seedS(5)},(B,s,X)=>{const w=s.width/2,T_={'KAILASAGIRI':'కైలాసగిరి','VUDA PARK':'వుడా పార్కు','TENNETI PARK':'తెన్నేటి పార్కు','CENTRAL PARK':'సెంట్రల్ పార్కు'}[s.name];
  bx(B,'cement','#b9ab90',-w-6,w+6,-.3,.04,-1.5,2.5,{no:'-y'});
  for(const e of[-1,1]){const x=e*(w+.5);bx(B,'stone','#b08a6a',x-.55,x+.55,0,.8,-.55,.55,{r:B.far?0:.05});bx(B,'plaster','#f2e2b8',x-.45,x+.45,.8,4.2,-.45,.45,{r:B.far?0:.04});bx(B,'cement','#c8642f',x-.55,x+.55,4.2,4.5,-.55,.55,{r:B.far?0:.04});B.lathe('cement','#e2a93a',x,4.5,0,[[.3,0],[.42,.25],[.3,.55],[.08,.7],[.001,.95]],B.far?8:20);
    /* ticket wall and railing */bx(B,'plaster','#f2e2b8',e*(w+.95)-(e>0?0:5),e*(w+.95)+(e>0?5:0),0,1.1,-.15,.15);bx(B,'cement','#c8642f',e*(w+.95)-(e>0?0:5),e*(w+.95)+(e>0?5:0),1.1,1.22,-.2,.2);for(let k=0;k<=(B.far?5:22);k++){const xx=e*(w+1.05+k*(4.8/(B.far?5:22)));bar(B,'#2f4a3c',[xx,1.22,0],[xx,2.3,0],.022,5)}bar(B,'#2f4a3c',[e*(w+1),2.1,0],[e*(w+5.9),2.1,0],.028,5);
    /* gate leaf */const a=s.open?1.35:0,len=w-.06;B.at(e*w,0,0,e*a,()=>{const d=-e;for(const y of[.2,1.6,2.5])bar(B,'#2f4a3c',[0,y,0],[d*len,y,0],.035);for(let k=0;k<=(B.far?4:Math.round(len/.14));k++){const xx=d*k*len/(B.far?4:Math.round(len/.14));bar(B,'#2f4a3c',[xx,.12,0],[xx,2.5+.35*Math.sin(Math.abs(xx)/len*PI/2),0],.014,5)}})}
  /* name arch */const R=w+.5,m=B.far?10:28;for(const z of[-.2,.2])B.pipe('metal','#c8642f',Array.from({length:m+1},(_,i)=>{const a=PI-i/m*PI;return[Math.cos(a)*R,4.4+Math.sin(a)*1.5,z]}),.09,B.far?5:10);
  bx(B,'metal','#f4f1e8',-w*.75,w*.75,4.75,5.65,-.1,.1,{r:B.far?0:.05});for(const z of[-.11,.11])B.at(0,5.2,z,z>0?0:PI,()=>B.sign([[T_,1.2],[s.name,.9]],0,0,.004,w*1.45,.8,'#1f6a4a','#ffffff'));
  if(!B.far)for(const e of[-1,1]){B.prop('Bush - flowering',e*(w+2),.04,.9,0,{scale:.8});B.prop('Flower plants - marigold',e*(w+3.4),.04,.7,0);B.prop('Ashoka tree',e*(w+4.8),.04,-1,0,{scale:.8})}
  return{info:'Entrance with ticket walls',plot:[s.width+12,3],view:{az:18,el:8,zoom:1.05}}});

thing('Park fountain',C,{radius:set.num('Pool radius, m',2,8,.5,4),tiers:set.int('Bowls',1,3,2),running:set.yes('Water running',true),...seedS(6)},(B,s,X)=>{const R=s.radius,N=B.far?14:56,st='#d9d2c2';
  B.lathe('stone',st,0,0,0,[[R+.25,0],[R+.25,.12],[R+.08,.16],[R+.06,.55],[R+.18,.6],[R+.16,.68],[R-.2,.68],[R-.24,.55],[R-.26,.1],[.001,.1]],N);
  const wm=water({color:'#3f9fb8',shallow:'#8fd8d0',foam:0,opacity:.85,flow:[.01,.02]}),disc=(r,y)=>{const g=new T.CircleGeometry(r,N);g.rotateX(-PI/2);const n=g.attributes.position.count;g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));g.setAttribute('aF',new T.Float32BufferAttribute(new Float32Array(n),1));const m=new T.Mesh(g,wm);m.position.y=y;X.add(m)};
  disc(R-.22,.48);let y=.1,r=R*.42;const lips=[];B.lathe('stone',st,0,.1,0,[[R*.2,0],[R*.14,.35],[R*.09,.9]],N);y=1;
  for(let i=0;i<s.tiers;i++){B.lathe('stone',st,0,y-.06,0,[[R*.09,0],[r*.6,.08],[r,.26],[r+.05,.32],[r-.06,.34],[r*.5,.22],[.001,.2]],N);disc(r-.08,y+.22);lips.push([r,y+.24]);const h=1-i*.15;B.cyl('stone',st,0,y+.14,0,R*.07,h,R*.05,B.far?8:18);y+=h+.1;r*=.62}
  B.lathe('stone',st,0,y-.1,0,[[R*.05,0],[R*.09,.14],[R*.04,.3],[.001,.42]],B.far?8:18);
  if(s.running){const D=[];const n=B.far?60:420,g=new T.IcosahedronGeometry(.025,0),mt=new T.MeshStandardMaterial({color:'#dff4ff',roughness:.1,transparent:true,opacity:.75,emissive:'#3a6a80',emissiveIntensity:.25});const im=new T.InstancedMesh(g,mt,n);im.userData.noLod=true;im.frustumCulled=false;X.add(im);const d=new T.Object3D();
    const jets=[{x:0,y:y+.3,vy:2.4,vr:.45,share:.3},...lips.map(([lr,ly],i)=>({x:lr,y:ly,vy:.3,vr:.55,share:.4/lips.length})),{x:R-.45,y:.55,vy:2.8,vr:-1.1,share:.3}];
    const go=t=>{let k=0;for(const j of jets){const m=Math.floor(n*j.share),rays=j.x?16:8;for(let i=0;i<m;i++){const a=(i%rays)/rays*TAU,T2=(j.vy+Math.sqrt(j.vy*j.vy+2*9.8*Math.max(0,j.y-.5)))/9.8,u=((t*.9+i/m*3.1+(i%rays)*.13)%1)*T2,rr=j.x+j.vr*u;d.position.set(Math.cos(a)*rr,j.y+j.vy*u-4.9*u*u,Math.sin(a)*rr);d.scale.set(1,1.8,1);d.updateMatrix();im.setMatrixAt(k++,d.matrix)}}for(;k<n;k++){d.scale.setScalar(0);d.updateMatrix();im.setMatrixAt(k,d.matrix)}im.instanceMatrix.needsUpdate=true};go(.5);X.update(go)}
  for(let i=0;i<8;i++){const a=i/8*TAU;B.bulb(Math.cos(a)*(R-.5),.36,Math.sin(a)*(R-.5),.07,{col:['#60c0ff','#ff80c0','#80ff90','#ffd060'][i%4],light:i<2})}
  return{info:'Centre of a park or a junction',plot:[R*2+.5,R*2+.5],view:{az:20,el:18,zoom:1.05}}});

thing('Play equipment set',C,{colours:set.pick('Colours',['bright','blue','green'],'bright'),ground:set.yes('Sand floor',true),...seedS(7)},(B,s,X)=>{const c={bright:['#d8382c','#f2b81e','#2675c9','#2f9a54'],blue:['#2675c9','#4fa0e0','#1f4f90','#f2b81e'],green:['#2f9a54','#7ac06a','#1f6a3a','#f2b81e']}[s.colours];
  if(s.ground)bx(B,'mud','#d8bc88',-9,9,-.3,.05,-5,5,{no:'-y'});
  /* slide with ladder and platform */B.at(-5,0,0,0,()=>{for(const x of[-.5,.5])for(const z of[-.5,.5])bar(B,c[0],[x,0,z],[x,2.6,z],.055);bx(B,'metal',c[1],-.56,.56,1.5,1.58,-.56,.56);for(const x of[-.5,.5]){bar(B,c[0],[x,2.3,-.5],[x,2.3,.5],.035)}
    for(const x of[-.34,.34]){bar(B,c[2],[x,0,-1.45],[x,1.55,-.55],.04);bar(B,c[2],[x,.9,-1.4],[x,2.3,-.5],.025)}for(let i=1;i<7;i++){const t=i/7;bar(B,c[2],[-.34,1.55*t,-1.45+.9*t],[.34,1.55*t,-1.45+.9*t],.028)}
    const P=[[.55,1.56],[1,1.5],[2.6,.45],[3.0,.32],[3.45,.3]];for(let i=0;i<P.length-1;i++){const[a,ya]=P[i],[b,yb]=P[i+1];B.quad('steel','#d9dde4',[-.3,ya,a],[.3,ya,a],[.3,yb,b],[-.3,yb,b]);B.quad('steel','#b9bec6',[.3,ya-.03,a],[-.3,ya-.03,a],[-.3,yb-.03,b],[.3,yb-.03,b]);for(const x of[-.32,.32])bar(B,c[3],[x,ya+.16,a],[x,yb+.16,b],.035);for(const x of[-.3,.3])for(const q of[[x,x]])B.quad('metal',c[3],[x,ya+.16,a],[x,yb+.16,b],[x,yb,b],[x,ya,a]),B.quad('metal',c[3],[x,ya,a],[x,yb,b],[x,yb+.16,b],[x,ya+.16,a])}bar(B,c[0],[-.28,0,3.2],[-.28,.3,3.2],.035);bar(B,c[0],[.28,0,3.2],[.28,.3,3.2],.035);bar(B,c[0],[0,0,2],[0,.82,2],.05)});
  /* swings that move */for(const e of[-2.2,2.2])for(const z of[-.9,.9])bar(B,c[2],[e+.0,0,z],[e,2.6,0],.06);bar(B,c[2],[-2.3,2.6,0],[2.3,2.6,0],.07);
  const seats=[-1.2,0,1.2].map((x,i)=>{const M=new Builder(s,{far:X.far});for(const a of[-.22,.22])bar(M,'#8a8f96',[a,0,0],[a,-2.05,0],.012,4);bx(M,'wood',c[i],-.27,.27,-2.11,-2.05,-.13,.13);const g=M.finish().group;g.position.set(x,2.6,0);X.add(g);return g});
  X.update(t=>seats.forEach((g,i)=>g.rotation.x=Math.sin(t*2.1+i*1.7)*.35));
  /* see-saws and merry-go-round */for(const z of[-2.2,0]){bx(B,'metal',c[0],4.25,4.55,0,.5,z-.2,z+.2);B.at(4.4,.55,z,0,()=>{bx(B,'wood',c[1],-1.8,1.8,-.05,.05,-.14,.14);for(const e of[-1.55,1.55])bar(B,c[2],[e,.05,-.16],[e,.4,-.16],.025),bar(B,c[2],[e,.05,.16],[e,.4,.16],.025),bar(B,c[2],[e,.4,-.16],[e,.4,.16],.025)},0,z?-.24:.24)}
  B.at(6.8,0,2.4,0,()=>{B.cyl('metal','#5a5e66',0,0,0,.18,.3,.18,12);B.cyl('metal',c[2],0,.3,0,1.3,.08,1.3,B.far?12:36);for(let i=0;i<6;i++){const a=i/6*TAU;bar(B,c[i%4],[Math.cos(a)*1.2,.38,Math.sin(a)*1.2],[Math.cos(a)*1.2,1.15,Math.sin(a)*1.2],.03);bar(B,c[1],[Math.cos(a)*1.2,1.15,Math.sin(a)*1.2],[0,1.3,0],.025)}bar(B,c[0],[0,.3,0],[0,1.3,0],.06)});
  if(!B.far){for(const x of[-6,1.5])B.prop('Park bench',x,.05,-4.4,0);B.prop('Green dustbin',8.2,.05,-4.2,0)}
  return{info:'Slide, swings, see-saws and a round seat',plot:[18,10],view:{az:22,el:18,zoom:1.05}}});

thing('Cemetery with graves and wall',C,{rows:set.int('Rows of graves',1,6,3),cols:set.int('Graves in a row',3,14,8),wall:set.yes('Wall and gate',true),...seedS(8)},(B,s,X)=>{const u=1.9,v=3,W=s.cols*u+3,D=s.rows*v+3;
  bx(B,'mud','#8a9060',-W/2,W/2,-.3,.04,-D/2,D/2,{no:'-y'});bx(B,'mud','#b9a47c',-.8,.8,.04,.055,-D/2+.3,D/2,{no:'-y'});
  for(let j=0;j<s.rows;j++)for(let i=0;i<s.cols;i++){const x=(i-(s.cols-1)/2)*u,z=-D/2+1.8+j*v;if(Math.abs(x)<1.3)continue;const k=Math.floor(B.rnd()*4),c=B.pick(['#d9d6cc','#b4aea2','#e8e4da','#9c9690','#c9d4cc']),tilt=B.rnd(-.03,.03);
    bx(B,'stone',c,x-.5,x+.5,.04,.26,z-.5,z+1.3,{r:B.far?0:.04});if(k<2&&!B.far)bx(B,'stone',c,x-.4,x+.4,.26,.38,z-.4,z+1.2,{r:.04});
    B.at(x,.25,z-.62,0,()=>{if(k===0){bx(B,'stone',c,-.09,.09,0,1.15,-.07,.07);bx(B,'stone',c,-.36,.36,.72,.88,-.07,.07)}else if(k===1){bx(B,'stone',c,-.38,.38,0,.7,-.08,.08);if(!B.far)B.pipe('stone',c,Array.from({length:9},(_,q)=>{const a=PI-q/8*PI;return[Math.cos(a)*.3,.7+Math.sin(a)*.2,0]}),.08,8);bx(B,'stone',c,-.3,.3,.7,.82,-.079,.079)}else if(k===2){bx(B,'stone',c,-.42,.42,0,.9,-.09,.09,{r:B.far?0:.03});bx(B,'stone','#6a645c',-.3,.3,.35,.7,.09,.1)}else{B.lathe('stone',c,0,0,0,[[.3,0],[.3,.25],[.18,.35],[.14,.9],[.22,1],[.001,1.2]],B.far?6:14)}},0,tilt);
    if(!B.far&&B.rnd()<.3)B.prop('Flower plants - marigold',x+.2,.26,z+.9,0,{scale:.4})}
  if(s.wall){const h=1.4,run=(x0,x1,z0,z1)=>{bx(B,'plaster','#e6dcc4',x0,x1,0,h,z0,z1);bx(B,'cement','#b9a98a',x0-.04,x1+.04,h,h+.1,z0-.04,z1+.04)};run(-W/2,W/2,-D/2,-D/2+.22);run(-W/2,-W/2+.22,-D/2+.3,D/2-.3);run(W/2-.22,W/2,-D/2+.3,D/2-.3);run(-W/2,-1.3,D/2-.22,D/2);run(1.3,W/2,D/2-.22,D/2);
    for(const e of[-1,1]){bx(B,'plaster','#d9ceb0',e*1.3-.22,e*1.3+.22,0,2,D/2-.34,D/2+.12);B.lathe('cement','#b9a98a',e*1.3,2,D/2-.11,[[.3,0],[.12,.18],[.001,.34]],B.far?6:14);B.at(e*1.08,0,D/2-.11,e*1.2,()=>{for(const y of[.2,1.35])bar(B,'#2a2c30',[0,y,0],[-e*1.05,y,0],.028);for(let q=0;q<=(B.far?3:8);q++){const xx=-e*q*1.05/(B.far?3:8);bar(B,'#2a2c30',[xx,.1,0],[xx,1.55,0],.016,5)}})}
    B.sign([['శ్మశాన వాటిక',1]],0,2.35,D/2-.08,2.2,.45,'#4a5a54','#f4f1e8');bar(B,'#2a2c30',[-1.3,2,D/2-.11],[-1.1,2.35,D/2-.11],.03);bar(B,'#2a2c30',[1.3,2,D/2-.11],[1.1,2.35,D/2-.11],.03)}
  if(!B.far){B.prop('Neem tree',-W/2+2,.04,-D/2+2,0,{scale:.6});for(let i=0;i<8;i++)B.prop('Grass tufts',B.rnd(-W/2+.6,W/2-.6),.04,B.rnd(-D/2+.6,D/2-.6),B.rnd(0,6),{})}
  return{info:'Graves in rows',plot:[W,D],view:{az:28,el:24,zoom:1.05}}});

thing('Helipad',C,{size:set.num('Size, m',12,30,1,20),helicopter:set.yes('Helicopter parked',true),windsock:set.yes('Wind sock',true),...seedS(9)},(B,s,X)=>{const S=s.size,h=S/2,N=B.far?24:72;
  bx(B,'cement','#8a867e',-h,h,-.3,.2,-h,h,{r:B.far?0:.05,no:'-y'});const y=.205;line(B,circ(0,0,0,h*.72,N),y,S*.02,'#f2c22c');line(B,rect(-h+.4,h-.4,-h+.4,h-.4),y,.25);
  const a=h*.3,t=h*.085;for(const x of[-a*.62,a*.62])B.quad('cement','#f6f4ee',[x-t,y,a],[x+t,y,a],[x+t,y,-a],[x-t,y,-a]);B.quad('cement','#f6f4ee',[-a*.62+t,y,t],[a*.62-t,y,t],[a*.62-t,y,-t],[-a*.62+t,y,-t]);
  for(let i=0;i<12;i++){const q=i/12*TAU,x=Math.cos(q)*h*.9,z=Math.sin(q)*h*.9;B.cyl('metal','#3a3d44',x,.2,z,.09,.1,.07,8);B.bulb(x,.34,z,.08,{col:'#60ff80',light:false})}
  if(s.windsock){const x=h+1.2,z=-h+1;bar(B,'#d9dde2',[x,0,z],[x,4.6,z],.06);let px=x,py=4.5;for(let i=0;i<5;i++){const r0=.34-i*.045,r1=.34-(i+1)*.045,nx=px+.42,ny=py-.07,n=B.far?8:16;for(let k=0;k<n;k++){const a0=k/n*TAU,a1=(k+1)/n*TAU,P=(xx,yy,r,q)=>[xx,yy+Math.cos(q)*r,z+Math.sin(q)*r],Q=[P(px,py,r0,a0),P(nx,ny,r1,a0),P(nx,ny,r1,a1),P(px,py,r0,a1)];B.quad('cloth',i%2?'#f6f4ee':'#e8641e',...Q);B.quad('cloth',i%2?'#f6f4ee':'#e8641e',Q[3],Q[2],Q[1],Q[0])}px=nx;py=ny}}
  if(s.helicopter)B.prop('Helicopter',0,.2,0,PI/5,{far:true});
  return{info:'Painted H with lamps around',plot:[S+3,S],view:{az:26,el:28,zoom:1.05}}});

/* ---- Kailasagiri ropeway ---- */
function cabin(M,col){const w=1.5,d=1.6,h=1.7;bar(M,'#4a5058',[0,0,0],[0,-.75,0],.05);bx(M,'metal','#4a5058',-.18,.18,-.08,.05,-.3,.3);
  bx(M,'metal',col,-w/2,w/2,-.95,-.75,-d/2,d/2,{r:M.far?0:.09});bx(M,'metal',col,-w/2,w/2,-h-.75,-h-.25,-d/2,d/2,{r:M.far?0:.12});
  for(const x of[-w/2+.04,w/2-.04])for(const z of[-d/2+.04,d/2-.04])bar(M,col,[x,-h-.3,z],[x,-.9,z],.04,6);
  if(M.far){bx(M,'pane','#9fd0f0',-w/2+.04,w/2-.04,-h-.25,-.95,-d/2+.04,d/2-.04)}else{for(const z of[-d/2+.02,d/2-.02])bx(M,'pane','#9fd0f0',-w/2+.08,w/2-.08,-h-.22,-.97,z-.008,z+.008);for(const x of[-w/2+.02,w/2-.02]){bx(M,'pane','#9fd0f0',x-.008,x+.008,-h-.22,-.97,-d/2+.08,d/2-.08);bar(M,col,[x,-h-.25,0],[x,-.95,0],.025,5)}for(const z of[-.45,.45])bx(M,'plastic','#e8d9b8',-w/2+.12,w/2-.12,-h-.25+.02,-h+.12,z-.18,z+.18,{r:.03})}}
thing('Ropeway pylon and cabin',C,{height:set.num('Pylon height, m',8,30,1,16),span:set.num('Cable length, m',20,120,5,50),rise:set.num('Cable rise, m',0,20,1,8),colour:set.pick('Cabin',['red','yellow','blue'],'red'),cabins:set.int('Cabins',0,6,2),...seedS(10)},(B,s,X)=>{const H=s.height,L=s.span,R=s.rise,col={red:'#c8382c',yellow:'#e6b422',blue:'#2675c9'}[s.colour],st='#c9ced4',yAt=(x,side)=>H+.55+R*x/L-Math.pow(Math.max(0,1-Math.pow(2*Math.abs(x)/L-1,2)),1)*L*.018;
  bx(B,'cement','#9c968c',-1.6,1.6,-.3,.5,-1.6,1.6,{no:'-y',r:B.far?0:.06});B.cyl('metal',st,0,.5,0,.55,H-.5,.32,B.far?10:28);bx(B,'metal',st,-.45,.45,H,H+.35,-2.4,2.4,{r:B.far?0:.08});
  for(const z of[-2,2]){bx(B,'metal','#4a5058',-.9,.9,H+.3,H+.45,z-.12,z+.12);if(!B.far)for(const x of[-.7,-.25,.25,.7])B.at(x,H+.45,z,0,()=>B.pipe('metal','#2a2c30',[[0,0,-.07],[0,0,.07]],.14,12))}
  if(!B.far){for(const x of[-.18,.18])bar(B,'#4a5058',[x,.5,.62],[x,H,.4],.025,5);for(let y=.9;y<H;y+=.35)bar(B,'#4a5058',[-.18,y,.62-.22*(y-.5)/H],[.18,y,.62-.22*(y-.5)/H],.014,4)}
  B.bulb(0,H+.75,0,.14,{col:'#ff4030',light:false});
  /* two cables, sagging away from the pylon */const m=B.far?12:48;for(const z of[-2,2])B.pipe('metal','#2a2c30',Array.from({length:m+1},(_,i)=>{const x=-L/2+i*L/m,q=Math.abs(x)/(L/2);return[x,H+.58+R*x/L-Math.sin(q*PI)*L*.012,z]}),.028,B.far?4:7);
  const cy=x=>H+.58+R*x/L-Math.sin(Math.abs(x)/(L/2)*PI)*L*.012,G=Array.from({length:s.cabins},(_,i)=>{const M=new Builder(s,{far:X.far});cabin(M,col);const g=M.finish().group;X.add(g);return g});
  const go=t=>G.forEach((g,i)=>{const z=i%2?2:-2,u=((i/Math.max(1,G.length)+.17+t*1.5/L)%1),x=(i%2?.5-u:u-.5)*L;g.position.set(x,cy(x),z)});go(0);X.update(go);
  return{info:'Put pylons one span apart, or one alone on the hill',plot:[L,6],view:{az:24,el:8,zoom:1.05}}});
