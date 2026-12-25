/* Vizag port and industry. Metres, y up, ground or water level y = 0, front = +z.
   Reused from the library: single rock, wooden crate, water drum, rice sack, lorry, lamp. */
import {T,set,Builder} from '../00_core/housekit.js';
import {PI,TAU,cl,mix,thing,seedS} from '../00_core/kitx.js';
const C='Port and industry';
const bx=(B,k,c,x0,x1,y0,y1,z0,z1,o={})=>B.box(k,c,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,{r:0,...o});
const bar=(B,c,a,b,r,n)=>B.pipe('metal',c,[a,b],r,B.far?4:(n||6));
/* a part that moves: drawn once, then placed by update() */
function part(X,s,draw){const M=new Builder(s,{far:X.far});draw(M);const g=M.finish().group;X.add(g);return g}

/* ---- shipping containers ---- */
const BOX=['#b0402c','#1f5f9e','#2f7a4a','#d88a1e','#8a8f96','#7a2f5a','#c9c2b0','#20707a'];
const LINE=['VIZAG LINES','BAY CARGO','EAST COAST','SAGAR FREIGHT','KALINGA','ANDHRA SHIP CO'];
export function container(B,x,y,z,len,col,label){const W=2.44,H=2.59,L=len;B.at(x,y,z,0,()=>{
  bx(B,'metal',col,-L/2+.06,L/2-.06,.06,H-.06,-W/2+.04,W/2-.04);
  if(B.far){return}
  for(const a of[-1,1])for(const d of[-1,1]){bx(B,'metal','#2c2f36',a*L/2-(a>0?.16:0),a*L/2+(a>0?0:.16),0,H,d*W/2-(d>0?.16:0),d*W/2+(d>0?0:.16))}
  for(const yy of[0,H-.12])for(const d of[-1,1])bx(B,'metal',col,-L/2+.16,L/2-.16,yy,yy+.12,d*W/2-(d>0?.07:0),d*W/2+(d>0?0:.07));
  for(let i=.35;i<L-.3;i+=.3)for(const d of[-1,1])bx(B,'metal',col,-L/2+i,-L/2+i+.13,.12,H-.12,d*(W/2-.05),d*(W/2-.005)>0?d*(W/2-.005):d*(W/2-.005),{});
  for(let i=.3;i<L-.3;i+=.5)bx(B,'metal',col,-L/2+i,-L/2+i+.24,H-.06,H-.02,-W/2+.1,W/2-.1);
  /* doors with locking rods at the +x end */bx(B,'metal','#2c2f36',L/2-.045,L/2-.02,.12,H-.12,-.012,.012);for(const d of[-.85,-.4,.4,.85]){bar(B,'#d9dde2',[L/2-.02,.1,d],[L/2-.02,H-.1,d],.022,5);bx(B,'metal','#d9dde2',L/2-.045,L/2,1.1,1.16,d-.02,d+.22)}
  if(label)for(const d of[-1,1])B.at(0,1.55,d*(W/2+.004),d>0?0:PI,()=>B.sign([[label,1]],0,0,0,Math.min(L*.6,4.6),.62,col,'#f4f1e8',{border:false}))})}
thing('Shipping container stack',C,{along:set.int('Containers long',1,6,3),across:set.int('Rows deep',1,4,2),high:set.int('Stacked high',1,5,3),long:set.yes('40 foot boxes',true),...seedS(3)},(B,s,X)=>{const L=s.long?12.19:6.06,sx=L+.35,sz=2.75;
  for(let j=0;j<s.across;j++)for(let i=0;i<s.along;i++){const h=Math.max(1,s.high-Math.floor(B.rnd()*Math.min(2,s.high)));for(let k=0;k<h;k++){const col=B.pick(BOX),name=B.pick(LINE);container(B,(i-(s.along-1)/2)*sx,k*2.59,(j-(s.across-1)/2)*sz,L,col,j===s.across-1||j===0?name:0)}}
  return{info:'Port yard containers',plot:[s.along*sx,s.across*sz],view:{az:34,el:20,zoom:1.05}}});

