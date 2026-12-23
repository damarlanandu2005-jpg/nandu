/* YOUR small things library, unchanged. export THINGS */
import * as K0 from '../00_core/ricks_style_kit.js';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';import '../00_core/fonts.js';
const T=K0.T,K={...K0,RoundedBoxGeometry};
const n0=K0.ASSETS.length;
/* a_0lib.js */
{
/* shared helpers for the kitchen/food set (K.KA) */
const {T,mat,put,tex,rnd,grain}=K;
const V=(a)=>new T.Vector3(...a),C={};
const once=(k,f)=>C[k]||(C[k]=f());
/* brushed steel / brass / copper, with their own bright studio reflection */
const studio=()=>once('env',()=>{const t=tex(512,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);[[0,'#6f8fc4'],[.3,'#dbe8ff'],[.47,'#ffffff'],[.53,'#5d6478'],[.72,'#a9aeb9'],[1,'#8d8f98']].forEach(a=>gr.addColorStop(...a));g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.filter='blur(5px)';for(const[x,y,W,H,c]of[[40,40,50,110,'#ffffff'],[190,20,90,50,'#ffffff'],[330,60,24,120,'#fff0d0'],[420,30,60,80,'#ffffff'],[120,95,20,70,'#30405e'],[270,90,30,60,'#3a4560']]){g.fillStyle=c;g.fillRect(x,y,W,H)}});t.mapping=T.EquirectangularReflectionMapping;return t});
const brushed=(c,rough=.24,metal=.93)=>once('br'+c+rough,()=>{const t=tex(256,256,(g,w,h)=>{g.fillStyle='#f8f8f8';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){const v=232+Math.random()*23|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(0,Math.random()*h,w,1)}});
 return new T.MeshStandardMaterial({color:c,map:t,roughness:rough,metalness:metal*.93,envMapIntensity:1.05,envMap:studio(),side:T.DoubleSide})});
const steel=()=>brushed('#dfe7f2',.2),steelD=()=>brushed('#aab2bd',.3),brass=()=>brushed('#f0c25a',.25);
const textured=(key,w,h,draw,o={})=>once('tx'+key,()=>new T.MeshStandardMaterial({map:tex(w,h,draw),roughness:.7,side:T.DoubleSide,...o}));
const speck=(base,dots,n,o={})=>textured('s'+base+dots+n,256,256,grain(base,dots,n),o);
/* lathe from [r,y] pairs; repeat a point for a crisp edge */
const lathe=(p,m,prof,x=0,y=0,z=0,seg=40)=>put(p,new T.LatheGeometry(prof.map(a=>new T.Vector2(Math.max(a[0],.00001),a[1])),seg),m,x,y,z);
/* smooth profile through control points */
const smooth=(a,n=36)=>new T.SplineCurve(a.map(p=>new T.Vector2(...p))).getPoints(n).map(v=>[v.x,v.y]);
/* open vessel: outer radius bottom/top, height, wall, rounded base */
const vessel=(p,m,rb,rt,h,o={})=>{const w=o.w||.0025,b=Math.min(o.bev||.008,rb*.5,h*.3),x=o.x||0,y=o.y||0,z=o.z||0;
 const g=lathe(p,m,[[0,0],[rb-b,0],[rb-b*.3,b*.3],[rb,b],...(o.mid||[]),[rt,h],[rt,h],[rt-w,h],[rt-w,h],...(o.mid?[...o.mid].reverse().map(a=>[a[0]-w,a[1]]):[]),[rb-w,b+w],[rb-b,w*1.5],[0,w*1.5]],x,y,z,o.seg||40);
 if(o.rim!==0)ring(p,m,x,y+h,z,rt-w/2,o.rim||w*1.1,o.seg||40);return g};
const ring=(p,m,x,y,z,R,r,seg=36,arc=Math.PI*2)=>{const o=put(p,new T.TorusGeometry(R,r,r<.002?4:7,seg,arc),m,x,y,z);o.rotation.x=Math.PI/2;return o};
const ball=(p,m,x,y,z,rx,ry=rx,rz=rx,seg=14)=>{const o=put(p,new T.SphereGeometry(1,seg,Math.ceil(seg*.7)),m,x,y,z);o.scale.set(rx,ry,rz);return o};
/* low-poly tube along points with optional radius taper fn(u) */
const pipe=(p,m,pts,r,seg=20,rad=8,taper)=>{const c=new T.CatmullRomCurve3(pts.map(V)),g=new T.TubeGeometry(c,seg,r,rad);
 if(taper){const a=g.attributes.position,v=new T.Vector3();for(let i=0;i<=seg;i++){const u=i/seg,q=c.getPointAt(u),k=taper(u);for(let j=0;j<=rad;j++){const n=i*(rad+1)+j;v.fromBufferAttribute(a,n).sub(q).multiplyScalar(k).add(q);a.setXYZ(n,v.x,v.y,v.z)}}g.computeVertexNormals()}
 const o=put(p,g,m);if(!taper)for(const q of[pts[0],pts[pts.length-1]])ball(p,m,...q,r,r,r,5);return o};
const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
/* many small grains on a dome */
const grains=(p,m,x,y,z,R,H,n,s,sx=2.2)=>{const im=new T.InstancedMesh(new T.OctahedronGeometry(s,0),typeof m==='string'?mat.gloss(m):m,n),d=new T.Object3D();
 for(let i=0;i<n;i++){const a=rnd(0,6.283),r=Math.sqrt(rnd())*R;d.position.set(x+Math.cos(a)*r,y+H*Math.sqrt(Math.max(0,1-(r/R)**2))+rnd(-.3,.5)*s,z+Math.sin(a)*r);d.rotation.set(rnd(-.4,.4),rnd(0,3),rnd(-.4,.4));d.scale.set(sx,.8,.8);d.updateMatrix();im.setMatrixAt(i,d.matrix)}
 im.castShadow=im.receiveShadow=true;p.add(im);return im};
/* lumpy mound */
const mound=(p,m,x,y,z,R,H,bump=.06,seg=32)=>{const g=new T.SphereGeometry(1,seg,10,0,6.2832,0,Math.PI/2),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),k=1+bump*Math.sin(X*11+Z*7)*Math.sin(Z*13-X*5)*Math.min(1,Y*3);a.setXYZ(i,X*k*R,Y*k*H,Z*k*R)}
 g.computeVertexNormals();return put(p,g,m,x,y,z)};
const leaf=(p,m,x,y,z,len,wid,ry=0,tilt=.3)=>{const g=new T.PlaneGeometry(len,wid,10,4),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const u=a.getX(i)/len+.5,v=a.getY(i)/wid*2,w=Math.pow(Math.sin(Math.PI*Math.min(.98,u*.96+.02)),.8);a.setXYZ(i,u*len,Math.abs(v)*wid*.18*w+Math.sin(u*3)*len*.08,v*wid/2*w)}
 g.computeVertexNormals();const o=put(p,g,m,x,y,z);o.rotation.set(0,ry,tilt,'YZX');
 pipe(o,'#7fa83a',[[0,0,0],[len*.5,Math.sin(1.5)*len*.08,0],[len*.95,Math.sin(2.85)*len*.08,0]],wid*.015,8,4);return o};
const soft=()=>once('soft',()=>tex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}));
/* steam puffs: returns update(t, strength) */
const steam=(p,x,y,z,h,s,n=7)=>{const a=[];for(let i=0;i<n;i++){const q=new T.Sprite(new T.SpriteMaterial({map:soft(),transparent:true,depthWrite:false,opacity:0}));q.position.set(x,y,z);q.scale.setScalar(.001);p.add(q);a.push(q)}
 return(t,k=1)=>a.forEach((q,i)=>{const u=(t*.45+i/n)%1;q.position.set(x+Math.sin(u*7+i)*s*.5*u,y+u*h,z+Math.cos(u*5+i*2)*s*.3*u);q.scale.setScalar(s*(.4+u*1.4));q.material.opacity=k*.4*Math.sin(Math.PI*u);q.visible=k>0})};
const ease=(cur,to,k=.12)=>cur+(to-cur)*k;
/* toggle animator: returns {set(v), tick(t)->value}; converges by t=3 */
const toggle=()=>{let to=0,v=0;return{set:o=>{to=o?1:0},tick:()=>{v=ease(v,to,.14);if(Math.abs(v-to)<.002)v=to;return v}}};
const box=(p,m,x,y,z,w,h,d,r=.004)=>put(p,new K.RoundedBoxGeometry(w,h,d,Math.max(w,h,d)>.09?2:1,Math.max(.0006,Math.min(r,w/2.05,h/2.05,d/2.05))),typeof m==="string"?mat.gloss(m):m,x,y,z);
K.KA={smooth,studio,box,V,once,brushed,steel,steelD,brass,textured,speck,lathe,vessel,ring,ball,pipe,grp,grains,mound,leaf,steam,toggle};

}
/* a_1vessels.js */
{
const {asset,mat,put,cyl,tex,rnd,T}=K;
const rbox=K.KA.box;
const {steel,steelD,brass,brushed,textured,speck,lathe,vessel,ring,ball,pipe,grp,grains,mound,steam,toggle,smooth}=K.KA;
const black=()=>mat.matte('#232227',{roughness:.45});

asset('Steel tumbler','Kitchen',()=>{const g=grp(new T.Group()),s=steel();const G=g.parent;
 vessel(G,s,.031,.039,.108,{w:.0016,rim:.0022,mid:[[.0318,.028],[.033,.03],[.0322,.033],[.0355,.078],[.037,.08],[.0362,.083]]});
 for(const[y,r]of[[.012,.0312],[.092,.0374]])ring(G,steelD(),0,y,0,r,.0005);
 /* davara (katora) behind */
 vessel(G,s,.034,.05,.038,{x:.098,z:-.015,w:.0016,rim:.0035});
 const water=textured('water',64,64,(c)=>{c.fillStyle='#a8cbe0';c.fillRect(0,0,64,64)},{roughness:.05,metalness:.4});
 put(G,new T.CircleGeometry(.0355,32),water,0,.088,0).rotation.x=-Math.PI/2;return{group:G}});

/* ---------- meal plate ---------- */
const plate=(G,R)=>{const s=steel();lathe(G,s,[[0,.001],[R*.8,.001],[R*.86,0],[R*.9,.002],[R*.99,.017],[R,.019],[R*.985,.021],[R*.97,.019],[R*.88,.007],[R*.84,.0055],[0,.0055]],0,0,0,56);ring(G,s,0,.0195,0,R*.99,.0028,56);
 for(const r of[.62,.66])ring(G,steelD(),0,.0056,0,R*r,.0004,56)};
const bowl=(G,x,z,r,col,dots,y=.0055)=>{vessel(G,steel(),r*.68,r,r*.85,{x,z,y,w:.0012,rim:.0022,seg:28});
 const f=put(G,new T.CircleGeometry(r*.91,24),speck(col,dots,160,{roughness:.3}),x,y+r*.66,z);f.rotation.x=-Math.PI/2};
const rice=(G,x,y,z,R,H,col='#fdfaf0',g2='#ffffff',n=420)=>{mound(G,speck(col,['#e9e2cc','#ffffff','#f3eedd'],900),x,y,z,R,H);grains(G,g2,x,y,z,R*.96,H*1.02,n,.0019)};
const leafbits=(G,x,y,z,R,n,col='#3f8a2a')=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),r=rnd(0,R);const o=ball(G,col,x+Math.cos(a)*r,y,z+Math.sin(a)*r,.006,.0012,.0035,6);o.rotation.y=rnd(0,3)}};

asset('Steel plate with meal','Kitchen',()=>{const G=new T.Group(),R=.17;plate(G,R);
 rice(G,.0,.005,.04,.062,.04);mound(G,speck('#e9a21c',['#c97a0c','#f4c23a'],300,{roughness:.35}),.012,.038,.04,.026,.011,.15,20);leafbits(G,.012,.05,.04,.014,4);
 bowl(G,-.095,-.04,.043,'#e9a71e',['#c98a10','#3f8a2a','#c8321a']);bowl(G,-.02,-.107,.043,'#c6431a',['#8d2410','#e8641c','#f0a22a']);bowl(G,.066,-.095,.04,'#fbf8ee',['#eeeadc','#ffffff']);
 /* chapati */
 const roti=textured('roti',256,256,(c)=>{c.fillStyle='#e7b868';c.fillRect(0,0,256,256);for(let i=0;i<46;i++){const x=rnd(20,236),y=rnd(20,236),r=rnd(4,16),gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(120,62,18,.9)');gr.addColorStop(1,'rgba(150,90,30,0)');c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,7);c.fill()}});
 for(let i=0;i<2;i++){const c=cyl(G,roti,-.085+i*.008,.008+i*.005,.045-i*.008,.058,.004,.056,36);c.rotation.y=i*2}
 /* pickle, onion, lemon, papad */
 mound(G,speck('#b41f10',['#7c1408','#e8641c','#f6c927'],200,{roughness:.25}),.11,.005,-.022,.022,.012,.3,16);
 for(const[x,z,r]of[[.108,.04,.018],[.095,.058,.016]]){ring(G,'#a5436e',x,.009,z,r,.0028,20);ring(G,'#f4e3ee',x,.009,z,r*.68,.0024,18)}
 const lm=grp(G,.072,.006,.098);put(lm,new T.SphereGeometry(.022,18,8,0,3.1416),mat.gloss('#e3d21e')).rotation.x=Math.PI/2;const lf=put(lm,new T.CircleGeometry(.021,18),textured('lemon',128,128,(c)=>{c.fillStyle='#f4ee9a';c.beginPath();c.arc(64,64,64,0,7);c.fill();c.strokeStyle='#fffbe0';c.lineWidth=5;for(let i=0;i<9;i++){c.beginPath();c.moveTo(64,64);c.lineTo(64+Math.cos(i*.7)*60,64+Math.sin(i*.7)*60);c.stroke()}}),0,.0008,0);lf.rotation.x=-Math.PI/2;
 const pg=new T.CircleGeometry(.056,36),a=pg.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);a.setZ(i,Math.sin(x*130)*Math.cos(y*110)*.0028+(x*x+y*y)*2)}pg.computeVertexNormals();
 const pa=put(G,pg,speck('#f0d27a',['#c9933a','#fbe6a0','#5a4a28'],260),.093,.02,-.0);pa.position.set(.085,.022,-.012);pa.rotation.set(-Math.PI/2+.22,.18,0);return{group:G}});

asset('Tiffin carrier','Kitchen',()=>{const G=new T.Group(),s=steel(),sd=steelD(),r=.072,h=.062,T3=[],O=toggle();
 const food=[['#f1ead2',['#ffffff','#e6dcc0']],['#e9a71e',['#c98a10','#3f8a2a','#c8321a']],['#c6431a',['#8d2410','#e8641c','#3f8a2a']]];
 for(let i=0;i<3;i++){const t=grp(G,0,.008+i*(h+.003),0);vessel(t,s,r,r,h,{rim:.0032,bev:.01});ring(t,sd,0,.012,0,r+.0005,.001);ring(t,sd,0,h-.008,0,r+.0005,.001);
  const f=put(t,new T.CircleGeometry(r-.004,32),speck(...food[i],260,{roughness:.35}),0,h-.012,0);f.rotation.x=-Math.PI/2;
  for(const k of[-1,1])rbox(t,sd,k*(r+.003),h*.5,0,.006,.026,.022,.002);T3.push(t)}
 const lid=grp(G,0,.008+3*(h+.003),0);lathe(lid,s,[[r+.002,-.004],[r+.003,.004],[r*.9,.012],[r*.45,.017],[0,.018]]);ring(lid,s,0,.0,0,r+.002,.0028);ring(lid,sd,0,.0125,0,r*.7,.001);
 cyl(lid,brass(),0,.022,0,.011,.009,.008);ball(lid,brass(),0,.03,0,.009,.007,.009);
 /* carrier frame with locking handle */
 const H=.008+3*(h+.003)+.014;const fr=grp(G);
 for(const k of[-1,1]){rbox(fr,s,k*(r+.008),H/2,0,.005,H,.019,.002);rbox(fr,sd,k*(r+.008),.008,0,.01,.012,.024,.003)}
 rbox(fr,s,0,.004,0,2*r+.02,.006,.019,.002);
 const bar=grp(G,0,H,0);pipe(bar,s,[[-r-.008,-.004,0],[-r*.8,.035,0],[-r*.35,.055,0],[0,.058,0],[r*.35,.055,0],[r*.8,.035,0],[r+.008,-.004,0]],.0045,32,10);
 const grip=cyl(bar,black(),0,.058,0,.0085,.05);grip.rotation.z=Math.PI/2;for(const x of[-.027,.027]){const q=ring(bar,brass(),x,.058,0,.0085,.0022,16);q.rotation.set(0,Math.PI/2,0)}
 const y0=T3.map(t=>t.position.y),ly=lid.position.y;
 return{group:G,actions:{'Open':O.set},update(){const v=O.tick();
  /* handle swings back, then lid and tiers fan out */
  bar.rotation.x=-1.9*v;bar.position.y=H-v*.004;fr.visible=true;lid.position.set(.165*v,ly*(1-v)+.0045*v,.04*v);
  T3[2].position.set(-.165*v,y0[2]*(1-v),.04*v);T3[1].position.set(0,y0[1]*(1-v),.175*v);bar.visible=true;fr.scale.set(1,1,1);fr.position.z=-.001*v;T3[0].position.y=y0[0]}}});

asset('Pressure cooker','Kitchen',()=>{const G=new T.Group(),s=brushed('#dfe4ea',.3),O=toggle(),r=.105;
 vessel(G,s,r*.93,r,.14,{w:.004,rim:.004,mid:[[r*.99,.04],[r*1.02,.08]],bev:.022});
 const lid=grp(G,0,.14,0);lathe(lid,steel(),[[r+.002,0],[r+.003,.007],[r*.93,.013],[r*.82,.012],[r*.8,.018],[r*.45,.03],[0,.034]]);ring(lid,black(),0,.001,0,r+.001,.0032);
 const nz=cyl(lid,steelD(),0,.04,0,.011,.016,.008);const wt=grp(lid,0,.048,0);cyl(wt,black(),0,.01,0,.015,.018,.012);cyl(wt,black(),0,.022,0,.006,.008,.006);ball(wt,black(),0,.027,0,.007,.004,.007);ring(wt,brass(),0,.003,0,.0145,.002,20);
 cyl(lid,'#c8321a',.045,.032,-.03,.007,.008);cyl(lid,brass(),-.05,.031,-.02,.006,.008);
 /* long handles */
 for(const[p,y]of[[lid,.014],[G,.124]]){const x0=r*.9;rbox(p,steelD(),x0+.012,y,0,.028,.012,.034,.004);rbox(p,black(),x0+.085,y,0,.128,.02,.032,.009);
  ring(p,steelD(),x0+.137,y,0,.006,.002,14);for(const x of[.04,.06,.08,.1])rbox(p,mat.gloss('#3a3940'),x0+x,y+(p===G?-.01:.01),0,.008,.003,.026,.001)}
 const sh=grp(G,-r-.012,.118,0);pipe(sh,black(),[[.014,0,-.035],[-.012,0,-.032],[-.02,0,0],[-.012,0,.032],[.014,0,.035]],.0085,24,10);
 ring(G,steelD(),0,.03,0,r*.985,.0012);
 const rp=put(G,new T.CircleGeometry(r-.008,32),speck('#f3e7c4',['#e9b02a','#ffffff','#d99a1a'],500),0,.11,0);rp.rotation.x=-Math.PI/2;
 const st=steam(G,0,.215,0,.16,.035,9),W=toggle();
 return{group:G,actions:{'Whistle':W.set,'Open':O.set},update(t){const w=W.tick(),v=O.tick();st(t,w*(1-v)*1.6);wt.rotation.z=Math.sin(t*40)*.14*w*(1-v);wt.position.y=.048+Math.abs(Math.sin(t*23))*.004*w;
  lid.position.set(-.07*v,.14+.085*v,-.02*v);lid.rotation.set(0,-.6*v,.3*v)}}});

asset('Kadai','Kitchen',()=>{const G=new T.Group(),m=brushed('#5a5d66',.38,.85),R=.165,H=.082;
 const pr=[];for(let i=0;i<=12;i++){const u=i/12;pr.push([.045+(R-.045)*Math.sin(u*1.35)/Math.sin(1.35),H*(1-Math.cos(u*1.35))/(1-Math.cos(1.35))])}
 lathe(G,m,[[0,0],[.04,0],...pr,[R+.012,H+.001],[R+.012,H+.004],[R,H+.005],...pr.reverse().map(a=>[a[0]-.005,a[1]+.005]),[0,.005]],0,0,0,48);
 ring(G,steelD(),0,H+.004,0,R+.011,.0035,48);
 for(const k of[-1,1]){pipe(G,m,[[k*(R-.002),H-.004,-.05],[k*(R+.035),H+.012,-.04],[k*(R+.05),H+.018,0],[k*(R+.035),H+.012,.04],[k*(R-.002),H-.004,.05]],.007,24,10);
  for(const z of[-.05,.05])ball(G,brass(),k*(R+.001),H-.006,z,.006,.008,.008,10)}
 const cur=put(G,new T.CircleGeometry(.14,40),speck('#c4531a',['#a83a10','#e8781c','#d9621c'],500,{roughness:.25}),0,.054,0);cur.rotation.x=-Math.PI/2;
 const cols=['#f0b428','#e2491c','#3f8a2a','#f3e0b0','#c8321a'];
 for(let i=0;i<46;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd())*.115,c=cols[i%5];if(c==='#3f8a2a')ball(G,c,Math.cos(a)*r,.058,Math.sin(a)*r,.012,.004,.007,8).rotation.y=a;else{const q=rbox(G,mat.gloss(c),Math.cos(a)*r,.056,Math.sin(a)*r,.022,.016,.019,.006);q.rotation.set(rnd(-.4,.4),a,rnd(-.4,.4))}}
 /* wooden spatula resting */
 const wd=mat.gloss('#b4762f');pipe(G,wd,[[.02,.066,.02],[.1,.092,.06],[.23,.14,.12]],.008,12,10);const bl=rbox(G,wd,.005,.064,.012,.055,.009,.04,.004);bl.rotation.set(0,-.5,.2);
 const st=steam(G,0,.07,0,.16,.05);return{group:G,update:t=>st(t,.55)}});

asset('Cooking pot with lid','Kitchen',()=>{const G=new T.Group(),O=toggle(),s=steel(),r=.12,h=.13;
 vessel(G,s,r*.94,r,h,{rim:.0045,bev:.03,w:.003});ring(G,brass(),0,.1,0,r+.0005,.0016);ring(G,brass(),0,.09,0,r+.0002,.0008);
 /* copper bottom */
 lathe(G,brushed('#d9804a',.28),[[0,-.0006],[r*.7,-.0006],[r*.9,.006],[r*.945,.022],[r*.955,.032]]);
 for(const k of[-1,1]){pipe(G,s,[[k*(r-.004),h-.028,-.038],[k*(r+.03),h-.016,-.03],[k*(r+.033),h-.016,.03],[k*(r-.004),h-.028,.038]],.0065,20,10);for(const z of[-.038,.038])ball(G,brass(),k*(r+.001),h-.028,z,.005,.008,.008,8)}
 const f=put(G,new T.CircleGeometry(r-.004,36),speck('#e6a11c',['#c98a10','#3f8a2a','#c8321a','#f4c23a'],600,{roughness:.22}),0,h-.035,0);f.rotation.x=-Math.PI/2;
 const lid=grp(G,0,h+.002,0);lathe(lid,s,[[r+.006,0],[r+.004,.006],[r*.82,.022],[r*.4,.034],[0,.037]]);ring(lid,s,0,.001,0,r+.005,.0032);ring(lid,steelD(),0,.021,0,r*.83,.001);
 cyl(lid,brass(),0,.041,0,.012,.01,.009);ball(lid,black(),0,.056,0,.021,.015,.021);ring(lid,brass(),0,.046,0,.012,.0025,16);
 const st=steam(G,0,h-.02,0,.19,.055);
 return{group:G,actions:{'Open':O.set},update(t){const v=O.tick();lid.position.set(-.26*v,h+.002-(h-.04)*v,.02*v);lid.rotation.z=.33*v;st(t,v)}}});

asset('Ladles set','Kitchen',()=>{const G=new T.Group(),s=steel();
 /* holder */
 vessel(G,brushed('#d6dbe2',.28),.056,.06,.12,{rim:.0045,bev:.012});for(const y of[.022,.098])ring(G,brass(),0,y,0,.059,.0022);
 for(let i=0;i<16;i++){const a=i/16*6.283;const d=ball(G,black(),Math.cos(a)*.058,.06,Math.sin(a)*.058,.0045,.014,.0045,8);d.rotation.y=-a}
 const make=(i,a,type)=>{const t=grp(G,Math.cos(a)*.018,.012,Math.sin(a)*.018);t.rotation.set(Math.sin(a)*.3,0,-Math.cos(a)*.3);
  const L=.27+ (i%3)*.012;pipe(t,s,[[0,0,0],[0,L*.5,0],[0,L,0]],.0042,8,8);
  const gr=cyl(t,type>2?mat.gloss('#9a5a24'):black(),0,L*.82,0,.0068,.07,.0058,14);ring(t,brass(),0,L*.82-.035,0,.0065,.0018,14);
  const e=ring(t,s,0,L+.008,0,.009,.0026,16);e.rotation.set(0,-a,0);
  const hd=grp(t,0,0,0);hd.position.y=L;const tip=grp(t,0,L,0);
  return{t,L}};
 const tools=[];
 for(let i=0;i<5;i++){const a=i/5*6.283+.3,t=grp(G,Math.cos(a)*.016,.035,Math.sin(a)*.016);t.rotation.set(Math.sin(a)*.34,0,-Math.cos(a)*.34);
  const L=.24+(i%3)*.018,wood=i===3;pipe(t,wood?mat.gloss('#b4762f'):s,[[0,0,0],[0,L*.5,0],[0,L,0]],wood?.0065:.0042,8,8);
  const head=grp(t,0,L,0);head.rotation.y=-.6;
  if(i===0){const c=put(head,new T.SphereGeometry(.035,24,10,0,6.283,Math.PI/2,Math.PI/2),s,0,.03,.004);c.rotation.x=-.9;ring(head,s,0,.03,.004,.035,.0022).rotation.x=Math.PI/2-.9}
  else if(i===1){const d=cyl(head,s,0,.035,0,.036,.004,.036,28);d.rotation.x=Math.PI/2;for(let k=0;k<13;k++){const q=k?(k<7?.014:.026):0,b=k*1.05;const h=cyl(head,black(),Math.cos(b)*q,.035+Math.sin(b)*q,0,.0036,.0052,.0036,8);h.rotation.x=Math.PI/2}}
  else if(i===2){rbox(head,s,0,.036,0,.056,.068,.004,.0018);for(const x of[-.014,0,.014])rbox(head,black(),x,.04,0,.005,.04,.0048,.0018)}
  else if(i===3){const b=ball(head,mat.gloss('#b4762f'),0,.035,0,.028,.042,.007)}
  else{for(let k=0;k<4;k++){const c=put(head,new T.TorusGeometry(.024,.0016,6,24),s,0,.036,0);c.scale.y=1.6;c.rotation.y=k*Math.PI/4}}
  if(!wood){cyl(t,black(),0,L*.8,0,.0064,.06,.0056,12);ring(t,brass(),0,L*.8-.031,0,.0064,.0016,12)}}
 return{group:G}});

asset('Clay water pot','Kitchen',()=>{const G=new T.Group();
 const clay=textured('clay',512,256,(c,w,h)=>{K.grain('#b9582c',['#a44a22','#c96a3a','#d07a48','#97421e'],2600)(c,w,h);
  c.fillStyle='#f6ead0';const y=h*.44;for(const d of[-26,26]){c.fillRect(0,y+d,w,4)}for(let i=0;i<16;i++){const x=i*32+16;c.beginPath();c.moveTo(x,y-18);c.lineTo(x+12,y);c.lineTo(x,y+18);c.lineTo(x-12,y);c.fill();c.fillStyle='#2f8f3a';c.beginPath();c.arc(x,y,5,0,7);c.arc(x+16,y,3,0,7);c.fill();c.fillStyle='#f6ead0'}},{roughness:.6});
 /* wooden-look iron stand */
 const ir=mat.paint('#1f5a48');ring(G,ir,0,.1,0,.095,.007);ring(G,ir,0,.02,0,.11,.005);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;pipe(G,ir,[[Math.cos(a)*.125,.006,Math.sin(a)*.125],[Math.cos(a)*.1,.05,Math.sin(a)*.1],[Math.cos(a)*.097,.105,Math.sin(a)*.097]],.0065,10,8)}
 const p=grp(G,0,.062,0);lathe(p,clay,[[0,0],...smooth([[.05,.002],[.095,.022],[.135,.07],[.152,.13],[.14,.19],[.105,.232],[.07,.252],[.06,.268],[.066,.285],[.08,.296],[.078,.303],[.062,.3],[.05,.285]],34)],0,0,0,44);
 ring(p,mat.matte('#8f3a18'),0,.258,0,.0665,.0045);ring(p,mat.matte('#8f3a18'),0,.298,0,.0765,.005);
 const lid=grp(p,0,.304,0),O=toggle(),lm=mat.matte('#a04820',{roughness:.6});lathe(lid,lm,[[.09,0],[.092,.008],[.07,.018],[.03,.026],[0,.027]]);ball(lid,lm,0,.04,0,.018,.017,.018);ring(lid,lm,0,.029,0,.016,.005,16);
 /* steel tap */
 const s=steel();const n=cyl(p,s,0,.07,.147,.01,.04);n.rotation.x=Math.PI/2;ring(p,s,0,.07,.136,.014,.004,18).rotation.x=0;cyl(p,s,0,.057,.163,.007,.026,.009,14);cyl(p,s,0,.084,.163,.004,.022,.004,10);
 const hd=grp(p,0,.096,.163),W=toggle();rbox(hd,mat.gloss('#d91420'),0,0,0,.038,.008,.011,.003);
 const water=new T.MeshPhysicalMaterial({color:'#7fc4f0',transparent:true,opacity:.75,roughness:.05,depthWrite:false});const jet=cyl(p,water,0,-.005,.163,.004,.1,.0055,10);
 /* small tumbler under the tap */
 vessel(G,s,.022,.027,.06,{z:.175,w:.0013});
 return{group:G,actions:{'Tap':W.set,'Open':O.set},update(t){const w=W.tick(),v=O.tick();hd.rotation.y=1.57*w;jet.visible=w>.3;jet.scale.x=jet.scale.z=w*(1+.1*Math.sin(t*30));lid.position.set(.0,.304+.04*v,-.07*v);lid.rotation.x=-.6*v}}});

asset('Steel bindi with tap','Kitchen',()=>{const G=new T.Group(),s=steel(),O=toggle(),W=toggle();
 lathe(G,s,[[0,.012],[.075,.012],[.075,.012],[.082,0],[.092,0],[.094,.012],[.09,.02],...smooth([[.09,.02],[.13,.052],[.158,.11],[.162,.155],[.148,.215],[.112,.258],[.072,.278]],24),[.064,.3],[.072,.322],[.095,.342],[.097,.347],[.09,.349],[.066,.328],[.056,.305],[.058,.282]],0,0,0,56);
 ring(G,s,0,.346,0,.094,.0045,48);ring(G,brass(),0,.279,0,.072,.004,40);ring(G,steelD(),0,.155,0,.1622,.0018,56);ring(G,steelD(),0,.166,0,.1612,.0009,56);
 const lid=grp(G,0,.349,0);lathe(lid,s,[[.099,0],[.098,.007],[.075,.02],[.035,.03],[0,.032]]);cyl(lid,brass(),0,.038,0,.01,.012,.008);ball(lid,brass(),0,.052,0,.015,.012,.015);ring(lid,steelD(),0,.018,0,.072,.0012);
 const br=brass();const n=cyl(G,br,0,.075,.158,.011,.05);n.rotation.x=Math.PI/2;ring(G,br,0,.075,.143,.016,.005,18).rotation.x=0;cyl(G,br,0,.06,.182,.008,.028,.01,14);cyl(G,br,0,.092,.182,.0045,.024,.0045,10);
 const hd=grp(G,0,.106,.182);rbox(hd,br,0,0,0,.046,.009,.012,.004);for(const k of[-1,1])ball(hd,br,k*.023,0,0,.007);
 const water=new T.MeshPhysicalMaterial({color:'#7fc4f0',transparent:true,opacity:.75,roughness:.05,depthWrite:false});const jet=cyl(G,water,0,.024,.182,.005,.047,.006,10);
 return{group:G,actions:{'Tap':W.set,'Open':O.set},update(t){const w=W.tick(),v=O.tick();hd.rotation.y=1.57*w;jet.visible=w>.3;jet.scale.x=jet.scale.z=w*(1+.12*Math.sin(t*30));lid.position.set(-.11*v,.349+.05*v,-.03*v);lid.rotation.z=.5*v}}});

K.KA.plate=plate;K.KA.bowl=bowl;K.KA.rice=rice;K.KA.leafbits=leafbits;

}
/* a_2appliances.js */
{
const {asset,mat,put,cyl,tex,rnd,T}=K;
const {box:rbox,steel,steelD,brass,brushed,textured,speck,lathe,vessel,ring,ball,pipe,grp,grains,mound,steam,toggle,once}=K.KA;
const black=()=>mat.matte('#232227',{roughness:.45}),iron=()=>mat.matte('#35343a',{roughness:.5,metalness:.5});
const label=(w,h,draw,o={})=>new T.MeshStandardMaterial({map:tex(w,h,draw),roughness:.35,...o});

asset('Gas stove with flame','Kitchen',()=>{const G=new T.Group(),s=steel(),F=toggle();F.set(1);
 rbox(G,s,0,.06,0,.68,.07,.34,.022);rbox(G,steelD(),0,.096,0,.66,.008,.32,.004);rbox(G,black(),0,.06,.171,.6,.046,.006,.003);
 for(const x of[-.3,.3])for(const z of[-.13,.13]){cyl(G,black(),x,.014,z,.018,.028,.022,14)}
 const flames=[],knobs=[];
 const flameMat=(c,op)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
 const fo=flameMat('#1550ff',.95),fi=flameMat('#8fe8ff',.9),ft=flameMat('#ff8a20',.55);
 [-.17,.17].forEach((x,k)=>{ /* drip tray, burner, pan support */
  lathe(G,steelD(),[[.04,.1],[.085,.101],[.103,.11],[.11,.111],[.11,.108]],x,0,0,36);
  cyl(G,iron(),x,.108,0,.045,.016,.04);cyl(G,brass(),x,.121,0,.038,.01,.036);ball(G,black(),x,.127,0,.026,.008,.026);
  for(let i=0;i<22;i++){const a=i/22*6.283;const h=rbox(G,black(),x+Math.cos(a)*.0368,.121,Math.sin(a)*.0368,.003,.005,.003,.001);h.rotation.y=-a}
  const ir=iron();ring(G,ir,x,.146,0,.105,.0055);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,c=Math.cos(a),q=Math.sin(a);pipe(G,ir,[[x+c*.105,.101,q*.105],[x+c*.108,.14,q*.108],[x+c*.1,.156,q*.1],[x+c*.042,.156,q*.042]],.0058,14,6)}
  const f=grp(G,x,.122,0);for(let i=0;i<18;i++){const a=i/18*6.283,h=grp(f,Math.cos(a)*.04,0,Math.sin(a)*.04);h.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6);
   for(const[m,r,l]of[[fo,.0075,.032],[fi,.004,.018],[ft,.003,.012]]){const c=put(h,new T.ConeGeometry(r,l,7,1,true),m,0,l/2+(m===ft?.026:0),0);c.castShadow=c.receiveShadow=false}}
  flames.push(f);
  const kn=grp(G,x,.06,.184);const b=cyl(kn,black(),0,0,0,.028,.02,.025,24);b.rotation.x=Math.PI/2;const r=ring(kn,brass(),0,0,.004,.027,.0028,24);r.rotation.x=0;rbox(kn,mat.gloss('#e8e8ee'),0,.013,.012,.006,.022,.004,.0015);for(let i=0;i<14;i++){const a=i/14*6.283;ball(kn,black(),Math.cos(a)*.027,Math.sin(a)*.027,-.004,.004,.004,.008,6)}knobs.push(kn)});
 /* gas inlet and badge */
 const n=cyl(G,brass(),.35,.06,-.09,.012,.04);n.rotation.z=Math.PI/2;pipe(G,mat.gloss('#e8641c'),[[.365,.06,-.09],[.41,.05,-.1],[.42,.012,-.16],[.36,.012,-.22]],.011,20,8);
 rbox(G,mat.paint('#d91420'),0,.064,.175,.07,.018,.004,.002);
 const L=new T.PointLight('#4a8cff',.05,1,2);L.position.set(0,.2,0);G.add(L);let dark=0;
 return{group:G,actions:{'Flame off':v=>F.set(!v)},night:n=>{dark=n},update(t){const v=F.tick();flames.forEach((f,k)=>{f.visible=v>.04;f.scale.set(1.12,1.45*v*(1+.13*Math.sin(t*23+k*2)+.07*Math.sin(t*41)),1)});knobs.forEach(q=>q.rotation.z=-1.6*v);L.intensity=v*(dark?.5:.05)}}});

asset('LPG cylinder','Kitchen',()=>{const G=new T.Group(),r=.16;
 const red=mat.paint('#d0121e');
 lathe(G,red,[[.0,.05],[.08,.04],[.13,.055],[.155,.09],[r,.12],[r,.43],[.154,.47],[.13,.51],[.085,.54],[.0,.552]]);
 ring(G,red,0,.275,0,r+.001,.0045);for(const y of[.125,.425])ring(G,mat.paint('#a80c16'),0,y,0,r+.0005,.0025);
 /* foot ring with slots */
 lathe(G,red,[[.118,0],[.128,0],[.132,.008],[.132,.06],[.12,.062],[.118,.008],[.118,0]]);for(let i=0;i<5;i++){const a=i/5*6.283;const q=rbox(G,black(),Math.sin(a)*.132,.028,Math.cos(a)*.132,.04,.022,.004,.002);q.rotation.y=a}
 /* shroud guard */
 for(let i=0;i<3;i++){const a=i/3*6.283+Math.PI/3;const q=rbox(G,red,Math.sin(a)*.096,.575,Math.cos(a)*.096,.032,.092,.008,.003);q.rotation.y=a}
 ring(G,red,0,.622,0,.096,.011,40);
 cyl(G,brass(),0,.565,0,.028,.035,.024,18);cyl(G,brass(),0,.592,0,.014,.022,.014,14);ring(G,black(),0,.601,0,.012,.004,16);
 const cap=grp(G,.04,.59,.02),O=toggle();pipe(cap,mat.gloss('#f6c927'),[[0,0,0],[-.012,.02,-.008],[-.035,.02,-.018]],.0022,10,5);
 const sleeve=cyl(G,mat.gloss('#f6c927'),0,.614,0,.02,.018,.018,18);
 /* stencil label */
 const lm=label(512,160,(c)=>{c.clearRect(0,0,512,160);c.fillStyle='#fff';c.font='bold 62px sans-serif';c.textAlign='center';c.fillText('LPG  14.2 kg',256,62);c.font='bold 30px sans-serif';c.fillText('HOME GAS • HANDLE UPRIGHT',256,112);c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(40,8,432,120)},{transparent:true});
 put(G,new T.CylinderGeometry(r+.0012,r+.0012,.1,40,1,true,-.95,1.9),lm,0,.355,0);
 return{group:G,actions:{'Cap':O.set},update(){const v=O.tick();sleeve.position.set(.075*v,.614-.02*Math.sin(v*3.14)-.02*v,.035*v);sleeve.rotation.z=-v*1.2}}});

asset('Mixer grinder','Kitchen',()=>{const G=new T.Group(),O=toggle(),W=toggle(),white=mat.paint('#f4efe4'),red=mat.paint('#c31826');
 for(const x of[-.07,.07])for(const z of[-.07,.07])cyl(G,black(),x,.008,z,.017,.016,.02,12);
 lathe(G,white,[[0,.015],[.11,.015],[.118,.028],[.112,.075],[.092,.14],[.078,.158],[.0,.16]]);
 ring(G,red,0,.045,0,.1165,.007,40);ring(G,steel(),0,.062,0,.1145,.0022,40);cyl(G,black(),0,.165,0,.062,.012,.056,28);
 rbox(G,red,0,.095,.1,.085,.055,.02,.008);
 const kn=grp(G,0,.095,.116);const k=cyl(kn,steel(),0,0,0,.022,.018,.02,20);k.rotation.x=Math.PI/2;rbox(kn,black(),0,0,.012,.008,.036,.008,.003);
 ball(G,mat.glow('#39d353'),.029,.11,.112,.004);
 const jar=grp(G,0,.171,0);cyl(jar,black(),0,.014,0,.056,.028,.054,28);
 const body=vessel(jar,steel(),.052,.069,.16,{y:.028,w:.0018,rim:.0028,seg:32});ring(jar,steelD(),0,.06,0,.0563,.001);ring(jar,steelD(),0,.155,0,.0683,.001);
 pipe(jar,black(),[[.063,.162,0],[.11,.155,0],[.115,.1,0],[.06,.07,0]],.0095,24,10);
 /* blade and chutney */
 const bl=grp(jar,0,.045,0);cyl(bl,steelD(),0,0,0,.008,.012);for(let i=0;i<4;i++){const a=i*Math.PI/2;const q=rbox(bl,steel(),Math.cos(a)*.022,.004+(i%2)*.008,Math.sin(a)*.022,.036,.002,.012,.0009);q.rotation.set(0,-a,(i%2?.35:-.2))}
 const ch=grp(jar,0,.1,0);const cm=speck('#5a9a2a',['#3f7a1a','#8ac24a','#f0f0c0'],400,{roughness:.35});const c=put(ch,new T.CircleGeometry(.0595,32),cm,0,0,0);c.rotation.x=-Math.PI/2;mound(ch,cm,0,0,0,.035,.012,.2,20);
 const lid=grp(jar,0,.19,0);lathe(lid,black(),[[.072,-.004],[.073,.008],[.06,.016],[.03,.02],[0,.021]],0,0,0,32);cyl(lid,mat.paint('#c31826'),0,.028,0,.025,.016,.02,20);ball(lid,black(),0,.037,0,.019,.008,.019);
 pipe(G,black(),[[0,.035,-.11],[.03,.01,-.16],[.12,.006,-.17],[.17,.006,-.11]],.0045,24,6);rbox(G,white,.172,.012,-.1,.022,.022,.035,.006);for(const x of[-.005,.005]){const p=cyl(G,brass(),.172+x,.012,-.078,.0025,.014);p.rotation.x=Math.PI/2}
 return{group:G,actions:{'Run':W.set,'Open':O.set},update(t){const v=O.tick(),w=W.tick()*(1-v);kn.rotation.z=-1.5*W.tick();jar.position.x=Math.sin(t*90)*.0012*w;bl.rotation.y=t*40*w;ch.rotation.y=t*14*w;ch.position.y=.1+.012*w*Math.abs(Math.sin(t*17));
  lid.position.set(-.1*v,.19+.025*v,-.02*v);lid.rotation.z=.7*v}}});

asset('Idli plate','Food',()=>{const G=new T.Group(),{plate,bowl,leafbits}=K.KA;plate(G,.16);
 const id=speck('#fbf8ee',['#efe9d6','#ffffff','#e8e2cc'],1400,{roughness:.6});
 const idli=(x,y,z,ry)=>{const g=grp(G,x,y,z);g.rotation.y=ry;g.scale.y=1.18;lathe(g,id,[[0,0],[.025,.001],[.04,.007],[.044,.012],[.04,.018],[.028,.025],[.012,.029],[0,.03]],0,0,0,30);return g};
 idli(-.05,.0055,.045,0);idli(.038,.0055,.062,1);idli(-.07,.0055,-.035,2);idli(-.008,.022,.026,3).rotation.z=-.14;
 bowl(G,.085,.012,.042,'#d9731a',['#b8500e','#3f8a2a','#c8321a','#f0b428']);bowl(G,.04,-.075,.038,'#e8e6c8',['#3f8a2a','#c8321a','#3a2a18']);
 mound(G,speck('#4f9a2c',['#387a1c','#8ac24a','#d8e8a0'],300,{roughness:.3}),.07,.005,.088,.028,.016,.18,20);mound(G,speck('#c02a14',['#8a1808','#e8641c'],200,{roughness:.3}),.108,.005,-.055,.024,.012,.18,18);
 leafbits(G,.075,.035,-.02,.02,5);const st=steam(G,-.02,.03,.02,.11,.035);return{group:G,update:t=>st(t,.6)}});

asset('Dosa plate with chutney','Food',()=>{const G=new T.Group(),{plate,bowl}=K.KA;plate(G,.19);
 const dm=textured('dosa',512,256,(c,w,h)=>{c.fillStyle='#e9a334';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=rnd(0,w),y=rnd(0,h),r=rnd(2,13),gr=c.createRadialGradient(x,y,0,x,y,r),col=i%3?'168,84,14':'250,208,110';gr.addColorStop(0,`rgba(${col},.85)`);gr.addColorStop(1,`rgba(${col},0)`);c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2)}},{roughness:.38});
 /* rolled cone dosa, wavy crisp edge */
 const g=new T.CylinderGeometry(1,1,1,40,24,true),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),u=y+.5,r=.012+.033*u+.0012*Math.sin(u*40),an=Math.atan2(z,x);const e=u>.97?Math.sin(an*9)*.008:(u<.03?Math.sin(an*5)*.004:0);a.setXYZ(i,x*r,y*.36+e,z*r*.82)}
 g.computeVertexNormals();const d=put(G,g,dm,0,.036,-.03);d.rotation.set(0,.28,-Math.PI/2+.068,'YXZ');
 const mas=grp(G,.17,.037,-.079);mas.rotation.y=.28;mound(mas,speck('#f2c128',['#d99a10','#3f8a2a','#fbe27a'],300),0,-.028,0,.03,.045,.2,20);
 bowl(G,-.085,.11,.04,'#f1efd4',['#3f8a2a','#c8321a','#3a2a18']);bowl(G,.01,.132,.04,'#c23a18',['#8a1808','#e8641c','#3a2a18']);bowl(G,.102,.11,.04,'#d9861a',['#b8600e','#3f8a2a','#c8321a']);
 const st=steam(G,.14,.07,.0,.1,.035);return{group:G,update:t=>st(t,.5)}});

asset('Biryani handi and plate','Food',()=>{const G=new T.Group(),cu=brushed('#d98552',.26),O=toggle(),{plate,leafbits}=K.KA;
 const h=grp(G,-.14,0,-.03);
 lathe(h,cu,[[0,0],[.07,.002],[.11,.025],[.128,.07],[.118,.12],[.092,.145],[.092,.155],[.112,.168],[.11,.175],[.095,.172],[.083,.158],[.082,.14]]);ring(h,brass(),0,.17,0,.107,.0055);ring(h,brass(),0,.147,0,.093,.003);ring(h,brass(),0,.07,0,.128,.0018);
 const bir=(p,x,y,z,R,H,n)=>{mound(p,speck('#f3c44a',['#fdf6e0','#e8781c','#f9e08a','#ffffff'],1400),x,y,z,R,H,.09);grains(p,'#fff6df',x,y,z,R*.95,H*1.02,n,.0022);grains(p,'#f59a1a',x,y,z,R*.85,H*1.04,n>>2,.0022);
  for(let i=0;i<4;i++){const a=i*1.7+.4,r=R*(.3+(i%2)*.3),px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,py=y+H*Math.sqrt(1-(r/R)**2)+.003;const m=speck('#a9521a',['#6e2f0a','#d0782a','#8a3c10'],200,{roughness:.35});const q=ball(p,m,px,py,pz,.026,.016,.019,14);q.rotation.y=a;if(i%2){const b=cyl(p,mat.gloss('#f3ead4'),px+Math.cos(a)*.03,py+.008,pz-Math.sin(a)*.03,.0045,.024,.0045,8);b.rotation.set(0,a,-1.1);ball(p,'#f3ead4',px+Math.cos(a)*.041,py+.013,pz-Math.sin(a)*.041,.0065,.0065,.0065,8)}}
  leafbits(p,x,y+H*.98,z,R*.6,9);for(let i=0;i<6;i++){const a=rnd(0,6),r=rnd(0,R*.6);const q=ring(p,'#7a3a10',x+Math.cos(a)*r,y+H*Math.sqrt(1-(r/R)**2)+.004,z+Math.sin(a)*r,.009,.0016,8,3.5);q.rotation.z=rnd(0,6)}};
 bir(h,0,.14,0,.082,.038,240);
 const lid=grp(h,0,.178,0);lathe(lid,cu,[[.114,0],[.11,.008],[.07,.03],[.025,.042],[0,.043]]);ring(lid,brass(),0,.002,0,.113,.004);cyl(lid,brass(),0,.05,0,.012,.014,.008);ball(lid,brass(),0,.065,0,.017,.015,.017);
 const p=grp(G,.14,0,.05);plate(p,.125);bir(p,-.008,.005,0,.075,.042,220);
 /* egg half and lemon */
 const e=grp(p,.072,.014,.035);ball(e,'#fbf8ee',0,0,0,.022,.012,.017);ball(e,'#f6b51c',0,.0095,0,.0095,.0045,.0095);ring(p,'#a5436e',.075,.01,-.03,.018,.0028,18);ring(p,'#f4e3ee',.082,.014,-.038,.012,.0024,16);
 const st=steam(h,0,.17,0,.17,.05,8);
 return{group:G,actions:{'Cover':O.set},update(t){const v=1-O.tick();/* starts open */lid.position.set(-.11*v,.178-.11*v,-.1*v);lid.rotation.set(-.85*v,0,.55*v);st(t,v*.8)}}});

asset('Tea glass with tea','Food',()=>{const G=new T.Group();
 const gl=new T.MeshPhysicalMaterial({color:'#dff2ff',roughness:.03,transparent:true,opacity:.28,clearcoat:1,envMapIntensity:2.4,depthWrite:false,side:T.DoubleSide});
 const tea=mat.gloss('#b5651d');
 /* saucer */
 const s=steel();lathe(G,s,[[0,0],[.042,0],[.062,.012],[.066,.014],[.06,.015],[.04,.006],[0,.005]]);ring(G,s,0,.014,0,.064,.0018);
 const glass=grp(G,-.008,.0065,0);
 const rf=(g,y0,y1,k)=>{const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),an=Math.atan2(z,x),r=Math.hypot(x,z),f=y>y0&&y<y1?1+k*Math.abs(Math.sin(an*7)):1;a.setXYZ(i,Math.cos(an)*r*f,y,Math.sin(an)*r*f)}g.computeVertexNormals();return g};
 lathe(glass,tea,[[0,.01],[.0215,.01],[.0225,.02],[.0285,.078],[0,.078]],0,0,0,42);
 lathe(glass,mat.gloss('#d99a52'),[[0,.0785],[.0285,.0785],[.0286,.081],[0,.081]],0,0,0,42);
 for(let i=0;i<14;i++){const a=rnd(0,6.28),r=rnd(.012,.026);ball(glass,'#f2d9ae',Math.cos(a)*r,.0812,Math.sin(a)*r,.0022,.0012,.0022,6)}
 const g=new T.LatheGeometry([[0,0],[.022,0],[.0238,.006],[.0245,.012],[.0245,.012],[.031,.068],[.031,.068],[.0325,.098],[.0312,.098],[.0297,.07],[.023,.01],[0,.009]].map(a=>new T.Vector2(...a)),56);
 put(glass,rf(g,.011,.069,.055),gl);ring(glass,mat.gloss('#eef8ff'),0,.098,0,.0319,.0011);
 /* biscuits */
 const b=speck('#d99a45',['#b8741f','#eab668','#8a5418'],260);for(const[x,y,z,ry]of[[.038,.009,.025,.3],[.042,.016,.018,1]]){const q=grp(G,x,y,z);q.rotation.set(.0,ry,-.2);rbox(q,b,0,0,0,.032,.007,.022,.003);for(const i of[-1,0,1])for(const j of[-1,1])ball(q,'#8a5418',i*.008,.0038,j*.005,.0014,.0008,.0014,6)}
 const st=steam(G,-.008,.09,0,.11,.022,8);return{group:G,update:t=>st(t,.9)}});

asset('Samosa plate','Food',()=>{const G=new T.Group(),{bowl,leafbits}=K.KA;
 const pm=mat.paint('#f7f3ea');lathe(G,pm,[[0,.002],[.1,.002],[.11,0],[.145,.018],[.15,.022],[.14,.022],[.11,.009],[0,.008]],0,0,0,56);ring(G,mat.paint('#2f7fd6'),0,.0215,0,.142,.0025,56);ring(G,mat.paint('#2f7fd6'),0,.0095,0,.104,.001,48);
 const cr=textured('samosa',256,256,(c,w,h)=>{K.grain('#d8902c',['#b06a14','#eaae4a','#f4c468','#98560c'],1700)(c,w,h)},{roughness:.42});
 const samosa=(x,y,z,ry,rz=0)=>{const g=new T.SphereGeometry(1,24,16),a=g.attributes.position,V=[[0,1,0],[.94,-.33,0],[-.47,-.33,.82],[-.47,-.33,-.82]].map(v=>new T.Vector3(...v));const d=new T.Vector3(),N=V.map(v=>v.clone().multiplyScalar(-1));
  for(let i=0;i<a.count;i++){d.fromBufferAttribute(a,i).normalize();let s=0;for(const n of N)s+=Math.pow(Math.max(0,d.dot(n)),9);const r=Math.pow(s,-1/9)*.0165*(1+.035*Math.sin(d.x*19)*Math.sin(d.y*23+d.z*13));a.setXYZ(i,d.x*r,d.y*r,d.z*r)}
  g.computeVertexNormals();const q=grp(G,x,y,z);q.rotation.set(0,ry,rz);put(q,g,cr,0,.0165,0);
  /* crimped seam */
  const top=V[0].clone().multiplyScalar(.043),e=V[1].clone().multiplyScalar(.043);for(let k=1;k<10;k++){const p=top.clone().lerp(e,k/10);ball(q,cr,p.x,p.y+.0165,p.z,.0042,.0032,.0055,8)}return q};
 samosa(-.05,.008,.02,.3);samosa(.035,.008,.04,2.4);samosa(-.008,.008,-.05,4.4);samosa(-.006,.048,.004,1.4,.1);
 bowl(G,.085,-.04,.033,'#3f8a2a',['#2c6a18','#6aaa38','#d8e8a0'],.008);bowl(G,.088,.035,.028,'#7a2a10',['#5a1a08','#9a4018'],.008);
 for(const[x,z,ry]of[[-.09,-.05,.6],[-.075,-.068,-.2]]){pipe(G,mat.gloss('#3f8a2a'),[[x,.013,z],[x+.028,.016,z+.006],[x+.052,.013,z-.008]],.0058,16,8,u=>1-u*.85);pipe(G,mat.gloss('#8ab84a'),[[x,.013,z],[x-.008,.018,z]],.002,6,5)}
 const st=steam(G,0,.08,0,.1,.035);return{group:G,update:t=>st(t,.45)}});

}
/* a_3food.js */
{
const {asset,mat,put,cyl,tex,rnd,T}=K;
const {box:rbox,steel,brass,brushed,textured,speck,lathe,vessel,ring,ball,pipe,grp,grains,mound,leaf,steam,toggle,smooth}=K.KA;
const black=()=>mat.matte('#232227',{roughness:.45});
const skin=(k,stops,dots,n,rough=.35)=>textured(k,256,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,w*.3,h);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<n;i++){c.fillStyle=dots[i%dots.length];c.beginPath();c.arc(rnd(0,w),rnd(0,h),rnd(.5,1.8),0,7);c.fill()}},{roughness:rough});
const banana=()=>skin('ban',['#8f9a22','#e8c51c','#ffd92a','#f6c915'],['#8a5a10','#c89010'],160);
const oneBanana=(p,x,y,z,len=.16,r=.019)=>{const g=grp(p,x,y,z);pipe(g,banana(),[[0,0,0],[len*.22,-len*.12,0],[len*.55,-len*.13,0],[len*.84,-len*.02,0],[len,len*.15,0]],r,22,8,u=>Math.max(.28,Math.min(1,Math.sin(Math.PI*(.07+u*.86))*1.35)));
 ball(g,'#3a2a10',len,len*.15,0,r*.22,r*.3,r*.22,6);cyl(g,mat.matte('#7a8a20'),-.008,.004,0,r*.3,.022,r*.25,8).rotation.z=1.1;return g};
const bunch=(p,x,y,z,n=6,s=1)=>{const g=grp(p,x,y,z);g.scale.setScalar(s);for(let row=0;row<2;row++)for(let i=0;i<n-row;i++){const a=(i-(n-row-1)/2)*.27;const b=oneBanana(g,0,.07+row*.025,0,.17-row*.008);b.rotation.set(a*.35,-Math.PI/2+a,0,'YXZ');b.position.x=Math.sin(a)*.02}
 cyl(g,mat.matte('#6d7a1c'),0,.09,-.012,.016,.045,.012,10).rotation.x=-.7;ball(g,'#4a3a14',0,.108,-.027,.012,.008,.012,8);return g};
const mango=(p,x,y,z,s=1,ry=0,k=0)=>{const g=grp(p,x,y,z);g.rotation.y=ry;g.scale.setScalar(s);const m=[skin('mg0',['#d8341a','#f59a12','#ffd023','#9ab82a'],['#fff0a0','#b8780a'],240,.25),skin('mg1',['#f7a414','#ffd21f','#ffc81a','#86b02a'],['#fff0a0','#a87008'],240,.25)][k];
 const gm=new T.SphereGeometry(1,24,18),a=gm.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i);const bend=.16*X*X*(X>0?1:.3);a.setXYZ(i,X*.058,(Y*.041*(1-.14*X))-bend*.04+(Y<0&&X>.3?.006*X:0),Z*.037*(1-.1*X))}gm.computeVertexNormals();
 put(g,gm,m,0,.041,0);cyl(g,mat.matte('#5a4a18'),-.058,.045,0,.0045,.012,.003,8).rotation.z=1.2;return g};
const coconut=(p,x,y,z,s=1)=>{const g=grp(p,x,y,z);g.scale.setScalar(s);const husk=textured('husk',256,256,(c,w,h)=>{c.fillStyle='#8a5a2c';c.fillRect(0,0,w,h);for(let i=0;i<1500;i++){c.strokeStyle=['#5e3a18','#b07c3e','#c8945a','#6e441e'][i%4];c.lineWidth=rnd(.8,2);const X=rnd(0,w),Y=rnd(0,h);c.beginPath();c.moveTo(X,Y);c.lineTo(X+rnd(-4,4),Y+rnd(8,26));c.stroke()}},{roughness:.9});
 ball(g,husk,0,.058,0,.056,.062,.056,28);for(let i=0;i<60;i++){const a=rnd(0,6.28),u=rnd(-.6,1),r=Math.sqrt(1-u*u);const d=new T.Vector3(Math.cos(a)*r,u,Math.sin(a)*r);const q=d.clone().multiply(new T.Vector3(.056,.062,.056));pipe(g,'#b5854a',[[q.x,.058+q.y,q.z],[q.x*1.16+rnd(-.006,.006),.058+q.y*1.14+rnd(-.004,.008),q.z*1.16]],.0007,2,3)}
 /* tuft and three eyes */
 for(let i=0;i<14;i++){const a=rnd(0,6.28);pipe(g,i%2?'#c89a5c':'#8a5a2c',[[0,.116,0],[Math.cos(a)*.008,.132,Math.sin(a)*.008],[Math.cos(a)*.022,.136+rnd(-.006,.008),Math.sin(a)*.022]],.0011,4,3)}
 for(let i=0;i<3;i++){const a=i*2.09;ball(g,'#2e1a0a',Math.cos(a)*.016,.1165,Math.sin(a)*.016,.0055,.003,.0055,8)}return g};
const halfCoconut=(p,x,y,z)=>{const g=grp(p,x,y,z);const shell=speck('#6a4220',['#4a2c12','#8a5a2c','#3a220c'],500,{roughness:.85});
 lathe(g,shell,[[0,0],...smooth([[.02,.002],[.042,.018],[.053,.04],[.055,.052]],10),[.055,.052],[.05,.052]],0,0,0,32);
 lathe(g,mat.matte('#fdfaf0',{roughness:.45,side:T.DoubleSide}),[[.05,.052],[.043,.0525],[.043,.0525],[.036,.028],[.018,.014],[0,.012]],0,0,0,32);return g};
const tomato=(p,x,y,z,r=.032)=>{const g=grp(p,x,y,z);ball(g,mat.paint('#e0251a'),0,0,0,r,r*.85,r,16);for(let i=0;i<5;i++){const a=i*1.257;pipe(g,'#3f8a2a',[[0,r*.84,0],[Math.cos(a)*r*.3,r*.9,Math.sin(a)*r*.3],[Math.cos(a)*r*.62,r*.74,Math.sin(a)*r*.62]],r*.06,4,4,u=>1-u*.8)}cyl(g,mat.matte('#5a7a1c'),0,r*.95,0,r*.07,r*.25,r*.05,6);return g};
const onion=(p,x,y,z,r=.033)=>{const m=textured('onion',256,128,(c,w,h)=>{c.fillStyle='#a8356a';c.fillRect(0,0,w,h);for(let i=0;i<46;i++){c.strokeStyle=i%2?'#c9628e':'#7a1f4c';c.lineWidth=rnd(1,3);c.beginPath();c.moveTo(i*5.6,0);c.lineTo(i*5.6+rnd(-3,3),h);c.stroke()}},{roughness:.3});
 const g=grp(p,x,y,z);lathe(g,m,smooth([[0,-r*.82],[r*.55,-r*.74],[r,-r*.15],[r*.9,r*.45],[r*.45,r*.85],[r*.1,r*1.05],[0,r*1.25]],16),0,0,0,20);for(let i=0;i<4;i++)pipe(g,'#d9b88a',[[0,r*1.2,0],[rnd(-.006,.006),r*1.55,rnd(-.006,.006)]],.0009,2,3);return g};
const brinjal=(p,x,y,z,ry=0)=>{const g=grp(p,x,y,z);g.rotation.y=ry;pipe(g,mat.paint('#4a1466'),[[-.05,0,0],[-.015,0,0],[.02,.006,0],[.055,.022,0]],.03,18,12,u=>Math.max(.12,u<.3?Math.sin(u/.3*1.45):1-(u-.3)*.8));
 ball(g,'#3f7a22',.052,.021,0,.015,.019,.019,10);pipe(g,'#3f7a22',[[.058,.024,0],[.075,.034,0],[.08,.048,0]],.0045,8,6);return g};
const carrot=(p,x,y,z,ry=0)=>{const g=grp(p,x,y,z);g.rotation.y=ry;pipe(g,skin('car',['#f07a14','#ee6a0c','#f58a1a'],['#c85408','#ffb050'],300,.45),[[0,0,0],[.07,.004,0],[.15,.008,0]],.019,14,10,u=>1-u*.82);
 for(let i=0;i<4;i++)pipe(g,'#4a9a2a',[[0,0,0],[-.025,.012+i*.006,(i-1.5)*.009],[-.045,.02+i*.01,(i-1.5)*.02]],.0022,6,4);return g};
const chilli=(p,x,y,z,ry,col='#2f8f2a')=>{const g=grp(p,x,y,z);g.rotation.y=ry;pipe(g,mat.paint(col),[[0,0,0],[.03,-.003,.004],[.06,.004,-.004],[.078,.014,0]],.0075,12,8,u=>1-u*.85);pipe(g,'#5a7a1c',[[0,0,0],[-.012,.006,0]],.0022,3,5);return g};
const okra=(p,x,y,z,ry)=>{const g=grp(p,x,y,z);g.rotation.y=ry;pipe(g,'#5aa82a',[[0,0,0],[.04,.003,0],[.09,.016,0]],.01,10,5,u=>1-u*.85);ball(g,'#3f7a22',0,0,0,.009,.011,.011,8);return g};

/* woven basket */
const weave=()=>textured('weave',512,128,(c,w,h)=>{c.fillStyle='#8a5522';c.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let i=0;i<32;i++){const x=i*16+(r%2)*8,y=r*16;const g=c.createLinearGradient(x,y,x,y+15);g.addColorStop(0,'#e8b566');g.addColorStop(.5,'#c98c40');g.addColorStop(1,'#8a5522');c.fillStyle=g;c.beginPath();c.roundRect(x+1,y+1,14,14,6);c.fill()}},{roughness:.6});
const basket=(G,R,H,handle)=>{const m=weave(),r=R*.72,cane=mat.gloss('#b4762f');
 lathe(G,m,[[0,.006],[r,0],[r,0],...smooth([[r,0],[r+(R-r)*.6,H*.35],[R,H]],8),[R,H],[R-.01,H],[r+(R-r)*.6-.01,H*.35],[r-.006,.014],[0,.014]],0,0,0,40);
 for(const[y,q]of[[H,R-.004],[H+.008,R-.002]])ring(G,cane,0,y,0,q,.0075,40);ring(G,cane,0,.006,0,r+.002,.006,32);
 for(let i=0;i<20;i++){const a=i/20*6.283,c=Math.cos(a),s=Math.sin(a);pipe(G,cane,[[c*(r+.002),.004,s*(r+.002)],[c*(r+(R-r)*.62),H*.35,s*(r+(R-r)*.62)],[c*(R+.001),H,s*(R+.001)]],.0035,6,5)}
 if(handle){const pts=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI;pts.push([Math.cos(a)*(R-.004),H+Math.sin(a)*R*.95,-.0])}pipe(G,cane,pts,.009,30,8);for(const k of[-1,1])for(let i=0;i<4;i++)ring(G,mat.gloss('#e8b566'),k*(R-.006),H+.012+i*.009,0,.0105,.0028,12)}};

asset('Banana bunch','Food',()=>{const G=new T.Group();const b=bunch(G,0,-.022,0,7);b.rotation.y=-.85;b.position.set(.06,-.022,-.02);return{group:G}});

asset('Mango','Food',()=>{const G=new T.Group(),lm=mat.gloss('#2f7a26');mango(G,-.048,0,.0,1.05,.5,0);mango(G,.055,0,-.025,1,2.4,1);const m=mango(G,.002,.062,-.02,.95,-.4,0);m.rotation.z=.12;
 leaf(G,lm,-.01,.14,-.02,.14,.045,2.7,.25);leaf(G,mat.gloss('#3f9a2e'),-.01,.138,-.02,.11,.036,3.9,.45);pipe(G,'#6a4a1a',[[-.04,.108,-.02],[-.02,.135,-.02],[-.006,.15,-.02]],.0035,8,5);
 /* cut cheek, diced */
 const c=grp(G,.035,0,.075);c.rotation.y=-.3;ball(c,skin('mgs',['#9ab82a','#ffd023','#f59a12'],['#fff0a0'],120),0,.012,0,.048,.014,.032,20);
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){if(Math.abs(i)+Math.abs(j)>2.5)continue;const q=rbox(c,mat.gloss('#ffb514'),i*.0155,.026-i*i*.0015-j*j*.002,j*.0165,.0135,.012,.0145,.003);q.rotation.set(j*.18,0,-i*.14)}return{group:G}});

asset('Coconut','Food',()=>{const G=new T.Group();coconut(G,-.052,0,-.02);halfCoconut(G,.068,0,.02).rotation.set(.3,0,-.12);
 /* dry flower leaf under them */
 leaf(G,mat.gloss('#3f8a2a'),-.04,.002,-.07,.17,.06,.35,.02);return{group:G}});

asset('Vegetable basket','Food',()=>{const G=new T.Group();basket(G,.18,.095,true);
 cyl(G,mat.matte('#7a5020'),0,.05,0,.145,.02,.15,28);
 [[-.09,.082,-.06],[-.035,.082,-.095],[-.075,.125,-.075]].forEach(a=>tomato(G,...a));[[.06,.083,-.085],[.11,.083,-.03],[.075,.128,-.055]].forEach(a=>onion(G,...a));
 brinjal(G,-.085,.085,.03,.5);brinjal(G,-.05,.09,.085,-.2);brinjal(G,-.07,.128,.045,1.1);
 for(let i=0;i<4;i++){const c=carrot(G,.0+i*.026,.09+(i%2)*.022,.11-i*.004,1.75-i*.14);c.rotation.z=.12}
 for(let i=0;i<7;i++)chilli(G,.05+rnd(-.02,.04),.094+i*.005,.02+rnd(-.03,.05),rnd(-.6,.6),i%5===4?'#d91420':'#2f8f2a');
 for(let i=0;i<7;i++)okra(G,-.04+i*.012,.085+(i%3)*.012,-.02+rnd(-.02,.02),1.2+rnd(-.4,.4));
 /* cauliflower and curry leaves */
 const c=grp(G,.008,.115,-.03);for(let i=0;i<34;i++){const a=i*2.4,r=Math.sqrt(i/34)*.04;ball(c,'#f8f0d4',Math.cos(a)*r,.022-r*r*8,Math.sin(a)*r,.014,.013,.014,6)}for(let i=0;i<6;i++){const q=leaf(c,mat.gloss('#5a9a2a'),0,-.028,0,.072,.036,i*1.05,.6)}
 pipe(G,'#4a7a1c',[[.09,.11,.05],[.14,.15,.07],[.19,.165,.09]],.002,8,4);for(let i=0;i<8;i++)leaf(G,mat.gloss('#2f7a26'),.1+i*.011,.12+i*.0058,.055+i*.0045,.032,.014,i%2?.7:-1.5,.2);
 return{group:G}});

asset('Fruit basket','Food',()=>{const G=new T.Group();basket(G,.18,.085,false);cyl(G,mat.matte('#7a5020'),0,.045,0,.145,.02,.15,28);
 const apple=(x,y,z,col)=>{const g=grp(G,x,y,z);lathe(g,mat.paint(col),smooth([[0,-.028],[.018,-.035],[.034,-.018],[.037,.008],[.03,.03],[.014,.034],[0,.027]],16),0,0,0,22);pipe(g,'#5a3a12',[[0,.026,0],[.004,.048,0]],.0022,4,5);leaf(g,mat.gloss('#3f8a2a'),.003,.044,0,.03,.016,.3,.4)};
 const orange=(x,y,z)=>{const g=grp(G,x,y,z);ball(g,speck('#f7870f',['#e06a05','#ffa030','#d86004'],1500,{roughness:.4}),0,0,0,.037,.035,.037,22);ball(g,'#5a7a1c',0,.035,0,.006,.003,.006,8)};
 apple(-.085,.09,-.06,'#d01822');apple(-.02,.09,-.1,'#d01822');apple(-.055,.14,-.075,'#9ac42a');orange(.055,.09,-.09);orange(.11,.09,-.025);orange(.07,.14,-.05);
 mango(G,-.095,.055,.04,.95,1.1,1);mango(G,-.06,.1,.01,.95,.3,0);
 const b=bunch(G,.045,.035,.0,5,.9);b.rotation.y=.35;
 /* grapes */
 const gm=mat.paint('#5a2a80');for(let i=0;i<34;i++){const t=i/34,a=i*2.4,r=(1-t)*.038+.005;ball(G,gm,-.015+t*.075+Math.cos(a)*r*.6,.108+Math.sin(a)*r*.55+.008,.105+Math.cos(a*1.7)*r*.5,.0135,.0135,.0135,8)}pipe(G,'#6a5a1c',[[-.045,.15,.09],[-.02,.135,.105],[.03,.115,.11]],.0028,8,5);
 return{group:G}});

asset('Rice sack','Kitchen',()=>{const G=new T.Group();
 const jute=textured('jute',512,512,(c,w,h)=>{c.fillStyle='#c99a5a';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=7)for(let x=0;x<w;x+=7){c.fillStyle=((x+y)/7)%2?'#b5864a':'#dcb272';c.fillRect(x+1,y+1,5,5)}},{roughness:.95});
 const R=.17,g=new T.LatheGeometry(smooth([[0,.004],[.13,0],[.178,.05],[.182,.16],[.165,.28],[.15,.35],[.158,.385]],26).map(a=>new T.Vector2(...a)),48),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),an=Math.atan2(z,x),k=1+.05*Math.sin(an*5+y*9)*Math.min(1,y*9)+.025*Math.sin(an*13-y*30);a.setXYZ(i,x*k,y+(y>.3?.012*Math.sin(an*3)*(y-.3)*10:0),z*k*.92)}g.computeVertexNormals();put(G,g,jute);
 /* rolled mouth */
 const pts=[];for(let i=0;i<=24;i++){const an=i/24*6.283;pts.push([Math.cos(an)*.162*(1+.05*Math.sin(an*5+3.4)),.383+.012*Math.sin(an*3)*.85,Math.sin(an)*.149*(1+.05*Math.sin(an*5+3.4))])}pipe(G,jute,pts,.022,64,8);
 const rm=speck('#fbf6e8',['#e6dcc0','#ffffff','#efe8d2'],1600);mound(G,rm,0,.355,0,.148,.055,.05);grains(G,'#ffffff',0,.355,0,.142,.057,420,.0034);
 /* scoop */
 const sc=grp(G,.03,.41,.04);sc.rotation.set(.15,-.7,.35);const s=steel();const sh=put(sc,new T.CylinderGeometry(.04,.034,.09,20,1,true,Math.PI,Math.PI),s,0,0,0);sh.rotation.z=Math.PI/2;put(sc,new T.CircleGeometry(.034,16,Math.PI,Math.PI),s,.045,0,0).rotation.y=Math.PI/2;pipe(sc,s,[[.045,-.012,0],[.075,.004,0],[.125,.018,0]],.007,12,8);
 /* label and stitching */
 const lm=new T.MeshStandardMaterial({transparent:true,roughness:.8,map:tex(512,384,(c,w,h)=>{c.fillStyle='#fff3d8';c.beginPath();c.roundRect(20,20,472,344,40);c.fill();c.strokeStyle='#1f7a3a';c.lineWidth=14;c.stroke();c.fillStyle='#c8321a';c.textAlign='center';c.font='bold 92px sans-serif';c.fillText('SONA RICE',256,130);c.fillStyle='#1f7a3a';c.font='bold 62px sans-serif';c.fillText('బియ్యం',256,220);c.fillStyle='#4a3a20';c.font='bold 54px sans-serif';c.fillText('25 kg',256,318)})});
 put(G,new T.CylinderGeometry(.19,.19,.14,28,1,true,-.55,1.1),lm,0,.16,-.001).scale.z=.985;
 for(let i=0;i<60;i++){const q=ball(G,'#fbf6e8',rnd(.12,.25),.003,rnd(.1,.22),.0055,.0025,.0028,5);q.rotation.y=rnd(0,3)}return{group:G}});

asset('Spice box masala dabba','Kitchen',()=>{const G=new T.Group(),s=steel(),O=toggle();
 vessel(G,s,.112,.115,.07,{rim:.004,w:.003,bev:.01,seg:48});ring(G,brushed('#aab2bd',.3),0,.014,0,.1127,.0012,48);
 const cols=[['#f2b80f',['#d99a05','#ffd23a']],['#c01c12',['#8a0e08','#e8401c']],['#8a5a20',['#5a3810','#b07c38']],['#2a2220',['#4a3c36','#120e0c']],['#c9a256',['#8a6a2a','#e8c882']],['#6a7a2a',['#4a5a18','#98a84a']],['#e8ddc0',['#c8b890','#fff8e8']]];
 cols.forEach(([c,d],i)=>{const a=(i-1)/6*6.283,r=i?.074:0,x=Math.cos(a)*r,z=Math.sin(a)*r;vessel(G,s,.029,.033,.045,{x,z,y:.022,w:.0012,rim:.0022,seg:24});
  mound(G,speck(c,d,900,{roughness:.9}),x,.053,z,.0315,.012,.14,18);if(i===3||i===4)grains(G,d[0],x,.053,z,.026,.013,50,.0022,1.5)});
 const sp=grp(G,.0,.072,0);ball(sp,s,.02,0,.012,.015,.006,.012,12);pipe(sp,s,[[.03,0,.018],[.06,.012,.038],[.095,.012,.06]],.0032,10,6);
 const lid=grp(G,0,.074,0);const gl=new T.MeshPhysicalMaterial({color:'#cfe8ff',roughness:.04,transparent:true,opacity:.18,depthWrite:false,clearcoat:1,envMapIntensity:2});cyl(lid,gl,0,.006,0,.112,.003,.112,48);
 ring(lid,s,0,.006,0,.116,.0065,48);cyl(lid,brass(),0,.012,0,.008,.01,.007);ball(lid,brass(),0,.022,0,.014,.011,.014);
 return{group:G,actions:{'Cover':O.set},update(){const v=1-O.tick();lid.position.set(-.23*v,.074-.069*v,-.02*v);sp.visible=true}}});

asset('Water bottle','Kitchen',()=>{const G=new T.Group(),O=toggle();
 const pet=new T.MeshPhysicalMaterial({color:'#bfe4ff',roughness:.04,transparent:true,opacity:.3,clearcoat:1,envMapIntensity:2.4,depthWrite:false,side:T.DoubleSide});
 lathe(G,new T.MeshStandardMaterial({color:'#55b4ee',roughness:.08,transparent:true,opacity:.62,envMapIntensity:1.6}),[[0,.008],[.028,.006],[.0325,.014],[.033,.168],[.027,.195],[0,.196]],0,0,0,36);
 const ribs=[[0,.006],[.012,.008],[.029,0],[.0355,.012]];for(let i=0;i<4;i++){const y=.024+i*.012;ribs.push([.0355,y],[.0333,y+.004],[.0355,y+.008])}
 ribs.push([.0355,.138],[.033,.146],[.0355,.154],[.0355,.17],...smooth([[.0355,.17],[.031,.19],[.018,.215],[.0135,.228],[.0135,.245]],14));lathe(G,pet,ribs,0,0,0,36);
 const lm=new T.MeshStandardMaterial({roughness:.3,map:tex(512,128,(c,w,h)=>{c.fillStyle='#0f66c2';c.fillRect(0,0,w,h);c.fillStyle='#7fd0ff';c.beginPath();c.moveTo(0,100);for(let x=0;x<=w;x+=16)c.lineTo(x,96+Math.sin(x*.05)*14);c.lineTo(w,h);c.lineTo(0,h);c.fill();c.fillStyle='#fff';c.textAlign='center';for(const x of[128,384]){c.font='bold 50px sans-serif';c.fillText('NEERU',x,60);c.font='bold 22px sans-serif';c.fillText('drinking water • 1 L',x,88)}})});
 put(G,new T.CylinderGeometry(.0363,.0363,.052,36,1,true,-Math.PI/2),lm,0,.105,0);
 ring(G,'#1a7ad0',0,.233,0,.0148,.0022,24);const cap=grp(G,0,.244,0),cm=mat.gloss('#1466c8');cyl(cap,cm,0,.008,0,.0158,.018,.0152,28);for(let i=0;i<22;i++){const a=i/22*6.283;cyl(cap,cm,Math.cos(a)*.0156,.008,Math.sin(a)*.0156,.0012,.016,.0012,5)}
 return{group:G,actions:{'Cap':O.set},update(){const v=O.tick();cap.position.set(.065*v,.244+Math.sin(v*Math.PI)*.04-.235*v,.02*v);cap.rotation.y=v*9}}});

asset('Milk packet and can','Kitchen',()=>{const G=new T.Group(),s=steel(),O=toggle();
 /* steel milk can */
 const can=grp(G,-.075,0,-.02);lathe(can,s,[[0,.006],[.062,0],[.066,.008],[.068,.016],[.066,.16],...smooth([[.066,.16],[.055,.185],[.04,.2],[.038,.22]],10),[.047,.234],[.044,.237],[.035,.222]],0,0,0,40);
 for(const y of[.02,.15])ring(can,brushed('#aab2bd',.3),0,y,0,.0668,.0022,40);ring(can,s,0,.235,0,.046,.003,32);
 const lid=grp(can,0,.236,0);lathe(lid,s,[[.049,-.004],[.05,.008],[.04,.016],[.015,.022],[0,.023]],0,0,0,32);cyl(lid,brass(),0,.028,0,.008,.012,.007);ball(lid,brass(),0,.038,0,.012,.01,.012);
 const hdl=grp(can,0,.14,0);const h2=grp(hdl,0,-.14,0);pipe(h2,s,[[-.069,.14,0],[-.085,.21,0],[-.05,.3,0],[0,.318,0],[.05,.3,0],[.085,.21,0],[.069,.14,0]],.0038,36,8);for(const k of[-1,1])ball(can,brass(),k*.068,.14,0,.008,.01,.01,10);cyl(h2,black(),0,.318,0,.0085,.045,.0085,12).rotation.z=Math.PI/2;
 /* pillow packet */
 const art=tex(512,640,(c,w,h)=>{c.fillStyle='#f8fbff';c.fillRect(0,0,w,h);c.fillStyle='#1a62c4';c.fillRect(0,0,w,170);c.beginPath();c.moveTo(0,170);c.bezierCurveTo(150,240,350,110,512,200);c.lineTo(512,170);c.lineTo(0,170);c.fill();c.fillStyle='#2f9a44';c.fillRect(0,520,w,120);c.fillStyle='#fff';c.textAlign='center';c.font='bold 90px sans-serif';c.fillText('PAALU',256,120);c.fillStyle='#1a62c4';c.font='bold 100px sans-serif';c.fillText('పాలు',256,330);c.font='bold 44px sans-serif';c.fillText('FRESH TONED MILK',256,410);c.fillStyle='#fff';c.fillText('500 ml',256,600);
  c.fillStyle='#fff';c.strokeStyle='#222';c.lineWidth=5;c.beginPath();c.ellipse(256,470,44,36,0,0,7);c.stroke();c.fillStyle='#222';c.beginPath();c.arc(240,462,5,0,7);c.arc(272,462,5,0,7);c.fill();c.fillStyle='#f4a0b0';c.beginPath();c.ellipse(256,488,26,15,0,0,7);c.fill()});
 const W=.12,H=.165,pg=new T.PlaneGeometry(1,1,20,26),mk=back=>{const g=pg.clone(),a=g.attributes.position;for(let i=0;i<a.count;i++){const u=a.getX(i)*2,v=a.getY(i)*2,e=Math.pow(Math.max(0,1-u*u),.55)*Math.pow(Math.max(0,1-Math.pow(v,6)),.8),d=.026*e*(1-v*.2)+.0012;a.setXYZ(i,(back?-1:1)*u*W/2*(1-.07*(1-v*v)),v*H/2,(back?-1:1)*d)}g.computeVertexNormals();return g};
 const pm=new T.MeshPhysicalMaterial({map:art,roughness:.25,clearcoat:.8,side:T.DoubleSide});const pk=grp(G,.072,H/2+.001,.035);pk.rotation.set(-.1,-.15,0);put(pk,mk(false),pm);put(pk,mk(true),pm);
 for(const y of[-H/2,H/2])rbox(pk,mat.gloss('#dfe8f4'),0,y,0,W*.96,.008,.003,.001);
 return{group:G,actions:{'Open':O.set},update(){const v=O.tick();hdl.rotation.x=-1.95*v;lid.position.set(-.1*v,.236+.04*v,.02*v);lid.rotation.z=.8*v}}});

}
/* b_0_lib.js */
{
/* helpers for the Home set (b_*.js) */
const {T,tex,rnd,put,mat}=K,C={};const mk=(k,f)=>C[k]||(C[k]=f());
const P=(o)=>new T.MeshPhysicalMaterial({roughness:.34,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:.8,...o});
const H=globalThis.HB={P,
 pl:c=>mk('p'+c,()=>P({color:c})),
 soft:c=>mk('s'+c,()=>new T.MeshStandardMaterial({color:c,roughness:.85,side:T.DoubleSide})),
 tm:(w,h,draw,o={},rep)=>P({map:tex(w,h,draw,rep),...o}),
 wood:(c='#8a4a22',d='#5a2a10',l='#b06a34')=>mk('w'+c,()=>P({roughness:.36,map:tex(256,256,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<46;i++){g.strokeStyle=i%3?d:l;g.globalAlpha=rnd(.18,.55);g.lineWidth=rnd(1,4);const y=rnd(0,h),a=rnd(2,9),p=rnd(0,6);g.beginPath();for(let x=0;x<=w;x+=16)g[x?'lineTo':'moveTo'](x,y+Math.sin(x/w*6.283+p)*a);g.stroke()}g.globalAlpha=1})})),
 cloth:(base,draw,rep)=>new T.MeshStandardMaterial({roughness:.9,side:T.DoubleSide,map:tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);draw&&draw(g,w,h);for(let i=0;i<w;i+=4){g.fillStyle='rgba(255,255,255,.09)';g.fillRect(i,0,1,h);g.fillStyle='rgba(0,0,0,.09)';g.fillRect(0,i,w,1)}},rep)}),
 rb(p,m,x,y,z,w,h,d,r=.02,s=2){return put(p,new K.RoundedBoxGeometry(w,h,d,s,Math.max(.001,Math.min(r,w/2-.001,h/2-.001,d/2-.001))),m,x,y,z)},
 cy(p,m,x,y,z,r,h,rt=r,n=20){return put(p,new T.CylinderGeometry(rt,r,h,n),m,x,y,z)},
 sph(p,m,x,y,z,r,sx=1,sy=1,sz=1,n=14){const o=put(p,new T.SphereGeometry(r,n,Math.ceil(n*.7)),m,x,y,z);o.scale.set(sx,sy,sz);return o},
 lathe(p,m,pts,x=0,y=0,z=0,n=28){const o=put(p,new T.LatheGeometry(pts.map(a=>new T.Vector2(a[0],a[1])),n),m,x,y,z);o.material.side=T.DoubleSide;return o},
 tb(p,m,pts,r=.01,s=20,n=7,closed=false){return put(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)),closed,'catmullrom',.25),s,r,n,closed),m)},
 tor(p,m,x,y,z,R,r,a=8,b=32,arc=Math.PI*2){return put(p,new T.TorusGeometry(R,r,a,b,arc),m,x,y,z)},
 /* soft puffy cushion: superellipsoid */
 puff(p,m,x,y,z,w,h,d,e=.35,ey=.7,n=28){const g=new T.SphereGeometry(1,n,Math.min(16,Math.round(n*.6))),a=g.attributes.position,f=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k);
  for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),ph=Math.atan2(Z,X),rr=Math.hypot(X,Z),cx=f(Math.cos(ph),e),cz=f(Math.sin(ph),e),R=f(rr,e);const pinch=1-.22*Math.pow(Math.max(Math.abs(cx*R),Math.abs(cz*R)),6);a.setXYZ(i,cx*R*w/2,f(Y,ey)*h/2*pinch,cz*R*d/2)}const u=g.attributes.uv;for(let i=0;i<a.count;i++)u.setXY(i,a.getX(i)/w+.5,(a.getZ(i)+a.getY(i))/Math.max(d,h)+.5);g.computeVertexNormals();return put(p,g,m,x,y,z)},
 ext(p,m,shape,depth,bev=.006,x=0,y=0,z=0,cs=10){const g=new T.ExtrudeGeometry(shape,{depth:Math.max(.001,depth-2*bev),bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:2,curveSegments:cs});g.translate(0,0,-depth/2+bev);return put(p,g,m,x,y,z)},
 rrect(w,h,r){const s=new T.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s},
 /* many copies -> one mesh. list: [geo, x,y,z, rx,ry,rz] */
 many(p,m,list){const e=new T.Euler(),M=new T.Matrix4(),q=new T.Quaternion(),one=new T.Vector3(1,1,1);const gs=list.map(([g,x=0,y=0,z=0,rx=0,ry=0,rz=0])=>{const c=g.index?g.toNonIndexed():g.clone();c.applyMatrix4(M.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),one));return c});return put(p,mergeGeometries(gs),m)},
 piv(p,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);p.add(o);return o},
 /* eased on/off value */
 sw(v=0){const s={v,to:v,set:on=>{s.to=on?1:0},step:(k=.14)=>{s.v+=(s.to-s.v)*k;if(Math.abs(s.to-s.v)<.002)s.v=s.to;return s.v}};return s},
 chrome:()=>mat.metal('#e4e8ee'),brass:()=>mk('brass',()=>new T.MeshStandardMaterial({color:'#e0a836',metalness:.95,roughness:.22,envMapIntensity:1.3,side:T.DoubleSide})),
 glow:(c,i=1,base=c)=>new T.MeshStandardMaterial({color:base,emissive:c,emissiveIntensity:i,roughness:.4,side:T.DoubleSide})
};

}
/* b_1_furniture.js */
{
const {asset,put,mat,tex,rnd,T}=K,H=globalThis.HB,{rb,cy,sph,lathe,tb,tor,puff,ext,many,piv,sw,pl}=H,G=()=>new T.Group();
const turned=(p,m,x,z,h,r,y=0)=>lathe(p,m,[[0,0],[r*.55,0],[r*.8,h*.05],[r*.55,h*.1],[r*.75,h*.2],[r*1.05,h*.45],[r*.7,h*.55],[r*1.1,h*.6],[r*.8,h*.66],[r,h*.72],[r,h],[0,h]],x,y,z,10);

asset('Wooden cot','Home',()=>{const g=G(),w=H.wood(),dk=H.wood('#6a3216','#3a1a08','#8a4a22');
 for(const x of[-.99,.99])for(const z of[-.49,.49]){turned(g,dk,x,z,x<0?.98:.66,.05);sph(g,dk,x,(x<0?.98:.66)+.03,z,.042,1,1.1,1,10)}
 for(const z of[-.49,.49])rb(g,w,0,.34,z,1.94,.13,.05,.015);
 for(const x of[-.99,.99])rb(g,w,x,.34,0,.05,.13,.94,.015);
 /* head and foot boards with curved tops */
 for(const[x,h]of[[-.99,.88],[.99,.56]]){const s=new T.Shape();s.moveTo(-.45,.4);s.lineTo(.45,.4);s.lineTo(.45,h-.08);s.bezierCurveTo(.25,h-.1,.18,h+.06,0,h+.06);s.bezierCurveTo(-.18,h+.06,-.25,h-.1,-.45,h-.08);
  ext(g,w,s,.035,.008,x,0,0).rotation.y=Math.PI/2;
  for(const k of[-.22,0,.22])rb(g,dk,x+(x<0?.022:-.022),(h+.4)/2-.01,k,.012,h-.56>.05?h-.56:.07,.14,.006,1)}
 const tick=H.cloth('#e9dcc0',(c,W,h)=>{for(let x=0;x<W;x+=42){c.fillStyle='#b3263a';c.fillRect(x,0,14,h);c.fillStyle='#2b5ea8';c.fillRect(x+20,0,5,h);c.fillStyle='#e8a22a';c.fillRect(x+29,0,3,h)}});tick.map.wrapS=tick.map.wrapT=T.RepeatWrapping;tick.map.repeat.set(2,1);
 puff(g,tick,0,.48,0,1.98,.17,.95,.14,.45,40);
 for(const y of[.425,.535])tb(g,H.soft('#8a1c2c'),[[-.93,y,.452],[0,y,.462],[.93,y,.452],[.945,y,0],[.93,y,-.452],[0,y,-.462],[-.93,y,-.452],[-.945,y,0]],.006,60,5,true);
 const pc=H.cloth('#f4efe6',(c,W,h)=>{c.fillStyle='#2f7fd6';for(let i=0;i<W;i+=32)for(let j=0;j<h;j+=32){c.beginPath();c.arc(i+16,j+16,4,0,7);c.fill()}});
 const p1=puff(g,pc,-.72,.63,.03,.36,.15,.64,.45,.8);p1.rotation.z=-.12;
 const bl=H.cloth('#1f8a70',(c,W,h)=>{c.fillStyle='#f6c927';for(let y=20;y<h;y+=64){c.fillRect(0,y,W,8);c.fillStyle='#e8641c';c.fillRect(0,y+14,W,5);c.fillStyle='#f6c927'}});
 puff(g,bl,.62,.6,0,.42,.07,.9,.16,.5);puff(g,bl,.6,.66,0,.38,.06,.86,.18,.5);
 return{group:g}});

asset('Sleeping mat','Home',()=>{const g=G(),L=1.8,W=.9;
 const weave=(c,w,h)=>{c.fillStyle='#d9b465';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=5){c.fillStyle=`hsl(${38+rnd(-5,6)},${rnd(48,68)}%,${rnd(48,66)}%)`;c.fillRect(0,y,w,4)}for(const[x,wd,col]of[[30,26,'#b3263a'],[66,8,'#1f7a4a'],[120,6,'#b3263a'],[w/2-20,40,'#1f7a4a'],[w/2-34,7,'#b3263a'],[w/2+27,7,'#b3263a'],[w-56,26,'#b3263a'],[w-74,8,'#1f7a4a'],[w-126,6,'#b3263a']]){c.fillStyle=col;c.globalAlpha=.85;c.fillRect(x,0,wd,h)}c.globalAlpha=1;for(let x=0;x<w;x+=16){c.fillStyle='rgba(90,50,10,.35)';c.fillRect(x,0,2,h)}};
 const m=new T.MeshStandardMaterial({map:tex(512,256,weave),roughness:.62}),edge=H.cloth('#8a1c2c');
 const flat=piv(g,-L/2,0,0),body=piv(flat);
 rb(body,m,L/2,.009,0,L,.012,W,.004,1);
 for(const z of[-W/2,W/2])rb(body,edge,L/2,.012,z,L,.016,.035,.007,1);
 rb(body,edge,.015,.012,0,.035,.016,W,.007,1);
 const roll=piv(g,0,0,0),spin=piv(roll);
 put(spin,new T.CylinderGeometry(.075,.075,W,28,1,true),new T.MeshStandardMaterial({map:tex(512,256,(c,w,h)=>{c.translate(w,0);c.rotate(Math.PI/2);weave(c,h,w)}),roughness:.62,side:T.DoubleSide})).rotation.x=Math.PI/2;
 for(const z of[-W/2,W/2]){const sp=[];for(let i=0;i<=70;i++){const a=i/70*Math.PI*7,r=.008+.066*i/70;sp.push([Math.cos(a)*r,Math.sin(a)*r,z])}tb(spin,H.soft('#c99a45'),sp,.0055,90,4);tor(spin,edge,0,0,z,.075,.008,5,24)}
 for(const z of[-.25,.25])tor(spin,H.soft('#2b5ea8'),0,0,z,.078,.005,5,24);
 const s=sw();const upd=()=>{const v=s.step(),len=L*(1-v*.9),r=1+v*.9;body.scale.x=len/L;roll.scale.set(r,r,1);roll.position.set(-L/2+len+.05*r,.075*r,0);spin.rotation.z=-v*14};upd();
 return{group:g,update:upd,actions:{'Roll up':s.set}}});

asset('Sofa','Home',()=>{const g=G(),w=H.wood('#7a3a18','#42200c','#a05a28');
 const fab=H.cloth('#b02a3c',(c,W,h)=>{for(let i=0;i<900;i++){c.fillStyle=i%2?'#c43a4a':'#8e1e2e';c.fillRect(rnd(0,W),rnd(0,h),3,3)}}),pipe=H.soft('#f0c860');
 for(const x of[-.92,.92])for(const z of[-.32,.32])lathe(g,w,[[0,0],[.028,0],[.05,.1],[0,.1]],x,0,z,12);
 rb(g,fab,0,.2,0,1.96,.2,.82,.05);rb(g,w,0,.11,.405,1.9,.035,.03,.012,1);
 rb(g,fab,0,.56,-.33,1.72,.6,.17,.07);
 for(const x of[-.91,.91]){rb(g,fab,x,.38,0,.2,.36,.82,.07);rb(g,w,x,.585,.01,.23,.055,.86,.025);sph(g,w,x,.585,.43,.045,1.7,.75,.6,12);
  tb(g,pipe,[[x-.085,.22,.412],[x-.085,.52,.412],[x,.555,.412],[x+.085,.52,.412],[x+.085,.22,.412]],.007,30,5)}
 for(const x of[-.55,0,.55]){puff(g,fab,x,.38,.07,.545,.18,.68,.2,.6);
  tb(g,pipe,[[x-.25,.385,.35],[x,.385,.41],[x+.25,.385,.35]],.006,16,5);
  const b=puff(g,fab,x,.68,-.2,.545,.46,.2,.25,.5);b.rotation.x=-.12;
  for(const y of[.72])sph(g,pipe,x,y,-.098,.018,1,1,.5,10)}
 const cu=(bg,fg)=>H.cloth(bg,(c,W,h)=>{c.strokeStyle=fg;c.lineWidth=7;for(let r=20;r<120;r+=26){c.beginPath();for(let i=0;i<=4;i++){const a=i*Math.PI/2;c[i?'lineTo':'moveTo'](W/2+Math.cos(a)*r,h/2+Math.sin(a)*r)}c.stroke()}});
 for(const[x,a,b]of[[-.62,'#1f7a8c','#f6c927'],[.62,'#f6c927','#1f7a4a']]){const o=piv(g,x,.62,-.04);o.rotation.set(-.3,x<0?.3:-.3,x<0?.14:-.14);puff(o,cu(a,b),0,0,0,.36,.34,.13,.45,.75).rotation.set(0,0,0)}
 return{group:g}});

asset('Plastic chair','Home',()=>{const g=G(),m=H.P({color:'#d8202a',roughness:.24}),m2=H.P({color:'#b81620',roughness:.3});
 /* seat */
 const s=H.rrect(.44,.43,.07),se=ext(g,m,s,.035,.012,0,.43,.01);se.rotation.x=-Math.PI/2;
 for(let i=-3;i<=3;i++)rb(g,m2,i*.045,.449,.02,.016,.004,.26,.002,1);
 tb(g,m,[[-.21,.425,-.19],[-.215,.425,.17],[-.15,.42,.225],[.15,.42,.225],[.215,.425,.17],[.21,.425,-.19]],.022,40,8);
 /* legs: tapered ribbed, splayed */
 const leg=(x,z,tx,tz,top)=>{const a=new T.Vector3(x,0,z),b=new T.Vector3(tx,top,tz),d=b.clone().sub(a),o=piv(g,x,0,z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());const L=d.length();
  rb(o,m,0,L/2,0,.042,L,.05,.018);rb(o,m2,0,L/2,.025,.012,L*.86,.006,.003,1);rb(o,H.soft('#5a0a10'),0,.008,0,.046,.016,.054,.006,1)};
 for(const x of[-1,1]){leg(x*.25,.24,x*.205,.19,.43);leg(x*.25,-.27,x*.2,-.18,.44)}
 /* back: curved posts, crest rail, slats */
 const Z=(x,y)=>-.2-(y-.44)*.2-.045*(1-(x/.21)**2);
 for(const x of[-.2,.2])tb(g,m,[[x,.42,-.18],[x*1.02,.62,Z(x,.62)],[x*.98,.8,Z(x,.8)]],.024,20,8);
 const top=[];for(let i=0;i<=8;i++){const x=-.196+i*.049,y=.8+.065*(1-(x/.2)**2);top.push([x,y,Z(x,y)])}tb(g,m,top,.03,36,8);
 const low=[-.2,-.1,0,.1,.2].map(x=>[x,.56,Z(x,.56)]);tb(g,m,low,.018,24,8);
 for(const x of[-.12,-.06,0,.06,.12]){const t=.8+.06*(1-(x/.2)**2);tb(g,m,[[x,.56,Z(x,.56)],[x,.68,Z(x,.68)],[x,t,Z(x,t)]],.015,14,7)}
 /* arms */
 for(const x of[-1,1])tb(g,m,[[x*.205,.68,Z(.2,.68)],[x*.265,.66,-.08],[x*.27,.65,.13],[x*.255,.61,.2],[x*.225,.43,.19]],.025,30,8);
 return{group:g}});

asset('Wooden chair','Home',()=>{const g=G(),w=H.wood('#a0602c','#6a3414','#c4854a'),dk=H.wood('#7a3e18','#46200a','#9a5a28');
 for(const x of[-.19,.19]){turned(g,dk,x,.18,.45,.028);tb(g,w,[[x,0,-.21],[x,.3,-.18],[x,.46,-.18],[x,.7,-.21],[x*.98,.94,-.25]],.025,30,9);sph(g,dk,x*.98,.95,-.25,.03,1,.9,1,10)}
 rb(g,w,0,.45,0,.46,.035,.45,.016);
 for(const z of[-.19,.19])rb(g,dk,0,.415,z,.36,.05,.025,.008,1);for(const x of[-.19,.19])rb(g,dk,x,.415,0,.025,.05,.36,.008,1);
 for(const x of[-.19,.19])tb(g,w,[[x,.15,-.2],[x,.15,.18]],.012,2,8);tb(g,w,[[-.19,.2,.18],[.19,.2,.18]],.012,2,8);
 const cane=H.tm(256,256,(c,W,h)=>{c.fillStyle='#e3bd72';c.fillRect(0,0,W,h);c.strokeStyle='#9a6a2a';c.lineWidth=3;for(let i=-h;i<W+h;i+=18){c.beginPath();c.moveTo(i,0);c.lineTo(i+h,h);c.moveTo(i,h);c.lineTo(i+h,0);c.stroke()}c.strokeStyle='#f4d898';for(let i=0;i<W;i+=18){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.moveTo(0,i);c.lineTo(W,i);c.stroke()}},{roughness:.55});
 rb(g,cane,0,.47,.005,.34,.008,.34,.003,1);
 const s=new T.Shape();s.moveTo(-.19,-.04);s.lineTo(.19,-.04);s.lineTo(.19,.035);s.quadraticCurveTo(0,.11,-.19,.035);s.closePath();
 ext(g,w,s,.028,.008,0,.87,-.238).rotation.x=-.14;
 rb(g,w,0,.6,-.195,.38,.045,.022,.008);
 for(const x of[-.1,0,.1]){const o=piv(g,x,.615,-.197);o.rotation.x=-.16;lathe(o,dk,[[0,0],[.009,0],[.016,.07],[.008,.13],[.014,.19],[.008,.23],[0,.23]],0,0,0,10)}
 return{group:g}});

asset('Dining table','Home',()=>{const g=G(),w=H.wood(),dk=H.wood('#6a3216','#3a1a08','#8a4a22');
 for(const x of[-.6,.6])for(const z of[-.34,.34]){turned(g,dk,x,z,.66,.052);rb(g,dk,x,.685,z,.09,.09,.09,.012,1)}
 for(const z of[-.34,.34])rb(g,dk,0,.69,z,1.18,.07,.03,.01,1);for(const x of[-.6,.6])rb(g,dk,x,.69,0,.03,.07,.66,.01,1);
 rb(g,w,0,.745,0,1.42,.045,.86,.02,3);
 const run=H.cloth('#f2e6c8',(c,W,h)=>{c.fillStyle='#1f7a4a';c.fillRect(0,14,W,20);c.fillRect(0,h-34,W,20);c.fillStyle='#e8641c';for(let x=12;x<W;x+=32){c.beginPath();c.arc(x,h/2,9,0,7);c.fill()}});
 rb(g,run,0,.77,0,1.43,.006,.3,.002,1);for(const x of[-.718,.718])rb(g,run,x,.71,0,.006,.12,.3,.002,1);
 const st=H.chrome();lathe(g,st,[[0,0],[.08,0],[.14,.05],[.168,.085],[.176,.085],[.168,.092],[.13,.055],[.07,.014],[0,.014]],0,.772,0,32);
 const fr=(c,x,y,z,r,sy=1)=>{sph(g,pl(c),x,y,z,r,1,sy,1,14);cy(g,H.soft('#4a3010'),x,y+r*sy,z,.003,.018,.002,6)};
 fr('#d8202a',-.06,.838,.03,.045,.92);fr('#f08a18',.04,.838,.055,.043);fr('#f08a18',.06,.835,-.04,.042);fr('#7aba30',-.04,.835,-.055,.04,.95);fr('#d8202a',.0,.885,0,.04,.92);
 for(let k=0;k<3;k++)tb(g,pl('#ffd224'),[[-.1,.87+k*.008,.02+k*.025],[0,.93+k*.006,.04+k*.025],[.11,.89,.03+k*.028]],.016,14,8);
 for(const[x,z]of[[-.45,.24],[.45,-.24],[.45,.24],[-.45,-.24]]){lathe(g,st,[[0,.004],[.1,.004],[.12,.018],[.128,.018],[.12,.012],[.1,0],[0,0]],x,.768,z,28);
  lathe(g,st,[[0,0],[.025,0],[.034,.09],[.038,.092],[.032,.09],[.022,.006],[0,.006]],x+(x>0?-.14:.14),.768,z*.7,18)}
 return{group:g}});

asset('Small stool','Home',()=>{const g=G(),w=H.wood('#8a4a22','#52260c','#b06a34');
 for(const x of[-.16,.16])for(const z of[-.16,.16]){turned(g,w,x,z,.36,.033);sph(g,w,x,.368,z,.026,1,.6,1,10)}
 for(const z of[-.16,.16]){rb(g,w,0,.31,z,.3,.05,.028,.01);tb(g,w,[[-.16,.11,z],[.16,.11,z]],.011,2,8)}
 for(const x of[-.16,.16]){rb(g,w,x,.31,0,.028,.05,.3,.01);tb(g,w,[[x,.14,-.16],[x,.14,.16]],.011,2,8)}
 /* woven nylon tape top */
 const a=pl('#2f7fd6'),b=pl('#f6c927'),c=pl('#d91420');
 for(let i=0;i<7;i++)for(let j=0;j<7;j++){const o=(i+j)%2;rb(g,o?a:b,-.123+i*.041,.339+o*.003,-.123+j*.041,o?.033:.043,.01,o?.043:.033,.005,1)}
 rb(g,c,0,.333,0,.3,.006,.3,.002,1);
 return{group:g}});

asset('Mirror dresser','Home',()=>{const g=G(),w=H.wood('#8c3c1c','#56200c','#b05a2c'),dk=H.wood('#5e2a12','#361606','#7c3c1c'),br=H.brass();
 for(const x of[-.4,.4])for(const z of[-.17,.17])turned(g,dk,x,z,.14,.035);
 rb(g,w,0,.145,0,.9,.03,.42,.012);rb(g,w,0,.69,0,.94,.045,.46,.018);
 for(const x of[-.43,-.14,.43])rb(g,w,x,.42,0,.025,.53,.4,.008,1);rb(g,dk,0,.42,-.19,.86,.53,.015,.005,1);
 /* cupboard door left */
 rb(g,w,-.285,.415,.195,.27,.5,.022,.008);rb(g,dk,-.285,.415,.208,.19,.4,.008,.004,1);sph(g,br,-.18,.43,.22,.016);
 const drw=[];for(let i=0;i<3;i++){const d=piv(g,.145,.245+i*.17,0);rb(d,w,0,0,.2,.555,.158,.024,.008);rb(d,dk,0,0,.214,.47,.09,.006,.003,1);tb(d,br,[[-.06,.008,.218],[-.04,-.012,.24],[.04,-.012,.24],[.06,.008,.218]],.007,16,6);
  rb(d,dk,0,-.06,.01,.52,.012,.36,.004,1);for(const x of[-.262,.262])rb(d,dk,x,-.015,.01,.012,.09,.36,.004,1);if(i==2)for(let k=0;k<5;k++)tor(d,pl(['#d91420','#2f8f3a','#f6c927','#2f7fd6','#e86a9a'][k]),-.18+k*.085,-.045,.1,.032,.005,5,14).rotation.x=Math.PI/2;drw.push(d)}
 /* mirror */
 const oval=(rx,ry)=>{const s=new T.Shape();s.absellipse(0,0,rx,ry,0,Math.PI*2);return s};const fr=oval(.29,.44);fr.holes.push(oval(.242,.39));
 ext(g,w,fr,.04,.012,0,1.22,-.14,18);
 put(g,new T.CircleGeometry(1,40),new T.MeshStandardMaterial({color:'#cfe4f4',metalness:1,roughness:.04,envMapIntensity:1.4}),0,1.22,-.138).scale.set(.246,.394,1);
 for(const[dx,len]of[[-.06,.16],[.0,.26]])tb(g,mat.glow('#ffffff'),[[dx-.1,1.34-len/2,-.134],[dx-.1+len*.35,1.34+len/2,-.134]],.004,2,4);
 for(const x of[-.34,.34]){turned(g,dk,x,-.14,.62,.026,.71);sph(g,br,x,1.35,-.14,.028);cy(g,br,x*.9,1.22,-.14,.009,.07).rotation.z=Math.PI/2}
 sph(g,br,0,1.69,-.14,.03,1,1.2,1);
 /* things on top */
 const bot=(x,z,c,h,r)=>{lathe(g,H.P({color:c,roughness:.1}),[[0,0],[r,0],[r*1.05,h*.55],[r*.5,h*.72],[r*.38,h*.85],[0,h*.85]],x,.712,z,16);cy(g,br,x,.712+h*.92,z,r*.45,h*.16)};
 bot(-.34,.02,'#e86a9a',.17,.038);bot(-.25,.1,'#2fa0b0',.12,.03);bot(-.19,-.03,'#8a4ab0',.14,.026);
 for(let i=0;i<6;i++)tor(g,pl(i%2?'#d91420':'#f6c927'),.3,.718+i*.011,.02,.036,.0055,6,20).rotation.x=Math.PI/2;
 lathe(g,br,[[0,0],[.045,0],[.05,.04],[.052,.045],[0,.06]],.2,.712,.12,18);sph(g,pl('#d91420'),.2,.775,.12,.012);
 const cm=piv(g,.02,.718,.13);cm.rotation.y=.3;rb(cm,pl('#1a1a22'),0,0,0,.17,.012,.022,.004,1);many(cm,pl('#1a1a22'),Array.from({length:18},(_,i)=>[new T.BoxGeometry(.004,.008,.03),-.08+i*.0094,0,.024]));
 const s=sw();return{group:g,update:()=>{const v=s.step();drw[2].position.z=v*.24;drw[1].position.z=v*.13},actions:{'Open':s.set}}});

asset('Shoe rack','Home',()=>{const g=G(),w=H.wood('#96542a','#5a2a10','#b87440');
 for(const x of[-.4,.4]){const s=new T.Shape();s.moveTo(-.17,0);s.lineTo(-.11,0);s.quadraticCurveTo(0,.09,.11,0);s.lineTo(.17,0);s.lineTo(.17,.58);s.quadraticCurveTo(0,.68,-.17,.58);s.closePath();ext(g,w,s,.03,.008,x,0,0).rotation.y=Math.PI/2}
 for(const y of[.12,.34,.56]){for(const z of[-.12,-.04,.04,.12])rb(g,w,0,y,z,.8,.018,.055,.007,1)}
 const sole=(L,W)=>{const s=new T.Shape();s.moveTo(-W*.38,-L/2+W*.3);s.bezierCurveTo(-W*.4,-L/2-W*.08,W*.4,-L/2-W*.08,W*.38,-L/2+W*.3);s.bezierCurveTo(W*.34,0,W*.56,L*.18,W*.46,L*.38);s.bezierCurveTo(W*.3,L*.54,-W*.3,L*.54,-W*.46,L*.38);s.bezierCurveTo(-W*.56,L*.18,-W*.34,0,-W*.38,-L/2+W*.3);return s};
 const flat=(p,m,L,W,y,t)=>{const o=ext(p,m,sole(L,W),t,.004,0,y,0,4);o.rotation.x=-Math.PI/2;return o};
 const chappal=(x,y,c,strap,L=.25)=>{for(const k of[-1,1]){const o=piv(g,x+k*.052,y,.0);o.rotation.y=k*.04+rnd(-.05,.05);flat(o,pl(c),L,.092,.01,.018);flat(o,H.soft('#f4ead8'),L*.93,.08,.022,.006);
   for(const d of[-1,1])tb(o,pl(strap),[[0,.022,-L*.3],[d*.02,.055,-L*.17],[d*.042,.022,-L*.01]],.006,8,5);sph(o,pl(strap),0,.028,-L*.3,.008,1,1,1,6)}};
 const shoe=(x,y,c)=>{for(const k of[-1,1]){const o=piv(g,x+k*.062,y,0);o.rotation.y=Math.PI;flat(o,H.soft('#f4f0e8'),.27,.108,.016,.03);
   puff(o,pl(c),0,.062,.01,.102,.084,.25,.8,.8,12);puff(o,pl(c),0,.092,-.05,.096,.08,.12,.8,.9,10);tor(o,pl('#f4f0e8'),0,.125,-.058,.032,.009,5,12).rotation.x=Math.PI/2;sph(o,H.soft('#2a2028'),0,.122,-.058,.029,1,.25,1);
   for(let i=0;i<3;i++)tb(o,pl('#ffffff'),[[-.026,.1-i*.006,.0+i*.028],[0,.11-i*.006,.008+i*.028],[.026,.1-i*.006,.0+i*.028]],.0045,4,4)}};
 chappal(-.24,.13,'#2f7fd6','#f6c927');chappal(.04,.13,'#d91420','#1a1a22',.22);chappal(.27,.13,'#2f8f3a','#ffffff',.18);
 shoe(-.22,.355,'#d91420');shoe(.18,.355,'#1f4a9a');
 chappal(-.24,.57,'#7a3a18','#5a2a10',.26);chappal(.22,.57,'#e86a9a','#f6c927',.23);
 return{group:g}});

asset('Curtain','Home',()=>{const g=G(),br=H.brass(),Y=2.25;
 const fab=H.cloth('#c8402c',(c,W,h)=>{for(let x=0;x<W;x+=64)for(let y=0;y<h;y+=64){const ox=(y/64%2)*32;c.fillStyle='#f4b82a';for(let i=0;i<6;i++){c.beginPath();c.ellipse(x+ox+Math.cos(i)*11,y+32+Math.sin(i)*11,8,4,i,0,7);c.fill()}c.fillStyle='#fff0d8';c.beginPath();c.arc(x+ox,y+32,5,0,7);c.fill()}},[2,4]);
 cy(g,br,0,Y,0,.018,1.72).rotation.z=Math.PI/2;
 for(const x of[-.88,.88]){sph(g,br,x,Y,0,.04);sph(g,br,x*1.05,Y,0,.018);cy(g,br,x*.93,Y,-.04,.012,.08).rotation.x=Math.PI/2}
 const NX=64,NY=20,make=side=>{const geo=new T.PlaneGeometry(1,1,NX,NY),m=put(g,geo,fab);const hem=put(g,new T.PlaneGeometry(1,1,NX,1),H.cloth('#f4b82a'));
  const rings=[0,1,2,3,4,5,6].map(()=>tor(g,br,0,Y,0,.028,.006,6,16));rings.forEach(r=>r.rotation.y=Math.PI/2);
  const tie=piv(g);tb(tie,br,[[-.11,0,-.04],[-.09,-.02,.085],[0,-.03,.1],[.09,-.02,.085],[.11,0,-.04]],.016,24,7);const tas=piv(tie,side*-.05,-.04,.1);sph(tas,br,0,0,0,.025);cy(tas,pl('#f4b82a'),0,-.07,0,.035,.11,.012,12);
  return o=>{const X=(u,v)=>{const open=o,pinch=open*Math.exp(-(((v-.6)/.22)**2)),outer=side*.82,wide=.82*(1-open*.55)-pinch*.2;const x=outer-side*u*wide;return x};
   const F=(u0,v)=>{const u=side>0?1-u0:u0,x=X(u,v),amp=.04+.02*o+.012*v;return[x,Y-.03-v*(Y-.09),Math.sin(u*Math.PI*14)*amp*(.45+.55*Math.min(1,v*3))+Math.sin(u*31+v*5)*.006*v]};
   for(const[gg,v0,v1,ny,dz]of[[geo,0,1,NY,0],[hem.geometry,.93,.97,1,.004]]){const p=gg.attributes.position;for(let j=0;j<=ny;j++)for(let i=0;i<=NX;i++){const q=F(i/NX,v0+(v1-v0)*j/ny);p.setXYZ(j*(NX+1)+i,q[0],q[1],q[2]+dz)}p.needsUpdate=true;gg.computeVertexNormals();gg.computeBoundingSphere()}
   rings.forEach((r,i)=>r.position.x=X((i+.25)/7,0));
   tie.visible=o>.5;tie.position.set((X(0,.6)+X(1,.6))/2,Y-.03-.6*(Y-.09),0);tie.scale.x=Math.abs(X(0,.6)-X(1,.6))/.2}};
 const a=make(-1),b=make(1),s=sw();let last=-1;const upd=()=>{const v=s.step();if(v!==last){a(v);b(v);last=v}};upd();
 return{group:g,update:upd,actions:{'Open':s.set}}});

}
/* b_2_appliances.js */
{
const {asset,put,mat,tex,rnd,T}=K,H=globalThis.HB,{rb,cy,sph,lathe,tb,tor,puff,ext,many,piv,sw,pl}=H,G=()=>new T.Group(),Box=(w,h,d)=>new T.BoxGeometry(w,h,d),Cyl=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n);
const led=(p,c,x,y,z,r=.008)=>{const m=H.glow(c,1.6);sph(p,m,x,y,z,r,1,1,.5,8);return m};
const knob=(p,x,y,z,r=.022,c='#e8ecf2')=>{const o=piv(p,x,y,z);cy(o,H.chrome(),0,0,.004,r*1.25,.008).rotation.x=Math.PI/2;cy(o,pl(c),0,0,.018,r,.024,r*.85).rotation.x=Math.PI/2;rb(o,pl('#d91420'),0,r*.45,.032,.005,r*.8,.004,.002,1);return o};
/* bent fan blade */
const blade=(p,m,r0,r1,w,th=.006,pitch=.25)=>{const s=new T.Shape();s.moveTo(r0,-w*.22);s.bezierCurveTo(r0+(r1-r0)*.35,-w*.6,r1,-w*.62,r1,-w*.05);s.bezierCurveTo(r1,w*.55,r0+(r1-r0)*.5,w*.5,r0,w*.22);s.closePath();const o=ext(p,m,s,th,th*.3,0,0,0,10);o.rotation.x=pitch;return o};

asset('TV on stand','Home',()=>{const g=G(),w=H.wood('#7c401c','#48220c','#a05c2c'),dk=H.wood('#56260e','#2e1406','#74381a'),br=H.brass(),blk=H.P({color:'#17171f',roughness:.2});
 for(const x of[-.66,.66])for(const z of[-.17,.17])lathe(g,dk,[[0,0],[.022,0],[.038,.08],[0,.08]],x,0,z,12);
 rb(g,w,0,.1,0,1.44,.04,.42,.012);rb(g,w,0,.5,0,1.48,.045,.45,.018);
 for(const x of[-.7,-.25,.25,.7])rb(g,w,x,.3,0,.035,.37,.4,.008,1);rb(g,dk,0,.3,-.19,1.4,.37,.015,.004,1);rb(g,w,0,.3,0,.48,.022,.38,.006,1);
 const doors=[-1,1].map(k=>{const d=piv(g,k*.685,.3,.19);rb(d,w,-k*.213,0,.012,.42,.36,.022,.008);rb(d,dk,-k*.213,0,.026,.32,.26,.006,.003,1);tb(d,br,[[-k*.213-.0,.0,.03],[-k*.213,.0,.031]],.004,2,4);sph(d,br,-k*.385,0,.04,.018);return[d,k]});
 /* set-top box + remote */
 rb(g,blk,0,.345,.03,.3,.06,.22,.014);led(g,'#30ff60',.11,.345,.142,.006);rb(g,pl('#c8ccd4'),-.04,.345,.142,.1,.012,.003,.002,1);
 rb(g,blk,.02,.13,.08,.05,.018,.16,.008);many(g,pl('#d91420'),[0,1,2,3].flatMap(j=>[-1,1].map(i=>[Box(.01,.006,.012),.02+i*.012,.141,.03+j*.03])));
 /* books */
 ['#d91420','#2f7fd6','#f6c927','#2f8f3a','#e8641c'].forEach((c,i)=>rb(g,pl(c),-.14+i*.045,.19+(i%2)*.008,0,.038,.14+(i%2)*.016,.16,.006,1));
 /* TV */
 rb(g,blk,0,.535,0,.42,.022,.2,.01);rb(g,blk,0,.59,-.02,.08,.1,.04,.012);
 rb(g,blk,0,.95,0,1.1,.66,.055,.018);rb(g,H.chrome(),0,.625,.028,1.0,.008,.004,.002,1);
 const scr=tex(512,300,(c,W,h)=>{const sk=c.createLinearGradient(0,0,0,h);sk.addColorStop(0,'#3aa0f0');sk.addColorStop(1,'#c8ecff');c.fillStyle=sk;c.fillRect(0,0,W,h);c.fillStyle='#ffd21f';c.beginPath();c.arc(410,70,36,0,7);c.fill();c.fillStyle='#fff';for(const[x,y]of[[90,60],[250,90]])for(let i=0;i<4;i++){c.beginPath();c.arc(x+i*24,y+(i%2)*8,22,0,7);c.fill()}
  for(const[col,y,a]of[['#48a83c',200,40],['#2f8a2c',240,25]]){c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=W;x+=8)c.lineTo(x,y+Math.sin(x/70+a)*a*.6);c.lineTo(W,h);c.fill()}
  c.fillStyle='#f0e0c0';c.fillRect(110,170,90,70);c.fillStyle='#d91420';c.beginPath();c.moveTo(95,175);c.lineTo(155,125);c.lineTo(215,175);c.fill();c.fillStyle='#6a3416';c.fillRect(140,200,28,40);c.fillStyle='rgba(0,0,0,.6)';c.fillRect(20,262,190,24);c.fillStyle='#fff';c.font='bold 18px sans-serif';c.fillText('TELUGU TV  •  LIVE',30,280)});
 const sm=new T.MeshStandardMaterial({color:'#0c1018',roughness:.08,metalness:.3,emissive:'#000000',emissiveMap:scr});
 put(g,new T.PlaneGeometry(1.04,.59),sm,0,.955,.0285);
 const glint=tb(g,mat.matte('#5a6a86'),[[-.46,1.06,.0292],[-.33,1.21,.0292]],.004,2,4);
 led(g,'#ff2020',.48,.637,.029,.005);
 /* speaker + photo frame */
 rb(g,w,.63,.63,.02,.14,.21,.14,.02);for(const[y,r]of[[.595,.046],[.685,.026]]){tor(g,H.chrome(),.63,y,.092,r,.006,6,22);sph(g,blk,.63,y,.09,r,1,1,.3,14)}
 rb(g,br,-.63,.6,.05,.13,.16,.018,.008);rb(g,H.tm(128,160,(c,W,h)=>{c.fillStyle='#ffd8a0';c.fillRect(0,0,W,h);c.fillStyle='#2f7fd6';c.beginPath();c.arc(64,140,44,Math.PI,0);c.fill();c.fillStyle='#8a5030';c.beginPath();c.arc(64,72,26,0,7);c.fill()}),-.63,.6,.061,.1,.13,.003,.001,1);
 const s=sw(),d=sw();const set=on=>{s.set(on)};const upd=()=>{const v=s.step(.2),o=d.step();sm.emissive.setScalar(v);sm.color.set(v>.5?'#000000':'#0c1018');glint.visible=v<.5;for(const[dd,k]of doors)dd.rotation.y=k*o*1.8};
 return{group:g,update:upd,actions:{'Screen on':set,'Open doors':d.set}}});

asset('Fridge','Home',()=>{const g=G(),body=H.P({color:'#a3122c',roughness:.22,metalness:.35}),inr=H.P({color:'#f4f6f8',roughness:.4}),gl=mat.glass(),ch=H.chrome();
 const W=.62,Hh=1.42,D=.6,y0=.08;
 for(const x of[-.25,.25])for(const z of[-.23,.2])cy(g,pl('#22222a'),x,.04,z,.03,.08);
 rb(g,body,0,y0+Hh/2,-D/2+.02,W,Hh,.05,.02);for(const x of[-W/2+.028,W/2-.028])rb(g,body,x,y0+Hh/2,0,.056,Hh,D-.02,.024);
 rb(g,body,0,y0+Hh-.035,0,W-.06,.07,D-.02,.025);rb(g,body,0,y0+.07,0,W-.06,.14,D-.02,.025);
 rb(g,inr,0,y0+Hh/2+.02,-D/2+.055,W-.1,Hh-.2,.012,.004,1);for(const x of[-W/2+.062,W/2-.062])rb(g,inr,x,y0+Hh/2+.02,0,.012,Hh-.2,D-.1,.004,1);
 for(const y of[y0+.146,y0+Hh-.076])rb(g,inr,0,y,0,W-.11,.012,D-.1,.004,1);
 /* freezer + shelves */
 rb(g,inr,0,1.2,-.01,W-.11,.03,D-.13,.008);rb(g,H.P({color:'#cfe8fa',roughness:.1,transparent:true,opacity:.75}),0,1.31,.21,W-.13,.17,.015,.006);rb(g,pl('#2f7fd6'),0,1.37,.222,.14,.022,.012,.005,1);
 for(const y of[.55,.87]){rb(g,gl,0,y,-.01,W-.11,.008,D-.14,.003,1);rb(g,ch,0,y,D/2-.09,W-.11,.016,.014,.005,1)}
 rb(g,H.P({color:'#bfe0f8',transparent:true,opacity:.5,roughness:.08}),0,.31,.02,W-.12,.16,D-.16,.02);
 for(let i=0;i<9;i++)sph(g,pl(['#d91420','#d91420','#f08a18','#5aaa30'][i%4]),-.18+(i%5)*.09,.27+(i>4?.05:0),.05+(i%3)*.04,.042,1,.9,1,10);
 const bottle=(p,x,y,z,c,h=.24)=>{lathe(p,H.P({color:c,transparent:true,opacity:.82,roughness:.05}),[[0,0],[.036,0],[.04,.02],[.038,h*.65],[.016,h*.82],[.016,h*.94],[0,h*.94]],x,y,z,14);cy(p,pl('#2f7fd6'),x,y+h*.97,z,.018,.022,.018,10)};
 bottle(g,-.17,.875,0,'#bfe4ff');bottle(g,-.08,.875,.04,'#bfe4ff');bottle(g,.01,.875,-.03,'#ff9a30',.2);
 lathe(g,ch,[[0,0],[.075,0],[.09,.075],[.098,.08],[0,.08]],.14,.875,0,20);sph(g,ch,.14,.96,0,.075,1,.35,1,14);sph(g,pl('#222'),.14,.99,0,.014);
 lathe(g,H.P({color:'#f0e4c8'}),[[0,0],[.06,0],[.085,.06],[.09,.065],[0,.05]],-.13,.555,0,20);
 for(let i=0;i<6;i++)sph(g,H.soft('#f0d0a0'),.06+(i%3)*.055,.584,-.02+(i>2?.07:0),.025,1,1.25,1,10);
 /* door, hinged right */
 const door=piv(g,-W/2,y0+Hh/2,D/2);const art=H.tm(256,512,(c,w,h)=>{const gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#b81832');gr.addColorStop(.5,'#8e0c24');gr.addColorStop(1,'#a81430');c.fillStyle=gr;c.fillRect(0,0,w,h);c.strokeStyle='#f4a0b0';c.lineWidth=3;c.beginPath();c.moveTo(30,h);c.bezierCurveTo(90,380,20,300,80,210);c.stroke();for(const[x,y,r]of[[80,210,26],[52,300,18],[76,390,22],[40,455,15]]){for(let i=0;i<6;i++){const a=i*1.047;c.fillStyle='rgba(255,190,205,.9)';c.beginPath();c.ellipse(x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7,r*.62,r*.34,a,0,7);c.fill()}c.fillStyle='#ffd21f';c.beginPath();c.arc(x,y,r*.3,0,7);c.fill()}},{roughness:.18,metalness:.3});
 rb(door,body,W/2,0,.032,W,Hh,.06,.025,3);const face=put(door,new T.PlaneGeometry(W-.06,Hh-.06),art,W/2,0,.0628);
 rb(door,inr,W/2,0,-.001,W-.09,Hh-.09,.012,.005,1);
 rb(door,ch,W-.06,.12,.085,.03,.42,.028,.012);for(const y of[-.07,.31])rb(door,ch,W-.06,y,.07,.03,.03,.03,.008,1);
 rb(door,ch,W/2,.55,.066,.16,.03,.008,.004,1);cy(door,ch,W-.07,-.1,.068,.014,.012).rotation.x=Math.PI/2;
 for(const y of[-.5,-.2,.18]){rb(door,inr,W/2,y,-.05,W-.14,.014,.09,.004,1);rb(door,inr,W/2,y+.05,-.095,W-.14,.05,.01,.004,1);for(const x of[W-.085,.085])rb(door,inr,x,y+.03,-.05,.012,.07,.09,.004,1)}
 bottle(door,W-.45,-.493,-.05,'#d8f0ff',.27);bottle(door,W-.34,-.493,-.05,'#7ac040',.25);bottle(door,W-.2,-.193,-.05,'#e02030',.2);
 const s=sw();return{group:g,update:()=>{door.rotation.y=-s.step()*1.95},actions:{'Open':s.set}}});

asset('Ceiling fan','Home',()=>{const g=G(),m=H.P({color:'#7a4420',roughness:.2,metalness:.45}),iv=H.P({color:'#f4e8cc',roughness:.25}),br=H.brass();
 const Y=.09;
 const rot=piv(g,0,Y,0);
 lathe(rot,iv,[[0,-.085],[.04,-.082],[.085,-.06],[.135,-.035],[.15,0],[.14,.03],[.09,.055],[.04,.065],[0,.065]],0,0,0,36);
 tor(rot,br,0,.0,0,.151,.007,6,40).rotation.x=Math.PI/2;tor(rot,br,0,-.058,0,.09,.005,6,32).rotation.x=Math.PI/2;sph(rot,br,0,-.083,0,.024,1,.6,1);
 for(let i=0;i<3;i++){const a=piv(rot);a.rotation.y=i*2.094;tb(a,br,[[.12,.005,-.03],[.19,0,-.012],[.23,0,0]],.008,8,6);tb(a,br,[[.12,.005,.03],[.19,0,.012],[.23,0,0]],.008,8,6);
  const h=piv(a);h.rotation.x=.2;const s=new T.Shape();s.moveTo(.2,-.05);s.quadraticCurveTo(.4,-.08,.62,-.07);s.quadraticCurveTo(.68,0,.62,.07);s.quadraticCurveTo(.4,.08,.2,.05);s.closePath();ext(h,m,s,.008,.002,0,0,0,10).rotation.x=Math.PI/2;
  const st=new T.Shape();st.moveTo(.27,-.008);st.lineTo(.6,-.016);st.lineTo(.6,.016);st.lineTo(.27,.008);st.closePath();ext(h,br,st,.011,0).rotation.x=Math.PI/2;
  for(const z of[-.025,.025])sph(h,br,.235,.006,z,.008,1,.6,1,8)}
 cy(g,H.chrome(),0,Y+.19,0,.014,.26);lathe(g,m,[[0,0],[.045,0],[.03,.045],[0,.045]],0,Y+.055,0,20);lathe(g,m,[[0,0],[.025,0],[.065,.05],[.07,.075],[0,.075]],0,Y+.29,0,24);
 let a=0,sp=0,to=0;return{group:g,update:()=>{sp+=(to-sp)*.06;a+=sp*.3;rot.rotation.y=a},actions:{'On':on=>to=on?1:0}}});

/* wire guard for fans */
const guard=(p,m,R,z,depth)=>{const list=[];for(const[r,dz]of[[R,0],[R*.66,depth*.75],[R*.34,depth*.95]])list.push([new T.TorusGeometry(r,.0028,4,36),0,0,z+dz]);
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2,c=new T.CatmullRomCurve3([[.04,depth],[R*.6,depth*.8],[R*.92,depth*.35],[R,0]].map(([r,d])=>new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,z+d)));list.push([new T.TubeGeometry(c,8,.0019,3)])}return many(p,m,list)};

asset('Table fan','Home',()=>{const g=G(),b=H.P({color:'#1f7a8c',roughness:.2}),iv=H.P({color:'#f4ecd8'}),ch=H.chrome();
 lathe(g,b,[[0,0],[.15,0],[.16,.015],[.15,.04],[.1,.062],[.05,.072],[0,.072]],0,0,0,36);tor(g,ch,0,.016,0,.158,.005,6,40).rotation.x=Math.PI/2;
 ['#f4ecd8','#d91420','#f4ecd8','#f4ecd8'].forEach((c,i)=>rb(g,pl(c),-.06+i*.04,.062,.108,.03,.018,.03,.006,1));
 tb(g,b,[[0,.06,-.03],[0,.16,-.05],[0,.25,-.035]],.028,12,10);
 const head=piv(g,0,.31,0);
 lathe(head,b,[[0,0],[.05,.005],[.075,.04],[.075,.11],[.055,.14],[0,.14]],0,0,-.12,24).rotation.x=Math.PI/2;
 cy(head,ch,0,0,.04,.012,.05).rotation.x=Math.PI/2;cy(head,pl('#d91420'),0,.085,-.07,.014,.035,.01);
 const rot=piv(head,0,0,.055);const bm=H.P({color:'#7fd0e8',roughness:.1,transparent:true,opacity:.88});
 for(let i=0;i<3;i++){const a=piv(rot);a.rotation.z=i*2.094;blade(a,bm,.025,.158,.14,.006,.3)}
 lathe(rot,iv,[[0,-.02],[.034,-.02],[.034,.012],[.022,.028],[0,.032]],0,0,0,20).rotation.x=Math.PI/2;
 guard(head,ch,.185,.055,-.07);guard(head,ch,.185,.055,.065);tor(head,ch,0,0,.055,.187,.007,6,48);
 lathe(head,b,[[0,0],[.042,0],[.038,.012],[0,.016]],0,0,.118,24).rotation.x=Math.PI/2;sph(head,H.brass(),0,0,.135,.012,1,1,.5);
 let a=0,sp=0,to=0,ph=0;return{group:g,update:()=>{sp+=(to-sp)*.08;a+=sp*.55;ph+=sp*.02;rot.rotation.z=a;head.rotation.y=Math.sin(ph)*.6*sp},actions:{'On':on=>to=on?1:0}}});

asset('Air cooler','Home',()=>{const g=G(),wh=H.P({color:'#f1ede0',roughness:.3}),gr=H.P({color:'#44607a',roughness:.28}),bk=H.soft('#23272e');
 const W=.68,D=.5;
 for(const x of[-.27,.27])for(const z of[-.18,.18]){rb(g,gr,x,.085,z,.05,.05,.05,.014,1);const c=cy(g,pl('#1c1c24'),x,.035,z,.035,.03);c.rotation.z=Math.PI/2;cy(g,H.chrome(),x,.035,z,.012,.036).rotation.z=Math.PI/2}
 rb(g,gr,0,.23,0,W+.02,.24,D+.02,.05,3);rb(g,wh,0,1.07,0,W,.14,D,.05,3);
 for(const x of[-W/2+.03,W/2-.03])for(const z of[-D/2+.03,D/2-.03])rb(g,wh,x,.67,z,.065,.72,.065,.025);
 rb(g,wh,0,.95,D/2-.02,W-.08,.09,.035,.012);rb(g,wh,0,.385,D/2-.02,W-.08,.08,.035,.012);rb(g,bk,0,.67,-D/2+.11,W-.1,.66,.02,.005,1);
 /* straw pads on sides and back */
 const straw=H.tm(256,256,(c,w,h)=>{c.fillStyle='#a8823c';c.fillRect(0,0,w,h);for(let i=0;i<1100;i++){c.strokeStyle=['#d8b060','#c09848','#7a5a20','#e8c878'][i%4];c.lineWidth=2;const x=rnd(0,w),y=rnd(0,h),a=rnd(0,7);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*16,y+Math.sin(a)*16);c.stroke()}},{roughness:.95,clearcoat:0});
 for(const x of[-W/2+.025,W/2-.025]){rb(g,straw,x,.67,0,.025,.65,D-.12,.008,1);many(g,wh,[...[-.09,0,.09].map(z=>[Box(.01,.65,.014),x*1.045,.67,z]),...[.47,.67,.87].map(y=>[Box(.01,.014,D-.11),x*1.048,y,0])])}
 rb(g,straw,0,.67,-D/2+.025,W-.12,.65,.02,.006,1);
 /* fan behind grille */
 const rot=piv(g,0,.67,.12);for(let i=0;i<4;i++){const a=piv(rot);a.rotation.z=i*Math.PI/2;blade(a,pl('#2f7fd6'),.04,.24,.17,.008,.35)}cy(rot,H.chrome(),0,0,.015,.055,.05,.04).rotation.x=Math.PI/2;
 tor(g,gr,0,.67,D/2-.035,.262,.018,8,48);
 const lou=[];for(let i=0;i<7;i++){const y=.455+i*.072;const p=piv(g,0,y,D/2-.004);rb(p,wh,0,0,0,W-.11,.014,.038,.006,1);lou.push(p)}
 for(const x of[-.14,.14])rb(g,wh,x,.67,D/2+.012,.014,.5,.012,.005,1);
 /* control panel */
 rb(g,gr,0,1.07,D/2+.002,W-.12,.095,.012,.005);const k1=knob(g,-.19,1.07,D/2+.008),k2=knob(g,-.08,1.07,D/2+.008);const l=led(g,'#30ff60',.02,1.07,D/2+.012);
 rb(g,H.chrome(),.17,1.07,D/2+.01,.14,.03,.004,.002,1);rb(g,pl('#e8641c'),.17,1.07,D/2+.014,.12,.01,.002,.001,1);
 rb(g,wh,0,1.148,0,W-.14,.02,D-.14,.008);rb(g,gr,0,1.162,.05,.2,.012,.08,.005,1);
 /* water level + drain */
 rb(g,H.chrome(),.23,.23,D/2+.014,.05,.15,.008,.003,1);rb(g,H.P({color:'#40b0f0',emissive:'#104060'}),.23,.2,D/2+.02,.024,.08,.004,.002,1);
 rb(g,wh,-.1,.23,D/2+.012,.28,.07,.008,.003,1);many(g,gr,[0,1,2,3,4].map(i=>[Box(.02,.05,.006),-.2+i*.05,.23,D/2+.017]));cy(g,pl('#1c1c24'),W/2+.015,.17,0,.022,.03).rotation.z=Math.PI/2;
 let a=0,sp=0,to=0,ph=0;return{group:g,update:()=>{sp+=(to-sp)*.08;a+=sp*.5;ph+=sp*.05;rot.rotation.z=a;k1.rotation.z=-sp*2;lou.forEach(p=>p.rotation.x=.25+Math.sin(ph)*.4*sp);l.emissiveIntensity=sp*2},actions:{'On':on=>to=on?1:0}}});

asset('Washing machine','Home',()=>{const g=G(),wh=H.P({color:'#f3f4f6',roughness:.22}),pn=H.P({color:'#2a4a8a',roughness:.2}),ch=H.chrome();
 const W=.58,D=.58;
 for(const x of[-.23,.23])for(const z of[-.23,.23])cy(g,pl('#22222a'),x,.025,z,.035,.05);
 /* hollow cabinet */
 rb(g,wh,0,.11,0,W,.13,D,.045);for(const z of[-D/2+.035,D/2-.035])rb(g,wh,0,.51,z,W,.72,.07,.03);for(const x of[-W/2+.035,W/2-.035])rb(g,wh,x,.51,0,.07,.72,D-.08,.03);
 const top=H.rrect(W,D,.06),hole=new T.Path();hole.absellipse(0,-.03,.215,.215,0,Math.PI*2,true);top.holes.push(hole);ext(g,wh,top,.05,.012,0,.89,0,20).rotation.x=-Math.PI/2;
 const drum=piv(g,0,.6,.03);lathe(drum,H.P({color:'#aab4c0',metalness:.85,roughness:.28}),[[0,0],[.19,0],[.205,.03],[.205,.27]],0,0,0,28);
 many(drum,H.soft('#4a525e'),Array.from({length:36},(_,i)=>{const a=i/12*Math.PI*2+(i/12|0)*.26;return[new T.SphereGeometry(.009,5,3),Math.cos(a)*.201,.07+(i/12|0)*.065,Math.sin(a)*.201]}));
 tor(g,ch,0,.918,.03,.214,.012,8,48).rotation.x=Math.PI/2;
 [['#d91420',-.06,.02],['#f6c927',.07,-.04],['#2f8f3a',.02,.09],['#2f7fd6',-.05,-.08],['#e86a9a',.09,.06]].forEach(([c,x,z],i)=>{const o=puff(drum,H.soft(c),x,.19+i*.014,z,.2,.085,.11,.75,.9,18);o.rotation.y=i*1.3;o.rotation.z=rnd(-.3,.3)});
 rb(g,pn,0,.965,-D/2+.075,W-.02,.11,.13,.035);
 const k1=knob(g,-.17,.965,-D/2+.14,.03),k2=knob(g,-.07,.965,-D/2+.14,.022);
 ['#f4ecd8','#f4ecd8','#d91420'].forEach((c,i)=>rb(g,pl(c),.05+i*.045,.95,-D/2+.142,.03,.022,.012,.005,1));const l=[led(g,'#30ff60',.05,.99,-D/2+.141,.006),led(g,'#ffb020',.095,.99,-D/2+.141,.006)];
 const lid=piv(g,0,.93,-D/2+.15);const ls=H.rrect(.47,.4,.06),lh=H.rrect(.33,.25,.05);ls.holes.push(new T.Path(lh.getPoints(8)));ext(lid,wh,ls,.028,.008,0,0,.21,8).rotation.x=-Math.PI/2;
 rb(lid,H.P({color:'#5a90c8',transparent:true,opacity:.45,roughness:.05}),0,0,.21,.34,.008,.26,.004,1);rb(lid,ch,0,.018,.385,.14,.012,.025,.005,1);
 rb(g,pn,0,.55,D/2+.001,W-.14,.2,.008,.004);rb(g,ch,0,.69,D/2+.003,W-.1,.012,.006,.003,1);
 rb(g,H.tm(256,96,(c,w,h)=>{c.fillStyle='#2a4a8a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText('SPARKLE 7.0 kg',w/2,44);c.strokeStyle='#7ad0ff';c.lineWidth=5;c.beginPath();for(let x=20;x<236;x+=4)c.lineTo(x,70+Math.sin(x/14)*9);c.stroke()}),0,.55,D/2+.006,.34,.13,.003,.001,1);
 tb(g,H.soft('#8a929c'),[[.27,.14,-.2],[.34,.12,-.24],[.35,.05,-.1],[.33,.03,.18]],.022,24,9);
 const s=sw();let sp=0,to=0,t2=0;return{group:g,update:()=>{lid.rotation.x=-s.step()*1.75;sp+=(to-sp)*.08;t2+=sp*.07;drum.rotation.y=Math.sin(t2)*3*sp;g.position.x=Math.sin(t2*14)*.002*sp;k1.rotation.z=-t2*.3;l[0].emissiveIntensity=.2+sp*2},actions:{'Open lid':s.set,'Run':on=>to=on?1:0}}});

asset('Inverter with battery','Home',()=>{const g=G(),fr=H.P({color:'#3a3e46',metalness:.6,roughness:.3}),red=H.P({color:'#c01824',roughness:.25}),bk=H.P({color:'#1c2030',roughness:.28}),wh=H.P({color:'#e8e8e4'}),ch=H.chrome(),ld=H.P({color:'#9aa0a8',metalness:.9,roughness:.4});
 /* trolley */
 for(const x of[-.27,.27]){for(const z of[-.16,.16]){rb(g,fr,x,.3,z,.025,.5,.025,.008,1);const c=cy(g,pl('#111118'),x,.032,z,.032,.026);c.rotation.z=Math.PI/2;cy(g,ch,x,.032,z,.01,.032).rotation.z=Math.PI/2;rb(g,fr,x,.07,z,.035,.03,.035,.008,1)}}
 for(const y of[.09,.54]){for(const z of[-.16,.16])rb(g,fr,0,y,z,.56,.025,.025,.008,1);for(const x of[-.27,.27])rb(g,fr,x,y,0,.025,.025,.32,.008,1);rb(g,fr,0,y,0,.54,.012,.3,.004,1)}
 /* tubular battery */
 rb(g,wh,0,.25,0,.48,.29,.24,.03,3);rb(g,red,0,.41,0,.5,.05,.26,.018);rb(g,H.tm(256,128,(c,w,h)=>{c.fillStyle='#c01824';c.fillRect(0,0,w,h);c.fillStyle='#ffd21f';c.fillRect(0,86,w,14);c.fillStyle='#fff';c.textAlign='center';c.font='bold 34px sans-serif';c.fillText('SHAKTI 150Ah',w/2,48);c.font='18px sans-serif';c.fillText('TALL TUBULAR BATTERY',w/2,76)}),0,.25,.121,.4,.2,.004,.001,1);
 for(let i=0;i<6;i++){const x=-.175+i*.07;cy(g,pl('#f6c927'),x,.448,-.04,.022,.026,.018,14);cy(g,pl('#1c1c24'),x,.466,-.04,.008,.014)}
 for(const[x,c]of[[-.2,'#d91420'],[.2,'#1c1c24']]){cy(g,ld,x,.452,.06,.018,.034);cy(g,pl(c),x,.478,.06,.022,.024,.014);
  tb(g,pl(c),[[x,.48,.06],[x*1.4,.53,.12],[x*1.65,.5,.2],[x*1.6,.6,.19],[x*1.15,.68,.155]],.011,24,7)}
 /* inverter */
 rb(g,bk,0,.67,0,.44,.22,.3,.04,3);for(const x of[-.18,.18])rb(g,pl('#111118'),x,.557,.08,.05,.012,.05,.005,1);
 rb(g,H.P({color:'#2458b0',roughness:.15}),0,.68,.151,.4,.15,.008,.004);
 rb(g,H.tm(256,64,(c,w,h)=>{c.fillStyle='#2458b0';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 28px sans-serif';c.textAlign='center';c.fillText('POWER HOME 900',w/2,42)}),-.06,.725,.157,.22,.045,.002,.001,1);
 const lcd=H.glow('#60ffb0',.8,'#0a2018');rb(g,lcd,-.08,.66,.157,.11,.045,.004,.002,1);
 const leds=['#30ff60','#ffb020','#ff3030'].map((c,i)=>led(g,c,.04+i*.035,.66,.158,.008));knob(g,.17,.665,.155,.018);
 many(g,H.soft('#05060a'),[0,1,2,3,4,5,6].flatMap(i=>[-.221,.221].map(x=>[Box(.004,.11,.012),x,.67,-.09+i*.03])));
 tb(g,pl('#1c1c24'),[[.1,.66,-.15],[.2,.62,-.22],[.36,.3,-.2],[.34,.012,-.08],[.45,.012,.1]],.008,30,6);const pg=piv(g,.46,.025,.12);pg.rotation.y=.5;rb(pg,wh,0,0,0,.05,.045,.05,.012);for(const x of[-.012,.012])cy(pg,H.brass(),x,0,.04,.005,.03).rotation.x=Math.PI/2;
 let on=1;return{group:g,update:t=>{lcd.emissiveIntensity=on?.8:0;leds[0].emissiveIntensity=on?1.6:0;leds[1].emissiveIntensity=on&&Math.floor(t*2)%2?1.8:.05;leds[2].emissiveIntensity=on?.05:1.8},actions:{'Power cut off':v=>on=v?0:1}}});

}
/* b_3_misc.js */
{
const {asset,put,mat,tex,rnd,T}=K,H=globalThis.HB,{rb,cy,sph,lathe,tb,tor,puff,ext,many,piv,sw,pl}=H,G=()=>new T.Group(),Box=(w,h,d)=>new T.BoxGeometry(w,h,d);
const paint=(c,o={})=>H.P({color:c,metalness:.45,roughness:.28,...o});

asset('Steel almirah','Home',()=>{const g=G(),b=paint('#3f7f96'),d=paint('#4b93ab'),inr=paint('#b8c8cc',{metalness:.3}),ch=H.chrome(),W=.94,Hh=1.82,D=.5,y0=.08;
 for(const x of[-.43,.43])for(const z of[-.21,.21])rb(g,paint('#27525f'),x,.045,z,.06,.09,.06,.012,1);
 rb(g,b,0,y0+Hh/2,-D/2+.015,W,Hh,.03,.012,1);for(const x of[-W/2+.015,W/2-.015])rb(g,b,x,y0+Hh/2,0,.03,Hh,D,.012,1);
 rb(g,b,0,y0+Hh-.015,0,W,.04,D+.01,.016);rb(g,b,0,y0+.04,0,W,.08,D,.016);rb(g,inr,0,y0+Hh/2,-D/2+.033,W-.06,Hh-.1,.006,.002,1);
 for(const y of[.55,1.0,1.55])rb(g,inr,0,y,-.02,W-.06,.022,D-.08,.006,1);rb(g,inr,0,.78,-.02,.02,.44,D-.08,.005,1);
 /* folded sarees with zari borders */
 const cols=['#d91420','#2f8f3a','#f6c927','#8a2a9a','#e8641c','#1f5ab0','#e8507a'],zari=H.brass();
 let k=0;for(const[x,y,n]of[[-.26,.575,4],[.03,.575,3],[-.23,1.025,3],[.22,1.025,4],[-.22,.17,5],[.18,.17,3]])for(let i=0;i<n;i++){const c=cols[k++%7];rb(g,H.soft(c),x+rnd(-.012,.012),y+i*.047,.02,.26,.045,.32,.02,1);put(g,Box(.24,.008,.003),zari,x,y+i*.047,.181)}
 /* locker + hanging clothes */
 rb(g,b,.22,.78,-.02,.36,.3,.34,.012,1);rb(g,d,.22,.78,.155,.32,.26,.01,.004,1);cy(g,ch,.3,.78,.166,.022,.012).rotation.x=Math.PI/2;
 tb(g,ch,[[-.44,1.82,0],[.44,1.82,0]],.008,2,8);
 [-.33,-.2,-.07,.06,.19,.32].forEach((x,i)=>{tor(g,ch,x,1.815,0,.016,.003,3,8,4.7).rotation.y=Math.PI/2;tb(g,ch,[[x,1.8,0],[x,1.77,-.12],[x,1.74,-.14],[x,1.745,.14],[x,1.77,.12],[x,1.8,0]],.0035,12,3);
  puff(g,H.soft(cols[(i+1)%7]),x,1.67,0,.07,.17,.3,.6,.9,10);puff(g,H.soft(cols[(i+1)%7]),x,1.6,0,.06,.07,.24,.7,.8,8)});
 const door=k=>{const p=piv(g,k*W/2,y0+Hh/2,D/2+.012),x=-k*(W/4),w=W/2-.006;rb(p,d,x,0,0,w,Hh-.08,.028,.012);
  for(const y of[-.62,.64])for(let i=0;i<1;i++)rb(p,b,x,y,.016,w-.1,.3,.008,.004,1);
  rb(p,inr,x,0,-.016,w-.04,Hh-.14,.006,.002,1);
  for(const y of[-.6,0,.6])cy(p,ch,-k*.004,y,.006,.012,.09);return p};
 const L=door(-1),R=door(1);
 rb(L,ch,.235,.1,.02,.3,1.0,.012,.005,1);put(L,new T.PlaneGeometry(.27,.97),new T.MeshStandardMaterial({color:'#d4e8f6',metalness:1,roughness:.05,envMapIntensity:1.4}),.235,.1,.027);
 tb(L,mat.glow('#ffffff'),[[.14,.28,.0285],[.21,.5,.0285]],.004,2,4);
 rb(R,ch,-.41,.04,.035,.03,.17,.02,.008);for(const y of[-.02,.1])rb(R,ch,-.41,y,.022,.022,.022,.024,.006,1);cy(R,H.brass(),-.41,-.13,.02,.022,.012).rotation.x=Math.PI/2;rb(R,pl('#111118'),-.41,-.13,.028,.004,.018,.003,.001,1);
 rb(R,H.brass(),-.23,.64,.022,.1,.05,.005,.002,1);
 const flower=[];for(let i=0;i<6;i++){const a=i*1.047;flower.push([new T.CircleGeometry(.028,8),-.23+Math.cos(a)*.035,.3+Math.sin(a)*.035,.016])}many(R,H.soft('#e8f4f8'),flower);sph(R,H.brass(),-.23,.3,.017,.018,1,1,.4,8);
 /* bunch of keys */
 const key=piv(R,-.41,-.15,.035);tor(key,ch,0,-.015,0,.016,.003,3,10);for(const a of[-.4,.1,.5]){const o=piv(key,0,-.028,0);o.rotation.z=a;rb(o,H.brass(),0,-.025,0,.007,.05,.004,.002,1);rb(o,H.brass(),.007,-.045,0,.012,.008,.004,.001,1)}
 const s=sw();return{group:g,update:()=>{const v=s.step();L.rotation.y=-v*1.85;R.rotation.y=v*1.85},actions:{'Open':s.set}}});

asset('Wall clock','Home',()=>{const g=G(),R=.17,cY=R+.02,w=H.wood('#7a3a18','#42200c','#a05a28'),br=H.brass();
 const c=piv(g,0,cY,0);
 cy(c,w,0,0,0,R,.05,R,48).rotation.x=Math.PI/2;tor(c,w,0,0,.024,R-.004,.022,10,48);tor(c,br,0,0,.036,R-.028,.008,8,48);
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2;sph(c,br,Math.cos(a)*(R-.002),Math.sin(a)*(R-.002),.045,.0065,1,1,.7,6)}
 put(c,new T.CircleGeometry(R-.03,48),new T.MeshStandardMaterial({roughness:.5,map:tex(512,512,(x,W)=>{x.fillStyle='#fff6e0';x.fillRect(0,0,W,W);x.translate(256,256);x.fillStyle='#2a1a10';x.strokeStyle='#2a1a10';for(let i=0;i<60;i++){x.save();x.rotate(i*Math.PI/30);x.fillRect(-(i%5?1.5:4),-244,i%5?3:8,i%5?12:22);x.restore()}x.font='bold 54px Georgia,serif';x.textAlign='center';x.textBaseline='middle';for(let i=1;i<=12;i++){const a=i*Math.PI/6;x.fillText(i,Math.sin(a)*184,-Math.cos(a)*184)}x.fillStyle='#b3263a';x.font='italic bold 30px Georgia,serif';x.fillText('Samayam',0,-78);x.font='20px Georgia';x.fillText('QUARTZ',0,88)})}),0,0,.028);
 const hand=(len,wd,col,z,tail)=>{const p=piv(c,0,0,z);const s=new T.Shape();s.moveTo(-wd/2,-tail);s.lineTo(wd/2,-tail);s.lineTo(wd*.3,len);s.lineTo(0,len+wd);s.lineTo(-wd*.3,len);s.closePath();ext(p,pl(col),s,.004,.001);return p};
 const h=hand(.075,.014,'#1a1a22',.036,.02),m=hand(.112,.01,'#1a1a22',.042,.025),sc=hand(.122,.004,'#d91420',.048,.035);sph(c,br,0,0,.05,.011,1,1,.6);
 put(c,new T.CircleGeometry(R-.03,48),mat.glass(),0,0,.058);tor(c,br,0,R+.006,0,.014,.004,6,16);
 let extra=0,last=null,fast=0,mins=10*60+10;const set=()=>{sc.rotation.z=-extra*Math.PI/30;m.rotation.z=-(mins%60)/60*Math.PI*2;h.rotation.z=-(mins%720)/720*Math.PI*2};set();
 return{group:g,update:t=>{const dt=last===null?0:Math.min(.1,Math.max(0,t-last));last=t;extra=Math.floor(t);mins+=dt*(fast?40:1/60);set()},actions:{'Fast forward':on=>fast=on}}});

asset('Puja shelf','Home',()=>{const g=G(),w=H.wood('#96481c','#5e2808','#bc6c30'),dk=H.wood('#6a2e10','#3e1806','#8a421c'),br=H.brass(),red=H.soft('#c01824');
 const W=.72;
 /* drawer base */
 rb(g,w,0,.09,0,W,.16,.34,.014);rb(g,dk,0,.09,.172,.42,.1,.012,.005,1);sph(g,br,0,.09,.19,.018);for(const x of[-.29,.29]){tor(g,br,x,.09,.174,.028,.006,4,14);sph(g,br,x,.09,.174,.014,1,1,1,8)}
 rb(g,w,0,.19,.02,W+.06,.035,.4,.014);
 rb(g,H.cloth('#c01824',(c,W2,h)=>{c.fillStyle='#f6c927';c.fillRect(0,h-40,W2,14);for(let x=16;x<W2;x+=32){c.beginPath();c.arc(x,h-60,6,0,7);c.fill()}}),0,.211,.04,.56,.008,.34,.003,1);
 /* back, pillars, arch */
 rb(g,dk,0,.55,-.155,W-.06,.7,.025,.008,1);
 for(const x of[-.31,.31]){const y=.21;lathe(g,w,[[0,0],[.035,0],[.035,.04],[.018,.06],[.028,.12],[.016,.3],[.022,.44],[.032,.48],[.032,.52],[0,.52]],x,y,.11,12);tor(g,br,x,y+.45,.11,.026,.006,5,16).rotation.x=Math.PI/2}
 const s=new T.Shape();s.moveTo(-.36,0);s.lineTo(-.28,0);s.quadraticCurveTo(-.27,.09,-.18,.08);s.quadraticCurveTo(-.14,.17,-.06,.14);s.quadraticCurveTo(-.02,.2,0,.22);s.quadraticCurveTo(.02,.2,.06,.14);s.quadraticCurveTo(.14,.17,.18,.08);s.quadraticCurveTo(.27,.09,.28,0);s.lineTo(.36,0);s.lineTo(.36,.2);s.lineTo(-.36,.2);s.closePath();
 ext(g,w,s,.04,.008,0,.73,.11,8);rb(g,w,0,.945,-.015,W+.04,.04,.34,.014);
 const dome=[[0,0],[.1,0],[.105,.02],[.085,.07],[.04,.11],[.015,.13],[0,.135]];lathe(g,w,dome,0,.965,-.02,16);sph(g,br,0,1.115,-.02,.022,1,1,1,8);lathe(g,br,[[0,0],[.014,0],[0,.06]],0,1.13,-.02,10);for(const x of[-.3,.3]){sph(g,br,x,.99,.09,.03,1,1,1,10);sph(g,br,x,1.025,.09,.012,1,1,1,6)}
 /* framed pictures: Om and lotus, kalasham */
 const frame=(x,y,wd,h,draw)=>{rb(g,br,x,y,-.133,wd+.035,h+.035,.018,.008);rb(g,H.tm(256,320,draw,{roughness:.3}),x,y,-.12,wd,h,.006,.002,1)};
 const bg=(c,W2,h,a,b)=>{const r=c.createRadialGradient(W2/2,h/2,10,W2/2,h/2,h*.65);r.addColorStop(0,a);r.addColorStop(1,b);c.fillStyle=r;c.fillRect(0,0,W2,h)};
 frame(0,.55,.22,.28,(c,W2,h)=>{bg(c,W2,h,'#fff0a0','#e8641c');c.fillStyle='#c01824';c.font='bold 140px serif';c.textAlign='center';c.fillText('ॐ',128,180);c.fillStyle='#e8407a';for(let i=-3;i<=3;i++){c.save();c.translate(128,280);c.rotate(i*.38);c.beginPath();c.ellipse(0,-34,17,40,0,0,7);c.fill();c.restore()}});
 for(const x of[-.2,.2])frame(x,.47,.1,.14,(c,W2,h)=>{bg(c,W2,h,'#a8e0ff','#1f5ab0');c.fillStyle='#f6c927';c.beginPath();c.arc(128,210,70,0,7);c.fill();c.fillRect(96,110,64,50);c.fillStyle='#2f8f3a';for(let i=-2;i<=2;i++){c.beginPath();c.ellipse(128+i*34,96,16,44,i*.5,0,7);c.fill()}c.fillStyle='#c01824';c.fillRect(70,195,116,16)});
 /* marigold garland */
 const fl={'#f8a010':[],'#f6d020':[],'#f06010':[]},keys=Object.keys(fl);
 for(let i=0;i<=34;i++){const u=i/34,x=-.33+u*.66,y=.78-Math.sin(u*Math.PI*2)**2*.075;const q=new T.DodecahedronGeometry(.019,0),p=q.attributes.position;for(let j=0;j<p.count;j++){const f=1+.18*Math.sin(p.getX(j)*900+p.getY(j)*700);p.setXYZ(j,p.getX(j)*f,p.getY(j)*f,p.getZ(j)*f)}q.computeVertexNormals();fl[keys[i%3]].push([q,x,y,.142])}
 for(const c of keys)many(g,H.soft(c),fl[c]);
 for(const x of[-.33,.33])for(let i=1;i<5;i++)sph(g,H.soft(i%2?'#f8a010':'#ffffff'),x,.78-i*.032,.142,.016,1,1,1,6);
 /* brass diyas with flame */
 const flames=[],glows=[];
 const diya=(x,z,sc)=>{const o=piv(g,x,.215,z);o.scale.setScalar(sc);lathe(o,br,[[0,0],[.038,0],[.03,.008],[.012,.018],[.012,.04],[.02,.046],[.05,.062],[.056,.074],[.048,.072],[.03,.064],[0,.062]],0,0,0,16);
  cy(o,H.soft('#e8c040'),0,.066,0,.038,.004);cy(o,H.soft('#f4f0e0'),0,.072,.038,.004,.022).rotation.x=.9;
  const f=piv(o,0,.079,.046);lathe(f,H.glow('#ff8a10',1.6),[[0,0],[.013,.008],[.016,.02],[.01,.037],[.003,.055],[0,.064]],0,0,0,12);lathe(f,H.glow('#ffe880',2,'#fff4c0'),[[0,.006],[.008,.014],[.007,.026],[0,.042]],0,0,.009,10);flames.push(f)};
 diya(-.19,.14,1);diya(.19,.14,1);
 /* kumkum, haldi, bell, agarbatti, fruit */
 for(const[x,c]of[[-.075,'#c01824'],[-.02,'#f6c010']]){lathe(g,br,[[0,0],[.018,0],[.026,.02],[.028,.022],[0,.018]],x,.215,.16,16);sph(g,H.soft(c),x,.234,.16,.022,1,.55,1,10)}
 const bell=piv(g,.07,.215,.15);lathe(bell,br,[[.038,0],[.034,.01],[.026,.03],[.02,.055],[0,.062]],0,0,0,20);cy(bell,br,0,.085,0,.006,.05);sph(bell,br,0,.118,0,.012);
 lathe(g,br,[[0,0],[.032,0],[.02,.012],[.012,.022],[0,.022]],.29,.215,.15,14);const smoke=[];
 for(const[dx,dz]of[[-.03,0],[0,.02],[.03,-.01]]){tb(g,H.soft('#5a3420'),[[.29,.235,.15],[.29+dx,.4,.15+dz]],.0026,1,4);sph(g,H.glow('#ff4010',2),.29+dx,.402,.15+dz,.0045,1,1,1,6);
  const pts=[];for(let i=0;i<8;i++)pts.push([Math.sin(i*1.3)*.012*i/4,i*.028,Math.cos(i)*.006]);smoke.push(tb(g,new T.MeshBasicMaterial({color:'#e8e8f0',transparent:true,opacity:.25,depthWrite:false}),pts,.0022,10,3));smoke.at(-1).position.set(.29+dx,.41,.15+dz)}
 sph(g,pl('#7aba30'),-.29,.245,.15,.032,1,.95,1,14);tb(g,pl('#ffd224'),[[-.33,.225,.19],[-.28,.222,.2],[-.23,.235,.185]],.014,12,8);
 const light=new T.PointLight('#ff9a30',0,1.6,2);light.position.set(0,.36,.22);g.add(light);let lit=1,dark=false;
 return{group:g,update:t=>{flames.forEach((f,i)=>{f.visible=!!lit;f.scale.set(1+Math.sin(t*13+i)*.08,1+Math.sin(t*9+i*2)*.13+Math.sin(t*23)*.06,1);f.rotation.z=Math.sin(t*7+i*3)*.08});smoke.forEach((s,i)=>s.rotation.y=t*1.2+i*2);light.intensity=lit?(dark?.7:.12)*(1+Math.sin(t*17)*.08):0},night:n=>dark=n,actions:{'Blow out lamp':on=>lit=on?0:1}}});

asset('Tube light','Home',()=>{const g=G(),wh=H.P({color:'#f2f2ec'}),al=paint('#c8d0d8');
 rb(g,wh,0,.045,-.02,1.25,.075,.045,.016,3);rb(g,al,0,.045,.005,1.14,.03,.012,.005,1);
 for(const x of[-.615,.615]){rb(g,wh,x,.045,.025,.04,.08,.075,.015);for(const d of[-.012,.012])sph(g,H.chrome(),x+d,.09,-.02,.004,1,1,1,6)}
 const tm=H.glow('#f4f8ff',0,'#e8eef4');cy(g,tm,0,.045,.042,.018,1.17,.018,24).rotation.z=Math.PI/2;
 for(const x of[-.575,.575])cy(g,al,x,.045,.042,.021,.035).rotation.z=Math.PI/2;
 cy(g,pl('#d0d4d8'),.42,.094,-.02,.022,.028);rb(g,H.tm(256,64,(c,w,h)=>{c.fillStyle='#f2f2ec';c.fillRect(0,0,w,h);c.fillStyle='#2458b0';c.font='bold 34px sans-serif';c.textAlign='center';c.fillText('JYOTHI 40W',w/2,44)}),0,.072,.004,.14,.022,.002,.001,1);
 tb(g,pl('#e8e8e4'),[[-.56,.08,-.035],[-.6,.14,-.038],[-.66,.16,-.038],[-.68,.26,-.038]],.006,16,6);rb(g,wh,-.68,.29,-.035,.08,.08,.022,.008);const rk=rb(g,pl('#d8dce0'),-.68,.29,-.02,.028,.042,.012,.004,1);
 const halo=put(g,new T.PlaneGeometry(1.5,.34),new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:tex(256,64,(c,w,h)=>{c.translate(w/2,h/2);c.scale(4,1);const r=c.createRadialGradient(0,0,0,0,0,32);r.addColorStop(0,'rgba(200,220,255,.55)');r.addColorStop(1,'rgba(200,220,255,0)');c.fillStyle=r;c.fillRect(-32,-32,64,64)})}),0,.045,.07);halo.castShadow=false;
 const light=new T.PointLight('#dce8ff',0,3,2);light.position.set(0,0,.3);g.add(light);
 let sw_=0,night=false,t0=null,was=0;return{group:g,update:t=>{const on=sw_||night;if(on&&!was)t0=t;was=on;const k=t-t0,v=on?(k<.7&&Math.floor(k*14)%3===1?.15:1):0;tm.emissiveIntensity=v*1.5;halo.visible=v>.5;light.intensity=v*(night?1.5:.2);rk.rotation.x=on?-.25:.25},night:n=>{night=n;tm.emissiveIntensity=n||sw_?1.5:0;halo.visible=!!(n||sw_);light.intensity=n?1.5:0;was=n?1:was;t0=-9},actions:{'On':v=>{sw_=v;if(!v)was=0}}}});

asset('Table lamp','Home',()=>{const g=G(),br=H.brass(),cer=H.P({color:'#1f7a8c',roughness:.1});
 lathe(g,H.wood(),[[0,0],[.11,0],[.115,.012],[.1,.03],[0,.03]],0,0,0,32);
 lathe(g,cer,[[0,.03],[.05,.03],[.04,.055],[.085,.1],[.098,.15],[.08,.2],[.035,.24],[.028,.27],[0,.27]],0,0,0,32);
 for(const[y,r]of[[.032,.05],[.15,.099],[.268,.03]])tor(g,br,0,y,0,r,.006,6,32).rotation.x=Math.PI/2;
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;sph(g,H.P({color:'#f6c927'}),Math.cos(a)*.096,.125,Math.sin(a)*.096,.011,1,1,1,8);sph(g,H.P({color:'#f4f0e0'}),Math.cos(a+.31)*.09,.18,Math.sin(a+.31)*.09,.007,1,1,1,6)}
 cy(g,br,0,.31,0,.012,.09);const bulb=H.glow('#ffd880',0,'#fff6e0');sph(g,bulb,0,.375,0,.035,1,1.2,1);
 const shade=new T.MeshStandardMaterial({roughness:.8,side:T.DoubleSide,emissive:'#ff9a30',emissiveIntensity:0,map:tex(512,256,(c,w,h)=>{c.fillStyle='#f8e4b8';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){c.fillStyle='rgba(160,110,40,.18)';c.fillRect(x,0,2,h)}c.fillStyle='#c0402c';c.fillRect(0,h-44,w,16);c.fillRect(0,26,w,8);for(let x=32;x<w;x+=64){for(let i=0;i<8;i++){c.beginPath();c.ellipse(x+Math.cos(i*.785)*18,h/2+Math.sin(i*.785)*18,11,5,i*.785,0,7);c.fill()}}})});shade.emissiveMap=shade.map;
 put(g,new T.CylinderGeometry(.105,.18,.2,40,1,true),shade,0,.4,0);tor(g,br,0,.5,0,.106,.006,6,40).rotation.x=Math.PI/2;tor(g,br,0,.3,0,.181,.007,6,40).rotation.x=Math.PI/2;
 for(let i=0;i<3;i++){const a=i*2.094;tb(g,br,[[0,.45,0],[Math.cos(a)*.116,.48,Math.sin(a)*.116]],.003,2,4)}cy(g,br,0,.48,0,.004,.07);sph(g,br,0,.52,0,.012);
 const ch=piv(g,.07,.34,.09);for(let i=0;i<9;i++)sph(ch,br,0,-i*.012,0,.0045,1,1,1,6);sph(ch,pl('#c0402c'),0,-.12,0,.012,1,1.4,1,8);
 const light=new T.PointLight('#ffb860',0,2.5,2);light.position.set(0,.38,0);g.add(light);
 const pool=put(g,new T.CircleGeometry(.4,32),new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:tex(128,128,(c)=>{const r=c.createRadialGradient(64,64,6,64,64,64);r.addColorStop(0,'rgba(255,170,60,.5)');r.addColorStop(1,'rgba(255,170,60,0)');c.fillStyle=r;c.fillRect(0,0,128,128)})}),0,.002,0);pool.rotation.x=-Math.PI/2;pool.castShadow=false;
 let on=0,night=false;const ap=()=>{const v=on||night?1:0;bulb.emissiveIntensity=v*2;shade.emissiveIntensity=v*.6;light.intensity=v*(night?.5:.15);pool.visible=!!v;ch.position.y=on?.32:.34};ap();
 return{group:g,night:n=>{night=n;ap()},actions:{'On':v=>{on=v;ap()}}}});

asset('Broom and dustpan','Home',()=>{const g=G(),stem=H.soft('#b08a48'),fl=H.soft('#d8c078'),red=pl('#d91420'),bl=pl('#1f5ab0');
 const br=piv(g,-.13,0,0),lean=piv(br);lean.rotation.z=-.08;
 /* handle: bundled stems with tape wraps */
 cy(lean,red,0,.91,0,.024,.34,.022);for(let i=0;i<6;i++)tor(lean,i%2?bl:pl('#f6c927'),0,.78+i*.052,0,.025,.006,5,16).rotation.x=Math.PI/2;sph(lean,red,0,1.085,0,.025,1,.8,1);tor(lean,bl,0,1.115,0,.018,.004,5,14);
 cy(lean,stem,0,.67,0,.036,.14,.024,14);for(const y of[.62,.67,.72])tor(lean,H.soft('#2a2a32'),0,y,0,.036-(y-.6)*.08,.005,4,16).rotation.x=Math.PI/2;
 const A=[],B=[];for(let i=0;i<110;i++){const u=rnd(-1,1),v=rnd(-1,1),x=u*.16,z=v*.035,len=rnd(.52,.62);const a=new T.Vector3(u*.02,.62,v*.015),m=new T.Vector3(x*.45,.34,z*.7),b=new T.Vector3(x+rnd(-.015,.015),.62-len+Math.abs(u)*.03,z);
  A.push([new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),4,.0024,3)]);for(let k=0;k<2;k++){const p=b.clone().lerp(m,.12+k*.22);B.push([new T.ConeGeometry(.008,.09,3),p.x+rnd(-.008,.008),p.y+.01,p.z+rnd(-.008,.008),0,0,(b.x-m.x)*2.2+rnd(-.2,.2)])}}
 many(lean,stem,A);many(lean,fl,B);
 /* dustpan */
 const d=piv(g,.19,0,.04);d.rotation.y=-.35;const pc=H.P({color:'#18a058',roughness:.2});
 rb(d,pc,0,.008,.02,.26,.01,.24,.004,1);const lip=rb(d,pc,0,.006,.155,.27,.005,.06,.002,1);lip.rotation.x=.08;
 rb(d,pc,0,.04,-.105,.27,.075,.018,.008);for(const x of[-.132,.132]){const s=new T.Shape();s.moveTo(-.11,0);s.lineTo(.13,0);s.lineTo(.13,.012);s.quadraticCurveTo(-.03,.03,-.11,.075);s.closePath();ext(d,pc,s,.012,.003,x,.004,0).rotation.y=-Math.PI/2}
 rb(d,pc,0,.078,-.06,.27,.014,.1,.006);tb(d,pc,[[0,.075,-.1],[0,.1,-.16],[0,.14,-.25]],.018,12,10);tor(d,pc,0,.155,-.275,.028,.009,6,18).rotation.x=-1.0;rb(d,pl('#0e6a3a'),0,.014,.08,.2,.004,.006,.001,1);
 const s=sw();let ph=0;return{group:g,update:()=>{const v=s.step();ph+=v*.14;br.rotation.z=Math.sin(ph)*.22*v;br.position.x=-.13-.08*v+Math.sin(ph)*.05*v},actions:{'Sweep':s.set}}});

asset('Bucket and mug','Home',()=>{const g=G(),b=H.P({color:'#1f68d0',roughness:.18}),m=H.P({color:'#e8307a',roughness:.2}),ch=H.chrome();
 const k=piv(g,-.09,0,0);
 lathe(k,b,[[0,.012],[.11,.012],[.118,0],[.128,0],[.13,.015],[.165,.3],[.178,.305],[.18,.322],[.168,.326],[.158,.31],[.123,.028],[0,.028]],0,0,0,40);
 for(const y of[.075,.26])tor(k,b,0,y,0,.132+(y-.02)*.12,.006,6,40).rotation.x=Math.PI/2;
 const water=new T.MeshPhysicalMaterial({color:'#8fd4f4',transparent:true,opacity:.7,roughness:.02,clearcoat:1,envMapIntensity:1.6});
 const w=put(k,new T.CircleGeometry(.151,40),water,0,.25,0);w.rotation.x=-Math.PI/2;const rip=[.05,.095].map(r=>{const o=tor(k,H.P({color:'#d8f4ff'}),0,.251,0,r,.0016,4,32);o.rotation.x=Math.PI/2;return o});
 for(const x of[-.172,.172]){rb(k,b,x,.292,0,.02,.045,.045,.008);cy(k,ch,x*1.07,.292,0,.008,.014).rotation.z=Math.PI/2}
 const h=piv(k,0,.292,0),pts=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;pts.push([-Math.cos(a)*.186,Math.sin(a)*.19,0])}tb(h,ch,pts,.0045,40,7);cy(h,m,0,.19,0,.014,.09).rotation.z=Math.PI/2;for(const x of[-.048,.048])cy(h,ch,x,.19,0,.016,.006).rotation.z=Math.PI/2;h.rotation.x=-.55;
 const mg=piv(g,.19,0,.08),mb=piv(mg);
 lathe(mb,m,[[0,.006],[.052,0],[.058,.006],[.072,.13],[.079,.134],[.076,.142],[.067,.136],[.052,.012],[0,.012]],0,0,0,32);tor(mb,m,0,.035,0,.062,.004,5,32).rotation.x=Math.PI/2;
 tb(mb,m,[[.068,.12,0],[.115,.118,0],[.122,.08,0],[.105,.045,0],[.062,.04,0]],.011,24,8);
 const stream=tb(g,water,[[0,0,0],[-.035,-.02,0],[-.055,-.08,0],[-.06,-.19,0]],.013,20,8);stream.castShadow=false;
 const s=sw();let t2=0;const upd=()=>{const v=s.step(.1);t2+=.12;const lift=Math.min(1,v*1.5),tilt=Math.max(0,v*2-1);mg.position.set(.19-.2*lift,.45*lift,.08-.08*lift);mb.rotation.z=tilt*1.9;stream.visible=tilt>.6;stream.position.set(mg.position.x-.1,mg.position.y-.01,mg.position.z);rip.forEach((r,i)=>{r.scale.setScalar(1+Math.sin(t2+i*2)*.12);r.visible=v>.6})};upd();
 return{group:g,update:upd,actions:{'Pour':s.set}}});

asset('Sewing machine','Home',()=>{const g=G(),bk=H.P({color:'#101016',roughness:.12,metalness:.3}),iron=H.P({color:'#1c1c22',metalness:.6,roughness:.35}),ch=H.chrome(),br=H.brass(),w=H.wood('#8a4a20','#52260a','#ae6a30');
 const TY=.76;
 /* cast iron stand */
 for(const x of[-.4,.4]){tb(g,iron,[[x,.02,.24],[x,.08,.18],[x,.4,.08],[x,.66,.19],[x,.72,.2]],.018,20,6);tb(g,iron,[[x,.02,-.24],[x,.08,-.18],[x,.4,-.08],[x,.66,-.19],[x,.72,-.2]],.018,20,6);
  rb(g,iron,x,.72,0,.04,.03,.46,.01,1);rb(g,iron,x,.14,0,.025,.025,.36,.008,1);tor(g,iron,x,.4,0,.076,.01,4,20).rotation.y=Math.PI/2;tor(g,iron,x,.4,0,.03,.008,5,16).rotation.y=Math.PI/2;
  for(const k of[-1,1]){tor(g,iron,x,.57,k*.06,.05,.008,4,12,4.6).rotation.y=Math.PI/2;tor(g,iron,x,.23,k*.07,.05,.008,4,12,4.6).rotation.y=Math.PI/2;sph(g,iron,x,.022,k*.245,.026,1,.8,1.2,6)}}
 tb(g,iron,[[-.4,.16,-.1],[.4,.16,-.1]],.012,2,7);tb(g,iron,[[-.4,.6,-.15],[.4,.6,-.15]],.012,2,7);
 /* treadle */
 const ped=piv(g,0,.13,.04);const ps=H.rrect(.36,.24,.04);for(const x of[-.085,.085])ps.holes.push(new T.Path(H.rrect(.12,.15,.03).getPoints(3).map(p=>p.add(new T.Vector2(x,0)))));ext(ped,iron,ps,.022,.005,0,0,0,5).rotation.x=-Math.PI/2;
 for(let i=-4;i<=4;i++)rb(ped,iron,i*.035,.008,0,.008,.008,.17,.003,1);tb(g,iron,[[-.4,.13,.04],[.4,.13,.04]],.009,2,6);
 const big=piv(g,.3,.4,-.14);tor(big,iron,0,0,0,.15,.016,6,28);for(let i=0;i<6;i++){const o=piv(big);o.rotation.z=i*Math.PI/3;rb(o,iron,0,.075,0,.018,.15,.012,.005,1)}cy(big,ch,0,0,0,.028,.045).rotation.x=Math.PI/2;
 tb(g,H.soft('#6a3a1a'),[[.18,.4,-.14],[.2,.5,-.14],[.34,.84,-.04],[.37,.94,-.02],[.4,.95,-.02],[.425,.9,-.02],[.42,.72,-.08],[.44,.45,-.14],[.36,.26,-.14],[.22,.3,-.14]],.0045,32,4,true);
 tb(g,ch,[[.3,.4,-.11],[.18,.14,.01]],.007,2,6);
 /* table top + drawer */
 rb(g,w,0,TY,0,.94,.045,.44,.016);rb(g,w,-.25,TY-.075,.03,.28,.1,.34,.012);rb(g,H.wood('#6a3214','#3c1804','#884420'),-.25,TY-.075,.202,.23,.07,.008,.003,1);sph(g,br,-.25,TY-.075,.22,.016);
 rb(g,H.tm(512,48,(c,W,h)=>{c.fillStyle='#e8c860';c.fillRect(0,0,W,h);c.fillStyle='#222';for(let i=0;i<=60;i++){c.fillRect(i*8.5,0,2,i%5?14:24);if(!(i%10)){c.font='14px sans-serif';c.fillText(i,i*8.5+3,40)}}},{roughness:.3}),.1,TY+.024,.195,.5,.002,.028,.001,1);
 /* machine head */
 const Y=TY+.023,gold=(wd,h,draw)=>new T.MeshStandardMaterial({transparent:true,roughness:.25,metalness:.6,map:tex(wd,h,draw)});
 rb(g,bk,0,Y+.022,0,.46,.044,.19,.018);
 puff(g,bk,.16,Y+.12,0,.11,.19,.1,.6,.9,24);
 tb(g,bk,[[.16,Y+.16,0],[.14,Y+.235,0],[.06,Y+.255,0],[-.1,Y+.24,0],[-.155,Y+.22,0]],.045,18,12);
 rb(g,bk,-.165,Y+.185,0,.085,.14,.095,.035);cy(g,ch,-.21,Y+.19,0,.038,.008).rotation.z=Math.PI/2;
 const needle=piv(g,-.168,Y+.115,.005);cy(needle,ch,0,0,0,.006,.08);cy(needle,ch,0,-.052,0,.0016,.04);cy(g,ch,-.14,Y+.09,.005,.004,.1);rb(g,ch,-.168,Y+.049,.012,.03,.007,.045,.002,1);rb(g,ch,-.17,Y+.046,0,.1,.003,.11,.001,1);
 put(g,new T.PlaneGeometry(.2,.045),gold(512,128,(c,W,h)=>{c.fillStyle='#f4c040';c.strokeStyle='#f4c040';c.lineWidth=6;c.font='italic bold 58px Georgia,serif';c.textAlign='center';c.fillText('Swarna',256,82);for(const x of[60,452])for(let i=0;i<3;i++){c.beginPath();c.arc(x,64,14+i*14,0,7);c.stroke()}}),0,Y+.254,.047).rotation.x=-.12;
 put(g,new T.PlaneGeometry(.34,.032),gold(512,48,(c,W,h)=>{c.strokeStyle='#f4c040';c.lineWidth=4;c.beginPath();for(let x=0;x<W;x+=4)c.lineTo(x,24+Math.sin(x/18)*13);c.stroke();for(let x=28;x<W;x+=56){c.fillStyle='#d8402c';c.beginPath();c.arc(x,24,9,0,7);c.fill()}}),0,Y+.022,.0965);
 const wheel=piv(g,.245,Y+.17,0);tor(wheel,bk,0,0,0,.068,.015,8,32).rotation.y=Math.PI/2;for(let i=0;i<3;i++){const o=piv(wheel);o.rotation.x=i*Math.PI/3;rb(o,bk,0,0,0,.012,.135,.016,.005,1)}cy(wheel,ch,.008,0,0,.022,.03).rotation.z=Math.PI/2;
 cy(g,ch,.03,Y+.325,0,.004,.06);cy(g,pl('#d91420'),.03,Y+.33,0,.02,.045);for(const y of[.306,.354])cy(g,H.soft('#e8c890'),.03,Y+y,0,.026,.006);
 tb(g,H.soft('#d91420'),[[.03,Y+.35,.02],[-.08,Y+.29,.04],[-.175,Y+.255,.045],[-.18,Y+.17,.052],[-.168,Y+.07,.012]],.0014,30,4);
 /* cloth being stitched + scissors */
 const cl=H.cloth('#f6c927',(c,W,h)=>{c.fillStyle='#1f7a4a';for(let x=0;x<W;x+=40)for(let y=0;y<h;y+=40){c.beginPath();c.arc(x+20,y+20,7,0,7);c.fill()}});rb(g,cl,-.29,Y+.005,.03,.26,.008,.2,.004,1);rb(g,cl,-.44,Y-.07,.03,.008,.15,.2,.003,1);
 for(const k of[-1,1]){tor(g,pl('#1f5ab0'),.34,Y+.006,.12+k*.026,.022,.006,5,16).rotation.x=Math.PI/2;const b=rb(g,ch,.27,Y+.006,.12,.11,.005,.01,.002,1);b.rotation.y=k*.22}
 const s=sw();let a=0,v=0;return{group:g,update:()=>{v=s.step(.06);a+=v*.45;wheel.rotation.x=a;big.rotation.z=-a*.5;ped.rotation.x=Math.sin(a*.5)*.16*v;needle.position.y=Y+.115+Math.sin(a*2)*.014*v},actions:{'Sew':s.set}}});

}
/* c_0_help.js */
{
const {T,tex,put,rnd}=K;
const H=K.ch={};
const mc={};
H.M=(c,r=.38,m=0,o={})=>mc[c+r+m+JSON.stringify(o)]||(mc[c+r+m+JSON.stringify(o)]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMapIntensity:m>.5?1.25:.65,side:T.DoubleSide,...o}));
H.chrome=()=>H.M('#dfe6ee',.16,.95);H.gold=()=>H.M('#f0bd45',.2,.92);
/* shiny clear-coated plastic / leather */
H.P=(c,r=.3)=>mc['P'+c+r]||(mc['P'+c+r]=new T.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:.8,side:T.DoubleSide}));
H.TM=(w,h,draw,o={},rep)=>new T.MeshStandardMaterial({map:tex(w,h,draw,rep),roughness:.55,envMapIntensity:.55,side:T.DoubleSide,...o});
H.screen=(w,h,draw)=>new T.MeshBasicMaterial({map:tex(w,h,draw),toneMapped:false});
/* fabric / leather grain */
H.fab=(base,o={},rep=[3,3])=>H.TM(128,128,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=i%2?'rgba(255,255,255,.10)':'rgba(0,0,0,.13)';g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}},{roughness:.6,...o},rep);
H.g=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
/* cheap rounded box */
H.rb=(p,m,x,y,z,w,h,d,r=.01,s=2)=>put(p,new K.RoundedBoxGeometry(w,h,d,s,Math.max(.0002,Math.min(r,w*.49,h*.49,d*.49))),m,x,y,z);
H.rrect=(w,h,r,s=new T.Shape())=>{const x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
/* bevelled extrusion of a 2D shape, depth along z, centred */
H.slab=(p,m,shape,d,bev=.002,x=0,y=0,z=0,cs=8)=>{const g=new T.ExtrudeGeometry(shape,{depth:Math.max(.0001,d-2*bev),bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:2,curveSegments:cs});g.translate(0,0,-(d-2*bev)/2);return put(p,g,m,x,y,z)};
/* flat textured panel with 0..1 uv, rounded corners */
H.face=(p,m,w,h,r,x,y,z)=>{const g=new T.ShapeGeometry(H.rrect(w,h,Math.max(.0001,r)),4),a=g.attributes.position,u=g.attributes.uv;for(let i=0;i<a.count;i++)u.setXY(i,a.getX(i)/w+.5,a.getY(i)/h+.5);return put(p,g,m,x,y,z)};
H.lathe=(p,m,prof,x=0,y=0,z=0,n=32)=>put(p,new T.LatheGeometry(prof.map(a=>new T.Vector2(...a)),n),m,x,y,z);
H.line=(p,m,pts,r=.002,closed=false,seg,rs=6)=>put(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)),closed,'catmullrom',.25),seg||Math.max(8,pts.length*8),r,rs,closed),m);
/* row of stitches along a polyline */
H.stitch=(p,pts,color='#fff1c9',step=.012,r=.0009,closed=false)=>{const c=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)),closed,'catmullrom',.1),n=Math.max(2,Math.floor(c.getLength()/step)),gs=[],q=new T.Quaternion(),m4=new T.Matrix4(),one=new T.Vector3(1,1,1),X=new T.Vector3(1,0,0);
for(let i=0;i<n;i++){const u=(i+.5)/n,g=new T.BoxGeometry(step*.6,r*2,r*2);q.setFromUnitVectors(X,c.getTangentAt(u).normalize());m4.compose(c.getPointAt(u),q,one);g.applyMatrix4(m4);gs.push(g)}return put(p,mergeGeometries(gs),H.M(color,.6))};
/* zip: tape + metal teeth + pull */
H.zip=(p,pts,step=.008,w=.006,tape='#26242c')=>{const c=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)),false,'catmullrom',.1),n=Math.floor(c.getLength()/step),gs=[],q=new T.Quaternion(),m4=new T.Matrix4(),one=new T.Vector3(1,1,1),X=new T.Vector3(1,0,0);
H.line(p,H.M(tape,.7),pts,w*.45,false,40,5);for(let i=0;i<=n;i++){const u=i/n,g=new T.BoxGeometry(step*.55,w,w);q.setFromUnitVectors(X,c.getTangentAt(u).normalize());m4.compose(c.getPointAt(u),q,one);g.applyMatrix4(m4);gs.push(g)}put(p,mergeGeometries(gs),H.chrome())};
H.pull=(p,x,y,z,s=.02,col)=>{const g=H.g(p,x,y,z);H.rb(g,H.chrome(),0,0,0,s*.45,s*.4,s*.3,s*.1,1);put(g,new T.TorusGeometry(s*.22,s*.07,6,14),H.chrome(),0,-s*.32,0);H.rb(g,col?H.P(col):H.chrome(),0,-s*.95,0,s*.5,s*.8,s*.16,s*.07,1);return g};
/* eased value driven by an action */
H.ease=apply=>{let v=0,goal=0;apply(0);return{set:on=>{goal=on?1:0},step:()=>{v+=(goal-v)*.14;if(Math.abs(goal-v)<.002)v=goal;apply(v)}}};
H.text=(g,s,x,y,size,color='#17121a',align='center',font='sans-serif',weight=800)=>{g.fillStyle=color;g.font=`${weight} ${size}px ${font}`;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)};

}
/* c_1_tech.js */
{
const {asset,put,cyl,tex,rnd,T}=K,H=K.ch,{M,P,rb,g:G,face,text}=H;
const wall=(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#35208f');q.addColorStop(.55,'#d8347d');q.addColorStop(1,'#ffb02e');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<9;i++){g.fillStyle='rgba(255,255,255,.09)';g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(20,90),0,7);g.fill()}};
const icons=(g,x0,y0,nx,ny,s,gap)=>{const C=['#2fb457','#2f7fd6','#e8641c','#d91420','#f6c927','#8a4fd0','#19b7b0','#ec4f9a'];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+i*gap,y=y0+j*gap,k=(i+j*nx)%8;g.fillStyle=C[k];g.beginPath();g.roundRect(x,y,s,s,s*.28);g.fill();g.fillStyle='#fff';g.beginPath();if(k%3==0)g.arc(x+s/2,y+s/2,s*.24,0,7);else if(k%3==1){g.moveTo(x+s*.3,y+s*.25);g.lineTo(x+s*.75,y+s*.5);g.lineTo(x+s*.3,y+s*.75)}else g.roundRect(x+s*.25,y+s*.3,s*.5,s*.4,s*.08);g.fill()}};

asset('Smartphone','Personal',()=>{const g=new T.Group(),w=.076,h=.158,d=.0095,ph=G(g,0,.004,0);ph.rotation.x=-.16;const b=G(ph,0,h/2,0);
H.slab(b,M('#c9d2de',.2,.9),H.rrect(w,h,.012),d,.002);
H.slab(b,P('#1f6f8f',.22),H.rrect(w-.003,h-.003,.011),d-.004,.001,0,0,-.0028);
face(b,P('#0b0b10',.08),w-.004,h-.004,.01,0,0,d/2+.0002);
const on=H.screen(384,820,(c,W,Hh)=>{wall(c,W,Hh);text(c,'10:30',W/2,120,96,'#fff');text(c,'Tue, 22 December',W/2,190,28,'#fff');icons(c,40,300,4,4,60,82);c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.roundRect(24,690,336,100,30);c.fill();icons(c,42,710,4,1,60,82);text(c,'▮▮▮ 4G  86%',W-20,24,22,'#fff','right')});
const off=M('#10121a',.06,.4);const s=face(b,on,w-.008,h-.012,.008,0,0,d/2+.0005);
face(b,M('#05050a',.1),.02,.0055,.0027,0,h/2-.011,d/2+.0008);put(b,new T.CircleGeometry(.0016,12),M('#1c3a70',.1,.6),.005,h/2-.011,d/2+.0011);
for(const[x,y,l]of[[w/2+.0006,.025,.026],[-w/2-.0006,.04,.013],[-w/2-.0006,.022,.013]])rb(b,M('#aab4c4',.25,.9),x,y,0,.0022,l,.004,.001);
/* camera island */
const c=G(b,-.015,h/2-.028,-d/2-.001);rb(c,P('#175a75',.18),0,0,0,.032,.036,.004,.008,2);for(const[x,y]of[[-.006,.008],[-.006,-.008],[.008,0]]){const r=put(c,new T.TorusGeometry(.0058,.0014,8,20),H.chrome(),x,y,-.0022);const l=put(c,new T.SphereGeometry(.0052,16,8),M('#0a1026',.04,.7),x,y,-.0018);l.scale.z=.35}
put(c,new T.CircleGeometry(.0022,12),M('#fff2b0',.2),.009,.011,-.0022).rotation.y=Math.PI;
for(let i=-3;i<=3;i++)if(i)put(b,new T.CircleGeometry(.0009,8),M('#111',.5),i*.0032,-h/2-.0001,0).rotation.x=Math.PI/2;
/* little fold-out stand */
rb(g,M('#2b2f3a',.3,.5),0,.004,-.012,.05,.008,.055,.003);rb(g,M('#2b2f3a',.3,.5),0,.013,.01,.05,.012,.006,.002);
return{group:g,actions:{'Screen off':v=>{s.material=v?off:on}}}});

asset('Keypad phone','Personal',()=>{const g=new T.Group(),w=.05,h=.12,d=.016,b=G(g,0,h/2,0);
H.slab(b,P('#1d4fbf',.25),H.rrect(w,h,.012),d,.004);H.slab(b,H.chrome(),H.rrect(w+.0016,h+.0016,.0128),.004,.001);
face(b,P('#10131c',.1),w-.008,.05,.004,0,.026,d/2+.0003);
const off=M('#56705a',.12,.2),on=H.screen(240,260,(c,W,Hh)=>{c.fillStyle='#a9e07a';c.fillRect(0,0,W,Hh);text(c,'▮▮▮▮        ▭',W/2,20,24,'#153515');text(c,'10:30',W/2,100,72,'#153515');text(c,'Amma calling…',W/2,170,28,'#153515');text(c,'Menu',48,238,24,'#153515');text(c,'Names',186,238,24,'#153515')});
const s=face(b,on,w-.013,.043,.002,0,.026,d/2+.0006);
rb(b,M('#0c0c12',.4),0,.0555,d/2,.016,.0022,.0016,.001);
const key=(x,y,kw,kh,label,sub,col='#e8ecf4',tc='#1a1f30')=>{const m=H.TM(96,64,(c,W,Hh)=>{c.fillStyle=col;c.fillRect(0,0,W,Hh);text(c,label,sub?34:48,34,38,tc);if(sub)text(c,sub,70,38,17,'#4a5570')},{roughness:.35});rb(b,P(col),x,y,d/2+.0004,kw,kh,.0028,.0028,1);face(b,m,kw*.86,kh*.84,.0022,x,y,d/2+.0019)};
put(b,new T.TorusGeometry(.0075,.0022,8,24),H.chrome(),0,-.008,d/2+.0008);key(0,-.008,.009,.009,'OK',0,'#d9dee8');
key(-.0165,-.003,.012,.007,'☰');key(.0165,-.003,.012,.007,'↩');key(-.0165,-.013,.012,.007,'✆',0,'#2fa84a','#fff');key(.0165,-.013,.012,.007,'✕',0,'#d9303a','#fff');
['1','','2','abc','3','def','4','ghi','5','jkl','6','mno','7','pqrs','8','tuv','9','wxyz','*','+','0','␣','#','⇧'].reduce((a,v,i,A)=>{if(!(i%2))a.push([v,A[i+1]]);return a},[]).forEach(([n,l],i)=>key((i%3-1)*.0135,-.0235-Math.floor(i/3)*.0095,.012,.0078,n,l||' '));
rb(b,M('#0e1220',.2,.5),0,.02,-d/2-.0002,.024,.024,.002,.008);put(b,new T.CircleGeometry(.006,20),M('#0a1026',.04,.7),0,.02,-d/2-.0015).rotation.y=Math.PI;put(b,new T.TorusGeometry(.0065,.0012,8,20),H.chrome(),0,.02,-d/2-.0014);
for(let i=0;i<5;i++)rb(b,M('#0c1a40',.5),0,-.028-i*.0035,-d/2-.0001,.02,.0014,.001,.0005,1);
cyl(b,M('#10131c',.4),.012,h/2+.002,0,.0035,.006);
return{group:g,actions:{'Screen off':v=>{s.material=v?off:on}}}});

const keyboardTex=(dark)=>(c,W,Hh)=>{c.fillStyle=dark?'#22252e':'#c6ccd6';c.fillRect(0,0,W,Hh);const rows=['ESC F1 F2 F3 F4 F5 F6 F7 F8 F9 DEL','` 1 2 3 4 5 6 7 8 9 0 - = ⌫','⇥ Q W E R T Y U I O P [ ]','⇪ A S D F G H J K L ; ⏎','⇧ Z X C V B N M , . / ⇧','Ctrl Fn ⊞ Alt ␣ Alt ◀ ▼ ▶'];rows.forEach((r,j)=>{const k=r.split(' '),ws=k.map(s=>s==='␣'?5:['⌫','⇥','⇪','⏎','⇧','Ctrl'].includes(s)?1.7:1),u=(W-16)/ws.reduce((a,b)=>a+b);let x=8;k.forEach((s,i)=>{const kw=ws[i]*u;c.fillStyle='#0d0f14';c.beginPath();c.roundRect(x+2,10+j*(Hh-16)/6,kw-4,(Hh-16)/6-4,7);c.fill();c.fillStyle='#3a3f4d';c.beginPath();c.roundRect(x+4,10+j*(Hh-16)/6,kw-8,(Hh-16)/6-9,6);c.fill();if(s!=='␣')text(c,s,x+kw/2,8+j*(Hh-16)/6+(Hh-16)/12,s.length>2?15:21,'#fff');x+=kw})})};
const desk=(c,W,Hh)=>{wall(c,W,Hh);icons(c,24,24,1,4,44,66);c.fillStyle='#fff';c.beginPath();c.roundRect(W*.2,Hh*.14,W*.66,Hh*.64,14);c.fill();c.fillStyle='#2f7fd6';c.fillRect(W*.2,Hh*.14,W*.66,34);text(c,'Monthly report',W*.23,Hh*.14+18,20,'#fff','left');['#2fb457','#f6c927','#e8641c','#d91420','#8a4fd0'].forEach((k,i)=>{c.fillStyle=k;c.fillRect(W*.27+i*52,Hh*.7-60-i*28+(i%2)*40,34,60+i*28-(i%2)*40)});c.fillStyle='#1b1e2a';c.fillRect(0,Hh-32,W,32);icons(c,W/2-120,Hh-28,8,1,24,32)};

asset('Laptop','Office',()=>{const g=new T.Group(),w=.34,dp=.235,al=M('#b9c3d2',.28,.85),lift=.006;
H.rb(g,al,0,lift+.008,0,w,.016,dp,.007,2);
for(const x of[-1,1])for(const z of[-1,1])cyl(g,M('#15161c',.8),x*(w/2-.03),lift/2,z*(dp/2-.025),.009,lift);
face(g,H.TM(900,400,keyboardTex(true),{roughness:.45}),w-.04,.12,.004,0,lift+.0163,-.026).rotation.x=-Math.PI/2;
face(g,M('#9aa5b8',.18,.8),.11,.062,.006,0,lift+.0163,.072).rotation.x=-Math.PI/2;
rb(g,M('#20232c',.5),0,lift+.0158,-.096,w-.1,.0012,.008,.0006,1);
for(const[x,z,l]of[[-w/2,-.05,.012],[-w/2,-.025,.016],[w/2,-.04,.014]])rb(g,M('#101116',.6),x,lift+.008,z,.0018,.005,l,.0008,1);
const lid=G(g,0,lift+.0165,-dp/2+.008);const L=G(lid,0,0,dp/2-.008);
rb(L,al,0,.0045,0,w,.009,dp,.004,2);
const s=face(L,H.screen(640,420,desk),w-.022,dp-.03,.004,0,-.0001,-.002);s.rotation.x=Math.PI/2;
const bez=face(L,M('#0c0d12',.15),w-.006,dp-.008,.007,0,0.00005,0);bez.rotation.x=Math.PI/2;
put(L,new T.CircleGeometry(.0022,12),M('#1c3a70',.1,.6),0,-.0003,dp/2-.011).rotation.x=Math.PI/2;
/* sticker-like logo: a mango */
const logo=face(L,H.TM(128,128,(c)=>{c.fillStyle='#b9c3d2';c.fillRect(0,0,128,128);c.fillStyle='#ffb21f';c.beginPath();c.ellipse(64,70,34,44,.5,0,7);c.fill();c.fillStyle='#2f8f3a';c.beginPath();c.ellipse(78,26,22,10,-.5,0,7);c.fill()},{metalness:.5,roughness:.2}),.042,.042,.021,0,.0092,0);logo.rotation.x=-Math.PI/2;
const hinge=put(g,new T.CylinderGeometry(.007,.007,w-.07,14),M('#8d98ab',.25,.9),0,lift+.016,-dp/2+.008);hinge.rotation.z=Math.PI/2;
const e=H.ease(v=>{lid.rotation.x=-1.85*v;s.visible=true});
return{group:g,update:e.step,actions:{'Open':e.set}}});

asset('Desktop computer','Office',()=>{const g=new T.Group(),blk=P('#232733',.28),sil=M('#b8c2d0',.25,.85);
/* monitor */
const m=G(g,-.09,0,-.06);H.lathe(m,sil,[[0,0],[.11,0],[.112,.006],[.095,.014],[0,.018]],0,0,0,40);rb(m,sil,0,.09,-.025,.045,.16,.016,.007);
rb(m,blk,0,.3,0,.52,.31,.028,.01,2);rb(m,P('#2d3240',.3),0,.29,-.022,.26,.18,.022,.02,2);
const on=H.screen(820,480,desk),off=M('#10121a',.06,.4);const s=face(m,on,.496,.272,.004,0,.308,.0148);rb(m,sil,0,.158,.0125,.52,.02,.006,.003);put(m,new T.CircleGeometry(.0028,12),K.mat.glow('#46e27a'),.235,.158,.0158);
/* tower */
const t=G(g,.29,.008,-.07);rb(t,blk,0,.19,0,.15,.38,.36,.012,2);for(const x of[-.05,.05])for(const z of[-.14,.14])rb(t,M('#111',.7),x,-.004,z,.028,.008,.035,.003,1);
rb(t,P('#2f7fd6',.2),0,.19,.181,.13,.36,.006,.003);rb(t,blk,0,.318,.185,.11,.036,.004,.002);rb(t,M('#0b0c10',.4),0,.318,.188,.085,.004,.002,.001,1);
put(t,new T.TorusGeometry(.015,.003,8,24),sil,0,.25,.185);put(t,new T.CircleGeometry(.012,20),K.mat.glow('#46c8ff'),0,.25,.185);
for(const x of[-.028,0])rb(t,M('#0b0c10',.4),x,.2,.1845,.016,.007,.002,.001,1);for(const x of[.024,.04])cyl(t,sil,x,.2,.1845,.005,.003).rotation.x=Math.PI/2;
for(let i=0;i<9;i++)rb(t,M('#123a6e',.5),0,.05+i*.012,.1845,.09,.004,.002,.001,1);for(let i=0;i<10;i++)rb(t,M('#0b0c10',.6),-.0755,.1+i*.012,-.02,.002,.004,.18,.0008,1);
/* keyboard + mouse */
const k=G(g,-.1,0,.16);k.rotation.x=.06;rb(k,blk,0,.015,0,.4,.018,.14,.007,2);face(k,H.TM(900,340,keyboardTex(true)),.38,.124,.003,0,.0243,0).rotation.x=-Math.PI/2;
const ms=put(g,new T.SphereGeometry(.033,24,16),blk,.16,.012,.17);ms.scale.set(.95,.62,1.5);rb(g,sil,.16,.0325,.145,.007,.008,.018,.0033);
H.line(g,M('#16171d',.5),[[.16,.014,.125],[.15,.004,.08],[.08,.004,.05],[.12,.004,-.12],[.22,.02,-.2]],.0025,false,48);
H.line(g,M('#16171d',.5),[[-.09,.03,-.09],[-.05,.004,-.16],[.12,.004,-.24],[.27,.05,-.253]],.0035,false,40);
return{group:g,actions:{'Screen off':v=>{s.material=v?off:on}}}});

asset('Printer','Office',()=>{const g=new T.Group(),wh=P('#e9ecf2',.3),dk=P('#2a2f3d',.3);
rb(g,dk,0,.022,0,.44,.032,.3,.012,2);rb(g,wh,0,.09,0,.45,.11,.31,.028,2);for(const x of[-.18,.18])for(const z of[-.11,.11])cyl(g,M('#111',.8),x,.004,z,.016,.008);
rb(g,dk,0,.153,-.012,.44,.022,.27,.008,2);rb(g,wh,0,.172,-.012,.45,.022,.28,.01,2);rb(g,M('#c3cad6',.3,.4),0,.1845,-.012,.36,.003,.2,.001,1);
rb(g,M('#0c0d12',.6),0,.07,.152,.28,.042,.012,.004);rb(g,dk,0,.042,.19,.27,.008,.09,.003);
/* rear feed tray with paper */
const tr=G(g,0,.15,-.145);tr.rotation.x=-.42;rb(tr,dk,0,.08,-.008,.26,.17,.008,.003);for(let i=0;i<3;i++)rb(tr,M('#fbfbf6',.7),.002*i,.092+.004*i,i*.0015,.215,.17,.0012,.0004,1);for(const x of[-.115,.115])rb(tr,wh,x,.04,.006,.012,.07,.012,.003,1);
/* panel */
const pn=G(g,.13,.112,.156);face(pn,dk,.15,.05,.012,0,0,.001);face(pn,H.screen(200,80,(c,W,Hh)=>{c.fillStyle='#1b7fd0';c.fillRect(0,0,W,Hh);text(c,'READY  A4',W/2,28,30,'#fff');text(c,'■■■■□ ink',W/2,60,22,'#bfe8ff')}),.058,.026,.003,-.035,0,.002);
for(const[x,c]of[[.012,'#d9dee8'],[.033,'#d9dee8'],[.055,'#2fb457']]){cyl(pn,P(c),x,0,.003,.0075,.005).rotation.x=Math.PI/2}
face(g,H.TM(256,64,(c,W,Hh)=>{c.fillStyle='#e9ecf2';c.fillRect(0,0,W,Hh);['#19b7d9','#ec3f8f','#f6c927','#222'].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.arc(30+i*34,32,13,0,7);c.fill()});text(c,'PRINTO',205,33,28,'#2a2f3d')}),.14,.035,.004,-.12,.112,.1562);
const page=H.TM(256,360,(c,W,Hh)=>{c.fillStyle='#fdfdf8';c.fillRect(0,0,W,Hh);text(c,'HOMEWORK',W/2,30,30,'#1d4fbf');c.fillStyle='#8a8f9c';for(let i=0;i<14;i++)c.fillRect(24,70+i*19,rnd(130,208),5);c.fillStyle='#ffb21f';c.fillRect(24,60,208,3)},{roughness:.8});
const paper=face(g,page,.21,.18,.002,0,.049,.08);paper.rotation.x=-Math.PI/2;
const e=H.ease(v=>{paper.position.z=.06+v*.15;paper.visible=v>.02});
return{group:g,update:e.step,actions:{'Print':e.set}}});

}
/* c_2_bags.js */
{
const {asset,put,cyl,tex,rnd,T}=K,H=K.ch,{M,P,rb,g:G,face,text,slab,line,stitch}=H;
const rr=(w,h,r)=>H.rrect(w,h,r);
/* arch outline: flat bottom, rounded top */
const arch=(w,h,r,rb0=.02)=>{const s=new T.Shape(),x=w/2;s.moveTo(-x+rb0,0);s.lineTo(x-rb0,0);s.quadraticCurveTo(x,0,x,rb0);s.lineTo(x,h-r);s.quadraticCurveTo(x,h,x-r,h);s.lineTo(-x+r,h);s.quadraticCurveTo(-x,h,-x,h-r);s.lineTo(-x,rb0);s.quadraticCurveTo(-x,0,-x+rb0,0);return s};
const archPts=(w,h,r,z,y0=.02)=>{const x=w/2;return[[-x,y0,z],[-x,h-r,z],[-x+r*.3,h-r*.3,z],[-x+r,h,z],[x-r,h,z],[x-r*.3,h-r*.3,z],[x,h-r,z],[x,y0,z]]};

asset('School bag','School',()=>{const g=new T.Group(),red=H.fab('#d91f36'),navy=H.fab('#1d3a8a'),yel=H.fab('#f6b81c');
const w=.3,h=.4,d=.14;
slab(g,red,arch(w,h,.11,.035),d,.03,0,0,0,10);
slab(g,navy,arch(w+.006,.09,.02,.03),d+.008,.016,0,0,0);
/* front pocket */
slab(g,navy,arch(.24,.2,.07,.03),.05,.018,0,.025,d/2+.012);
H.zip(g,archPts(.2,.205,.06,d/2+.035,.13),.009,.006);H.pull(g,.1,.155,d/2+.042,.03,'#f6c927');
stitch(g,[[-.105,.04,d/2+.0375],[.105,.04,d/2+.0375]]);stitch(g,[[-.105,.04,d/2+.0375],[-.105,.13,d/2+.0375]]);stitch(g,[[.105,.04,d/2+.0375],[.105,.13,d/2+.0375]]);
/* star patch */
const st=new T.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,r=i%2?.017:.037;i?st.lineTo(Math.cos(a)*r,Math.sin(a)*r):st.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
slab(g,P('#ffd21f'),st,.008,.003,0,.105,d/2+.04);
for(const x of[-.012,.012])put(g,new T.SphereGeometry(.0035,8,6),M('#17121a',.3),x,.11,d/2+.045);line(g,M('#17121a',.3),[[-.012,.098,d/2+.045],[0,.092,d/2+.046],[.012,.098,d/2+.045]],.0017,false,10,5);
/* main zip + flap */
H.zip(g,archPts(w-.03,h-.008,.1,d/2+.001,.11),.01,.007);H.pull(g,-.1,h-.05,d/2+.012,.034,'#f6c927');
const inside=face(g,M('#3a0f1c',.9),.2,.11,.04,0,.31,d/2+.0012);
const hinge=G(g,0,.245,d/2+.006);const fl=G(hinge);
slab(fl,yel,(()=>{const s=new T.Shape();s.moveTo(-.11,0);s.lineTo(.11,0);s.lineTo(.11,.08);s.quadraticCurveTo(.11,.14,.04,.14);s.lineTo(-.04,.14);s.quadraticCurveTo(-.11,.14,-.11,.08);s.lineTo(-.11,0);return s})(),.014,.006);
stitch(fl,[[-.098,.008,.008],[-.098,.085,.008],[-.075,.12,.008],[-.04,.128,.008],[.04,.128,.008],[.075,.12,.008],[.098,.085,.008],[.098,.008,.008],[-.098,.008,.008]],'#7a3b0c');
face(fl,H.TM(256,96,(c,W,Hh)=>{c.fillStyle='#fff';c.fillRect(0,0,W,Hh);c.strokeStyle='#1d3a8a';c.lineWidth=8;c.strokeRect(6,6,W-12,Hh-12);text(c,'CLASS 5 - A',W/2,32,30,'#d91f36');text(c,'నా బడి సంచి',W/2,68,28,'#1d3a8a')}),.12,.045,.008,0,.075,.0085);
/* top handle, side bottle pockets, straps */
line(g,navy,[[-.05,h-.01,-.01],[-.035,h+.04,-.015],[.035,h+.04,-.015],[.05,h-.01,-.01]],.011,false,24,10);
for(const x of[-1,1]){slab(g,navy,arch(.08,.13,.02,.02),.03,.01,x*(w/2+.006),.03,0).rotation.y=Math.PI/2;line(g,M('#101220',.8),[[x*(w/2+.022),.158,-.038],[x*(w/2+.023),.156,0],[x*(w/2+.022),.158,.038]],.004,false,12,6);
line(g,H.fab('#14265e'),[[x*.05,h-.012,-d/2+.01],[x*.09,h-.03,-d/2-.045],[x*.115,.24,-d/2-.055],[x*.125,.1,-d/2-.035],[x*.12,.04,-d/2+.004]],.016,false,32,8);
rb(g,M('#14151c',.4),x*.124,.13,-d/2-.048,.038,.022,.016,.005,1)}
/* keychain ball */
line(g,H.chrome(),[[.1,.152,d/2+.043],[.118,.13,d/2+.05],[.12,.11,d/2+.05]],.0012,false,8,4);put(g,new T.SphereGeometry(.017,16,12),P('#19b7b0'),.12,.095,d/2+.05);
const e=H.ease(v=>{hinge.rotation.x=v*2.5;inside.visible=v>.02});
return{group:g,update:e.step,actions:{'Open':e.set}}});

asset('Ladies handbag','Personal',()=>{const g=new T.Group(),lea=new T.MeshPhysicalMaterial({map:H.fab('#a3123f',{},[5,5]).map,roughness:.32,clearcoat:.7,clearcoatRoughness:.15}),dk=P('#4a0a20'),au=H.gold();
const w=.32,h=.22,d=.12;
const body=(()=>{const s=new T.Shape();s.moveTo(-.15,0);s.lineTo(.15,0);s.quadraticCurveTo(.175,0,.168,.035);s.lineTo(.138,h-.015);s.quadraticCurveTo(.134,h,.115,h);s.lineTo(-.115,h);s.quadraticCurveTo(-.134,h,-.138,h-.015);s.lineTo(-.168,.035);s.quadraticCurveTo(-.175,0,-.15,0);return s})();
slab(g,lea,body,d,.028,0,.008,0,10);
for(const x of[-.12,.12])for(const z of[-.035,.035])put(g,new T.SphereGeometry(.009,12,8),au,x,.009,z);
for(const s of[1,-1]){stitch(g,[[-.14,.03,s*(d/2+.001)],[-.115,.208,s*(d/2+.001)],[.115,.208,s*(d/2+.001)],[.14,.03,s*(d/2+.001)],[-.14,.03,s*(d/2+.001)]],'#ffd9b0',.01,.0008);}
H.zip(g,[[-.11,h+.009,0],[.11,h+.009,0]],.007,.009,'#4a0a20');H.pull(g,.11,h+.008,.012,.026,'#a3123f');
/* handles with rings */
for(const z of[-.035,.035]){line(g,dk,[[-.075,h,z],[-.07,h+.075,z*1.1],[-.03,h+.115,z*1.15],[.03,h+.115,z*1.15],[.07,h+.075,z*1.1],[.075,h,z]],.0085,false,26,7);
for(const x of[-.075,.075]){put(g,new T.TorusGeometry(.012,.0028,8,18),au,x,h+.01,z);slab(g,dk,rr(.022,.04,.008),.006,.002,x,h-.018,z<0?-d/2-.001:d/2+.001)}}
/* front flap with turn-lock */
const hinge=G(g,0,h+.006,d/2-.012);
slab(hinge,dk,rr(.19,.018,.007),.028,.006,0,0,.006);
const fl=G(hinge,0,0,.02);
const fs=new T.Shape();fs.moveTo(-.095,0);fs.lineTo(.095,0);fs.quadraticCurveTo(.095,-.1,.03,-.108);fs.quadraticCurveTo(0,-.115,-.03,-.108);fs.quadraticCurveTo(-.095,-.1,-.095,0);
slab(fl,dk,fs,.012,.004,0,.002,0);
stitch(fl,[[-.083,-.008,.007],[-.075,-.07,.007],[-.03,-.096,.007],[0,-.101,.007],[.03,-.096,.007],[.075,-.07,.007],[.083,-.008,.007]],'#ffd9b0',.009,.0008);
const ring=put(fl,new T.TorusGeometry(.016,.004,10,24),au,0,-.082,.009);ring.scale.y=.75;rb(fl,au,0,-.082,.01,.008,.022,.006,.003,1);
/* tag charm */
line(g,au,[[-.075,h+.01,.049],[-.105,h-.02,d/2+.012],[-.108,h-.055,d/2+.012]],.0012,false,10,4);const tg=slab(g,au,rr(.026,.03,.012),.005,.0018,-.108,h-.072,d/2+.012);
const inside=face(g,M('#f3b9a0',.8),.18,.03,.012,0,h+.0155,0);inside.rotation.x=-Math.PI/2;inside.visible=false;
const e=H.ease(v=>{hinge.rotation.x=-v*2.05;inside.visible=v>.02});
return{group:g,update:e.step,actions:{'Open':e.set}}});

/* invented cartoon play money, clearly marked as a film prop */
const NOTES={10:['#f4a640','#8a4a06','#ffe3b0'],50:['#3fb6c9','#0b5566','#c9f2f7'],200:['#b56ad6','#4d1670','#f0d5fb'],500:['#6fbf5a','#1d5a14','#dcf5cf']};
const noteTex=v=>(c,W,Hh)=>{const[a,dk,lt]=NOTES[v];c.fillStyle=a;c.fillRect(0,0,W,Hh);c.fillStyle=lt;c.fillRect(14,14,W-28,Hh-28);c.strokeStyle=dk;c.lineWidth=2;for(let i=0;i<14;i++){c.beginPath();c.ellipse(W*.68,Hh/2,20+i*7,14+i*5,i*.3,0,7);c.stroke()}
c.fillStyle=lt;c.beginPath();c.arc(W*.68,Hh/2,62,0,7);c.fill();c.fillStyle='#ffd21f';c.beginPath();c.arc(W*.68,Hh/2,44,0,7);c.fill();c.fillStyle=dk;for(const x of[-15,15]){c.beginPath();c.arc(W*.68+x,Hh/2-10,6,0,7);c.fill()}c.lineWidth=6;c.beginPath();c.arc(W*.68,Hh/2+2,22,.3,2.85);c.stroke();
text(c,'FUNNY MONEY BANK',W*.32,48,26,dk);text(c,''+v,W*.27,Hh/2+8,92,dk);text(c,'PLAY RUPYA',W*.29,Hh-70,24,dk);text(c,'FILM PROP • NOT REAL',W/2,Hh-32,22,'#c01020');text(c,''+v,W-52,44,32,dk)};
const noteMat={};const nm=v=>noteMat[v]||(noteMat[v]=H.TM(512,240,noteTex(v),{roughness:.7}));
K.ch.note=nm;
asset('Play money bundle','Personal',()=>{const g=new T.Group(),w=.15,d=.07;
const edge=H.TM(64,128,(c,W,Hh)=>{for(let y=0;y<Hh;y+=4){c.fillStyle=y%8?'#e9f3df':'#8fbf7a';c.fillRect(0,y,W,4)}},{roughness:.8});
const bundle=(v,x,y,z,ry,th=.018)=>{const b=G(g,x,y,z);b.rotation.y=ry;rb(b,edge,0,th/2,0,w-.002,th,d-.002,.0012,1);face(b,nm(v),w,d,.002,0,th+.0004,0).rotation.x=-Math.PI/2;
const band=H.TM(96,192,(c,W,Hh)=>{c.fillStyle='#fff3c4';c.fillRect(0,0,W,Hh);c.fillStyle='#d91420';c.fillRect(8,0,6,Hh);c.fillRect(W-14,0,6,Hh);c.save();c.translate(W/2,Hh/2);c.rotate(-Math.PI/2);text(c,v+' × 100',0,0,30,'#8a1018');c.restore()},{roughness:.6});
rb(b,M('#fff3c4',.6),-.022,th/2,0,.028,th+.0016,d+.0012,.0008,1);face(b,band,.028,d,.001,-.022,th+.0011,0).rotation.x=-Math.PI/2};
bundle(500,0,0,0,.05);bundle(200,.006,.0188,.004,-.07);bundle(50,-.004,.0376,-.002,.12);
for(let i=0;i<4;i++){const n=face(g,nm([10,500,200,50][i]),w,d,.002,.02+i*.022,.0006+i*.0004,.07-i*.004);n.rotation.set(-Math.PI/2,0,-.55+i*.3)}
return{group:g}});

asset('Coins','Personal',()=>{const g=new T.Group();
const face_=(v,c1,c2)=>H.TM(192,192,(c,W)=>{c.fillStyle=c1;c.fillRect(0,0,W,W);c.strokeStyle=c2;c.lineWidth=8;c.beginPath();c.arc(96,96,80,0,7);c.stroke();for(let i=0;i<28;i++){const a=i/28*6.283;c.fillStyle=c2;c.beginPath();c.arc(96+Math.cos(a)*68,96+Math.sin(a)*68,3.5,0,7);c.fill()}text(c,''+v,96,88,78,c2);text(c,'PLAY COIN',96,140,19,c2)},{metalness:.75,roughness:.28,envMapIntensity:1.1});
const K1={1:[.0105,H.M('#cfd6de',.22,.95),face_(1,'#dfe5ec','#6a7480')],2:[.012,H.gold(),face_(2,'#f6cd62','#8a5a08')],5:[.013,H.M('#d98a4a',.22,.92),face_(5,'#eaa066','#7a3a10')]};
const coin=(v,x,y,z,ry=0)=>{const[r,m,f]=K1[v],c=G(g,x,y,z);c.rotation.y=ry;cyl(c,m,0,.0012,0,r,.0024,r,22);const rim=put(c,new T.TorusGeometry(r-.0007,.0007,4,22),m,0,.0024,0);rim.rotation.x=Math.PI/2;put(c,new T.CircleGeometry(r-.001,22),f,0,.00245,0).rotation.x=-Math.PI/2;return c};
for(const[v,x,z,n]of[[5,-.022,-.012,7],[2,.012,-.018,5],[1,.036,.002,4]])for(let i=0;i<n;i++)coin(v,x+rnd(-.0012,.0012),i*.0032,z+rnd(-.0012,.0012),rnd(-3,3)*.15);
[[1,-.035,.02],[5,-.008,.022],[2,.02,.016],[1,.012,.038],[2,-.026,.042]].forEach(([v,x,z])=>coin(v,x,0,z,rnd(-.4,.4)));
const s=coin(2,-.004,.012,.008);s.rotation.set(1.15,0,0);
return{group:g}});

asset('Wallet','Personal',()=>{const g=new T.Group(),lea=H.fab('#8a4a1f',{roughness:.45},[2,2]),lin=H.fab('#4a2410',{},[2,2]),w=.115,h=.095,t=.008;
/* stands open like a book at the spine */
const half=(sx)=>{const hg=G(g,0,h/2+.001,0),p=G(hg,sx*w/2,0,0);slab(p,lea,rr(w,h,.01),t,.0025);face(p,lin,w-.008,h-.008,.008,0,0,t/2+.0003);stitch(p,[[-w/2+.006,-h/2+.006,-t/2-.0004],[w/2-.006,-h/2+.006,-t/2-.0004],[w/2-.006,h/2-.006,-t/2-.0004],[-w/2+.006,h/2-.006,-t/2-.0004],[-w/2+.006,-h/2+.006,-t/2-.0004]],'#ffdca0',.0065,.0006);return[hg,p]};
const[lh,L]=half(-1),[rh,R]=half(1);
const card=(p,x,y,c,label,z)=>{const m=H.TM(256,160,(k,W,Hh)=>{k.fillStyle=c;k.fillRect(0,0,W,Hh);k.fillStyle='rgba(255,255,255,.3)';k.beginPath();k.arc(W,0,120,0,7);k.fill();text(k,label,20,36,28,'#fff','left');k.fillStyle='#ffd257';k.fillRect(20,66,42,30);text(k,'0000 0000 0000',20,130,24,'#fff','left')},{roughness:.3});face(p,m,.078,.048,.004,x,y,z)};
card(L,0,.022,'#2f7fd6','FUN CARD',t/2+.001);card(L,0,.004,'#d91460','PLAY CARD',t/2+.0016);
for(const y of[-.022,.005]){slab(L,lea,rr(w-.018,.033,.004),.0022,.0007,0,y-.008,t/2+.0026+(y<0?.0012:0));stitch(L,[[-.044,y+.004,t/2+.0042+(y<0?.0012:0)],[.044,y+.004,t/2+.0042+(y<0?.0012:0)]],'#ffdca0',.006,.0005)}
/* notes peeking from the right side */
[[500,.008],[50,.002]].forEach(([v,dy],i)=>face(R,K.ch.note(v),w-.016,.05,.002,0,.018+dy,t/2+.001+i*.0006));
slab(R,lea,rr(w-.012,.062,.006),.003,.001,0,-.012,t/2+.003);stitch(R,[[-.047,.015,t/2+.005],[.047,.015,t/2+.005]],'#ffdca0',.006,.0005);
face(R,H.TM(128,64,(k,W,Hh)=>{k.clearRect(0,0,W,Hh);text(k,'★ RK',64,32,36,'#ffd27a')},{transparent:true}),.03,.015,.001,0,-.022,t/2+.0048);
/* spine + snap */
cyl(g,lea,0,h/2+.001,-.001,t/2,h-.012,t/2,12);
const sn=G(R,w/2-.008,0,-t/2-.001);put(sn,new T.SphereGeometry(.006,14,10),H.gold()).scale.z=.5;
/* closed = both halves fold to the front (turned so the cover faces the camera); default closed */
const root=G(g);root.add(...g.children.filter(o=>o!==root));
const e=H.ease(v=>{const a=(1-v)*1.52+v*.22;lh.rotation.y=a;rh.rotation.y=-a;root.rotation.y=Math.PI/2*(1-v)*.92;root.position.x=-w/2*(1-v)});
return{group:g,update:e.step,actions:{'Open':e.set}}});

asset('Suitcase','Personal',()=>{const g=new T.Group(),sh=P('#0f9c9a',.24),dk=P('#20242e'),w=.42,h=.58,d=.12,y0=.06;
const half=(p,z,sg)=>{slab(p,sh,rr(w,h,.06),d,.028,0,h/2,z,5);for(let i=-3;i<=3;i++)rb(p,sh,i*.052,h/2,z+sg*(d/2),.022,h-.1,.014,.007,1)};
const base=G(g,0,y0,0);half(base,-d/2,-1);
const hinge=G(g,-w/2,y0,0),front=G(hinge,w/2,0,0);half(front,d/2,1);
/* lining and packed clothes */
const inner=G(base);face(inner,H.fab('#f2b63a'),w-.04,h-.04,.05,0,h/2,.0006);
const folded=(x,y,c,cw,ch)=>{rb(inner,H.fab(c),x,y,.014,cw,ch,.026,.012,2);stitch(inner,[[x-cw/2+.015,y,.028],[x+cw/2-.015,y,.028]],'#ffffff',.012,.001)};
folded(-.08,.42,'#d91460',.16,.14);folded(.09,.43,'#2f7fd6',.14,.12);folded(.01,.27,'#f2efe2',.3,.12);folded(-.05,.14,'#2f8f3a',.22,.1);
for(const x of[-1,1])line(inner,M('#20242e',.7),[[-.19,.21+x*.14,.012],[0,.21+x*.14,.033],[.19,.21+x*.14,.012]],.004,false,16,5);
const liner=face(front,H.fab('#f2b63a'),w-.04,h-.04,.05,0,h/2,-.0006);liner.rotation.y=Math.PI;
H.zip(g,[[-w/2+.05,y0+h+.001,.001],[w/2-.05,y0+h+.001,.001]],.012,.009);H.zip(g,[[w/2+.001,y0+h-.05,.001],[w/2+.001,y0+.05,.001]],.012,.009);H.pull(g,.13,y0+h+.008,.016,.034,'#f6c927');
/* wheels */
for(const x of[-.16,.16])for(const z of[-.08,.08]){const p=z<0?g:front,px=z<0?x:x,pz=z;const wg=G(z<0?g:hinge,z<0?x:x+w/2,0,pz);rb(wg,dk,0,y0-.008,0,.05,.028,.045,.01);for(const s of[-.014,.014]){const t=cyl(wg,M('#111319',.6),s,.028,0,.028,.016,.028,18);t.rotation.z=Math.PI/2;cyl(wg,H.chrome(),s*1.6,.028,0,.011,.005,.011,12).rotation.z=Math.PI/2}}
/* handles, lock, stickers */
const tele=G(base,0,h-.02,-d*.62);for(const x of[-.07,.07])cyl(tele,H.chrome(),x,.07,0,.009,.2);rb(tele,dk,0,.175,0,.18,.032,.028,.012,2);
line(base,dk,[[-.08,h+.002,-.06],[-.055,h+.038,-.06],[.055,h+.038,-.06],[.08,h+.002,-.06]],.012,false,24,8);
const lk=G(front,.14,h-.05,d+.004);rb(lk,H.chrome(),0,0,0,.07,.042,.014,.006);for(let i=-1;i<=1;i++)rb(lk,M('#20242e',.3),i*.016,0,.007,.011,.024,.004,.002,1);
const stick=(x,y,r,c,label,rz)=>{const m=H.TM(160,160,(k)=>{k.fillStyle='#fff';k.beginPath();k.arc(80,80,80,0,7);k.fill();k.fillStyle=c;k.beginPath();k.arc(80,80,70,0,7);k.fill();text(k,label,80,82,32,'#fff')});const s=put(front,new T.CircleGeometry(r,28),m,x,y,d+.0082);s.rotation.z=rz};
stick(-.104,.4,.05,'#e8641c','GOA ☀',.2);stick(.052,.17,.045,'#d91460','HYD ♥',-.25);stick(-.052,.12,.036,'#2f7fd6','VIZAG',.1);
const e=H.ease(v=>{hinge.rotation.y=-v*1.9;tele.position.y=h-.02+v*0;});
const e2=H.ease(v=>{tele.position.y=h-.19+v*.17});
return{group:g,update:t=>{e.step();e2.step()},actions:{'Open':e.set,'Handle up':e2.set}}});

}
/* c_3_wear.js */
{
const {asset,put,cyl,tex,rnd,T}=K,H=K.ch,{M,P,rb,g:G,face,text,slab,line,stitch,lathe}=H;
const torus=(p,m,x,y,z,R,r,a=10,b=32)=>put(p,new T.TorusGeometry(R,r,a,b),m,x,y,z);
const ball=(p,m,x,y,z,r,sx=1,sy=1,sz=1,a=14,b=10)=>{const o=put(p,new T.SphereGeometry(r,a,b),m,x,y,z);o.scale.set(sx,sy,sz);return o};

asset('Key bunch','Personal',()=>{const g=new T.Group(),brass=H.gold(),st=H.chrome(),top=.145;
/* hangs from a little wooden hook stand */
const wood=H.TM(128,128,(c,W)=>{c.fillStyle='#8a4f24';c.fillRect(0,0,W,W);for(let i=0;i<40;i++){c.strokeStyle=i%2?'#6b3a18':'#a86b35';c.lineWidth=rnd(1,3);c.beginPath();c.moveTo(0,i*3.4);c.bezierCurveTo(40,i*3.4+rnd(-6,6),90,i*3.4+rnd(-6,6),128,i*3.4);c.stroke()}},{roughness:.4});
rb(g,wood,0,.006,-.02,.11,.012,.07,.005);rb(g,wood,0,.085,-.045,.02,.16,.012,.005);line(g,brass,[[0,.155,-.04],[0,.162,-.015],[0,.16,0],[0,.148,.002],[0,.144,-.005]],.003,false,14,6);
const sw=G(g,0,top+.001,0);torus(sw,st,0,-.02,0,.021,.0019,6,28);torus(sw,st,0,-.02,.0012,.0195,.0013,4,24);
const parts=[];const key=(a,m,len,col,dz)=>{const p=G(sw,Math.sin(a)*.021,-.02-Math.cos(a)*.021,dz);p.rotation.z=a*.75;parts.push([p,a*.75,rnd(0,6)]);
torus(p,m,0,-.01,0,.0095,.0032,6,16);if(col){const c=slab(p,P(col),H.rrect(.028,.026,.011),.008,.003,0,-.014,0);torus(p,st,0,-.006,.0046,.0035,.001,4,10)}
rb(p,m,0,-.022,0,.012,.006,.005,.0015,1);rb(p,m,0,-.022-len/2,0,.0065,len,.0032,.0012,1);rb(p,M('#8a6a20',.3,.9),0,-.022-len/2,.0018,.0016,len*.8,.0006,.0003,1);
for(let i=0;i<5;i++){const h=[.0045,.003,.0055,.0025,.004][i];rb(p,m,.0032+h/2,-.025-len+i*.0072,0,h,.0055,.003,.0008,1)}ball(p,m,0,-.022-len,0,.0035,1,1,.5,8,6)};
key(-.85,brass,.05,'#d91420',-.003);key(-.28,st,.058,0,.003);key(.28,brass,.045,'#2f7fd6',-.002);key(.8,st,.04,0,.004);
/* tassel charm */
const c=G(sw,0,-.041,.006);parts.push([c,0,2]);line(c,st,[[0,0,0],[.001,-.018,.002],[0,-.033,0]],.001,false,8,4);ball(c,P('#d91460'),0,-.039,0,.0085);torus(c,brass,0,-.047,0,.0055,.0022,8,18).rotation.x=Math.PI/2;
for(let i=0;i<18;i++){const a=i/18*6.283;line(c,M('#d91460',.6),[[Math.cos(a)*.004,-.048,Math.sin(a)*.004],[Math.cos(a)*.008,-.066,Math.sin(a)*.008],[Math.cos(a)*.009,-.082,Math.sin(a)*.009]],.0011,false,4,3)}
let j=0,v=0;return{group:g,update:t=>{v*=.985;const s=v*Math.sin(t*9);sw.rotation.z=s*.25+Math.sin(t*1.3)*.012;for(const[p,z,ph]of parts)p.rotation.z=z+s*.3*Math.sin(t*11+ph)},actions:{'Jingle':on=>{v=1}}}});

asset('Spectacles','Personal',()=>{const g=new T.Group(),fr=P('#7a1f14',.18),au=H.gold(),y=.028;
const lens=(x)=>{const p=G(g,x,y,.06);slab(p,fr,(()=>{const o=H.rrect(.058,.044,.018);const h=new T.Path();H.rrect(.049,.035,.0145,h);o.holes.push(h);return o})(),.0065,.0022,0,0,0,10);
const gl=new T.MeshPhysicalMaterial({color:'#bfe4ff',roughness:.02,transparent:true,opacity:.22,clearcoat:1,envMapIntensity:2.5,side:T.DoubleSide,depthWrite:false});face(p,gl,.05,.036,.0145,0,0,0);
for(const[dx,w]of[[-.01,.004],[-.002,.0018]]){const s=face(p,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.55,depthWrite:false}),w,.022,w*.45,dx,.003,.0008);s.rotation.z=-.6}};
lens(-.036);lens(.036);
line(g,fr,[[-.0085,y+.008,.06],[0,y+.015,.063],[.0085,y+.008,.06]],.0028,false,16,8);
const arms=[];for(const s of[-1,1]){line(g,au,[[s*.0075,y+.001,.058],[s*.0055,y-.008,.053],[s*.009,y-.014,.05]],.0007,false,10,4);ball(g,M('#f4f8ff',.15,0,{transparent:true,opacity:.75}),s*.0095,y-.015,.05,.0045,.6,1.3,.5);
rb(g,fr,s*.066,y+.01,.059,.008,.012,.009,.003);for(const dy of[.0125,.0075])ball(g,au,s*.066,y+dy,.0638,.0013,1,1,.6,8,6);
const h=G(g,s*.0675,y+.01+(s>0?.0028:-.0028),.055);cyl(h,au,0,0,0,.0022,.01,.0022,10);
line(h,fr,[[0,0,0],[s*.003,0,-.04],[s*.003,0,-.09],[s*.001,-.006,-.112],[-s*.001,-.022,-.128]],.0028,false,40,8);line(h,P('#e0a040'),[[s*.002,-.005,-.109],[0,-.014,-.12],[-s*.001,-.022,-.128]],.0034,false,12,8);arms.push([h,s])}
/* arms open by default; action folds them in */
const e=H.ease(v=>{for(const[h,s]of arms)h.rotation.y=s*v*1.55});
return{group:g,update:e.step,actions:{'Fold':e.set}}});

asset('Wrist watch','Personal',()=>{const g=new T.Group(),st=H.chrome(),au=H.gold(),strap=H.fab('#5a2a12',{roughness:.4},[1,6]),R=.021;
/* sits upright wrapped round a display cushion */
const cy=.044,Rx=.034,Ry=.038;const cush=G(g,0,cy,0);const c=put(cush,new T.CylinderGeometry(1,1,.052,32),H.fab('#14305c'),0,0,0);c.rotation.z=Math.PI/2;c.scale.set(Ry-.003,1,Rx-.003);
for(const s of[-1,1]){const t=torus(cush,H.fab('#14305c'),s*.026,0,0,1,.09,8,32);t.rotation.y=Math.PI/2;t.scale.set(Rx-.005,Ry-.005,.04)}
const loop=new T.Shape();loop.absellipse(0,0,Rx,Ry,0,Math.PI*2);const hole=new T.Path();hole.absellipse(0,0,Rx-.003,Ry-.003,0,Math.PI*2);loop.holes.push(hole);
const b=slab(cush,strap,loop,.022,.0012,0,0,0,32);b.rotation.y=Math.PI/2;
for(const s of[-1,1]){const pts=[];for(let i=0;i<=40;i++){const a=i/40*6.283;pts.push([s*.0085,Math.sin(a)*(Ry+.0004),Math.cos(a)*(Rx+.0004)])}stitch(cush,pts,'#ffdca0',.005,.0004)}
/* buckle */
const bk=torus(cush,au,0,0,-Rx-.001,.011,.0018,8,4);bk.rotation.z=Math.PI/4;rb(cush,au,0,0,-Rx-.002,.002,.018,.002,.0008,1);
const w=G(cush,0,.002,Rx+.001);const cs=cyl(w,au,0,0,.0035,R,.009,R-.001,40);cs.rotation.x=Math.PI/2;torus(w,au,0,0,.008,R-.0022,.0024,10,48);
for(const x of[-.009,.009])for(const y of[-1,1])rb(w,au,x*1.45,y*R*.9,.002,.0045,.012,.006,.002,1);
const cr=cyl(w,au,R+.0025,0,.004,.0042,.005,.0042,14);cr.rotation.z=Math.PI/2;
const dial=H.TM(384,384,(k,W)=>{const q=k.createRadialGradient(192,150,20,192,192,200);q.addColorStop(0,'#fffdf4');q.addColorStop(1,'#e9ddc0');k.fillStyle=q;k.fillRect(0,0,W,W);for(let i=0;i<60;i++){const a=i/60*6.283;k.strokeStyle='#1d2a52';k.lineWidth=i%5?2:6;k.beginPath();k.moveTo(192+Math.sin(a)*(i%5?172:164),192-Math.cos(a)*(i%5?172:164));k.lineTo(192+Math.sin(a)*184,192-Math.cos(a)*184);k.stroke()}for(let i=1;i<=12;i++){const a=i/12*6.283;text(k,''+i,192+Math.sin(a)*135,192-Math.cos(a)*135,36,'#1d2a52')}text(k,'SAMAYAM',192,118,24,'#8a5a08');text(k,'QUARTZ',192,268,18,'#666')},{roughness:.25});
put(w,new T.CircleGeometry(R-.0035,40),dial,0,0,.0083);
const hand=(len,wd,col,z)=>{const h=G(w,0,0,z);rb(h,M(col,.3,.4),0,len*.38,0,wd,len,.0006,wd*.4,1);return h};
const hh=hand(.0105,.0017,'#17213f',.009),mh=hand(.0155,.0012,'#17213f',.0097),sh=hand(.0175,.0005,'#d91420',.0104);ball(w,au,0,0,.0107,.0014,1,1,.6,10,8);
const gl=put(w,new T.SphereGeometry(.035,32,8,0,6.283,0,.52),new T.MeshPhysicalMaterial({color:'#dff2ff',roughness:.02,transparent:true,opacity:.1,clearcoat:1,envMapIntensity:2,depthWrite:false}),0,0,-.0196);gl.rotation.x=Math.PI/2;
rb(g,P('#20242e'),0,.004,0,.072,.008,.07,.003);
return{group:g,update:t=>{sh.rotation.z=-Math.floor(t)*Math.PI/30;mh.rotation.z=-(10+t/60)*Math.PI/30;hh.rotation.z=-(10+10/60+t/3600)*Math.PI/6}}});

asset('Umbrella','Personal',()=>{const g=new T.Group(),N=8,cols=['#e01b3c','#f6c927','#2f7fd6','#2fa84a','#e8641c','#8a4fd0','#19b7b0','#ec4f9a'],st=H.chrome(),top=.86,L=.52;
const wood=P('#8a4a1f',.2);cyl(g,st,0,.5,0,.0065,.76);
/* J handle rests on the ground */
line(g,wood,[[0,.13,0],[0,.06,0],[.012,.025,0],[.045,.012,0],[.075,.025,0],[.085,.06,0]],.012,false,40,10);ball(g,wood,.085,.06,0,.0125);cyl(g,H.gold(),0,.13,0,.0135,.018);
cyl(g,H.gold(),0,top+.02,0,.008,.03,.004);ball(g,wood,0,top+.04,0,.008);
const runner=G(g);cyl(runner,H.gold(),0,0,0,.014,.04);
const SEG=10,panels=[],ribs=[],stays=[];
for(let i=0;i<N;i++){const geo=new T.PlaneGeometry(1,1,6,SEG);const tx=H.fab(cols[i],{roughness:.45},[2,4]);const m=put(g,geo,tx);m.frustumCulled=false;panels.push(m);
const rib=put(g,new T.BufferGeometry(),st);rib.frustumCulled=false;ribs.push(rib);const s=put(g,new T.CylinderGeometry(.0022,.0022,1,5),st);stays.push(s)}
const tips=[];for(let i=0;i<N;i++)tips.push(ball(g,H.gold(),0,0,0,.0065,1,1,1,8,6));
const strapG=G(g,0,.6,0);const band=torus(strapG,P('#17213f'),0,0,0,.038,.006,6,28);band.rotation.x=Math.PI/2;ball(strapG,H.gold(),0,0,.043,.006);
const tmp=new T.Vector3(),up=new T.Vector3(0,1,0);let last=-1;
const shape=v=>{if(Math.abs(v-last)<.001)return;last=v;
/* rib: angle from the shaft, bows outward when open */
const pt=(a,u)=>{const spread=.075+v*1.0,bow=v*.55,th=spread+bow*(u-.55);let r=0,y=top,s=0;const n=12;for(let k=0;k<n;k++){const q=(k+.5)/n*u,t=spread+bow*(q-.45);r+=Math.sin(t)*L*u/n;y-=Math.cos(t)*L*u/n}return[r,y]};
for(let i=0;i<N;i++){const a0=(i-.0)/N*6.283,a1=(i+1)/N*6.283,pos=panels[i].geometry.attributes.position;
for(let iy=0;iy<=SEG;iy++){const u=iy/SEG,[r,y]=pt(0,u);for(let ix=0;ix<=6;ix++){const f=ix/6,a=a0+(a1-a0)*f,mid=Math.sin(f*Math.PI);
/* open: scalloped sag between ribs, closed: folded pleats puffing out */
const rr=r*(1-mid*v*.035)+mid*(1-v)*.034*Math.sin(u*Math.PI*.85)+.006*u;const yy=y-mid*v*.018*u*u+mid*v*.022*Math.sin(u*Math.PI);pos.setXYZ(iy*7+ix,Math.sin(a)*rr,yy,Math.cos(a)*rr)}}
pos.needsUpdate=true;panels[i].geometry.computeVertexNormals();
const line_=[];for(let k=0;k<=8;k++){const[r,y]=pt(0,k/8);line_.push(new T.Vector3(Math.sin(a0)*(r+.007),y+.001,Math.cos(a0)*(r+.007)))}ribs[i].geometry.dispose();ribs[i].geometry=new T.TubeGeometry(new T.CatmullRomCurve3(line_),12,.0024,5);
const[rt,yt]=pt(0,1.03);tips[i].position.set(Math.sin(a0)*(rt+.007),yt,Math.cos(a0)*(rt+.007));
const[rm,ym]=pt(0,.55),ry=.47+v*.17;runner.position.y=ry;const A=tmp.set(Math.sin(a0)*.014,ry,Math.cos(a0)*.014).clone(),B=new T.Vector3(Math.sin(a0)*rm,ym,Math.cos(a0)*rm),d=B.clone().sub(A);stays[i].position.copy(A).add(B).multiplyScalar(.5);stays[i].scale.y=d.length();stays[i].quaternion.setFromUnitVectors(up,d.normalize())}
strapG.visible=v<.05};
const e=H.ease(shape);
return{group:g,update:e.step,actions:{'Open':e.set}}});

/* footwear: foot outline, toe towards +z */
const sole=(k=1,rz=true)=>{const s=new T.Shape();s.moveTo(0,-.128*k);s.bezierCurveTo(.032*k,-.128*k,.042*k,-.1*k,.039*k,-.06*k);s.bezierCurveTo(.035*k,-.02*k,.037*k,.01*k,.049*k,.05*k);s.bezierCurveTo(.056*k,.085*k,.04*k,.128*k,.004*k,.129*k);s.bezierCurveTo(-.034*k,.13*k,-.05*k,.1*k,-.049*k,.06*k);s.bezierCurveTo(-.048*k,.025*k,-.031*k,-.005*k,-.033*k,-.05*k);s.bezierCurveTo(-.038*k,-.095*k,-.034*k,-.128*k,0,-.128*k);return s};
const layer=(p,m,y,h,k=1,bev=.004)=>{const o=slab(p,m,sole(k),h,bev,0,y+h/2,0,8);o.rotation.x=Math.PI/2;return o};

asset('Chappals pair','Personal',()=>{const g=new T.Group(),blue=P('#1f6fe0',.45),white=M('#f7f4ea',.7),strap=P('#1650b8',.3);
const bed=H.TM(256,512,(c,W,Hh)=>{c.fillStyle='#f7f4ea';c.fillRect(0,0,W,Hh);c.fillStyle='#c9d6ee';for(let j=0;j<40;j++)for(let i=0;i<18;i++){c.beginPath();c.arc(i*15+(j%2)*7,j*13,2.6,0,7);c.fill()}c.fillStyle='rgba(120,100,80,.14)';c.beginPath();c.ellipse(130,400,50,62,0,0,7);c.fill();c.beginPath();c.ellipse(135,140,70,55,0,0,7);c.fill();text(c,'SUPER WALK',128,300,28,'#1f6fe0');text(c,'8',128,335,28,'#1f6fe0')},{roughness:.75});
for(const s of[-1,1]){const f=G(g,s*.065,0,s*.012);f.rotation.y=s*.09;f.scale.x=-s;
layer(f,blue,0,.012);layer(f,white,.012,.011,.995,.003);
const sh=new T.ShapeGeometry(sole(.93),12),a=sh.attributes.position,u=sh.attributes.uv;for(let i=0;i<a.count;i++)u.setXY(i,a.getX(i)/.11+.5,a.getY(i)/.256+.5);const b=put(f,sh,bed,0,.0234,0);b.rotation.x=Math.PI/2;b.scale.y=1;
const post=[-.008,.023,.078];cyl(f,strap,post[0],.031,post[2],.0055,.018,.0045,12);ball(f,strap,post[0],.041,post[2],.007,1,.6,1);
for(const x of[-.042,.04]){const end=[x,.022,.005];line(f,strap,[[post[0],.04,post[2]],[(post[0]+x)/2+x*.08,.054,.058],[x*.92,.043,.025],end],.0062,false,28,8);ball(f,strap,x,.0235,.005,.008,1,.5,1.3)}}
return{group:g}});

asset('Shoes pair','Personal',()=>{const g=new T.Group(),lea=P('#c8202c',.3),white=P('#f6f2e8',.4),navy=P('#17213f',.35),lace=M('#ffffff',.6),dk=M('#3a0c10',.8);
for(const s of[-1,1]){const f=G(g,s*.072,0,s*.015);f.rotation.y=s*.12;
layer(f,navy,0,.01,1.06,.003);layer(f,white,.01,.022,1.08,.007);
/* upper lofted from cross-sections: heel to toe */
const sec=[[-.125,.012,.05],[-.115,.029,.082],[-.09,.038,.092],[-.055,.039,.088],[-.02,.038,.094],[.015,.042,.084],[.05,.05,.064],[.08,.05,.05],[.108,.04,.043],[.128,.02,.035],[.134,.004,.03]];
const N=14,pos=[],idx=[],uv=[];sec.forEach(([z,w,h],j)=>{for(let i=0;i<=N;i++){const a=i/N*Math.PI,cx=Math.cos(a),sy=Math.sin(a);pos.push(Math.sign(cx)*Math.pow(Math.abs(cx),.7)*w,.028+Math.pow(sy,.75)*(h-.02),z);uv.push(i/N,j/10)}});
for(let j=0;j<sec.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1)}
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();put(f,geo,lea);
/* collar opening */
const c=put(f,new T.CircleGeometry(1,28),dk,0,.0925,-.078);c.rotation.x=-Math.PI/2;c.scale.set(.025,.033,1);
const col=torus(f,navy,0,.0925,-.078,1,.2,6,20);col.rotation.x=Math.PI/2;col.scale.set(.026,.034,.028);
/* tongue + laces */
line(f,navy,[[0,.09,-.043],[0,.099,-.03],[0,.096,-.012]],.012,false,10,8);
const ys=[[-.028,.095],[-.008,.0935],[.012,.0875],[.032,.0775]];ys.forEach(([z,y],i)=>{for(const d of[-1,1]){line(f,lace,[[-.017,y-.006,z-d*.007],[0,y+.0035,z],[.017,y-.006,z+d*.007]],.0022,false,8,4)}for(const x of[-.019,.019])torus(f,H.chrome(),x,y-.0055,z,.0032,.0012,4,8).rotation.x=Math.PI/2});
for(const d of[-1,1]){line(f,lace,[[0,.1,-.03],[d*.018,.111,-.036],[d*.027,.102,-.025],[d*.004,.099,-.029]],.0022,false,12,4);line(f,lace,[[0,.099,-.029],[d*.022,.092,-.02],[d*.042,.072,-.012]],.0022,false,8,4)}
/* toe cap, side stripe, heel tab, stitching */
for(const d of[-1,1]){line(f,white,[[d*.039,.041,-.075],[d*.0405,.062,-.02],[d*.045,.052,.03],[d*.052,.038,.07]],.0045,false,14,5);stitch(f,[[d*.039,.0345,-.09],[d*.041,.0345,-.02],[d*.051,.0345,.06],[d*.04,.0345,.105]],'#ffd9c9',.013,.0007)}
line(f,white,[[-.049,.038,.078],[-.034,.069,.07],[0,.0805,.067],[.034,.069,.07],[.049,.038,.078]],.0026,false,14,5);
rb(f,navy,0,.07,-.121,.024,.038,.008,.004)}
return{group:g}});

}
/* c_4_office.js */
{
const {asset,put,cyl,tex,rnd,T}=K,H=K.ch,{M,P,rb,g:G,face,text,slab,line,stitch,lathe}=H;
const flat=(p,m,w,h,x,y,z,r=.001)=>{const o=face(p,m,w,h,r,x,y,z);o.rotation.x=-Math.PI/2;return o};
const ball=(p,m,x,y,z,r,a=12,b=8)=>put(p,new T.SphereGeometry(r,a,b),m,x,y,z);
const WOOD=(base,dark,rough=.35,rep=[1,1])=>H.TM(256,256,(c,W)=>{c.fillStyle=base;c.fillRect(0,0,W,W);for(let i=0;i<55;i++){const y=rnd(0,W);c.strokeStyle=dark;c.globalAlpha=rnd(.2,.6);c.lineWidth=rnd(1,4);c.beginPath();c.moveTo(0,y);c.bezierCurveTo(80,y+rnd(-9,9),170,y+rnd(-9,9),256,y);c.stroke()}c.globalAlpha=1},{roughness:rough},rep);
/* ruled page */
const page=(draw)=>H.TM(384,540,(c,W,Hh)=>{c.fillStyle='#fffdf4';c.fillRect(0,0,W,Hh);c.strokeStyle='#9cc2ee';c.lineWidth=2;for(let y=60;y<Hh-20;y+=30){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.strokeStyle='#e8707a';c.beginPath();c.moveTo(52,0);c.lineTo(52,Hh);c.stroke();draw(c,W,Hh)},{roughness:.85});
const edges=()=>H.TM(32,64,(c,W,Hh)=>{for(let y=0;y<Hh;y+=4){c.fillStyle=y%8?'#fdf8e6':'#d8cda8';c.fillRect(0,y,W,4)}},{roughness:.85});
const pen=(p,col)=>{const q=G(p),o=(m,x,r1,h,r2=r1,n=14)=>{cyl(q,m,x,0,0,r1,h,r2,n).rotation.z=-Math.PI/2};o(P(col),0,.0052,.1);o(P('#f4f6fa'),.0,.0054,.018);o(H.chrome(),.056,.0052,.012,.002);o(M('#17213f',.3),.065,.0016,.006,.0003,8);o(P(col),-.052,.0057,.014);ball(q,P(col),-.059,0,0,.0057);rb(q,H.chrome(),-.035,.0064,0,.04,.0015,.003,.0007,1);return q};

asset('Notebook and pen','School',()=>{const g=new T.Group(),w=.17,d=.23,cov=P('#e8641c',.3),sheets=.012;
const label=H.TM(384,540,(c,W,Hh)=>{c.fillStyle='#e8641c';c.fillRect(0,0,W,Hh);for(let i=0;i<60;i++){c.fillStyle=['#f6c927','#d91460','#2f7fd6','#fff'][i%4];c.beginPath();c.arc(rnd(0,W),rnd(0,Hh),rnd(4,16),0,7);c.fill()}c.fillStyle='#fffdf4';c.beginPath();c.roundRect(50,150,284,200,30);c.fill();c.strokeStyle='#17213f';c.lineWidth=7;c.stroke();text(c,'నోట్ బుక్',192,195,44,'#d91420');text(c,'NOTE BOOK',192,252,36,'#17213f');text(c,'Name: ________',192,310,24,'#444')},{roughness:.35});
rb(g,cov,0,.002,0,w,.004,d,.0015,1);rb(g,edges(),.002,.004+sheets/2,0,w-.008,sheets,d-.008,.001,1);
const p1=page((c)=>{c.fillStyle='#1d4fbf';text(c,'My Village',210,46,34,'#d91420');['Our village is very','beautiful. There is a','big banyan tree near','the school. Cows and','hens walk on the road.','I like my village.'].forEach((t,i)=>text(c,t,66,108+i*30,27,'#1d3a8a','left','cursive',500));c.fillStyle='#2f8f3a';c.beginPath();c.arc(200,380,55,0,7);c.fill();c.fillStyle='#8a4f24';c.fillRect(188,420,24,70);text(c,'★ Good',300,500,30,'#d91420')});
flat(g,p1,w-.01,d-.01,.002,.004+sheets+.0004,0);
const hinge=G(g,-w/2+.004,.0045+sheets,0),cv=G(hinge,w/2-.004,0,0);rb(cv,cov,0,.0025,0,w,.004,d,.0015,1);flat(cv,label,w-.004,d-.004,0,.0048,0,.004);
const inner=face(cv,page((c)=>{text(c,'2 × 1 = 2',220,106,34,'#1d3a8a');for(let i=2;i<10;i++)text(c,`2 × ${i} = ${2*i}`,220,76+i*30,30,'#1d3a8a')}),w-.012,d-.012,.001,0,.0003,0);inner.rotation.x=Math.PI/2;inner.rotation.z=Math.PI;
/* spiral binding */
for(let i=0;i<16;i++){const t=put(g,new T.TorusGeometry(.0105,.0011,5,16),H.chrome(),-w/2+.003,.0125,-d/2+.015+i*.0134)}
const pn=pen(g,'#1d4fbf');const e=H.ease(v=>{hinge.rotation.z=v*(Math.PI-.02);const s=v*v*(3-2*v);pn.position.set(.01+s*.1,.0262-.0005*s+(s>.99?-.0:0)-s*.0208,.01+s*.02);pn.rotation.y=.9+s*.5});
return{group:g,update:e.step,actions:{'Open':e.set}}});

asset('Stack of books','School',()=>{const g=new T.Group();
const books=[['#1d4fbf','గణితం  MATHS',.2,.04,.27,.04],['#d91420','SCIENCE',.19,.032,.26,-.12],['#2f8f3a','తెలుగు వాచకం',.185,.028,.25,.09],['#f6b81c','ENGLISH READER',.17,.025,.24,-.05],['#8a3fc0','STORY TIME',.15,.022,.21,.22]];let y=0;
books.forEach(([col,title,w,h,d,ry],i)=>{const b=G(g,rnd(-.008,.008),y,0);b.rotation.y=ry;const c=P(col,.3),t=.0035;
rb(b,c,0,t/2,0,w,t,d,.0015,1);rb(b,c,0,h-t/2,0,w,t,d,.0015,1);rb(b,edges(),.003,h/2,0,w-.012,h-t*2+.0004,d-.01,.001,1);
const sp=cyl(b,c,-w/2+.004,h/2,0,h/2,d,h/2,16);sp.rotation.x=Math.PI/2;sp.scale.x=.35;
const gold=(W,Hh,f)=>H.TM(W,Hh,(k)=>{k.fillStyle=col;k.fillRect(0,0,W,Hh);f(k)},{roughness:.3});
/* title on the front edge of the top + bottom boards and spine label facing front */
const lab=gold(512,80,k=>{k.fillStyle='#fff6d8';k.fillRect(20,10,472,60);text(k,title,256,42,38,'#17121a')});
face(b,lab,w*.75,Math.min(h*.82,.026),.002,0,h/2,d/2+.0003);
if(i===4){flat(b,gold(300,420,k=>{k.strokeStyle='#ffe28a';k.lineWidth=8;k.strokeRect(16,16,268,388);text(k,title,150,80,38,'#fff');k.fillStyle='#ffd21f';k.beginPath();k.arc(150,230,70,0,7);k.fill();k.fillStyle='#17121a';for(const x of[125,175]){k.beginPath();k.arc(x,212,9,0,7);k.fill()}k.lineWidth=8;k.strokeStyle='#17121a';k.beginPath();k.arc(150,232,34,.3,2.85);k.stroke();text(k,'★ ★ ★',150,350,40,'#ffe28a')}),w-.012,d-.012,.002,h+.0003,0,.003);
line(b,M('#d91460',.6),[[.02,h-.008,d/2-.008],[.024,h-.012,d/2+.012],[.03,h-.03,d/2+.016],[.028,h-.055,d/2+.018]],.0028,false,16,5)}
y+=h});
return{group:g}});

asset('Blackboard with chalk','School',()=>{const g=new T.Group(),wd=WOOD('#b4763a','#6b3a14',.35,[2,1]),w=1.5,h=.95,cy=1.25;
const draw=(c,W,Hh)=>{c.fillStyle='#1f5540';c.fillRect(0,0,W,Hh);for(let i=0;i<50;i++){const q=c.createRadialGradient(0,0,0,0,0,1);c.save();c.translate(rnd(0,W),rnd(0,Hh));c.scale(rnd(40,170),rnd(14,50));q.addColorStop(0,'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()}
const t=(s,x,y,z,col='#f4f4ea',al='center')=>text(c,s,x,y,z,col,al,'cursive',600);t('తేదీ: 22-12',860,52,34,'#ffe27a');t('అ  ఆ  ఇ  ఈ  ఉ  ఊ',330,70,64);t('A B C D E F',300,170,60,'#ffb3c7');t('2 + 3 = 5',220,290,66);t('7 × 8 = 56',220,390,60,'#a8e0ff');
c.strokeStyle='#f4f4ea';c.lineWidth=6;c.beginPath();c.arc(720,250,80,0,7);c.stroke();for(let i=0;i<12;i++){const a=i/12*6.283;c.beginPath();c.moveTo(720+Math.cos(a)*100,250+Math.sin(a)*100);c.lineTo(720+Math.cos(a)*135,250+Math.sin(a)*135);c.stroke()}c.strokeRect(560,430,150,110);c.beginPath();c.moveTo(545,430);c.lineTo(635,360);c.lineTo(725,430);c.stroke();c.strokeRect(615,475,40,65);t('సూర్యుడు',880,250,40,'#ffe27a');t('ఇల్లు',820,470,44);t('నేడు మంచి రోజు!',280,520,46,'#b8f0a0')};
face(g,H.TM(1024,640,draw,{roughness:.72,envMapIntensity:.25}),w,h,.01,0,cy,.012);rb(g,WOOD('#8a5a2a','#4a2a10'),0,cy,-.006,w+.02,h+.02,.028,.006);
for(const s of[-1,1]){rb(g,wd,0,cy+s*(h/2+.022),.012,w+.1,.056,.05,.016,2);rb(g,wd,s*(w/2+.022),cy,.012,.056,h-.012,.046,.016,2)}
for(const x of[-1,1])for(const y of[-1,1])ball(g,H.gold(),x*(w/2+.022),cy+y*(h/2+.022),.038,.01);
/* easel legs */
for(const x of[-.66,.66]){line(g,wd,[[x*1.04,.02,.2],[x,cy-h/2,.0],[x,cy+h/2,-.045]],.026,false,20,10);line(g,wd,[[x*1.04,.02,-.34],[x,cy+.1,-.05]],.024,false,12,10);for(const z of[.2,-.34])ball(g,M('#222',.6),x*1.04,.025,z,.028)}
line(g,wd,[[-.66,.34,-.21],[.66,.34,-.21]],.016,false,4,8);
/* tray, chalk, duster */
const ty=cy-h/2-.062;rb(g,wd,0,ty,.06,w*.82,.022,.095,.008,2);rb(g,wd,0,ty+.014,.104,w*.82,.022,.012,.005,2);
['#ffffff','#ffd84a','#ff8fb0','#8fd0ff','#ffffff','#a6e88a'].forEach((c,i)=>{const s=cyl(g,M(c,.9),-.45+i*.062,ty+.022,.064+rnd(-.012,.012),.0105,i%3?.08:.05,.0095,12);s.rotation.set(0,rnd(-.3,.3),Math.PI/2)});
const du=G(g,.36,ty+.011,.062);du.rotation.y=-.12;rb(du,M('#3b3f52',.95),0,.012,0,.17,.022,.062,.006);rb(du,wd,0,.036,0,.175,.028,.066,.012,2);
for(let i=0;i<40;i++)ball(g,M('#eef2ee',1),rnd(-.5,.1),ty+.0125,rnd(.04,.09),rnd(.0015,.0035),5,4);
return{group:g}});

asset('School desk bench','School',()=>{const g=new T.Group(),top=WOOD('#c98a46','#7a4418',.28,[2,1]),ed=WOOD('#8a5224','#4a2a10'),fr=P('#2b6fb8',.3),L=1.15;
const desk=G(g,0,0,.16);const lid=G(desk,0,.74,0);lid.rotation.x=.14;rb(lid,top,0,0,0,L,.038,.4,.012,2);rb(lid,ed,0,.022,.185,L-.04,.016,.022,.007);rb(lid,M('#5a3214',.4),0,.0196,-.135,L*.5,.002,.022,.001,1);
rb(desk,top,0,.56,-.01,L-.08,.022,.3,.008);rb(desk,top,0,.53,.17,L-.08,.3,.022,.008);
const bench=G(g,0,0,-.27);rb(bench,top,0,.43,0,L,.036,.25,.014,2);rb(bench,top,0,.73,-.155,L,.12,.026,.012,2);rb(bench,top,0,.6,-.15,L,.05,.022,.01);
for(const s of[-1,1]){const x=s*(L/2-.05);
line(g,fr,[[x,.02,.34],[x,.7,.31]],.021,false,4,12);line(g,fr,[[x,.02,.02],[x,.45,.08],[x,.73,.04]],.021,false,14,12);line(g,fr,[[x,.705,.31],[x,.737,.03]],.019,false,4,10);
line(g,fr,[[x,.02,-.19],[x,.42,-.19]],.021,false,4,12);line(g,fr,[[x,.02,-.37],[x,.42,-.37],[x,.55,-.405],[x,.77,-.425]],.021,false,20,12);
line(g,fr,[[x,.13,-.38],[x,.13,.34]],.018,false,4,10);line(g,fr,[[x,.405,-.37],[x,.405,-.19]],.017,false,4,8);
for(const z of[.34,.02,-.19,-.37])cyl(g,M('#17181d',.7),x,.018,z,.03,.036,.025,14);
for(const[y,z]of[[.45,-.2],[.45,-.33],[.75,.2],[.76,.1]])ball(g,H.chrome(),x,y,z,.008,8,6)}
line(g,fr,[[-L/2+.05,.13,.19],[L/2-.05,.13,.19]],.018,false,4,10);
/* carved initials */
flat(lid,H.TM(256,128,(c,W,Hh)=>{c.clearRect(0,0,W,Hh);text(c,'RAVI ♥ CRICKET',128,64,26,'rgba(70,35,8,.8)')},{transparent:true}),.18,.09,.3,.02,.04);
return{group:g}});

asset('Office chair','Office',()=>{const g=new T.Group(),blk=P('#1d2029',.3),st=H.chrome(),cloth=H.fab('#1f5fb0',{roughness:.7},[5,5]);
const base=G(g);for(let i=0;i<5;i++){const a=i/5*6.283+.3,c=Math.cos(a),s=Math.sin(a);line(base,blk,[[0,.14,0],[c*.17,.105,s*.17],[c*.31,.085,s*.31]],.024,false,8,7);
const w=G(base,c*.31,0,s*.31);w.rotation.y=-a+.4;cyl(w,st,0,.07,0,.011,.035);rb(w,blk,0,.052,0,.05,.03,.052,.014);for(const z of[-.019,.019]){const t=cyl(w,M('#111216',.5),0,.028,z,.028,.022,.028,16);t.rotation.x=Math.PI/2;const hb=cyl(w,st,0,.028,z*1.65,.011,.004,.011,10);hb.rotation.x=Math.PI/2}}
cyl(g,blk,0,.155,0,.045,.07,.036);cyl(g,blk,0,.25,0,.03,.14);cyl(g,st,0,.35,0,.019,.12);
const top=G(g,0,0,0);rb(top,blk,0,.415,0,.2,.035,.22,.012);rb(top,cloth,0,.47,.02,.48,.085,.46,.04,2);rb(top,blk,0,.433,.02,.47,.025,.45,.012);
line(top,blk,[[0,.42,-.08],[0,.43,-.25],[0,.52,-.29],[0,.66,-.265]],.025,false,24,10);
const bk=G(top,0,.8,-.235);bk.rotation.x=-.08;rb(bk,cloth,0,0,.012,.43,.52,.07,.035,2);rb(bk,blk,0,0,-.024,.45,.54,.03,.014,2);rb(bk,cloth,0,-.13,.042,.3,.12,.035,.017,2);
for(const y of[.06,.18])stitch(bk,[[-.19,y,.0485],[.19,y,.0485]],'#bfe0ff',.022,.0016);
stitch(top,[[-.2,.5135,-.17],[-.2,.5135,.21],[.2,.5135,.21],[.2,.5135,-.17]],'#bfe0ff',.022,.0016);
for(const s of[-1,1]){line(top,st,[[s*.18,.43,-.02],[s*.285,.44,-.02],[s*.29,.62,-.02]],.016,false,20,8);rb(top,blk,s*.29,.645,.02,.065,.038,.26,.018,2)}
cyl(top,st,.14,.405,.08,.006,.14).rotation.z=Math.PI/2;rb(top,blk,.22,.405,.08,.05,.018,.03,.008);
const e=H.ease(v=>{top.rotation.y=v*Math.PI*.75});
return{group:g,update:e.step,actions:{'Swivel':e.set}}});

asset('File folders','Office',()=>{const g=new T.Group(),cols=['#d91420','#2f7fd6','#2fa84a','#f6b81c','#8a3fc0'],names=['BILLS','SCHOOL','BANK','HOUSE','PHOTOS'];
const tray=P('#2b2f3a',.3);rb(g,tray,0,.008,0,.37,.016,.3,.006);for(const x of[-.18,.18])rb(g,tray,x,.05,0,.012,.09,.3,.005);
/* upright lever-arch files */
cols.forEach((c,i)=>{const lean=i===4?.16:0,f=G(g,-.139+i*.064+(i===4?.018:0),.016,0);f.rotation.z=lean;const m=P(c,.32);
for(const s of[-1,1])rb(f,m,s*.026,.16,-.004,.005,.32,.256,.002,1);rb(f,m,0,.16,.124,.058,.32,.008,.0035);
for(let k=0;k<5;k++)rb(f,M(k%2?'#fffdf2':'#e9e2c8',.85),-.018+k*.009,.155+rnd(-.004,.008),-.006,.0065,.295,.24,.001,1);
face(f,H.TM(128,384,(k,W,Hh)=>{k.fillStyle='#fffdf4';k.fillRect(0,0,W,Hh);k.strokeStyle=c;k.lineWidth=10;k.strokeRect(8,8,W-16,Hh-16);k.save();k.translate(W/2,Hh/2);k.rotate(-Math.PI/2);text(k,names[i],0,0,52,'#17121a');k.restore();text(k,'0'+(i+1),W/2,32,30,c)},{roughness:.6}),.042,.17,.006,0,.205,.1285);
put(f,new T.TorusGeometry(.012,.0035,5,12),H.chrome(),0,.07,.129);put(f,new T.CircleGeometry(.01,16),M('#111',.8),0,.07,.1285)});
/* loose folder with clip in front */
const l=G(g,.02,.001,.235);l.rotation.y=-.14;rb(l,P('#ef7d1f',.4),0,.004,0,.3,.006,.2,.0025,1);rb(l,M('#fffdf2',.85),.006,.009,.004,.285,.004,.185,.001,1);const fc=G(l,0,.0122,0);rb(fc,P('#ff9a2e',.4),0,0,-.004,.3,.003,.192,.0012,1);rb(fc,P('#ff9a2e',.4),-.08,0,-.102,.09,.003,.022,.001,1);
flat(fc,H.TM(256,128,(k)=>{k.fillStyle='#fff';k.fillRect(0,0,256,128);text(k,'IMPORTANT',128,40,36,'#d91420');text(k,'ముఖ్యమైనవి',128,90,34,'#17213f')},{roughness:.6}),.12,.06,0,.0018,0,.006);
line(l,H.chrome(),[[.09,.015,-.11],[.09,.0155,-.06],[.11,.0155,-.06],[.11,.015,-.095],[.098,.0155,-.095],[.098,.0155,-.072]],.0015,false,32,5);
return{group:g}});

/* invented newspaper */
const paper=(n)=>H.TM(512,720,(c,W,Hh)=>{c.fillStyle='#f3efe0';c.fillRect(0,0,W,Hh);const ink='#1c1a1a',cols=(x,y,nc,w,h)=>{c.fillStyle='#57534c';for(let i=0;i<nc;i++)for(let yy=y;yy<y+h;yy+=10)c.fillRect(x+i*(w+12),yy,rnd(w*.7,w),3.5)};
const photo=(x,y,w,h,k)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const q=c.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#8fd0f4');q.addColorStop(1,'#e8f6d8');c.fillStyle=q;c.fillRect(x,y,w,h);if(k){c.fillStyle='#d91420';c.beginPath();c.arc(x+w*.3,y+h*.55,h*.16,0,7);c.fill();c.strokeStyle='#8a4f24';c.lineWidth=12;c.beginPath();c.moveTo(x+w*.55,y+h*.8);c.lineTo(x+w*.75,y+h*.25);c.stroke()}else{c.fillStyle='#4a9a3a';c.beginPath();c.arc(x+w*.25,y+h,h*.6,0,7);c.arc(x+w*.7,y+h*1.1,h*.7,0,7);c.fill();c.fillStyle='#ffd21f';c.beginPath();c.arc(x+w*.8,y+h*.25,h*.14,0,7);c.fill()}c.restore();c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(x,y,w,h)};
if(n===0){text(c,'మన ఊరి వార్తలు',W/2,52,56,'#b3121c');text(c,'THE CARTOON TIMES  •  HYDERABAD  •  ₹ PLAY',W/2,100,18,ink);c.fillStyle=ink;c.fillRect(14,116,W-28,5);text(c,'భారీ వర్షం!',W/2,162,54,ink);text(c,'City gets first big rain',W/2,208,28,ink);photo(20,232,310,200,0);cols(344,234,1,148,196);text(c,'గాలిపటాల పండుగ',W/2,468,34,'#1d4fbf');cols(20,500,4,109,200)}
else if(n===1){text(c,'క్రీడలు  SPORTS',W/2,46,40,'#1d4fbf');c.fillStyle=ink;c.fillRect(14,78,W-28,4);photo(20,96,472,250,1);text(c,'Gully team wins final!',W/2,378,36,ink);cols(20,406,3,149,180);c.fillStyle='#ffd84a';c.fillRect(20,602,472,100);text(c,'SUPER SOAP — ప్రకటన',W/2,652,36,'#b3121c')}
else{text(c,'సినిమా • PUZZLE',W/2,46,38,'#2f8f3a');cols(20,90,4,109,260);c.strokeStyle=ink;c.lineWidth=2;for(let i=0;i<10;i++)for(let j=0;j<10;j++){c.strokeRect(110+i*29,390+j*29,29,29);if((i*7+j*3)%5==0){c.fillStyle=ink;c.fillRect(110+i*29,390+j*29,29,29)}}}},{roughness:.9});
asset('Newspaper','Office',()=>{const g=new T.Group(),w=.29,d=.4,nw=M('#e8e3d2',.9);
const p0=paper(0),p1=paper(1),p2=paper(2);
for(let i=0;i<4;i++)rb(g,nw,.0012*i,.0012+i*.0018,.001*i,w,.0014,d,.0005,1);
const top=.0075;flat(g,p2,w-.002,d-.002,.0036,top+.0006,.003);
const hinge=G(g,-w/2,top+.0016,0),sh=G(hinge,w/2,0,0);rb(sh,nw,0,.0008,0,w,.0012,d,.0004,1);flat(sh,p0,w-.002,d-.002,0,.0016,0);const b=face(sh,p1,w-.002,d-.002,.001,0,.0001,0);b.rotation.x=Math.PI/2;b.rotation.z=Math.PI;
const fold=cyl(g,nw,-w/2,.0048,0,.0048,d,.0048,10);fold.rotation.x=Math.PI/2;fold.scale.x=.6;
const e=H.ease(v=>{hinge.rotation.z=v*(Math.PI-.015)});
return{group:g,update:e.step,actions:{'Open':e.set}}});

asset('Gift box','Personal',()=>{const g=new T.Group(),s=.2,h=.15;
const wrap=H.TM(256,256,(c,W)=>{c.fillStyle='#d9145a';c.fillRect(0,0,W,W);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*64+(j%2)*32+16,y=j*64+24;c.fillStyle='#ffd21f';c.beginPath();for(let k=0;k<10;k++){const a=k/10*6.283,r=k%2?6:14;c.lineTo(x+Math.sin(a)*r,y-Math.cos(a)*r)}c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+32,y+32,5,0,7);c.fill()}},{roughness:.25,metalness:.15},[1,1]);
const rib=P('#19a7c8',.2),t=.006;
rb(g,wrap,0,t/2,0,s,t,s,.002,1);for(const k of[-1,1]){rb(g,wrap,0,h/2,k*(s/2-t/2),s,h,t,.0028);rb(g,wrap,k*(s/2-t/2),h/2,0,t,h,s-t,.0028);rb(g,rib,0,h/2,k*(s/2+.0006),.034,h,.002,.0008,1);rb(g,rib,k*(s/2+.0006),h/2,0,.002,h,.034,.0008,1)}
/* surprise inside: tissue and a teddy */
for(let i=0;i<14;i++){const a=i/14*6.283,c=put(g,new T.ConeGeometry(.028,.07,4),M(i%2?'#fff3a8':'#ffffff',.8),Math.cos(a)*.06,h-.055,Math.sin(a)*.06);c.rotation.set(Math.sin(a)*.3,a,-Math.cos(a)*.3)}
const toy=G(g,0,.03,0),fur=H.fab('#b87333',{roughness:.9}),cr=M('#f3d3a0',.8),ink=M('#17121a',.3);
ball(toy,fur,0,.035,0,.045,20,14);ball(toy,fur,0,.105,0,.042,20,14);for(const x of[-1,1]){ball(toy,fur,x*.032,.138,0,.017);ball(toy,cr,x*.032,.138,.012,.009);ball(toy,ink,x*.015,.113,.038,.0058);ball(toy,M('#fff',.1),x*.0135,.115,.043,.0018,6,4);ball(toy,fur,x*.045,.06,.02,.018)}
ball(toy,cr,0,.093,.035,.018);ball(toy,ink,0,.1,.052,.006);line(toy,ink,[[-.008,.087,.051],[0,.083,.053],[.008,.087,.051]],.0014,false,8,4);
/* lid with bow */
const hinge=G(g,0,h-.012,-s/2-.006),lid=G(hinge,0,.012,s/2+.006);
rb(lid,wrap,0,.012,0,s+.018,.022,s+.018,.006);rb(lid,rib,0,.0236,0,.034,.002,s+.02,.0008,1);rb(lid,rib,0,.0238,0,s+.02,.002,.034,.0008,1);for(const k of[-1,1]){rb(lid,rib,0,.012,k*(s/2+.0095),.034,.023,.002,.0008,1);rb(lid,rib,k*(s/2+.0095),.012,0,.002,.023,.034,.0008,1)}
const bow=G(lid,0,.028,0);for(let i=0;i<6;i++){const a=i/6*6.283,l=put(bow,new T.TorusGeometry(.026,.0085,6,20),rib,Math.cos(a)*.025,.012,Math.sin(a)*.025);l.scale.set(1,.6,.55);l.rotation.y=-a}ball(bow,rib,0,.022,0,.016);
for(const k of[-1,1])line(lid,rib,[[0,.03,0],[k*.05,.03,.06],[k*.065,.026,.1],[k*.07,.0,.118],[k*.085,-.03,.12]],.0055,false,24,6);
const tag=G(lid,.06,.027,-.05);tag.rotation.y=.4;flat(tag,H.TM(192,128,(c)=>{c.fillStyle='#fffdf0';c.fillRect(0,0,192,128);c.strokeStyle='#d9145a';c.lineWidth=8;c.strokeRect(6,6,180,116);text(c,'For You ♥',96,66,36,'#d9145a')},{roughness:.7}),.06,.04,0,0,0,.005);
const e=H.ease(v=>{hinge.rotation.x=-v*2.0;toy.position.y=.001+v*.055});
return{group:g,update:e.step,actions:{'Open':e.set}}});

}
/* d_0kit.js */
{
/* helpers shared by the d_*.js files (street, tools, play) */
const {T,mat,put,rnd,tex}=K;
const V=a=>new T.Vector3(...a),mc={};
/* shiny textured surface */
const TM=(map,o={})=>new T.MeshPhysicalMaterial({map,roughness:.38,metalness:.05,clearcoat:.6,clearcoatRoughness:.15,envMapIntensity:.9,side:T.DoubleSide,...o});
const P=c=>mc[c]||(mc[c]=new T.MeshPhysicalMaterial({color:c,roughness:.3,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:.85,side:T.DoubleSide}));
/* rounded box with chosen smoothness (1 = cheap chamfer) */
const B=(p,m,x,y,z,w,h,d,r=.03,s=2)=>put(p,new K.RoundedBoxGeometry(w,h,d,s,Math.max(.001,Math.min(r,w/2-.001,h/2-.001,d/2-.001))),m,x,y,z);
const C=(p,m,x,y,z,r,h,rt=r,n=20)=>put(p,new T.CylinderGeometry(rt,r,h,n),m,x,y,z);
/* turned shape from [radius,height] points */
const L=(p,m,pts,n=32,x=0,y=0,z=0)=>put(p,new T.LatheGeometry(pts.map(a=>new T.Vector2(a[0],a[1])),n),m,x,y,z);
const O=(p,m,x,y,z,R,r,axis='y',n=28,arc=Math.PI*2)=>{const o=put(p,new T.TorusGeometry(R,r,8,n,arc),m,x,y,z);if(axis==='y')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.y=Math.PI/2;return o};
const S=(p,m,x,y,z,r,sx=1,sy=1,sz=1,n=14)=>{const o=put(p,new T.SphereGeometry(r,n,Math.max(6,n*.7|0)),m,x,y,z);o.scale.set(sx,sy,sz);return o};
/* straight rod a->b */
const R=(p,m,a,b,r,n=10,rt=r)=>{const A=V(a),D=V(b).sub(A),o=put(p,new T.CylinderGeometry(rt,r,D.length(),n),m);o.position.copy(A).addScaledVector(D,.5);o.quaternion.setFromUnitVectors(V([0,1,0]),D.normalize());return o};
/* bent pipe, light on triangles */
const W=(p,m,pts,r,seg=20,rad=8)=>put(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)),seg,r,rad),m);
const G=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
/* flat outline extruded with a soft bevel (xy plane, depth along z, centred) */
const X=(p,m,pts,d,b=.005,x=0,y=0,z=0,holes=[])=>{const s=new T.Shape(pts.map(a=>new T.Vector2(a[0],a[1])));for(const h of holes)s.holes.push(new T.Path(h.map(a=>new T.Vector2(a[0],a[1]))));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:10});g.translate(0,0,-d/2);return put(p,g,m,x,y,z)};
/* printed label / sign */
const label=(p,w,h,pw,ph,draw,x,y,z,o={})=>{const m=put(p,new T.PlaneGeometry(w,h),TM(tex(pw,ph,draw),{alphaTest:.4,roughness:.45,clearcoat:.3}),x,y,z);m.castShadow=false;return m};
/* label wrapped on a cylinder, facing +z */
const wrap=(p,r,h,arc,pw,ph,draw,x,y,z)=>put(p,new T.CylinderGeometry(r,r,h,24,1,true,-arc/2,arc),TM(tex(pw,ph,draw),{roughness:.4,alphaTest:.4}),x,y,z);
const txt=(g,s,x,y,size,col,stroke,max)=>{g.font=`800 ${size}px "Noto Sans Telugu",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';if(stroke){g.strokeStyle=stroke;g.lineWidth=size*.18;g.lineJoin='round';g.strokeText(s,x,y,max)}g.fillStyle=col;g.fillText(s,x,y,max)};
/* mottled paint / dirt, optional scratches */
const worn=(base,tones,n=500,sc=0,rep)=>tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.globalAlpha=rnd(.08,.3);g.fillStyle=tones[i%tones.length];g.beginPath();g.ellipse(rnd(0,w),rnd(0,h),rnd(1,9),rnd(1,6),rnd(0,3),0,7);g.fill()}g.globalAlpha=.35;g.lineWidth=1;for(let i=0;i<sc;i++){g.strokeStyle=tones[i%tones.length];const x=rnd(0,w),y=rnd(0,h);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-20,20),y+rnd(-6,6));g.stroke()}g.globalAlpha=1},rep);
const wood=(base='#c98d4b',dark='#8a5426',rep)=>tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.strokeStyle=i%3?dark:'#e6b77c';g.globalAlpha=rnd(.2,.6);g.lineWidth=rnd(.8,3);const y=rnd(0,h);g.beginPath();g.moveTo(0,y);g.bezierCurveTo(80,y+rnd(-9,9),170,y+rnd(-9,9),256,y);g.stroke()}g.globalAlpha=.7;for(let i=0;i<3;i++){g.strokeStyle=dark;const x=rnd(30,220),y=rnd(30,220);for(let r=2;r<10;r+=3){g.beginPath();g.ellipse(x,y,r*2,r,0,0,7);g.stroke()}}g.globalAlpha=1},rep);
/* ease toward on/off target; returns current value */
const ease=()=>{const e={v:0,to:0,set:on=>{e.to=on?1:0},step:(k=.12)=>(e.v+=(e.to-e.v)*k)};return e};
K.dk={TM,P,B,C,L,O,S,R,W,G,X,V,label,wrap,txt,worn,wood,ease};

}
/* d_play.js */
{
const {asset,mat,put,rnd,tex,T}=K;
const {TM,P,B,C,L,O,S,R,W,G,X,V,label,wrap,txt,worn,wood,ease}=K.dk;
const steel=mat.metal('#c9ced6'),black=mat.matte('#1c1b20');

asset('Cricket set','Play',()=>{const g=new T.Group(),willow=TM(wood('#f0d29a','#c09050'),{roughness:.35,clearcoat:.8}),stump=TM(wood('#e8b86a','#a8742e',[1,2]),{clearcoat:1,roughness:.3}),e=ease();
 const xs=[-.115,0,.115];for(const x of xs){L(g,stump,[[0,0],[.008,.02],[.019,.06],[.019,.69],[.015,.7],[.019,.712],[0,.72]],18,x,0,-.1);for(const y of[.55,.575])O(g,P('#1668d8'),x,y,-.1,.0195,.0035,'y',14)}
 const bails=[-.0575,.0575].map(x=>{const b=G(g,x,.728,-.1);const r=C(b,P('#d91420'),0,0,0,.011,.085);r.rotation.z=Math.PI/2;for(const s of[-.05,.05]){const n=C(b,stump,s,0,0,.007,.02);n.rotation.z=Math.PI/2}b.userData.x=x;return b});
 /* bat leaning on the stumps */
 const bat=G(g,.29,0,.06);bat.rotation.set(-.16,-.25,.1);
 X(bat,willow,[[-.05,.012],[-.038,0],[.038,0],[.05,.012],[.054,.45],[.045,.53],[.014,.57],[-.014,.57],[-.045,.53],[-.054,.45]],.022,.009);
 X(bat,willow,[[-.014,.02],[.014,.02],[.018,.48],[-.018,.48]],.012,.007,0,0,-.02);
 C(bat,P('#c8141c'),0,.7,0,.017,.28);for(let i=0;i<14;i++)O(bat,black,0,.575+i*.019,0,.0172,.0028,'y',12);C(bat,black,0,.845,0,.02,.014);
 label(bat,.085,.26,128,390,c=>{c.fillStyle='#1668d8';c.beginPath();c.roundRect(8,30,112,330,30);c.fill();c.fillStyle='#f6c927';c.beginPath();c.moveTo(8,120);c.lineTo(120,60);c.lineTo(120,100);c.lineTo(8,160);c.fill();c.save();c.translate(64,235);c.rotate(-1.5708);txt(c,'సింహం',0,0,56,'#fff',null,200);c.restore()},0,.3,.022,{alpha:1});
 /* ball with stitched seam */
 const ball=G(g,-.2,.037,.2);S(ball,TM(worn('#c4121c',['#7a0810','#e8484a'],200,30),{roughness:.18,clearcoat:1}),0,0,0,.037,1,1,1,24);const sm=G(ball);sm.rotation.set(.5,.3,0);for(const d of[-.006,.006])O(sm,P('#fff6dd'),0,d,0,.0368,.0012,'y',36);for(let i=0;i<40;i++){const a=i/40*6.283;R(sm,P('#fff6dd'),[Math.cos(a)*.0378,-.004,Math.sin(a)*.0378],[Math.cos(a+.08)*.0378,.004,Math.sin(a+.08)*.0378],.0008,3)}
 /* tennis-tape ball */
 const b2=G(g,-.33,.033,.12);S(b2,P('#d9e82a'),0,0,0,.033,1,1,1,18);const t2=O(b2,P('#e01219'),0,0,0,.0325,.005);t2.rotation.z=.4;
 return{group:g,update(){const v=e.step();bails.forEach((b,i)=>{const s=i?1:-1;b.position.set(b.userData.x+s*v*.17,.728+Math.sin(v*3.14)*.14-v*.717,-.1-v*(.1+i*.08));b.rotation.set(v*6*s,v*(i?1.1:-.7),0)});},actions:{'Bowled!':e.set}}});

asset('Kite with spool','Play',()=>{const g=new T.Group(),stick=TM(wood('#d9a958','#96692a')),e=ease();
 const kite=G(g,.12,.0,0);
 const art=tex(512,512,(c,w,h)=>{c.fillStyle='#ff2f8a';c.fillRect(0,0,w,h);c.fillStyle='#ffd21f';c.beginPath();c.moveTo(0,256);c.lineTo(256,0);c.lineTo(256,512);c.fill();c.fillStyle='#19b36b';c.beginPath();c.moveTo(0,256);c.lineTo(512,256);c.lineTo(256,512);c.fill();c.fillStyle='#1668d8';c.beginPath();c.moveTo(256,256);c.lineTo(512,256);c.lineTo(256,0);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(256,200,70,0,7);c.fill();c.fillStyle='#d91420';c.beginPath();c.arc(256,200,46,0,7);c.fill();txt(c,'★',256,205,60,'#ffd21f');c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;for(let i=0;i<9;i++){c.beginPath();c.moveTo(256,256);c.lineTo(256+Math.cos(i)*360,256+Math.sin(i*1.7)*360);c.stroke()}});
 /* paper: subdivided diamond, gently bowed */
 const s=.34,n=12,pos=[],uv=[],idx=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=i/n,b=j/n,x=(a-b)*s,y=(a+b-1)*s;pos.push(x,y,-.07*(x/s)**2+.0);uv.push(x/s/2+.5,y/s/2+.5)}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;idx.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 const body=G(kite,0,.66,0);put(body,geo,TM(art,{roughness:.3}));
 R(body,stick,[0,-s,.008],[0,s,.008],.0055,6);W(body,stick,[[-s,0,-.062],[-s*.6,s*.34,-.014],[0,s*.48,.012],[s*.6,s*.34,-.014],[s,0,-.062]],.0045,30,5);
 X(body,P('#8a2be2'),[[0,0],[.09,-.13],[0,-.09],[-.09,-.13]],.003,.001,0,-s+.01,0);
 const tail=[];for(let i=0;i<9;i++){const b=X(body,P(['#ff2f8a','#ffd21f','#19b36b','#1668d8'][i%4]),[[-.035,.014],[0,0],[.035,.014],[.035,-.014],[0,0],[-.035,-.014]],.002,.001,0,0,0);tail.push(b)}
 /* charkhi */
 const sp=G(g,-.34,.12,.12);sp.rotation.y=.25;const axle=G(sp);R(axle,stick,[-.17,0,0],[.17,0,0],.014,12);for(const x of[-.17,.17])S(axle,P('#d91420'),x,0,0,.02);
 for(const x of[-.095,.095]){const d=C(axle,TM(wood('#e85a2a','#9a2c0c')),x,0,0,.105,.014,.105,32);d.rotation.z=Math.PI/2;O(axle,P('#f6c927'),x,0,0,.104,.01,'x',32);O(axle,P('#19b36b'),x+Math.sign(x)*.009,0,0,.055,.006,'x',24)}
 const thread=tex(64,256,(c,w,h)=>{c.fillStyle='#e8207a';c.fillRect(0,0,w,h);for(let i=0;i<h;i+=4){c.fillStyle=i%8?'#ff6ab0':'#b80f5a';c.fillRect(0,i,w,2)}});const th=L(axle,TM(thread,{roughness:.25}),[[.05,-.088],[.072,-.06],[.076,0],[.072,.06],[.05,.088]],28);th.rotation.z=Math.PI/2;
 let line;const lineM=P('#ff6ab0');
 const up=t=>{const v=e.step(.08);body.position.set(v*.08+Math.sin(t*1.7)*.06*v,.34+v*.3+Math.sin(t*2.3)*.04*v,-v*.15);body.rotation.set(-.12-v*.3,Math.sin(t*1.3)*.2*v,.08+Math.sin(t*1.9)*.12*v);kite.position.x=.12;
  tail.forEach((b,i)=>{b.position.set(Math.sin(t*4-i*.8)*.02*(i*.35)*(.3+v),-s-.09-i*.05*(v*.8+.2)-i*.0,i*.004);b.visible=v>.5||i<3;b.rotation.z=Math.sin(t*3-i)*.3});axle.rotation.x=t*3*v;
  const a=new T.Vector3(-.34,.2,.12),b=new T.Vector3(.12,0,0).add(body.position);b.y-=.04;const m=a.clone().lerp(b,.5);m.y-=.12*v+.1;
  const geo=new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),20,.0022,4);if(line){line.geometry.dispose();line.geometry=geo}else line=put(g,geo,lineM)};up(0);
 return{group:g,update:up,actions:{'Fly':e.set}}});

asset('Toy car','Play',()=>{const g=new T.Group(),red=P('#e8141c'),yel=P('#ffc914'),blue=P('#1668d8'),e=ease(),car=G(g);
 const prof=[[-.15,.04],[-.163,.06],[-.16,.1],[-.14,.115],[-.098,.12],[-.065,.165],[-.045,.174],[.035,.174],[.055,.162],[.09,.118],[.14,.108],[.162,.09],[.165,.055],[.15,.04]];
 X(car,red,prof,.11,.012);
 const win=P('#9fd8ff');for(const z of[-.0675,.0675]){X(car,win,[[-.085,.122],[-.058,.16],[-.012,.162],[-.012,.122]],.003,.002,0,0,z);X(car,win,[[.002,.122],[.002,.162],[.04,.162],[.072,.122]],.003,.002,0,0,z);B(car,steel,.012,.105,z,.028,.008,.006,.003,1);B(car,yel,0,.078,z,.29,.016,.004,.002,1);
  const n=label(car,.05,.05,96,96,c=>{c.fillStyle='#fff';c.beginPath();c.arc(48,48,44,0,7);c.fill();txt(c,'7',48,52,62,'#111')},-.035,.082,z*1.05,{alpha:1});if(z<0)n.rotation.y=Math.PI}
 const fw=B(car,win,.0745,.14,0,.004,.05,.098,.002,1);fw.rotation.z=.66;const rw=B(car,win,-.083,.143,0,.004,.045,.098,.002,1);rw.rotation.z=-.64;
 B(car,yel,-.005,.19,0,.07,.014,.09,.006);for(const x of[-.022,.012])S(car,P(x<0?'#e01219':'#1668d8'),x,.2,0,.014,1,.7,1.6);
 const lamps=[];for(const z of[-.042,.042]){const l=S(car,new T.MeshStandardMaterial({color:'#fff6c8',emissive:'#ffe29a',emissiveIntensity:.2,roughness:.1}),.175,.088,z,.017,.5,1,1);lamps.push(l);O(car,steel,.175,.088,z,.017,.004,'x',18);B(car,P('#ff6a14'),-.172,.09,z,.008,.018,.028,.004)}
 for(const x of[-.172,.175])B(car,steel,x,.052,0,.022,.022,.14,.01);for(let i=0;i<3;i++)B(car,black,.176,.068-.0+i*.0,(i-1)*.014,.004,.022,.007,.002,1);
 const wheels=[];for(const x of[-.098,.105])for(const s of[-1,1]){const w=G(car,x,.042,s*.076);wheels.push(w);const ty=C(w,black,0,0,0,.042,.022);ty.rotation.x=Math.PI/2;O(w,black,0,0,s*.009,.032,.01,'z',24);const h=C(w,yel,0,0,s*.015,.024,.01);h.rotation.x=Math.PI/2;for(let i=0;i<5;i++){const a=i*1.256;S(w,blue,Math.cos(a)*.014,Math.sin(a)*.014,s*.021,.005,1,1,.6,4)}S(w,steel,0,0,s*.022,.007,1,1,1,8)
   O(car,red,x,.043,s*.07,.05,.008,'z',18,Math.PI)}
 /* wind-up key */
 const key=G(car,-.17,.075,0);R(key,steel,[0,0,0],[-.03,0,0],.006);for(const z of[-.018,.018])O(key,yel,-.04,0,z,.015,.006,'x',16);
 let d=0;return{group:g,update(t){const v=e.step();d+=v*.25;wheels.forEach(w=>w.rotation.z=-d);key.rotation.x=d*.5;car.position.x=Math.sin(t*2)*.08*v;car.position.y=Math.abs(Math.sin(t*14))*.003*v},actions:{'Drive':e.set},night(n){lamps.forEach(l=>l.material.emissiveIntensity=n?2.5:.2)}}});

asset('Rangoli','Play',()=>{const g=new T.Group();
 const art=tex(1024,1024,(c,w,h)=>{c.translate(512,512);
  const petal=(n,r0,r1,wd,fill,off=0,line='#fff')=>{for(let i=0;i<n;i++){c.save();c.rotate(i/n*6.283+off);c.beginPath();c.moveTo(0,-r0);c.bezierCurveTo(wd,-r0-(r1-r0)*.3,wd*.7,-r1+30,0,-r1);c.bezierCurveTo(-wd*.7,-r1+30,-wd,-r0-(r1-r0)*.3,0,-r0);c.fillStyle=fill;c.fill();c.lineWidth=7;c.strokeStyle=line;c.stroke();c.restore()}};
  const disc=(r,f)=>{c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=f;c.fill();c.lineWidth=9;c.strokeStyle='#fff';c.stroke()};
  petal(16,330,495,90,'#1668d8');petal(16,330,440,58,'#19b36b',.196);disc(372,'#7b1fa2');petal(12,200,380,115,'#ff2f8a');petal(12,210,330,60,'#ffd21f');disc(250,'#e8641c');petal(8,90,268,120,'#d91420',.39);petal(8,90,225,70,'#ffd21f',.39);petal(8,70,205,66,'#19b36b');disc(108,'#1668d8');petal(8,0,100,40,'#fff6dd');disc(36,'#d91420');
  c.fillStyle='#fff';for(const[n,r,s]of[[48,353,8],[32,236,7],[24,122,6],[64,505,6]])for(let i=0;i<n;i++){c.beginPath();c.arc(Math.cos(i/n*6.283)*r,Math.sin(i/n*6.283)*r,s,0,7);c.fill()}
  /* powder grain */
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';for(let i=0;i<9000;i++){c.fillStyle=i%2?'rgba(255,255,255,.35)':'rgba(60,0,30,.18)';c.fillRect(rnd(0,w),rnd(0,h),3,3)}});
 const m=new T.MeshStandardMaterial({map:art,alphaTest:.5,roughness:.75,emissive:'#ffffff',emissiveMap:art,emissiveIntensity:.08});const d=put(g,new T.CircleGeometry(.6,64),m,0,.004,0);d.rotation.x=-Math.PI/2;d.castShadow=false;
 /* raised powder ridges */
 for(const[r,c]of[[.063,'#ffffff'],[.146,'#ffffff'],[.218,'#ffffff']])O(g,new T.MeshStandardMaterial({color:c,roughness:.8}),0,.004,0,r,.004,'y',40);
 /* clay diyas */
 const clay=P('#c4582a'),flames=[],mg=[P('#ff8c14'),P('#ffc414')];
 for(let i=0;i<8;i++){const a=i/8*6.283+.39,x=Math.cos(a)*.66,z=Math.sin(a)*.66,y=G(g,x,0,z);y.rotation.y=-a;L(y,clay,[[0,0],[.028,.003],[.055,.028],[.06,.038],[.052,.04],[.04,.022],[0,.018]],20);const sp=S(y,clay,.062,.034,0,.014,1.6,.6,1,8);for(let k=0;k<6;k++){const b=k/6*6.283;S(y,P('#f6c927'),Math.cos(b)*.055,.028,Math.sin(b)*.055,.004,1,1,1,4)}
  C(y,P('#f2b311'),0,.027,0,.042,.004);R(y,black,[.045,.033,0],[.06,.048,0],.004,5);
  const f=G(y,.062,.048,0);L(f,new T.MeshBasicMaterial({color:'#ff9a14'}),[[0,0],[.012,.012],[.01,.028],[0,.055]],10);L(f,new T.MeshBasicMaterial({color:'#fff3a0'}),[[0,.004],[.006,.012],[0,.032]],8,0,0,.008);flames.push(f)
  const a2=a+.39;for(let k=0;k<3;k++){const q=put(g,new T.IcosahedronGeometry(.022-k*.003,0),mg[(i+k)%2],Math.cos(a2+(k-1)*.07)*.66,.016,Math.sin(a2+(k-1)*.07)*.66);q.scale.y=.6}}
 return{group:g,update(t){flames.forEach((f,i)=>{const s=1+Math.sin(t*9+i*2.1)*.15+Math.sin(t*17+i)*.08;f.scale.set(1,s,1);f.rotation.z=Math.sin(t*6+i)*.12})},night(n){m.emissiveIntensity=n?.3:.08}}});

}
/* d_street.js */
{
const {asset,mat,put,rnd,tex,T}=K;
const {TM,P,B,C,L,O,S,R,W,G,X,label,wrap,txt,worn,wood,ease}=K.dk;
const steel=mat.metal('#c9ced6'),iron=P('#2b2a33'),black=mat.matte('#1c1b20');

function dustbin(name,col,dark,line1,line2){asset(name,'Street',()=>{const g=new T.Group(),body=TM(worn(col,[dark,'#ffffff','#3a3a30'],90,25)),rim=P(dark),e=ease();
 /* tapered rounded body built from a squarish lathe */
 const sq=(p,m,pts,y0=0)=>{const o=L(p,m,pts,4,0,y0,0);o.geometry.rotateY(Math.PI/4);return o};
 const taper=(wb,wt,h,y)=>{const geo=new K.RoundedBoxGeometry(1,h,1,3,.09),a=geo.attributes.position;for(let i=0;i<a.count;i++){const k=(a.getY(i)/h+.5),s=wb+(wt-wb)*k;a.setXYZ(i,a.getX(i)*s,a.getY(i),a.getZ(i)*s*1.08)}geo.computeVertexNormals();return put(g,geo,body,0,y,0)};
 taper(.43,.54,.8,.5);
 /* open mouth: rim is a frame, rubbish visible inside */
 for(const s of[-1,1]){B(g,rim,0,.91,s*.295,.6,.06,.055,.022);B(g,rim,s*.275,.91,0,.055,.06,.6,.022)}B(g,rim,0,.84,0,.57,.02,.61,.008,1);B(g,black,0,.9,0,.5,.008,.54,.003,1);
 [['#f2f0ea',-.1,.05,.085],['#26262e',.1,-.08,.1],[line2==='WET WASTE'?'#8bb830':'#d8b06a',.08,.12,.07],['#e8417a',-.12,-.13,.06],[line2==='WET WASTE'?'#f2cf2e':'#2f8fe0',.01,.02,.055]].forEach(([c,x,z,r])=>S(g,P(c),x,.91,z,r,1,.6,1,9));
 for(const x of[-.19,.19])B(g,body,x,.4,.262,.045,.46,.03,.014,1).rotation.x=.07;
 for(const s of[-1,1]){const w=G(g,s*.23,.11,-.2);const t=C(w,black,0,0,0,.11,.075,.11,24);t.rotation.z=Math.PI/2;O(w,black,s*.038,0,0,.09,.016,'x',24);const h=C(w,P('#c9ced6'),s*.045,0,0,.045,.012,.035);h.rotation.z=Math.PI/2;S(w,iron,s*.055,0,0,.016)}
 R(g,iron,[-.2,.11,-.2],[.2,.11,-.2],.012);
 B(g,rim,0,.06,.16,.34,.12,.1,.025);
 const lid=G(g,0,.93,-.31);B(lid,body,0,.028,.315,.62,.055,.65,.024);B(lid,body,0,.062,.32,.5,.045,.52,.022);B(lid,rim,0,.088,.32,.3,.02,.3,.008,1);
 B(lid,rim,0,.012,.655,.22,.035,.05,.014);for(const x of[-.22,.22]){const h=C(g,rim,x,.93,-.335,.028,.09);h.rotation.z=Math.PI/2}
 R(g,rim,[-.25,.94,-.355],[.25,.94,-.355],.014);
 const lb=label(g,.3,.3,256,256,(c)=>{c.fillStyle='#fff';c.beginPath();c.roundRect(4,4,248,248,34);c.fill();c.strokeStyle=col;c.lineWidth=12;c.lineCap='round';c.lineJoin='round';
   for(let i=0;i<3;i++){c.save();c.translate(128,86);c.rotate(i*2.094);c.beginPath();c.moveTo(-34,-34);c.lineTo(20,-38);c.stroke();c.fillStyle=col;c.beginPath();c.moveTo(16,-58);c.lineTo(46,-36);c.lineTo(14,-18);c.fill();c.restore()}
   txt(c,line1,128,180,38,dark,null,230);txt(c,line2,128,220,30,dark,null,230)},0,.62,.292);lb.rotation.x=.074;
 S(g,black,0,.02,0,.01);
 return{group:g,update(){lid.rotation.x=-1.9*e.step()},actions:{'Open':e.set}}})}
dustbin('Green dustbin','#1f9b45','#0f6b2c','తడి చెత్త','WET WASTE');
dustbin('Blue dustbin','#1877d9','#0c4f9c','పొడి చెత్త','DRY WASTE');

asset('Garbage heap','Street',()=>{const g=new T.Group();
 const lumpy=(m,x,y,z,r,sy,n=2,j=.22)=>{const geo=new T.IcosahedronGeometry(r,n),a=geo.attributes.position,h={};for(let i=0;i<a.count;i++){const k=[a.getX(i),a.getY(i),a.getZ(i)].map(v=>v.toFixed(3)).join();const s=h[k]||(h[k]=1+rnd(-j,j));a.setXYZ(i,a.getX(i)*s,a.getY(i)*s*sy,a.getZ(i)*s)}geo.computeVertexNormals();return put(g,geo,m,x,y,z)};
 const dirt=TM(worn('#6f5740',['#3d2f22','#9a7c58','#c2a06c','#4d5a2c'],900),{roughness:.8,clearcoat:.1});
 lumpy(dirt,0,0,0,.62,.45,3,.14);lumpy(dirt,.45,0,.15,.3,.5);lumpy(dirt,-.48,0,.1,.28,.5);
 const bags=[['#26262e',-.26,.27,.1,.21],['#f2f0ea',.18,.33,.12,.17],['#2f8fe0',.4,.2,.3,.13],['#e8417a',-.05,.36,-.2,.14],['#26262e',.12,.26,-.36,.2],['#f6c927',-.5,.19,.26,.11]];
 for(const[c,x,y,z,r]of bags){const m=new T.MeshPhysicalMaterial({color:c,roughness:.22,clearcoat:1,flatShading:true});lumpy(m,x,y,z,r,.8,2,.16);const k=lumpy(m,x+.02,y+r*.8,z,r*.2,1.4,1,.3);for(const s of[-1,1]){const e=put(g,new T.ConeGeometry(r*.14,r*.45,5),m,x+.02+s*r*.14,y+r,z);e.rotation.z=-s*.7}}
 const bot=(x,y,z,c,rz,ry)=>{const b=G(g,x,y,z);b.rotation.set(0,ry,rz);const m=new T.MeshPhysicalMaterial({color:c,roughness:.08,transparent:true,opacity:.72,clearcoat:1});L(b,m,[[0,-.11],[.036,-.105],[.042,-.09],[.038,-.02],[.042,0],[.042,.05],[.015,.1],[.015,.12],[0,.12]],14);C(b,P('#d91420'),0,.128,0,.018,.018);C(b,P('#fff'),0,.01,0,.043,.045,.043,14)};
 bot(.34,.34,.34,'#8fd0ff',1.35,.4);bot(-.36,.2,.44,'#7fe09a',1.6,2.1);bot(-.1,.4,.28,'#bfe8ff',1.1,-1);
 /* cardboard, cans, peels, papers, leaves */
 const card=TM(worn('#c59a63',['#8a653a','#e3c193'],300),{roughness:.7,clearcoat:0});
 const c1=B(g,card,.55,.17,-.08,.3,.025,.24,.008,1);c1.rotation.set(.3,.4,.6);const c2=B(g,card,-.12,.38,.04,.22,.1,.16,.012);c2.rotation.set(.2,.7,-.15);B(c2,P('#d8b684'),0,.055,0,.03,.008,.165,.003,1);
 for(const[x,y,z,c]of[[.1,.12,.56,'#d91420'],[-.56,.14,-.12,'#e8641c'],[.62,.06,.3,'#2f7fd6']]){const n=G(g,x,y,z);n.rotation.set(rnd(-.5,.5),rnd(0,3),1.4);C(n,P(c),0,0,0,.033,.1);for(const s of[-.052,.052])O(n,steel,0,s,0,.028,.005,'y',14);C(n,steel,0,.052,0,.028,.004)}
 for(const[x,y,z]of[[-.28,.13,.56],[.5,.1,.42]])for(let i=0;i<4;i++){const a=i*1.57+x;W(g,P('#f2cf2e'),[[x,y+.03,z],[x+Math.cos(a)*.05,y+.035,z+Math.sin(a)*.05],[x+Math.cos(a)*.1,y-.035,z+Math.sin(a)*.1]],.012,8,5)}
 for(let i=0;i<22;i++){const a=rnd(0,6.28),r=rnd(.62,.85),p=put(g,new T.CircleGeometry(rnd(.025,.05),i%2?5:4),new T.MeshStandardMaterial({color:['#f4f1e6','#6e8b2e','#b5762b','#e86a7a','#f4f1e6','#9bb23c'][i%6],side:T.DoubleSide,roughness:.6}),Math.cos(a)*r,.006+rnd(0,.01),Math.sin(a)*r*.85);p.rotation.set(-1.57+rnd(-.2,.2),0,rnd(0,6));p.scale.x=rnd(.5,1)}
 /* flies */
 const flies=[];for(let i=0;i<5;i++){const f=G(g);S(f,black,0,0,0,.008,1,1,1.5,6);for(const s of[-1,1])S(f,mat.glass(),s*.008,.005,0,.008,1,.2,.6,6);flies.push(f)}
 const up=t=>flies.forEach((f,i)=>{const a=t*(1.3+i*.3)+i*2;f.position.set(Math.cos(a)*(.25+i*.06),.62+Math.sin(a*2.3)*.07,Math.sin(a*1.4)*.3)});up(0);
 return{group:g,update:up}});

asset('Park bench','Street',()=>{const g=new T.Group(),w=TM(wood('#d18f45','#8a4a1c'),{roughness:.28,clearcoat:1}),cast=P('#1f5c3a'),brass=mat.metal('#e0b860');
 const slat=(y,z,rx)=>{const s=B(g,w,0,y,z,1.6,.035,.095,.015);s.rotation.x=rx;for(const x of[-.72,.72]){const b=S(g,brass,x,y+Math.cos(rx)*.02,z+Math.sin(rx)*.02,.012,1,.6,1,8);b.rotation.x=rx}};
 for(let i=0;i<4;i++)slat(.45,-.16+i*.115,0);
 for(let i=0;i<3;i++){const y=.6+i*.12,z=-.24-i*.03;const s=B(g,w,0,y,z,1.6,.095,.032,.015);s.rotation.x=-.24;for(const x of[-.72,.72])S(g,brass,x,y,z+.02,.012,1,1,.6,8)}
 for(const x of[-.72,.72]){W(g,cast,[[x,0,.24],[x,.14,.19],[x,.3,.215],[x,.42,.22]],.03,14);W(g,cast,[[x,0,-.3],[x,.2,-.21],[x,.42,-.21],[x,.62,-.28],[x,.88,-.34]],.03,24);
  R(g,cast,[x,.415,-.22],[x,.415,.22],.028);W(g,cast,[[x,.42,.19],[x,.56,.24],[x,.65,.19],[x,.66,0],[x,.63,-.26]],.026,22);
  O(g,cast,x,.22,0,.085,.014,'x',24);O(g,cast,x,.22,0,.035,.01,'x',16);for(const z of[-.21,.19])R(g,cast,[x,.22,Math.sign(z)*.085],[x,.22,z],.012);
  R(g,cast,[x,.305,0],[x,.41,0],.012);S(g,brass,x,.66,.04,.033,1,.6,1.4);for(const z of[.24,-.3])B(g,cast,x,.012,z,.08,.024,.1,.01)}
 R(g,cast,[-.72,.22,0],[.72,.22,0],.016);
 return{group:g}});

asset('Red post box','Street',()=>{const g=new T.Group(),red=TM(worn('#d9141c',['#a30b12','#ff5a52','#7a0b10'],220,40),{roughness:.25,clearcoat:1}),blk=P('#191820'),gold=mat.metal('#f0c554'),e=ease();
 L(g,blk,[[0,0],[.28,0],[.29,.03],[.25,.07],[.25,.16],[.23,.19],[0,.19]]);
 L(g,red,[[.215,.18],[.215,1.12],[.235,1.14],[.215,1.17],[.215,1.24],[0,1.24]],40);
 for(const y of[.24,.82,1.14])O(g,y===.82?gold:red,0,y,0,.218,.012,'y',40);
 L(g,red,[[.29,1.22],[.295,1.25],[.26,1.29],[.21,1.34],[.11,1.385],[.045,1.4],[.03,1.43],[.05,1.46],[.03,1.49],[0,1.5]],40);O(g,gold,0,1.245,0,.29,.009,'y',40);S(g,gold,0,1.5,0,.022);
 /* posting slot with hood */
 B(g,red,0,1.02,.205,.24,.1,.05,.02);B(g,blk,0,1.015,.232,.18,.028,.012,.006);B(g,gold,0,1.055,.235,.2,.022,.04,.009);
 wrap(g,.218,.1,1.5,384,96,c=>{c.fillStyle='#f6c927';c.fillRect(0,0,384,96);c.strokeStyle='#8a0b10';c.lineWidth=8;c.strokeRect(4,4,376,88);txt(c,'తపాలా  POST',192,50,46,'#8a0b10',null,350)},0,.91,0);
 /* door with letters behind */
 B(g,blk,0,.52,.19,.24,.42,.05,.02);
 for(let i=0;i<3;i++){const l=B(g,P(['#fff6dd','#9fd0ff','#ffd0c0'][i]),-.03+i*.03,.4+i*.035,.217,.13,.085,.006,.003,1);l.rotation.z=rnd(-.3,.3);B(l,P('#d9141c'),.04,.02,.005,.025,.025,.003,.001,1)}
 const door=G(g,-.125,.52,.232);B(door,red,.125,0,0,.25,.43,.028,.012);B(door,red,.125,0,.016,.2,.37,.012,.005);S(door,gold,.215,0,.03,.018);B(door,blk,.215,-.04,.026,.01,.028,.004,.002,1);
 for(const y of[-.14,.14])C(door,gold,0,y,.008,.012,.07);
 label(door,.17,.12,256,180,c=>{c.fillStyle='#fff6dd';c.beginPath();c.roundRect(0,0,256,180,16);c.fill();txt(c,'ఉత్తరాల పెట్టె',128,40,32,'#8a0b10',null,240);txt(c,'CLEARANCE',128,92,28,'#222');txt(c,'10 AM · 4 PM',128,138,30,'#222')},.125,.06,.024);
 return{group:g,update(){door.rotation.y=-2*e.step()},actions:{'Open':e.set}}});

asset('Fire extinguisher','Street',()=>{const g=new T.Group(),red=P('#e01219'),blk=P('#1a1a20'),brass=mat.metal('#d9b35a'),e=ease();
 L(g,red,[[0,.012],[.075,.012],[.09,.03],[.09,.4],[.082,.445],[.05,.475],[.028,.485],[0,.485]],36);O(g,blk,0,.018,0,.082,.013,'y',32);O(g,red,0,.4,0,.09,.004,'y',32);
 C(g,brass,0,.5,0,.03,.035);C(g,brass,0,.53,0,.022,.035,.022,8);
 B(g,blk,0,.555,0,.055,.028,.045,.01);
 W(g,blk,[[-.01,.565,0],[.05,.572,0],[.12,.563,0]],.011,12);const lever=G(g,0,.578,0);W(lever,red,[[0,0,0],[.05,.012,0],[.12,.02,0]],.01,12);
 const gauge=C(g,steel,0,.528,.033,.022,.016);gauge.rotation.x=Math.PI/2;label(g,.034,.034,64,64,c=>{c.fillStyle='#fff';c.beginPath();c.arc(32,32,31,0,7);c.fill();c.strokeStyle='#22a04a';c.lineWidth=9;c.beginPath();c.arc(32,32,22,-2.4,-.7);c.stroke();c.strokeStyle='#111';c.lineWidth=4;c.beginPath();c.moveTo(32,34);c.lineTo(38,12);c.stroke()},0,.528,.043,{alpha:1});
 const pin=G(g,-.02,.566,.028);R(pin,steel,[0,0,0],[0,0,-.05],.004);O(pin,P('#f6c927'),0,-.014,.006,.016,.004,'z',18);
 W(g,blk,[[-.025,.53,0],[-.085,.55,0],[-.125,.47,.02],[-.12,.3,.05],[-.093,.2,.055]],.013,30);R(g,blk,[-.095,.21,.055],[-.075,.1,.075],.014,12,.026);O(g,blk,0,.24,0,.098,.007,'y',32);
 wrap(g,.0912,.22,2.5,384,320,c=>{c.fillStyle='#fff8e8';c.fillRect(0,0,384,320);c.fillStyle='#d91420';c.fillRect(0,0,384,70);txt(c,'FIRE EXTINGUISHER',192,36,32,'#fff',null,360);txt(c,'అగ్నిమాపక యంత్రం',192,100,32,'#8a0b10',null,360);txt(c,'ABC 4 KG',192,148,44,'#111');
  for(let i=0;i<3;i++){const x=66+i*126;c.fillStyle=['#2f7fd6','#e8641c','#2f8f3a'][i];c.beginPath();c.roundRect(x-46,185,92,92,14);c.fill();txt(c,'ABC'[i],x,232,54,'#fff')}txt(c,'1 PIN · 2 AIM · 3 PRESS',192,300,24,'#111',null,360)},0,.24,0);
 return{group:g,update(){const v=e.step();pin.position.z=.028+Math.min(1,v*2)*.07;pin.position.y=.566-Math.max(0,v*2-1)*.06;lever.rotation.z=-.1*Math.max(0,v*2-1)},actions:{'Pull pin':e.set}}});

asset('Hand water pump','Street',()=>{const g=new T.Group(),paint=TM(worn('#2a8f9e',['#12606c','#8fe0e0','#8a4b22','#5a2f14'],420,30),{metalness:.45,roughness:.3}),dk=P('#1c5660'),e=ease();
 /* concrete platform with drain */
 const con=TM(worn('#a9a49a',['#7d776c','#c9c4b8','#55704a'],800),{roughness:.8,clearcoat:.15});
 B(g,con,0,.04,.1,1.1,.08,1,.02);for(const[x,z,w,d]of[[0,-.37,1.1,.07],[-.515,.1,.07,.9],[.515,.1,.07,.9],[-.34,.565,.42,.07],[.34,.565,.42,.07]])B(g,con,x,.1,z,w,.06,d,.015);
 const water=new T.MeshPhysicalMaterial({color:'#7fc6e8',roughness:.02,transparent:true,opacity:.55,clearcoat:1});
 const pud=C(g,water,.02,.082,.34,.19,.004);pud.scale.z=.75;
 /* pedestal + column */
 C(g,dk,0,.1,-.12,.14,.04);for(let i=0;i<6;i++){const a=i*1.047;C(g,steel,Math.cos(a)*.11,.128,-.12+Math.sin(a)*.11,.014,.02,.014,6)}
 C(g,paint,0,.43,-.12,.075,.66);for(const y of[.16,.76]){C(g,dk,0,y,-.12,.105,.035);for(let i=0;i<4;i++){const a=i*1.57+.78;C(g,steel,Math.cos(a)*.09,y+.025,-.12+Math.sin(a)*.09,.011,.016,.011,6)}}
 /* water chamber + spout */
 L(g,paint,[[0,.78],[.085,.78],[.105,.82],[.105,1.02],[.125,1.03],[.125,1.06],[0,1.06]],28,0,0,-.12);
 W(g,paint,[[0,.9,-.04],[0,.905,.14],[0,.885,.25],[0,.8,.29]],.036,22,12);O(g,dk,0,.8,.29,.038,.011);O(g,black,0,.797,.29,.022,.006);
 /* head bracket and handle */
 for(const x of[-.05,.05])X(g,dk,[[-.09,0],[.11,0],[.075,.17],[.01,.23],[-.06,.17]],.018,.006,x,1.06,-.12).rotation.y=-Math.PI/2;
 R(g,steel,[0,.9,-.12],[0,1.12,-.12],.014);
 const piv=[0,1.22,-.14];R(g,steel,[-.085,piv[1],piv[2]],[.085,piv[1],piv[2]],.018);for(const x of[-.085,.085])S(g,steel,x,piv[1],piv[2],.026,.6,1,1);
 const h=G(g,...piv);B(h,dk,0,0,0,.05,.075,.17,.018);W(h,paint,[[0,0,-.02],[0,.03,-.25],[0,.05,-.55],[0,.05,-.72]],.028,24,10);R(h,black,[0,.05,-.62],[0,.05,-.78],.036,14);S(h,black,0,.05,-.78,.036);R(h,steel,[0,0,.06],[0,-.1,.02],.014);
 /* stream */
 const flow=G(g,0,.795,.29),jet=W(flow,water,[[0,0,0],[0,-.15,.035],[0,-.4,.055],[0,-.71,.065]],.018,16,8),drops=[];for(let i=0;i<10;i++)drops.push(S(flow,water,0,0,0,.012,1,1.4,1,6));
 label(g,.085,.05,128,76,c=>{c.fillStyle='#f6c927';c.fillRect(0,0,128,76);txt(c,'మంచి నీరు',64,26,22,'#5a1208',null,120);txt(c,'No. 27',64,56,22,'#111')},0,.95,-.012);
 flow.visible=false;
 return{group:g,update(t){const v=e.step(),s=Math.sin(t*4.5);h.rotation.x=.12+v*s*.33;flow.visible=v>.5;jet.scale.x=1+Math.sin(t*23)*.15;drops.forEach((d,i)=>{const k=(t*1.7+i/10)%1;d.position.set(Math.sin(i*9)*.07*k,-.71+Math.sin(k*3.14)*.09,.065+Math.cos(i*5)*.08*k);d.visible=k>.05})},actions:{'Pump':e.set}}});

asset('Water drum','Street',()=>{const g=new T.Group(),blue=TM(worn('#1565d8',['#0b3f95','#5aa4ff','#08306e'],180,50),{roughness:.22,clearcoat:1}),dk=P('#0d479c'),e=ease();
 L(g,blue,[[0,0],[.25,0],[.29,.04],[.3,.09],[.3,.27],[.318,.29],[.318,.31],[.3,.33],[.305,.46],[.3,.6],[.318,.62],[.318,.64],[.3,.66],[.3,.81],[.28,.87],[.235,.9],[.235,.93],[.2,.93],[.2,.9]],44);
 O(g,dk,0,.915,0,.235,.017,'y',40);
 const water=new T.MeshPhysicalMaterial({color:'#3f9fd0',roughness:.02,clearcoat:1,metalness:.1});C(g,water,0,.84,0,.245,.006,.245,36);
 const lid=G(g,0,.935,-.235);L(lid,P('#1b1d28'),[[.245,-.01],[.248,.03],[.21,.045],[.19,.035],[0,.05]],36,0,0,.235);O(lid,P('#1b1d28'),0,.035,.235,.245,.012);B(lid,P('#2c2f3d'),0,.062,.235,.22,.028,.05,.012);for(const a of[0,1,2,3])B(lid,P('#2c2f3d'),Math.cos(a*1.57+.78)*.13,.05,.235+Math.sin(a*1.57+.78)*.13,.05,.012,.05,.005,1);
 const tap=G(g,0,.17,.3);for(const[m,a,b,r]of[[steel,[0,0,-.01],[0,0,.07],.022],[steel,[0,0,.055],[0,-.055,.07],.017],[steel,[0,0,.04],[0,.045,.04],.009]])R(tap,m,a,b,r);O(tap,steel,0,0,0,.028,.008,'z',16);B(tap,P('#e01219'),0,.05,.04,.075,.016,.018,.007);
 wrap(g,.3075,.15,1.3,384,190,c=>{c.fillStyle='#fff';c.beginPath();c.roundRect(0,0,384,190,26);c.fill();c.fillStyle='#1565d8';c.beginPath();c.moveTo(64,30);c.quadraticCurveTo(112,100,64,118);c.quadraticCurveTo(16,100,64,30);c.fill();txt(c,'తాగే నీరు',236,66,50,'#0b3f95',null,250);txt(c,'200 LITRE',236,134,38,'#d91420');},0,.47,0);
 return{group:g,update(){const v=e.step();lid.rotation.x=-2.1*v},actions:{'Open lid':e.set}}});

asset('Milk can','Street',()=>{const g=new T.Group(),al=new T.MeshPhysicalMaterial({map:worn('#e4e8ee',['#aeb6c2','#ffffff','#8d96a5'],200,120),metalness:.85,roughness:.22,clearcoat:.5,side:T.DoubleSide}),e=ease();
 L(g,al,[[0,.012],[.15,.012],[.165,0],[.175,.015],[.168,.04],[.17,.34],[.165,.38],[.1,.46],[.085,.48],[.085,.53],[.11,.555],[.11,.567],[.095,.567],[.078,.53]],40);
 for(const y of[.06,.11,.33])O(g,al,0,y,0,.172,.008,'y',40);O(g,al,0,.566,0,.103,.007);
 for(const s of[-1,1]){W(g,al,[[s*.14,.39,0],[s*.215,.42,0],[s*.205,.51,0],[s*.095,.515,0]],.014,18);S(g,steel,s*.145,.39,0,.022,.6,1,1)}
 const milk=P('#fffdf4');C(g,milk,0,.515,0,.08,.006);
 const lid=G(g);lid.position.set(0,.56,0);L(lid,al,[[.07,-.03],[.082,0],[.115,.008],[.112,.03],[.075,.05],[.03,.06],[0,.062]],36);W(lid,al,[[-.04,.055,0],[-.03,.095,0],[.03,.095,0],[.04,.055,0]],.009,14);
 W(g,steel,[[.11,.55,0],[.15,.52,.03],[.175,.44,.02],[.15,.39,0]],.0035,18,5);
 wrap(g,.1715,.09,1.1,256,110,c=>{c.fillStyle='#d91420';c.beginPath();c.roundRect(0,0,256,110,18);c.fill();txt(c,'పాలు',128,40,46,'#fff');txt(c,'రాము డెయిరీ',128,86,30,'#ffe66b',null,240)},0,.22,0);
 return{group:g,update(){const v=e.step(),up=Math.min(1,v*1.6),side=Math.max(0,v*2-1);lid.position.set(side*.25,.56+up*.12-side*.02,0);lid.rotation.z=-side*.5},actions:{'Open lid':e.set}}});

asset('Water tank','Street',()=>{const g=new T.Group(),poly=TM(worn('#24242b',['#111116','#4a4a56','#6b5f50'],260,30),{roughness:.3,clearcoat:.9}),e=ease();
 /* steel angle stand */
 const st=P('#8a3b22');for(const x of[-.5,.5])for(const z of[-.5,.5]){B(g,st,x,.3,z,.07,.6,.07,.012,1);B(g,st,x,.012,z,.14,.024,.14,.008,1)}
 for(const s of[-.5,.5]){B(g,st,0,.6,s,1.1,.06,.06,.01,1);B(g,st,s,.6,0,.06,.06,1.1,.01,1);R(g,st,[-.5,.08,s],[.5,.55,s],.018,6);R(g,st,[s,.55,-.5],[s,.08,.5],.018,6)}
 for(const x of[-.24,0,.24])B(g,st,x,.62,0,.09,.04,1.05,.008,1);
 const tk=G(g,0,.64,0),prof=[[0,0],[.56,0],[.6,.05]];for(let i=0;i<6;i++){const y=.1+i*.15;prof.push([.6,y],[.625,y+.025],[.625,y+.065],[.6,y+.09])}prof.push([.6,1.02],[.57,1.08],[.42,1.17],[.24,1.21],[.22,1.21],[.22,1.25],[.18,1.25],[.18,1.2]);L(tk,poly,prof,48);
 for(let i=0;i<8;i++){const a=i*.785;W(tk,poly,[[Math.cos(a)*.58,1.08,Math.sin(a)*.58],[Math.cos(a)*.43,1.18,Math.sin(a)*.43],[Math.cos(a)*.26,1.22,Math.sin(a)*.26]],.025,8,6)}
 C(tk,new T.MeshPhysicalMaterial({color:'#4aa6d8',roughness:.02,clearcoat:1}),0,1.19,0,.18,.01);
 const lid=G(tk,0,1.26,-.22);L(lid,poly,[[.23,-.015],[.235,.02],[.2,.045],[0,.06]],36,0,0,.22);for(let i=0;i<20;i++){const a=i/20*6.283;B(lid,poly,Math.cos(a)*.232,.005,.22+Math.sin(a)*.232,.018,.035,.018,.005,1)}
 const pipe=P('#e9e6da');W(g,pipe,[[.5,.76,.34],[.68,.74,.42],[.72,.6,.44],[.72,.02,.44]],.032,24);O(g,steel,.72,.4,.44,.036,.012);B(g,P('#e01219'),.72,.4,.49,.1,.022,.024,.01);W(g,pipe,[[-.5,1.6,.25],[-.66,1.55,.32],[-.68,1.2,.33],[-.68,.02,.33]],.022,28);
 wrap(tk,.628,.3,1.25,512,200,c=>{c.fillStyle='#fff';c.beginPath();c.roundRect(0,0,512,200,30);c.fill();c.fillStyle='#1877d9';c.fillRect(0,140,512,30);txt(c,'జలధార',256,62,84,'#1877d9');txt(c,'TRIPLE LAYER · 1000 L',256,118,34,'#111',null,480)},0,.54,0);
 return{group:g,update(){lid.rotation.x=-1.9*e.step()},actions:{'Open lid':e.set}}});

/* ---- signs ---- */
asset('Road hoarding','Street',()=>{const g=new T.Group(),frame=P('#5b6472'),e=ease();
 for(const x of[-1.3,1.3]){C(g,frame,x,1.3,-.1,.075,2.6);B(g,mat.matte('#9a958c'),x,.06,-.1,.34,.12,.34,.03);for(const y of[.35,.55])O(g,P('#f6c927'),x,y,-.1,.078,.018)}
 R(g,frame,[-1.3,.5,-.1],[1.3,1.5,-.1],.025,6);R(g,frame,[1.3,.5,-.1],[-1.3,1.5,-.1],.025,6);R(g,frame,[-1.3,1.52,-.1],[1.3,1.52,-.1],.035,8);
 B(g,frame,0,2.55,-.06,3.5,1.9,.08,.03);B(g,steel,0,2.55,-.005,3.56,1.96,.05,.02);
 const face=label(g,3.36,1.76,1344,704,(c,w,h)=>{const gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#ff8a1e');gr.addColorStop(.55,'#e8264a');gr.addColorStop(1,'#7b1fa2');c.fillStyle=gr;c.fillRect(0,0,w,h);
  c.globalAlpha=.16;c.fillStyle='#fff';for(let i=0;i<20;i++){c.beginPath();c.moveTo(1040,420);c.arc(1040,420,900,i*.314,i*.314+.15);c.fill()}c.globalAlpha=1;
  txt(c,'హైదరాబాద్ స్పెషల్',470,110,88,'#fff','#5a0b2a',820);txt(c,'బిర్యానీ',470,310,230,'#ffe23a','#5a0b2a',840);txt(c,'ఫ్యామిలీ ప్యాక్  ₹399',470,500,80,'#fff','#5a0b2a',800);
  c.fillStyle='#fff6dd';c.beginPath();c.roundRect(60,580,820,90,45);c.fill();txt(c,'మీ దగ్గరలోనే · ఫోన్ చేయండి',470,627,50,'#8a0b10',null,780);
  /* drawn biryani handi */
  c.save();c.translate(1100,400);c.fillStyle='#fff6dd';c.beginPath();c.arc(0,0,215,0,7);c.fill();c.fillStyle='#b7652c';c.beginPath();c.moveTo(-165,-15);c.bezierCurveTo(-150,200,150,200,165,-15);c.fill();
  c.fillStyle='#f6c04a';c.beginPath();c.ellipse(0,-20,160,62,0,Math.PI,0);c.ellipse(0,-20,160,40,0,0,Math.PI);c.fill();for(let i=0;i<170;i++){c.strokeStyle=['#fff1b8','#e8641c','#ffffff','#f6a01c'][i%4];c.lineWidth=5;const a=rnd(0,6.28),r=Math.sqrt(rnd(0,1)),x=Math.cos(a)*r*138,y=-35+Math.sin(a)*r*38;c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd(-12,12),y+rnd(-5,5));c.stroke()}
  for(const[x,y]of[[-60,-55],[40,-65],[75,-30]]){c.fillStyle='#8a3b14';c.beginPath();c.ellipse(x,y,36,24,x*.01,0,7);c.fill()}for(const[x,y]of[[-100,-30],[0,-40],[110,-45]]){c.fillStyle='#2f8f3a';c.beginPath();c.ellipse(x,y,18,9,y,0,7);c.fill()}
  c.strokeStyle='#7a3d15';c.lineWidth=20;c.beginPath();c.ellipse(0,-15,168,48,0,0,Math.PI);c.stroke();c.strokeStyle='#fff';c.lineWidth=9;for(const x of[-60,0,60]){c.beginPath();c.moveTo(x,-100);c.bezierCurveTo(x-30,-130,x+30,-150,x,-185);c.stroke()}c.restore()},0,2.55,.025);
 face.material.emissive.set('#ffffff');face.material.emissiveMap=face.material.map;face.material.emissiveIntensity=0;face.material.clearcoat=.15;
 const bulbs=[];for(const x of[-1.1,0,1.1]){W(g,frame,[[x,3.48,0],[x,3.68,.12],[x,3.66,.36]],.018,12);const s=C(g,iron,x,3.64,.38,.085,.09,.035);s.rotation.x=-.5;bulbs.push(S(g,new T.MeshStandardMaterial({color:'#fff6d8',emissive:'#ffe29a',emissiveIntensity:.1}),x,3.6,.4,.045,1,.6,1))}
 for(const x of[-1.7,1.7])for(const y of[1.66,2.55,3.44])S(g,steel,x,y,.025,.022,1,1,.5,8);
 return{group:g,night(n){face.material.emissiveIntensity=n?.75:0;bulbs.forEach(b=>b.material.emissiveIntensity=n?2:.1)}}});

asset('Festival banner','Street',()=>{const g=new T.Group(),bam=TM(worn('#d6a84a',['#9a6f22','#f0cf7c','#6b4a14'],300,60),{roughness:.35});
 for(const x of[-1.6,1.6]){C(g,bam,x,1.45,0,.045,2.9,.038,12);for(let i=1;i<6;i++)O(g,bam,x,i*.48,0,.045,.009,'y',14);C(g,mat.matte('#8d6a4a'),x,.06,0,.14,.12,.09,12);
  for(const y of[2.6,1.85])O(g,P('#e8e0cc'),x,y,0,.05,.008,'y',12);
  /* mango + banana leaves */
  for(const s of[-1,1]){const l=X(g,P('#3d9b2f'),[[0,0],[.09,.18],[.11,.45],[.02,.72],[-.05,.45],[-.05,.2]],.006,.004,x+s*.05,2.62,-.03);l.rotation.z=-s*.75;R(l,P('#9bd04a'),[0,0,.012],[.02,.64,.012],.004,5)}}
 const cg=new T.PlaneGeometry(3,.72,36,6),base=cg.attributes.position.array.slice();
 const cloth=put(g,cg,TM(tex(1280,308,(c,w,h)=>{c.fillStyle='#ffcf1f';c.fillRect(0,0,w,h);c.fillStyle='#d91450';c.fillRect(0,0,w,44);c.fillRect(0,h-44,w,44);c.fillStyle='#fff';for(let x=20;x<w;x+=46){for(const y of[22,h-22]){c.beginPath();c.arc(x,y,9,0,7);c.fill()}}
  txt(c,'సంక్రాంతి శుభాకాంక్షలు',640,128,104,'#c2102c','#fff',1000);txt(c,'మా వీధి ప్రజలందరికీ',640,222,54,'#146b2c',null,900);
  for(const x of[80,1200])for(let r=62,i=0;r>8;r-=18,i++){c.fillStyle=['#e8641c','#d91450','#2f7fd6','#fff'][i];for(let a=0;a<8;a++){c.beginPath();c.ellipse(x+Math.cos(a*.785)*r*.6,154+Math.sin(a*.785)*r*.6,r*.42,r*.22,a*.785,0,7);c.fill()}}}),{roughness:.45,clearcoat:.35}),0,2.22,0);
 for(const s of[-1,1])for(const y of[2.58,1.86])R(g,P('#f4f1e6'),[s*1.5,y,0],[s*1.6,y,0],.006,5);
 /* marigold strings with mango leaves */
 const mg=[P('#ff8c14'),P('#ffc414')],fl=new T.IcosahedronGeometry(.038,1),leaf=new T.ConeGeometry(.032,.14,4),lm=P('#2f8f3a');
 {const a=fl.attributes.position;for(let i=0;i<a.count;i++){const k=1+.22*Math.sin(a.getX(i)*400)*Math.cos(a.getZ(i)*380);a.setXYZ(i,a.getX(i)*k,a.getY(i)*k*.8,a.getZ(i)*k)}fl.computeVertexNormals()}
 const string=(y,sag,n)=>{for(let i=0;i<=n;i++){const k=i/n,x=-1.57+k*3.14,yy=y-Math.sin(k*Math.PI*3)**2*sag;put(g,fl,mg[(i/3|0)%2],x,yy,.05);if(i%3===1){const l=put(g,leaf,lm,x,yy-.09,.05);l.rotation.x=Math.PI;l.scale.z=.25}}};string(2.76,.13,48);
 for(const x of[-1.6,1.6])for(let i=0;i<9;i++)put(g,fl,mg[i%2],x,2.68-i*.065,.085);
 const wave=t=>{const a=cg.attributes.position;for(let i=0;i<a.count;i++){const x=base[i*3],k=1-(x/1.5)**2;a.setZ(i,Math.sin(x*3.2-t*2.6+base[i*3+1])*.07*k)}a.needsUpdate=true;cg.computeVertexNormals()};wave(0);cloth.material.side=T.DoubleSide;
 return{group:g,update:wave}});

}
/* d_tools.js */
{
const {asset,mat,put,rnd,tex,T}=K;
const {TM,P,B,C,L,O,S,R,W,G,X,V,label,wrap,txt,worn,wood,ease}=K.dk;
const steel=mat.metal('#c9ced6'),dsteel=mat.metal('#6f7480'),black=mat.matte('#1c1b20'),rubber=P('#23222a'),brass=mat.metal('#e0b050');
const nail=(p,x,y,z,axis='z')=>{const o=C(p,dsteel,x,y,z,.008,.006,.008,8);if(axis==='z')o.rotation.x=Math.PI/2;return o};

asset('Wooden crate','Tools & material',()=>{const g=new T.Group(),a=TM(wood('#d89a52','#8a5426'),{roughness:.45,clearcoat:.5}),b=TM(wood('#b8763a','#6b3c16'),{roughness:.45,clearcoat:.5}),e=ease();
 const W_=.62,D=.46,H=.36;
 for(let i=0;i<4;i++)B(g,a,-.225+i*.15,.03,0,.14,.022,D-.02,.007,1);
 for(let i=0;i<3;i++){const y=.085+i*.115;for(const z of[-D/2,D/2]){B(g,a,0,y,z,W_,.095,.022,.008,1);for(const x of[-.27,.27])nail(g,x,y,z+Math.sign(z)*.034)}for(const x of[-W_/2,W_/2])B(g,a,x,y,0,.022,.095,D-.025,.008,1)}
 for(const x of[-.27,.27])for(const z of[-D/2,D/2]){B(g,b,x,H/2+.012,z+Math.sign(z)*.016,.06,H,.022,.008,1);for(const y of[.04,.16,.33])nail(g,x,y,z+Math.sign(z)*.03)}
 for(const z of[-D/2,D/2]){const s=B(g,b,0,.19,z+Math.sign(z)*.014,.55,.045,.014,.005,1);s.rotation.z=Math.sign(z)*.5}
 label(g,.24,.09,256,96,c=>{c.globalAlpha=.85;c.strokeStyle='#4a1c08';c.lineWidth=6;c.strokeRect(5,5,246,86);txt(c,'మామిడి పండ్లు',128,36,32,'#4a1c08',null,230);txt(c,'↑ FRAGILE ↑',128,72,22,'#4a1c08')},0,.2,D/2+.032,{alpha:1});
 /* straw and mangoes */
 const straw=P('#e8c25a');for(let i=0;i<45;i++){const x=rnd(-.26,.26),z=rnd(-.19,.19),an=rnd(0,3.14),y=rnd(.2,.25);R(g,straw,[x,y,z],[x+Math.cos(an)*.07,y+rnd(-.02,.02),z+Math.sin(an)*.07],.004,4)}
 B(g,straw,0,.12,0,.58,.18,.42,.04,1);
 const mango=['#ffb31a','#f7931e','#d9d22a','#ff7a2a'];for(let i=0;i<12;i++){const x=-.2+(i%4)*.135+rnd(-.015,.015),z=-.13+(i/4|0)*.13,m=S(g,P(mango[i%4]),x,.25+rnd(0,.02),z,.058,1.15,.95,.92,14);m.rotation.set(0,rnd(0,3),rnd(-.4,.4));R(g,black,[x,.29,z],[x+.008,.325,z],.004,5);if(i%3===0){const l=S(g,P('#3d9b2f'),x+.025,.315,z,.022,1.5,.15,.8,8);l.rotation.z=.4}}
 const lid=G(g,0,H+.025,-D/2);for(let i=0;i<3;i++)B(lid,a,0,.012,.07+i*.15,W_+.02,.022,.13,.008,1);for(const x of[-.24,.24]){B(lid,b,x,.03,.23,.055,.018,D,.007,1);for(const z of[.07,.22,.37])nail(lid,x,.042,z,'y')}
 return{group:g,update(){lid.rotation.x=-1.95*e.step()},actions:{'Open':e.set}}});

asset('Gunny sack stack','Tools & material',()=>{const g=new T.Group();
 const jute=tex(256,256,(c,w,h)=>{c.fillStyle='#c29455';c.fillRect(0,0,w,h);for(let i=0;i<256;i+=6){c.fillStyle=i%12?'#a87a3c':'#dcb477';c.globalAlpha=.55;c.fillRect(i,0,2.5,h);c.fillRect(0,i,w,2.5)}c.globalAlpha=.3;for(let i=0;i<500;i++){c.fillStyle=i%2?'#6e4a1e':'#f0d29a';c.fillRect(rnd(0,w),rnd(0,h),rnd(2,7),1.5)}c.globalAlpha=1},[3,2]);
 const m=new T.MeshStandardMaterial({map:jute,roughness:.7,envMapIntensity:.8}),twine=P('#7a4a22');
 /* pillowy sack: squashed superellipsoid with pinched ends and creases */
 const sack=(x,y,z,ry,w,h,d,name)=>{const s=G(g,x,y,z);s.rotation.y=ry;const geo=new T.SphereGeometry(1,28,18),a=geo.attributes.position;
  const sg=(v,p)=>Math.sign(v)*Math.abs(v)**p;for(let i=0;i<a.count;i++){const X_=a.getX(i),Y=a.getY(i),Z=a.getZ(i),pinch=1-.5*Math.max(0,Math.abs(X_)-.72)/.28,cr=1+.025*Math.sin(X_*11+Z*5)*Math.sin(Y*9+X_*4);a.setXYZ(i,sg(X_,.55)*w/2*cr,sg(Y,.7)*h/2*pinch*cr,sg(Z,.55)*d/2*(.55+.45*pinch)*cr)}geo.computeVertexNormals();put(s,geo,m);
  for(const e of[-1,1]){B(s,m,e*(w/2+.012),0,0,.05,.03,d*.5,.012,1);W(s,twine,[[e*(w/2-.02),h*.14,-d*.24],[e*(w/2),h*.16,0],[e*(w/2-.02),h*.14,d*.24]],.006,10,5);for(let i=0;i<6;i++)R(s,twine,[e*(w/2-.045),h*.19,-d*.2+i*d*.075],[e*(w/2-.005),h*.13,-d*.17+i*d*.075],.004,5)}
  if(name)label(s,w*.5,h*.62,256,150,c=>{txt(c,name[0],128,46,50,name[2],null,240);txt(c,name[1],128,106,38,'#3a1c06',null,240)},0,-.005,d/2*1.035,{alpha:1});return s};
 sack(-.34,.13,0,.04,.66,.27,.44,['సోనా బియ్యం','25 KG','#8a0b10']);sack(.34,.13,.02,-.05,.66,.27,.44,['తెల్ల బియ్యం','25 KG','#0b4f8a']);sack(.01,.385,0,.12,.66,.26,.43,['కంది పప్పు','50 KG','#146b2c']);
 /* one standing open sack with rice */
 const st=G(g,.88,0,.05);L(st,m,[[0,0],[.15,.01],[.19,.08],[.18,.25],[.15,.36],[.16,.4],[.175,.42]],28);O(st,m,0,.41,0,.173,.025,'y',28);O(st,m,0,.385,0,.165,.018,'y',28);
 const rice=P('#fbf5e4');L(st,rice,[[0,.46],[.08,.43],[.155,.4]],24);for(let i=0;i<60;i++){const an=rnd(0,6.28),r=rnd(0,.13),x=Math.cos(an)*r,z=Math.sin(an)*r;const gr=S(st,rice,x,.465-r*.45,z,.008,1.8,.8,.8,6);gr.rotation.y=rnd(0,3)}
 const sc=G(st,.03,.47,0);sc.rotation.z=.35;L(sc,steel,[[0,-.01],[.035,0],[.05,.05]],16);R(sc,steel,[.04,.03,0],[.13,.1,0],.01);
 return{group:g}});

asset('Barrel','Tools & material',()=>{const g=new T.Group(),oil=TM(worn('#e2761b',['#8a3d0c','#ffb15c','#6b2a10','#a8501a'],420,60),{metalness:.45,roughness:.3}),ring=P('#b4560f'),e=ease();
 L(g,oil,[[0,.015],[.28,.015],[.29,0],[.3,.02],[.292,.04],[.292,.28],[.305,.295],[.305,.315],[.292,.33],[.292,.57],[.305,.585],[.305,.605],[.292,.62],[.292,.86],[.3,.88],[.29,.9],[.278,.885],[.27,.86],[0,.86]],44);
 for(const y of[.015,.885])O(g,ring,0,y,0,.292,.013,'y',44);for(const y of[.305,.595])O(g,ring,0,y,0,.299,.015,'y',44);
 C(g,dsteel,.14,.87,.04,.05,.02);C(g,steel,.14,.885,.04,.035,.015,.035,6);C(g,dsteel,-.13,.868,-.06,.028,.014);
 const cap=G(g,.14,.9,.04);C(cap,steel,0,0,0,.033,.018,.033,6);B(cap,dsteel,0,.014,0,.045,.008,.012,.003,1);
 wrap(g,.294,.19,1.5,384,210,c=>{c.fillStyle='#fff6dd';c.beginPath();c.roundRect(0,0,384,210,20);c.fill();c.fillStyle='#111';c.save();c.translate(66,88);c.rotate(.785);c.fillStyle='#f6c927';c.fillRect(-38,-38,76,76);c.strokeStyle='#111';c.lineWidth=6;c.strokeRect(-38,-38,76,76);c.restore();
  c.fillStyle='#d91420';c.beginPath();c.moveTo(66,52);c.bezierCurveTo(108,96,90,122,66,122);c.bezierCurveTo(42,122,30,100,54,82);c.lineTo(58,96);c.fill();txt(c,'ప్రమాదం',250,62,54,'#d91420',null,240);txt(c,'మండే నూనె',250,124,38,'#111',null,240);txt(c,'200 L · OIL',192,178,34,'#333')},0,.45,0);
 return{group:g,update(){const v=e.step();cap.position.y=.9+v*.09;cap.position.x=.14+Math.max(0,v-.5)*.2;cap.rotation.y=v*8},actions:{'Open cap':e.set}}});

asset('Bricks stack','Tools & material',()=>{const g=new T.Group();
 const map=worn('#c4552f',['#8f341a','#e8825a','#f0b08a','#6e2410'],900);const m=new T.MeshStandardMaterial({map,roughness:.75});
 const geo=new K.RoundedBoxGeometry(.2,.068,.095,1,.007),n=52,im=new T.InstancedMesh(geo,m,n),o=new T.Object3D(),col=new T.Color();let k=0;
 const set=(x,y,z,ry,rz=0)=>{o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.updateMatrix();im.setMatrixAt(k,o.matrix);col.setHSL(.0,0,rnd(.72,1));im.setColorAt(k,col);
  if(Math.abs(rz)<.1&&k%2===0){const f=B(g,P('#8f341a'),x,y+.035,z,.09,.002,.045,.001,1);f.rotation.y=ry}k++};
 for(let l=0;l<6;l++){const y=.035+l*.07,cross=l%2,cut=l===5?2:l===4?1:0;if(!cross){for(let i=0;i<4-(cut>1?2:cut);i++)for(let j=0;j<(3);j++){if(k>=n-4)break;set(-.315+i*.21+rnd(-.006,.006),y,-.11+j*.11,rnd(-.04,.04))}}else{for(let i=0;i<7-cut*2;i++)for(let j=0;j<1;j++){if(k>=n-4)break;set(-.36+i*.115,y,rnd(-.006,.006),Math.PI/2+rnd(-.04,.04))}}}
 while(k<n-4)set(rnd(-.35,.2),.455,rnd(-.08,.08),rnd(-.3,.3));
 set(.55,.035,.15,.6);set(.52,.035,-.13,-.3);set(.5,.1,.14,1.1,.04);set(-.55,.06,.18,.9,.5);
 im.count=k;im.castShadow=im.receiveShadow=true;g.add(im);
 const mortar=P('#a9a49a');for(let i=0;i<24;i++){const s=put(g,new T.DodecahedronGeometry(rnd(.008,.025)),i%3?mortar:m,rnd(-.6,.65),.01,rnd(.17,.34));s.rotation.set(rnd(0,3),rnd(0,3),0)}
 return{group:g}});

asset('Cement bag','Tools & material',()=>{const g=new T.Group();
 const paper=draw=>TM(tex(512,640,draw),{roughness:.6,clearcoat:.15});
 const face=(c,w,h)=>{c.fillStyle='#d9d2bd';c.fillRect(0,0,w,h);c.fillStyle='#1668b8';c.fillRect(0,90,w,230);c.fillStyle='#f6c927';c.fillRect(0,320,w,36);txt(c,'బలం',256,170,120,'#fff','#08306e',440);txt(c,'సిమెంట్',256,278,76,'#ffe23a',null,440);txt(c,'BALAM CEMENT · 53 GRADE',256,410,34,'#222',null,470);txt(c,'50 KG',256,485,70,'#d91420');txt(c,'తడి తగలకుండా ఉంచండి',256,568,30,'#333',null,460);c.globalAlpha=.25;for(let i=0;i<500;i++){c.fillStyle=i%2?'#777':'#fff';c.beginPath();c.arc(rnd(0,w),rnd(0,h),rnd(1,6),0,7);c.fill()}c.globalAlpha=1};
 const bag=(x,y,z,rx,ry)=>{const s=G(g,x,y,z);s.rotation.set(rx,ry,0,'YXZ');const geo=new K.RoundedBoxGeometry(.42,.66,.15,6,.06),a=geo.attributes.position;
  for(let i=0;i<a.count;i++){const X_=a.getX(i),Y=a.getY(i),Z=a.getZ(i),k=Math.abs(Y)/.33,end=Math.max(0,k-.62)/.38,belly=(1-(X_/.23)**2)*(1-(Y/.36)**2);a.setXYZ(i,X_*(1+.05*Math.sin(Y*14)*.3+.04*(1-k)),Y,Z*(1-.72*end+.32*belly)*(1+.04*Math.sin(X_*30+Y*22)))}geo.computeVertexNormals();
  const uv=geo.attributes.uv,pos=geo.attributes.position;for(let i=0;i<uv.count;i++){uv.setXY(i,pos.getX(i)/.45+.5,pos.getY(i)/.66+.5)}
  put(s,geo,paper(face));
  for(const e of[-.318,.318]){B(s,P('#c9bfa4'),0,e,0,.43,.035,.05,.012,1);for(let i=-9;i<=9;i++)R(s,P('#d91420'),[i*.021,e-.006,.027],[i*.021+.013,e+.006,.027],.0025,4)}return s};
 bag(0,.33,0,-.04,.05);bag(.02,.075,.36,-1.5708,.35);
 const pow=TM(worn('#a7a49c',['#76746d','#c8c5bd'],700),{roughness:.95,clearcoat:0});L(g,pow,[[.17,0],[.11,.025],[.05,.055],[0,.065]],24,-.32,0,.24);
 const tr=G(g,-.31,.06,.25);tr.rotation.set(.3,.8,0);X(tr,steel,[[-.05,0],[.05,0],[0,.14]],.005,.002).rotation.x=-1.5708;W(tr,steel,[[0,0,.01],[0,.04,.01],[0,.045,.05]],.007,8,6);R(tr,P('#e8641c'),[0,.045,.045],[0,.045,.14],.018);
 return{group:g}});

asset('Wheelbarrow','Tools & material',()=>{const g=new T.Group(),red=TM(worn('#e8501c',['#9a2c0c','#ff8a4a','#7a5030','#8d8a80'],300,50),{metalness:.35,roughness:.3}),frame=P('#2b4f8f'),e=ease();
 const tip=G(g,0,.19,.55),body=G(tip,0,-.19,-.55);
 /* tray: tapered open shell */
 const tray=(o,y0,y1,w0,d0,w1,d1,flip)=>{const pt=(y,w,d,i)=>{const a=i/32*6.283,c=Math.cos(a),s=Math.sin(a),p=.4;return[Math.sign(c)*Math.abs(c)**p*w/2,y,Math.sign(s)*Math.abs(s)**p*d/2]};
  const v=[],idx=[],rings=[[y0,0.01,.01],[y0,w0,d0],[y1,w1,d1],[y1,w1-.03,d1-.03],[y0+.02,w0-.02,d0-.02],[y0+.02,.01,.01]];for(const[y,w,d]of rings)for(let i=0;i<=32;i++)v.push(...pt(y,w,d,i));
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<32;i++){const a=r*33+i,b=a+33;idx.push(a,b,a+1,a+1,b,b+1)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));const uv=[];for(let i=0;i<v.length;i+=3)uv.push(v[i]*1.5+.5,(v[i+2]+v[i+1])*1.5);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);const ni=geo.toNonIndexed();ni.computeVertexNormals();return put(o,ni,red)};
 tray(body,.34,.64,.42,.56,.68,.94);
 const rimP=[];for(let i=0;i<32;i++){const a=i/32*6.283,c=Math.cos(a),s=Math.sin(a);rimP.push([Math.sign(c)*Math.abs(c)**.4*.335,.64,Math.sign(s)*Math.abs(s)**.4*.465])}put(body,new T.TubeGeometry(new T.CatmullRomCurve3(rimP.map(V),true),64,.018,8,true),red);
 for(const x of[-.2,.2]){W(body,frame,[[x*.35,.19,.55],[x,.31,.28],[x,.335,-.3],[x*1.35,.5,-.7],[x*1.45,.58,-.86]],.022,30);R(body,rubber,[x*1.37,.515,-.73],[x*1.47,.59,-.89],.03,12);S(body,rubber,x*1.47,.59,-.89,.03);
  R(body,frame,[x,.335,-.2],[x*1.25,.015,-.27],.02);B(body,frame,x*1.25,.014,-.27,.07,.028,.11,.01,1);R(body,frame,[x*.6,.25,.45],[x,.33,.1],.016);S(body,dsteel,x*.35,.19,.55,.028)}
 R(body,frame,[-.25,.14,-.24],[.25,.14,-.24],.014);R(body,frame,[-.2,.335,0],[.2,.335,0],.018);
 const wh=G(body,0,.19,.55);O(wh,rubber,0,0,0,.14,.05,'x',32);O(wh,P('#f6c927'),0,0,0,.092,.015,'x',24);const hub=C(wh,dsteel,0,0,0,.038,.1);hub.rotation.z=Math.PI/2;for(let i=0;i<6;i++){const a=i*1.047;R(wh,steel,[0,0,0],[0,Math.sin(a)*.09,Math.cos(a)*.09],.01,6)}
 R(body,steel,[-.09,.19,.55],[.09,.19,.55],.012);
 /* sand load */
 const sand=TM(worn('#d9ac63',['#a87c3c','#f0d294','#8a6a40'],1000),{roughness:.95,clearcoat:0}),load=G(tip,0,-.19,-.55);
 const geo=new T.SphereGeometry(1,28,10,0,6.283,0,1.5708),a=geo.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.08*Math.sin(x*9+z*7)*Math.cos(z*11);a.setXYZ(i,Math.sign(x)*Math.abs(x)**.7*.29,y*.16*k,Math.sign(z)*Math.abs(z)**.7*.41)}geo.computeVertexNormals();put(load,geo,sand,0,.57,0);
 for(let i=0;i<14;i++){const s=put(load,new T.DodecahedronGeometry(rnd(.012,.026)),P(['#8d8a80','#b5793f','#6f6a62'][i%3]),rnd(-.18,.18),.68+rnd(-.02,.03),rnd(-.25,.25));s.rotation.set(rnd(0,3),rnd(0,3),0)}
 const spill=L(g,sand,[[.3,0],[.2,.04],[.08,.09],[0,.1]],28,0,0,.93);
 return{group:g,update(){const v=e.step();tip.rotation.x=v*.85;load.scale.setScalar(1);load.visible=v<.6;spill.visible=v>.35;spill.scale.setScalar(Math.max(.01,Math.min(1,(v-.35)*1.6)))},actions:{'Tip':e.set}}});

asset('Ladder','Tools & material',()=>{const g=new T.Group(),bam=TM(wood('#d9a958','#96692a',[1,3]),{roughness:.35}),rope=P('#8a5a2a'),H=2.3;
 const lean=G(g);/* self standing A-frame */
 for(const s of[1,-1]){const top=s*.04,bot=s*.55,z=y=>bot+(top-bot)*(y/H);
  for(const x of[-1,1]){R(lean,bam,[x*.28,.02,z(0)],[x*.2,H,top],.033,14,.028);B(lean,rubber,x*.28,.022,z(0),.085,.044,.085,.018,1);for(const y of[.55,1.25,1.95])O(lean,P('#b98a3c'),x*(.28-.08*y/H),y,z(y),.033,.006,'y',12)}
  if(s>0)for(let i=1;i<=7;i++){const y=i*.29,w=.28-.08*y/H;const st=B(lean,bam,0,y,z(y),w*2+.04,.035,.085,.014,1);
    for(const x of[-w,w]){O(lean,rope,x,y,z(y),.04,.007,'y',12);R(lean,rope,[x-.03,y-.03,z(y)+.035],[x+.03,y+.03,z(y)+.035],.006,5);R(lean,rope,[x+.03,y-.03,z(y)+.035],[x-.03,y+.03,z(y)+.035],.006,5)}}
  else for(const y of[.6,1.5])R(lean,bam,[-.26+.06*y/H,y,z(y)],[.26-.06*y/H,y,z(y)],.022,10)}
 B(lean,bam,0,H+.02,0,.52,.05,.18,.02);R(lean,dsteel,[-.24,H,0],[.24,H,0],.016);
 for(const x of[-.245,.245]){W(lean,rope,[[x,.9,.34],[x,.82,0],[x,.9,-.34]],.009,16,5)}
 for(const[x,y,c]of[[.1,H+.075,'#2f7fd6']]){L(lean,P(c),[[0,0],[.07,0],[.085,.11],[.09,.12]],20,x,y-.03,0);O(lean,steel,x,y+.09,0,.088,.004);R(lean,P('#e8641c'),[x+.02,y,.02],[x+.09,y+.19,.05],.012);B(lean,P('#e9e6da'),x+.095,y+.2,.052,.05,.035,.02,.006,1)}
 return{group:g}});

/* ---- hand tools ---- */
const spanner=(p,len,x,y,z,ry)=>{const s=G(p,x,y,z);s.rotation.y=ry;const flat=G(s);flat.rotation.x=-Math.PI/2;const r=len*.11,h=len/2;
 B(flat,steel,0,0,0,len*.72,len*.075,.01,.004,1);
 const jaw=[];for(let i=0;i<=20;i++){const a=.55+i/20*(6.283-1.1);jaw.push([Math.cos(a)*r,Math.sin(a)*r])}for(let i=20;i>=0;i--){const a=.8+i/20*(6.283-1.6);jaw.push([Math.cos(a)*r*.52,Math.sin(a)*r*.52])}
 X(flat,steel,jaw,.008,.002,h-r*.7,0,0);O(flat,steel,-h+r*.7,0,0,r*.75,r*.3,'z',18);return s};
asset('Tool box','Tools & material',()=>{const g=new T.Group(),red=TM(worn('#d81b24',['#8a0b10','#ff6a5a','#b98a7a'],120,60),{metalness:.35,roughness:.25,clearcoat:1}),dk=P('#9c0f18'),e=ease();
 const bx=G(g,0,0,-.1);
 B(bx,red,0,.012,0,.46,.024,.2,.01);for(const z of[-.096,.096])B(bx,red,0,.085,z,.46,.15,.014,.006);for(const x of[-.223,.223])B(bx,red,x,.085,0,.014,.15,.19,.006);
 for(const z of[-.102,.102])B(bx,dk,0,.158,z,.47,.014,.012,.005,1);for(const x of[-.229,.229])B(bx,dk,x,.158,0,.012,.014,.21,.005,1);for(const x of[-.205,.205])for(const y of[.04,.13]){const r=S(bx,steel,x,y,.104,.006,1,1,.6,8)}
 B(bx,black,0,.05,0,.42,.04,.17,.005,1);for(const x of[-.15,-.05,.05,.15])O(bx,brass,x,.077,.02,.016,.006,'y',6);for(let i=0;i<5;i++)R(bx,steel,[-.17+i*.03,.08,-.06],[-.17+i*.03,.08,.03],.006,6);
 label(bx,.17,.06,256,90,c=>{c.fillStyle='#fff6dd';c.beginPath();c.roundRect(0,0,256,90,14);c.fill();txt(c,'పనిముట్లు',128,48,44,'#9c0f18',null,230)},0,.08,.105);
 const lid=G(bx,0,.166,-.103);B(lid,red,0,.022,.103,.47,.045,.215,.018);B(lid,dk,0,.047,.103,.4,.012,.16,.005,1);W(lid,steel,[[-.09,.05,.103],[-.075,.095,.103],[.075,.095,.103],[.09,.05,.103]],.009,20);R(lid,rubber,[-.05,.095,.103],[.05,.095,.103],.015,12);
 for(const x of[-.14,.14]){B(lid,steel,x,.012,.213,.035,.045,.008,.003,1);B(bx,steel,x,.14,.11,.042,.022,.008,.003,1)}
 /* hammer */
 const hm=G(g,-.1,.022,.14);hm.rotation.y=-.25;R(hm,TM(wood('#e0a860','#9a6428')),[-.14,0,0],[.11,0,0],.016,12,.013);R(hm,rubber,[-.15,0,0],[-.04,0,0],.02,14);S(hm,rubber,-.15,0,0,.02);
 B(hm,dsteel,.125,0,0,.045,.042,.07,.012);R(hm,steel,[.125,0,.03],[.125,0,.07],.022,16);W(hm,dsteel,[[.125,0,-.03],[.12,.002,-.065],[.098,.004,-.09]],.011,10);
 spanner(g,.24,.17,.008,.09,.35);spanner(g,.19,.19,.008,.17,.15);spanner(g,.15,.2,.008,.235,.02);
 const sd=G(g,-.1,.02,.245);sd.rotation.y=.12;R(sd,P('#f6c927'),[-.1,0,0],[0,0,0],.018,12);for(const x of[-.08,-.06,-.04])O(sd,black,x,0,0,.018,.004,'x',14);R(sd,steel,[0,0,0],[.12,0,0],.006,8);
 return{group:g,update(){lid.rotation.x=-1.9*e.step()},actions:{'Open':e.set}}});

asset('Drill machine','Tools & material',()=>{const g=new T.Group(),body=TM(worn('#f2b311',['#c98a06','#ffd75a'],120,20),{roughness:.25,clearcoat:1}),dk=P('#2a2b33'),e=ease();
 const d=G(g,0,0,0);
 const motor=C(d,body,-.01,.2,0,.047,.16,.047,24);motor.rotation.z=Math.PI/2;S(d,dk,-.09,.2,0,.047,.55,1,1,20);
 const nose=C(d,dk,.09,.2,0,.043,.045,.038);nose.rotation.z=-Math.PI/2;
 for(let i=0;i<5;i++){for(const z of[-1,1])B(d,black,-.07+i*.013,.2,z*.046,.006,.045,.005,.002,1)}
 const chuck=G(d,.115,.2,0);const c1=C(chuck,dsteel,.02,0,0,.03,.035,.027,12);c1.rotation.z=-Math.PI/2;const c2=C(chuck,steel,.05,0,0,.022,.03,.013,12);c2.rotation.z=-Math.PI/2;R(chuck,dsteel,[.06,0,0],[.17,0,0],.006,8);
 const hl=[];for(let i=0;i<=60;i++){const x=.068+i/60*.095,a=i*.55;hl.push([x,Math.cos(a)*.0065,Math.sin(a)*.0065])}W(chuck,steel,hl,.0022,90,4);
 const gr=B(d,dk,-.035,.115,0,.055,.14,.048,.022);gr.rotation.z=.22;for(let i=0;i<4;i++){const r=B(d,rubber,-.052-i*.006+.0,.145-i*.027,0,.05,.01,.052,.004,1);r.rotation.z=.22}
 const trg=B(d,P('#e01219'),.005,.137,0,.022,.04,.022,.008);trg.rotation.z=.22;W(d,dk,[[-.005,.16,0],[.038,.15,0],[.028,.1,0],[-.04,.092,0]],.007,14,6);
 B(d,dk,-.055,.045,0,.12,.055,.085,.018);B(d,body,-.055,.073,0,.11,.018,.078,.008);B(d,P('#e01219'),.005,.045,0,.008,.022,.04,.003,1);B(d,dk,-.055,.012,0,.1,.024,.08,.01);
 for(const z of[-.0475,.0475]){const l=label(d,.09,.032,256,90,c=>{c.fillStyle='#1c1b20';c.beginPath();c.roundRect(0,0,256,90,30);c.fill();txt(c,'BHEEMA 13mm',128,46,32,'#ffd21f',null,230)},-.005,.2,z*1.01);if(z<0)l.rotation.y=Math.PI}
 S(d,steel,-.015,.248,0,.01,1,.5,1);
 /* spare bits */
 for(let i=0;i<4;i++){const x=.05+i*.025;R(g,dsteel,[x,.005,.06],[x+.02,.005,.15-i*.012],.0045,8);R(g,brass,[x,.005,.06],[x+.004,.005,.078],.006,8)}
 let spin=0;return{group:g,update(t){const v=e.step();spin+=v*.9;chuck.rotation.x=spin;d.position.x=Math.sin(t*90)*.0012*v;trg.position.x=.005-.008*v},actions:{'Drill':e.set}}});

asset('Cycle air pump','Tools & material',()=>{const g=new T.Group(),blue=P('#1668d8'),e=ease();
 B(g,dsteel,0,.012,0,.3,.018,.07,.008);for(const x of[-.14,.14])B(g,rubber,x,.01,0,.075,.02,.11,.008);
 C(g,blue,0,.27,0,.027,.5);for(const y of[.04,.5])C(g,steel,0,y,0,.033,.035);for(const y of[.08,.1])O(g,P('#f6c927'),0,y,0,.028,.004);
 const h=G(g,0,.56,0);R(h,steel,[0,-.34,0],[0,0,0],.009,10);R(h,dsteel,[-.09,.005,0],[.09,.005,0],.012);for(const s of[-1,1]){R(h,rubber,[s*.05,.005,0],[s*.145,.005,0],.019,14);S(h,rubber,s*.145,.005,0,.019);for(let i=0;i<4;i++)O(h,black,s*(.065+i*.02),.005,0,.0195,.003,'x',14)}S(h,brass,0,.02,0,.016,1,.6,1);
 const gz=C(g,steel,0,.075,.047,.032,.022);gz.rotation.x=Math.PI/2;label(g,.052,.052,96,96,c=>{c.fillStyle='#fff';c.beginPath();c.arc(48,48,46,0,7);c.fill();c.strokeStyle='#111';c.lineWidth=3;for(let i=0;i<9;i++){const a=2.3+i*.6;c.beginPath();c.moveTo(48+Math.cos(a)*34,48+Math.sin(a)*34);c.lineTo(48+Math.cos(a)*42,48+Math.sin(a)*42);c.stroke()}txt(c,'PSI',48,68,16,'#111')},0,.075,.059,{alpha:1});
 const nd=G(g,0,.075,.061);B(nd,P('#e01219'),0,.009,0,.003,.022,.002,.001,1);
 W(g,rubber,[[.025,.05,.01],[.09,.06,.05],[.16,.012,.1],[.1,.012,.2],[-.06,.012,.19],[-.13,.014,.11],[-.09,.2,.045],[-.03,.38,.03]],.0085,70,8);
 C(g,brass,-.03,.39,.03,.012,.035);B(g,dsteel,-.03,.41,.03,.022,.014,.014,.004,1);
 let v=0;return{group:g,update(t){v=e.step();const k=(1-Math.cos(t*6))/2;h.position.y=.56+.13*v-k*.13*v;nd.rotation.z=2.2-v*(1.5+k*1.2)},actions:{'Pump':e.set}}});

}
export const THINGS=K0.ASSETS.splice(n0);