/* ---- ship to shore gantry crane ---- */
thing('Quay gantry crane',C,{colour:set.pick('Colour',['red and white','blue','yellow'],'red and white'),load:set.yes('Container on the spreader',true),...seedS(4)},(B,s,X)=>{const c={'red and white':'#c8382c',blue:'#2b62a8',yellow:'#e6b422'}[s.colour],w2='#eceae2',H=30,dx=9,dz=8;
  /* rails in the quay and the wheel bogies */for(const z of[-dz,dz]){bx(B,'metal','#4a4d52',-16,16,0,.14,z-.09,z+.09);for(const x of[-dx,dx]){bx(B,'metal','#26282e',x-1.6,x+1.6,.55,1.25,z-.45,z+.45);if(!B.far)for(const e of[-1.15,-.4,.4,1.15])B.at(x+e,.45,z,0,()=>{B.cyl('metal','#3a3d44',0,-.31,0,.001,.001,.001,4);B.pipe('metal','#3a3d44',[[0,0,-.3],[0,0,.3]],.31,12)})}}
  /* four legs, sill beams, braces */for(const x of[-dx,dx])for(const z of[-dz,dz]){bx(B,'metal',c,x-.55,x+.55,1.25,H,z-.55,z+.55);if(!B.far)for(const y of[8,16,24])bx(B,'metal',w2,x-.58,x+.58,y,y+1.4,z-.58,z+.58)}
  for(const z of[-dz,dz]){bx(B,'metal',c,-dx,dx,H-1.2,H,z-.45,z+.45);bx(B,'metal',c,-dx,dx,11,11.9,z-.35,z+.35);bar(B,c,[-dx,11.9,z],[0,H-1.2,z],.22);bar(B,c,[dx,11.9,z],[0,H-1.2,z],.22)}
  for(const x of[-dx,dx]){bx(B,'metal',c,x-.45,x+.45,H-1.2,H,-dz,dz);bar(B,c,[x,2,-dz],[x,H-2,dz],.2)}
  /* boom: reaches out over the water (+z) and back over the yard */const zb=-20,zf=36,y=H+.4;for(const x of[-2.2,2.2]){bx(B,'metal',c,x-.32,x+.32,y,y+1.5,zb,zf);if(!B.far){for(let z=zb;z<zf-2;z+=4){bar(B,c,[x,y+1.5,z],[x,y+2.6,z+2],.07,4);bar(B,c,[x,y+2.6,z+2],[x,y+1.5,z+4],.07,4)}bar(B,c,[x,y+2.6,zb+2],[x,y+2.6,zf-2],.09,4)}}
  for(let z=zb;z<=zf;z+=8)bx(B,'metal',c,-2.5,2.5,y+1.5,y+1.8,z-.2,z+.2);
  for(const x of[-dx,dx])for(const z of[-dz,dz])if(!B.far||z>0)bar(B,c,[x,H,z],[x*.25,y+.2,z],.25);
  /* tower and stay cables */for(const x of[-2.2,2.2]){bar(B,c,[x,y+1.5,6],[x*.5,H+15,dz-1],.35);bar(B,c,[x,y+1.5,-6],[x*.5,H+15,dz-1],.3);for(const z of[zf-2,zf*.55])bar(B,'#3a3d44',[x*.5,H+15,dz-1],[x,y+1.7,z],.07,4);bar(B,'#3a3d44',[x*.5,H+15,dz-1],[x,y+1.7,zb+2],.07,4)}
  bx(B,'metal',w2,-1.4,1.4,H+14.8,H+15.3,dz-1.5,dz-.5);B.bulb(0,H+15.8,dz-1,.3,{col:'#ff4030',light:false});
  /* machinery house at the back */bx(B,'metal',w2,-3.4,3.4,y+1.8,y+5.2,-17,-9,{r:B.far?0:.1});bx(B,'metal',c,-3.5,3.5,y+5.2,y+5.5,-17.1,-8.9);
  if(!B.far){for(let z=-16;z<-10;z+=1.6)for(const x of[-3.42,3.42])bx(B,'pane','#9fc4e0',x-.01,x+.01,y+3,y+4,z,z+1);for(const x of[-3.42,3.42])B.at(x,y+2.5,-13,x<0?-PI/2:PI/2,()=>B.sign([['విశాఖపట్నం పోర్టు',1],['VIZAG PORT',.8]],0,0,.01,5.4,1,c,'#ffffff'));
    /* ladder tower up one leg with landings */const lx=dx+.9,lz=-dz;for(let k=0,h=1.3;h<H-1;k++,h+=3.6){const a=k%2?1.4:-1.4,h2=Math.min(H,h+3.6);bar(B,'#e6b422',[lx,h,lz-a],[lx,h2,lz+a],.08,4);bar(B,'#e6b422',[lx+.7,h,lz-a],[lx+.7,h2,lz+a],.08,4);for(let i=1;i<12;i++){const t=i/12;bx(B,'metal','#6a6e75',lx,lx+.7,h+(h2-h)*t-.02,h+(h2-h)*t+.02,lz-a+2*a*t-.14,lz-a+2*a*t+.14)}bx(B,'metal','#5a5e66',dx+.55,lx+.75,h2-.08,h2,lz+a-.6,lz+a+.6);bar(B,'#e6b422',[lx+.72,h+1,lz-a],[lx+.72,h2+1,lz+a],.03,4)}}
  /* trolley with operator cabin, ropes, spreader and box: travels along the boom */
  const tro=part(X,s,M=>{bx(M,'metal','#e6b422',-2.6,2.6,y-.55,y-.05,-1.6,1.6);bx(M,'metal',w2,-1.2,1.2,y-3,y-.55,1.6,3.6,{r:M.far?0:.15});bx(M,'pane','#7fb4e0',-1.22,1.22,y-2.6,y-1.3,3.55,3.62);
    const h=15;for(const x of[-2,2])for(const z of[-1,1])bar(M,'#2a2c30',[x*.8,y-.5,z],[x,h+3.0,z*.9],.035,4);bx(M,'metal','#e6b422',-6.1,6.1,h+2.6,h+3.0,-1.22,1.22);if(s.load)container(M,0,h,0,12.19,'#1f5f9e','VIZAG LINES')});
  X.update(t=>{tro.position.z=12+Math.sin(t*.12)*12});tro.position.z=16;
  return{info:'Stands on the quay edge; boom over the ship',plot:[20,58],view:{az:62,el:10,zoom:1.05}}});

/* ---- cargo ship (bulk carrier) ---- */
thing('Cargo ship',C,{length:set.num('Length, m',60,180,10,110),hull:set.pick('Hull',['black','blue','red','green'],'black'),cargo:set.pick('On deck',['hatches','containers'],'containers'),...seedS(5)},(B,s,X)=>{const L=s.length,W=L*.16,D=L*.062,dr=1.6,H={black:'#23262c',blue:'#1d4a86',red:'#8a2a22',green:'#1f5a44'}[s.hull],N=B.far?14:56;
  /* hull sections along x: half width at deck and at the waterline */
  const hw=t=>t<.12?W/2*(.72+.28*Math.sin(t/.12*PI/2)):t<.74?W/2:W/2*Math.max(.015,Math.cos((t-.74)/.26*PI/2)**.75),wl=t=>hw(t)*(t>.74?1-(t-.74)*1.3:t<.12?.8+t*1.6:1),sheer=t=>D+(t>.84?(t-.84)*D*2.4:0),x=t=>-L/2+t*L;
  const ring=t=>{const a=hw(t),b=wl(t),h=sheer(t),tip=t>.9?(t-.9)*L*.12:0;return[[x(t)+tip,h,a],[x(t),.9,b],[x(t),0,b*.99],[x(t)-tip*.4,-dr,b*.7]]};
  for(let i=0;i<N;i++){const A=ring(i/N),Bb=ring((i+1)/N);for(const e of[1,-1]){const p=(v)=>[v[0],v[1],v[2]*e];[[0,1,H],[1,2,'#e9e4d8'],[2,3,'#8a3428']].forEach(([u,v,col])=>{const q=[p(A[u]),p(A[v]),p(Bb[v]),p(Bb[u])];B.quad('metal',col,...(e>0?q:q.slice().reverse()))})}
    B.quad('metal','#7a3a30',[A[0][0],A[0][1],A[0][2]],[Bb[0][0],Bb[0][1],Bb[0][2]],[Bb[0][0],Bb[0][1],-Bb[0][2]],[A[0][0],A[0][1],-A[0][2]])}
  {const A=ring(0),p=(v,e)=>[v[0],v[1],v[2]*e];[[0,1,H],[1,2,'#e9e4d8'],[2,3,'#8a3428']].forEach(([u,v,col])=>B.quad('metal',col,p(A[u],-1),p(A[v],-1),p(A[v],1),p(A[u],1)))}
  /* bulwark and rails */if(!B.far)for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;for(const e of[1,-1]){bar(B,'#e9e4d8',[x(a),sheer(a)+1.05,hw(a)*e*.99],[x(b),sheer(b)+1.05,hw(b)*e*.99],.045,4);bar(B,'#e9e4d8',[x(a),sheer(a),hw(a)*e*.99],[x(a),sheer(a)+1.05,hw(a)*e*.99],.035,4)}}
  /* superstructure at the stern */const x0=-L/2+L*.04,x1=x0+L*.12;for(let f=0;f<5;f++){const y=D+f*2.8,w=f<4?W*.72:W*.9,a=f<4?x0+f*.4:x1-5.5,b=x1-f*.3;bx(B,'metal','#f2efe6',a,b,y,y+2.8,-w/2,w/2,{r:B.far?0:.08});if(!B.far){bx(B,'metal','#8a8f96',a-.5,b+.5,y+2.74,y+2.84,-w/2-.5,w/2+.5);for(let z=-w/2+1;z<w/2-.7;z+=1.7)bx(B,'pane','#6fa8d8',b+.005,b+.03,y+1.2,y+2.1,z,z+1.0);for(let xx=a+1;xx<b-1;xx+=2.2)for(const e of[-1,1])bx(B,'pane','#6fa8d8',xx,xx+.8,y+1.3,y+2.0,e*w/2+(e>0?.005:-.03),e*w/2+(e>0?.03:-.005))}else bx(B,'pane','#4f86b8',b,b+.05,y+1.2,y+2.1,-w/2+1,w/2-1)}
  B.cyl('metal',H,x0+2.2,D+14,0,1.8,6,1.5,B.far?8:20);B.cyl('metal','#c8382c',x0+2.2,D+18,0,1.66,1.2,1.62,B.far?8:20);bar(B,'#d9dde2',[x1-2,D+14,0],[x1-2,D+22,0],.18);bar(B,'#d9dde2',[x1-2,D+20,-2.5],[x1-2,D+20,2.5],.08);B.bulb(x1-2,D+22.3,0,.3,{light:false});
  /* holds */const a=x1+4,b=x(.8),n=Math.max(3,Math.round((b-a)/17)),u=(b-a)/n;for(let i=0;i<n;i++){const m=a+(i+.5)*u;bx(B,'metal','#5a3a34',m-u*.42,m+u*.42,D,D+1.3,-W*.36,W*.36);
    if(s.cargo==='containers'){const rows=Math.floor(W*.74/2.6);for(let j=0;j<rows;j++){const h=1+Math.floor(B.rnd()*3);for(let k=0;k<h;k++){const col=B.pick(BOX),len=Math.min(12.19,u*.78);B.at(m,D+1.3+k*2.59,(j-(rows-1)/2)*2.6,0,()=>container(B,0,0,0,len,col,(j===0||j===rows-1)?B.pick(LINE):0))}}}
    else{bx(B,'metal','#7a4438',m-u*.4,m+u*.4,D+1.3,D+2,-W*.34,W*.34,{r:B.far?0:.2});if(!B.far)for(let q=-u*.3;q<u*.35;q+=2)bx(B,'metal','#8a5040',m+q,m+q+.25,D+2,D+2.12,-W*.33,W*.33)}
    if(i<n-1&&s.cargo!=='containers'){const cx=m+u/2;B.cyl('metal','#d8a020',cx,D,0,1,9,.9,B.far?6:16);bx(B,'metal','#d8a020',cx-1.4,cx+1.4,D+9,D+11,-1.4,1.4);bar(B,'#d8a020',[cx+1,D+10,0],[cx+u*.42,D+6.5,0],.3);bar(B,'#3a3d44',[cx,D+11,0],[cx+u*.42,D+6.6,0],.05,4)}}
  /* bow gear, anchor, names */bar(B,'#d9dde2',[x(.93),sheer(.93),0],[x(.93),sheer(.93)+7,0],.14);for(const e of[-1,1]){if(!B.far){B.cyl('metal','#3a3d44',x(.87),sheer(.87),e*hw(.87)*.45,.6,.8,.5,10);const z=e*(hw(.86)*.5+wl(.86)*.5+.25);bar(B,'#1a1c20',[x(.86),D*.75,z],[x(.86),D*.3,z],.12);bar(B,'#1a1c20',[x(.86)-.8,D*.42,z],[x(.86),D*.3,z],.12);bar(B,'#1a1c20',[x(.86)+.8,D*.42,z],[x(.86),D*.3,z],.12)}
    B.at(x(.6),D*.55,e*(W/2+.03),e>0?0:PI,()=>B.sign([['M.V. VISAKHA',1]],0,0,0,L*.14,D*.34,H,'#f4f1e8',{border:false}))}
  return{info:'y = 0 is the sea surface',plot:[L,W],view:{az:36,el:14,zoom:1.05}}});

/* ---- oil storage tanks ---- */
thing('Oil storage tanks',C,{count:set.int('Tanks',1,6,3),radius:set.num('Tank radius, m',4,14,.5,8),height:set.num('Tank height, m',5,18,.5,11),bund:set.yes('Low wall around',true),...seedS(6)},(B,s,X)=>{const r=s.radius,h=s.height,n=s.count,step=r*2+4,N=B.far?14:56,W=n*step+2,Z=r+4;
  bx(B,'cement','#a8a298',-W/2,W/2,-.3,.06,-Z,Z,{no:'-y'});
  for(let i=0;i<n;i++){const x=(i-(n-1)/2)*step;B.cyl('cement','#8f8a80',x,0,0,r+.4,.4,r+.4,N);B.cyl('metal','#e4e2da',x,.4,0,r,h,r,N);B.lathe('metal','#cfccc2',x,h+.4,0,[[r+.08,0],[r+.08,.12],[r*.6,r*.09],[.01,r*.13]],N);
    for(let k=1;k<4;k++)B.lathe('metal','#b9b6ac',x,.4+h*k/4,0,[[r,-.08],[r+.05,0],[r,.08]],N);B.cyl('metal','#c8382c',x,h*.62,0,r+.012,h*.1,r+.012,N);
    B.at(x,h*.45,r+.05,0,()=>B.sign([['భారత్ ఆయిల్',1],['TANK '+(i+1),.8]],0,0,.02,r*.8,r*.28,'#f4f1e8','#1f3d8f'));
    if(!B.far){/* spiral stair with rail */const m=Math.ceil((h+.4)/.22),sweep=(h*1.25)/(r+.5);let prev=null;for(let k=0;k<=m;k++){const t=k/m,a=-1.2+t*sweep,y=t*(h+.4),p=[x+Math.sin(a)*(r+.5),y,Math.cos(a)*(r+.5)],o=[x+Math.sin(a)*(r+.95),y+1,Math.cos(a)*(r+.95)];if(k<m)B.at(x,y+.1,0,a,()=>bx(B,'metal','#6a6e75',-.14,.14,-.02,.02,r-.02,r+.98));if(k%4===0)bar(B,'#e6b422',[o[0],o[1]-1,o[2]],o,.025,4);if(prev)bar(B,'#e6b422',prev,o,.03,4);prev=o}
      for(let k=0;k<28;k++){const a=k/28*TAU,b=(k+1)/28*TAU,q=t=>[x+Math.sin(t)*(r-.15),h+1.45,Math.cos(t)*(r-.15)];bar(B,'#e6b422',q(a),q(b),.03,4);bar(B,'#e6b422',[q(a)[0],h+.45,q(a)[2]],q(a),.025,4)}
      B.cyl('metal','#8a8f96',x,h+.4+r*.11,0,.5,.7,.4,12)}
    bar(B,'#8a8f96',[x,.9,r-.1],[x,.9,r+2.6],.22);if(!B.far)B.lathe('metal','#c8382c',x,.9,r+1.4,[[.28,-.12],[.34,0],[.28,.12]],10)}
  bar(B,'#8a8f96',[-W/2+2,.9,r+2.6],[W/2-2,.9,r+2.6],.24);if(!B.far)for(let x=-W/2+3;x<W/2-2;x+=4)bx(B,'cement','#8f8a80',x-.2,x+.2,0,.7,r+2.35,r+2.85);
  if(s.bund){for(const z of[-Z+.15,Z-.15])bx(B,'cement','#b9b2a4',-W/2,W/2,0,1,z-.15,z+.15);for(const x of[-W/2+.15,W/2-.15])bx(B,'cement','#b9b2a4',x-.15,x+.15,0,1,-Z+.3,Z-.3)}
  return{info:'Tank farm',plot:[W,Z*2],view:{az:28,el:20,zoom:1.05}}});

/* ---- factory shed ---- */
thing('Factory shed',C,{length:set.num('Length, m',18,60,6,36),width:set.num('Width, m',10,30,1,18),colour:set.pick('Roof sheet',['grey','blue','rust','green'],'grey'),goods:set.yes('Goods and machines inside',true),...seedS(7)},(B,s,X)=>{const L=s.length,W=s.width,H=6,R=W*.16,n=Math.round(L/6),rc={grey:'#aab0b6',blue:'#3f6fa8',rust:'#a0624a',green:'#4f7f5a'}[s.colour],st='#4a5058';
  bx(B,'cement','#9c968c',-L/2-.5,L/2+.5,-.3,.15,-W/2-.5,W/2+.5,{no:'-y'});
  for(let i=0;i<=n;i++){const x=-L/2+i*L/n;for(const z of[-W/2+.15,W/2-.15])bx(B,'metal',st,x-.11,x+.11,.15,H,z-.11,z+.11);bar(B,st,[x,H,-W/2+.15],[x,H+R,0],.1);bar(B,st,[x,H+R,0],[x,H,W/2-.15],.1);bar(B,st,[x,H,-W/2+.15],[x,H,W/2-.15],.08);
    if(!B.far){for(let k=1;k<6;k++){const z=-W/2+k*W/6,y=H+R*(1-Math.abs(z)/(W/2-.15));bar(B,st,[x,H,z],[x,Math.max(H,y),z],.045,4);bar(B,st,[x,H,z],[x,H+R*(1-Math.abs(z+W/6*(z<0?1:-1))/(W/2-.15)),z+W/6*(z<0?1:-1)],.04,4)}}}
  /* roof sheets with overhang, under side too */for(const e of[1,-1]){const q=[[-L/2-.6,H-.12,e*(W/2+.5)],[L/2+.6,H-.12,e*(W/2+.5)],[L/2+.6,H+R+.1,0],[-L/2-.6,H+R+.1,0]];B.quad('sheet',rc,...(e>0?q:[q[1],q[0],q[3],q[2]]));const u=q.map(p=>[p[0],p[1]-.06,p[2]]);B.quad('sheet','#8a9098',...(e>0?[u[1],u[0],u[3],u[2]]:u))}
  bx(B,'metal','#8a9098',-L/2-.6,L/2+.6,H+R+.04,H+R+.2,-.25,.25);if(!B.far)for(let x=-L/2+3;x<L/2-1;x+=6){B.cyl('metal','#c9cdd2',x,H+R+.15,0,.35,.35,.35,12);B.lathe('metal','#d9dde2',x,H+R+.5,0,[[.35,0],[.55,.18],[.45,.4],[.001,.55]],12)}
  /* back wall of brick below and sheet above, with gables; front open with low wall */bx(B,'brick','#ffffff',-L/2,L/2,.15,2.6,-W/2,-W/2+.18);bx(B,'sheet',rc,-L/2,L/2,2.6,H,-W/2+.02,-W/2+.08);
  for(const e of[-1,1]){const x=e*L/2;bx(B,'brick','#ffffff',x-.09,x+.09,.15,2.6,-W/2+.18,-W*.18);bx(B,'brick','#ffffff',x-.09,x+.09,.15,2.6,W*.18,W/2-.18);bx(B,'sheet',rc,x-.03,x+.03,2.6,H,-W/2,-W*.18);bx(B,'sheet',rc,x-.03,x+.03,2.6,H,W*.18,W/2);bx(B,'sheet',rc,x-.03,x+.03,4.8,H,-W*.18,W*.18);const t=[[x,H,-W/2],[x,H,W/2],[x,H+R,0]];B.tri('sheet',rc,t[0],t[1],t[2]);B.tri('sheet',rc,t[1],t[0],t[2])}
  B.at(L/2+.1,5.4,0,PI/2,()=>B.sign([['విశాఖ ఇంజనీరింగ్ వర్క్స్',1.2],['VIZAG ENGINEERING WORKS',.8]],0,0,0,W*.34,1,'#1f3d8f','#ffffff'));
  if(!B.far){for(let x=-L/2+3;x<L/2;x+=6){bar(B,st,[x,H-.1,0],[x,H-.7,0],.02,4);B.lathe('metal','#2f3a48',x,H-1,0,[[.34,0],[.1,.3],[.05,.34]],14);B.bulb(x,H-.96,0,.11,{light:false})}
    if(s.goods){for(let i=0;i<Math.floor(L/5);i++){const x=-L/2+2.5+i*5;if(i%2===0){/* machine */bx(B,'metal','#3f7a6a',x-1,x+1,.15,1.2,-W/2+1.2,-W/2+2.6,{r:.08});B.cyl('metal','#8a8f96',x-.4,1.2,-W/2+1.9,.35,.7,.35,14);bx(B,'metal','#e6b422',x+.2,x+.8,1.2,1.7,-W/2+1.5,-W/2+2.3,{r:.05})}else for(let k=0;k<6;k++)B.prop(['Wooden crate','Rice sack','Water drum'][k%3],x-1+(k%3)*1,.15,-W/2+1.3+Math.floor(k/3)*.9,k,{})}
      B.prop('Lorry',-L/2+5,.15,W*.12,0,{scale:.9})}}
  return{info:'Open front, long sheet roof',plot:[L+1,W+1],view:{az:24,el:14,zoom:1.05}}});

/* ---- warehouse with loading dock ---- */
thing('Warehouse with loading dock',C,{bays:set.int('Shutter bays',2,8,4),colour:set.pick('Walls',['cream','red brick','grey','blue'],'cream'),lorry:set.yes('Lorries at the dock',true),...seedS(8)},(B,s,X)=>{const n=s.bays,u=5,L=n*u+2,W=14,H=6.5,dock=1.1,zf=W/2,col={cream:'#e6d9b8','red brick':'#ffffff',grey:'#b9bcc0',blue:'#8fb0d8'}[s.colour],k=s.colour==='red brick'?'brick':'plaster';
  bx(B,'cement','#8f8a82',-L/2-1,L/2+1,-.3,.04,-W/2-.5,zf+9,{no:'-y'});bx(B,'cement','#a8a298',-L/2,L/2,.04,dock,-W/2,zf+1.8,{r:B.far?0:.04,no:'-y'});
  bx(B,k,col,-L/2,L/2,dock,H,-W/2,-W/2+.3);for(const e of[-1,1])bx(B,k,col,e*L/2-(e>0?.3:0),e*L/2+(e>0?0:.3),dock,H,-W/2+.3,zf);
  for(let i=0;i<=n;i++){const x=-n*u/2+i*u,a=i===0?-L/2+.3:x-.75,b=i===n?L/2-.3:x+.75;bx(B,k,col,a,b,dock,H,zf-.3,zf)}
  for(let i=0;i<n;i++){const x=-n*u/2+(i+.5)*u;bx(B,k,col,x-1.75,x+1.75,dock+3.6,H,zf-.3,zf);bx(B,'metal','#6f7f8a',x-1.75,x+1.75,dock,dock+3.6,zf-.2,zf-.14);if(!B.far){for(let y=dock+.12;y<dock+3.55;y+=.16)bx(B,'metal','#8a9aa6',x-1.73,x+1.73,y,y+.07,zf-.14,zf-.11);bx(B,'metal','#4a5058',x-1.85,x+1.85,dock+3.6,dock+3.95,zf,zf+.22);for(const e of[-1,1]){bx(B,'metal','#e6b422',x+e*1.82-.07,x+e*1.82+.07,dock,dock+3.6,zf,zf+.08);bx(B,'plastic','#1a1c20',x+e*1.4-.18,x+e*1.4+.18,.45,1.0,zf+1.8,zf+1.95,{r:.06})}B.sign([[String(i+1),1]],x,dock+4.3,zf+.01,.6,.5,'#1f3d8f','#ffffff')}}
  /* canopy, roof */bx(B,'sheet','#aab0b6',-L/2,L/2,H-.9,H-.82,zf,zf+2.4);if(!B.far)for(let i=0;i<=n;i++){const x=-n*u/2+i*u;bar(B,'#4a5058',[x,H-.9,zf+2.2],[x,H-2,zf],.05,5)}
  for(const e of[1,-1]){const q=[[-L/2-.3,H,e*(W/2+.3)],[L/2+.3,H,e*(W/2+.3)],[L/2+.3,H+2,0],[-L/2-.3,H+2,0]];B.quad('sheet','#9aa2aa',...(e>0?q:[q[1],q[0],q[3],q[2]]));const v=q.map(p=>[p[0],p[1]-.08,p[2]]);B.quad('sheet','#7a828a',...(e>0?[v[1],v[0],v[3],v[2]]:v))}
  for(const e of[-1,1]){const x=e*(L/2-.02),t=[[x,H,W/2],[x,H,-W/2],[x,H+1.98,0]];B.tri(k,col,...(e>0?t:[t[1],t[0],t[2]]));B.tri(k,col,...(e>0?[t[1],t[0],t[2]]:t))}
  B.sign([['గోదాము  WAREHOUSE',1]],0,H-.45,zf+.02,8,.7,'#8a1f2c','#ffe9b8');
  /* steps up the dock at one end */for(let i=0;i<5;i++)bx(B,'cement','#b4aea2',L/2+i*.3,L/2+(i+1)*.3,.04,dock-(i+1)*.2+.04,zf-.2,zf+1.4);
  if(!B.far){for(let i=0;i<n;i++){const x=-n*u/2+(i+.5)*u;if(i%2)for(let k2=0;k2<5;k2++)B.prop(k2%2?'Rice sack':'Wooden crate',x-1+(k2%3),dock,zf+.6+Math.floor(k2/3)*.7,k2)}if(s.lorry)for(let i=0;i<n;i+=2)B.prop('Lorry',-n*u/2+(i+.5)*u,.04,zf+6.2,PI/2)}
  return{info:'Loading dock to the front',plot:[L+2,W+10],view:{az:28,el:16,zoom:1.1}}});

/* ---- tall factory chimney ---- */
thing('Factory chimney',C,{height:set.num('Height, m',20,90,5,50),bands:set.yes('Red and white bands',true),smoke:set.yes('Smoke',true),...seedS(9)},(B,s,X)=>{const H=s.height,r0=H*.045+.3,r1=H*.022+.25,N=B.far?12:40,r=y=>mix(r0,r1,y/H);
  bx(B,'cement','#9c968c',-r0-1,r0+1,-.3,.6,-r0-1,r0+1,{no:'-y'});const m=10;for(let i=0;i<m;i++){const a=.6+i*(H-.6)/m,b=.6+(i+1)*(H-.6)/m,red=s.bands&&i>=m-5&&i%2===1;B.cyl('cement',red?'#c0392b':s.bands&&i>=m-5?'#f2efe6':'#b4aca0',0,a,0,r(a),b-a,r(b),N)}
  B.lathe('cement','#6a6660',0,H,0,[[r1,0],[r1+.18,.1],[r1+.18,.5],[r1-.15,.5],[r1-.15,0]],N);B.lathe('metal','#1a1a1c',0,H+.02,0,[[r1-.15,0],[.001,.01]],N);
  for(const k of[.55,.97]){const y=H*k;B.lathe('metal','#5a5e66',0,y,0,[[r(y),0],[r(y)+.9,0],[r(y)+.9,.08],[r(y),.08]],N);if(!B.far)for(let i=0;i<20;i++){const a=i/20*TAU,b=(i+1)/20*TAU,q=t=>[Math.sin(t)*(r(y)+.85),y+1.1,Math.cos(t)*(r(y)+.85)];bar(B,'#e6b422',q(a),q(b),.035,4);bar(B,'#e6b422',[q(a)[0],y+.05,q(a)[2]],q(a),.03,4)}for(let i=0;i<4;i++){const a=i*PI/2+.4;B.bulb(Math.sin(a)*(r(y)+.9),y+1.3,Math.cos(a)*(r(y)+.9),.18,{col:'#ff3020',light:false})}}
  if(!B.far){for(const x of[-.25,.25])bar(B,'#4a5058',[x,.6,r(0)+.18],[x,H,r(H)+.18],.035,5);for(let y=1;y<H;y+=.35)bar(B,'#4a5058',[-.25,y,r(y)+.18],[.25,y,r(y)+.18],.018,4);for(let y=3;y<H;y+=3)bar(B,'#4a5058',[0,y,r(y)-.02],[0,y,r(y)+.18],.03,4)}
  if(s.smoke){const n=B.far?8:18,g=new T.IcosahedronGeometry(1,B.far?1:2),mt=new T.MeshStandardMaterial({color:'#b9b6b2',roughness:1,transparent:true,opacity:.2,depthWrite:false}),P=Array.from({length:n},(_,i)=>{const p=new T.Mesh(g,mt);p.castShadow=false;p.userData.noLod=true;X.add(p);return p});
    const go=t=>P.forEach((p,i)=>{const k=((t*.07+i/n)%1),sc=r1*(.55+k*2.2);p.position.set(k*k*H*.45+Math.sin(i*2.3+t*.4)*k*2,H+.8+k*H*.3,Math.sin(i*1.7)*k*3);p.scale.setScalar(sc*(k>.85?(1-k)/.15:1)+.01)});go(0);X.update(go)}
  return{info:'Industrial chimney',plot:[r0*2+2,r0*2+2],view:{az:20,el:8,zoom:1.05}}});

/* ---- breakwater with beacon, and a jetty ---- */
thing('Breakwater with beacon',C,{length:set.num('Length, m',20,100,5,50),beacon:set.yes('Beacon at the end',true),...seedS(10)},(B,s,X)=>{const L=s.length,x0=-L/2,x1=L/2;let k=(s.seed||1)*131+7;const R=(a,b)=>{k=(k*16807)%2147483647;return a+(b-a)*k/2147483647};
  /* core bank */const sec=[[-7,-1.5],[-3,2.4],[3,2.4],[7,-1.5]];for(let i=0;i<3;i++)B.quad('stone','#6f6a62',[x0,sec[i][1],sec[i][0]],[x0,sec[i+1][1],sec[i+1][0]],[x1,sec[i+1][1],sec[i+1][0]],[x1,sec[i][1],sec[i][0]]);
  for(const[x,fl]of[[x0,0],[x1,1]]){const p=sec.map(q=>[x,q[1],q[0]]);if(fl){B.tri('stone','#6f6a62',p[0],p[2],p[1]);B.tri('stone','#6f6a62',p[0],p[3],p[2])}else{B.tri('stone','#6f6a62',p[0],p[1],p[2]);B.tri('stone','#6f6a62',p[0],p[2],p[3])}}
  bx(B,'cement','#b4aea2',x0,x1,2.3,2.75,-2.2,2.2);
  /* armour: concrete tetrapods on the sea side, rocks on the harbour side */
  const tetra=(x,y,z,sz,a,b)=>B.at(x,y,z,a,()=>{const D=[[0,1,0],[.94,-.33,0],[-.47,-.33,.82],[-.47,-.33,-.82]];for(const d of D){const e=[d[0]*sz,d[1]*sz,d[2]*sz];B.pipe('cement',b,[[0,0,0],[e[0]*.55,e[1]*.55,e[2]*.55]],sz*.3,B.far?4:8);B.pipe('cement',b,[[e[0]*.55,e[1]*.55,e[2]*.55],e],sz*.2,B.far?4:8)}},R(-.4,.4));
  for(let x=x0+1;x<x1;x+=B.far?3.6:1.8)for(let row=0;row<3;row++){const z=3.2+row*1.5+R(-.3,.3),y=2.1-row*1.25+R(-.2,.2),a=R(0,6),sz=R(1,1.3)*(B.far?1.5:1),c=R(0,1)<.5?'#a8a298':'#958f86';tetra(x+R(-.4,.4),y,z,sz,a,c)}
  for(let x=x0+.8,i=0;x<x1;x+=B.far?3.2:1.5,i++)for(let row=0;row<3;row++){const z=-3-row*1.45+R(-.3,.3),y=1.6-row*1.2,sc=R(.7,1.1),a=R(0,6);if(B.far)B.lathe('stone','#7a746a',x,y-.3,z,[[sc*1.1,0],[sc*.9,sc*.8],[.01,sc*1.1]],5);else B.prop('Single rock',x+R(-.3,.3),y-.4,z,a,{scale:sc*.8,variant:(i+row)%3})}
  if(s.beacon){const x=x1-2.2;B.cyl('cement','#d9d2c6',x,2.75,0,1.5,.6,1.4,B.far?10:24);for(let i=0;i<4;i++)B.cyl('plaster',i%2?'#f2efe6':'#c0392b',x,3.35+i*1.5,0,1-i*.1,1.5,.9-i*.1,B.far?10:24);B.lathe('metal','#3a3d44',x,9.35,0,[[.62,0],[.95,.1],[.95,.22],[.55,.22]],B.far?10:20);B.cyl('pane','#bfe0ff',x,9.57,0,.5,.8,.5,B.far?8:16);B.lathe('metal','#c0392b',x,10.37,0,[[.65,0],[.4,.4],[.001,.62]],B.far?8:16);B.bulb(x,9.95,0,.28,{col:'#ffd060',light:false})}
  return{info:'y = 0 is the sea surface; tetrapods face the open sea (+z)',plot:[L,17],view:{az:36,el:22,zoom:1.05}}});
thing('Jetty on piles',C,{length:set.num('Length, m',12,80,4,36),width:set.num('Width, m',4,12,.5,7),bollards:set.yes('Bollards and tyre fenders',true),...seedS(11)},(B,s,X)=>{const L=s.length,W=s.width,y=2.2,n=Math.round(L/4);
  bx(B,'cement','#b4aea2',-L/2,L/2,y-.45,y,-W/2,W/2,{r:B.far?0:.05});bx(B,'cement','#8f8a80',-L/2,L/2,y-.75,y-.45,-W/2+.3,-W/2+.7);bx(B,'cement','#8f8a80',-L/2,L/2,y-.75,y-.45,W/2-.7,W/2-.3);
  for(let i=0;i<=n;i++){const x=-L/2+.4+i*(L-.8)/n;for(const z of[-W/2+.5,W/2-.5]){B.cyl('cement','#7a766c',x,-2,z,.28,y-.45+2,.28,B.far?6:14);if(!B.far)B.cyl('mud','#4a5a3a',x,-.3,z,.295,.7,.295,14)}if(!B.far)bar(B,'#5a5650',[x,.2,-W/2+.5],[x,y-.9,W/2-.5],.09)}
  bx(B,'metal','#e6b422',-L/2,L/2,y,y+.14,W/2-.22,W/2-.06);
  if(s.bollards)for(let x=-L/2+2;x<L/2-1;x+=5){B.lathe('metal','#1f2126',x,y,W/2-.6,[[.22,0],[.2,.05],[.12,.12],[.11,.4],[.22,.48],[.2,.56],[.001,.6]],B.far?8:18);B.at(x+1.6,y-.75,W/2+.16,0,()=>{const m=B.far?8:20;B.pipe('plastic','#1a1c20',Array.from({length:m+1},(_,i)=>{const a=i/m*TAU;return[Math.cos(a)*.45,Math.sin(a)*.45,0]}),.16,B.far?5:10);if(!B.far)for(const e of[-.3,.3])bar(B,'#8a8f96',[e,.34,0],[e,.75,-.18],.02,4)})}
  if(!B.far){for(let x=-L/2+1;x<L/2;x+=8){bar(B,'#2f4a3c',[x,y,-W/2+.3],[x,y+3.6,-W/2+.3],.07);bx(B,'metal','#2f4a3c',x-.2,x+.2,y+3.55,y+3.75,-W/2+.2,-W/2+.7);B.bulb(x,y+3.5,-W/2+.55,.11,{light:false})}
    for(let k=0;k<5;k++)B.prop(['Wooden crate','Water drum','Rice sack'][k%3],-L/2+3+k*.9,y,-W/4,k)}
  return{info:'y = 0 is the sea surface; boats tie up on the +z side',plot:[L,W],view:{az:34,el:18,zoom:1.05}}});
