/* TEMPLE CRAFT - carved stone parts: shaped mouldings, pilasters, niches, miniature shrines, finials, pillars and sculpted figures.
   Figures are sculpted once and drawn as instances, so hundreds of them stay cheap. Metres, y up, front = +z. */
import {T} from '../00_core/ricks_style_kit.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const PI=Math.PI,TAU=PI*2;

/* ---------- sculpted figures, 1 unit tall ---------- */
const CACHE=new Map();
/* limbs and bodies are turned from rounded tapered pieces: light, with no broken thin parts */
function shape(name){let g=CACHE.get(name);if(g)return g;const P=[],seg=name==='bigguard'?14:6,up=new T.Vector3(0,1,0);
 const put=q=>{const n=q.index?q.toNonIndexed():q;n.deleteAttribute('uv');P.push(n)};
 const eg=(p,r)=>{const q=new T.SphereGeometry(1,seg+(Math.max(...r)>.09?3:0),Math.max(4,seg-1));q.scale(...r);q.translate(...p);put(q)};
 const cn=(a,b,ra,rb)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A),L=D.length(),q=new T.CylinderGeometry(rb,ra,L,seg,1,true);q.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,D.normalize()));q.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);put(q);eg(a,[ra,ra,ra]);if(rb>.025)eg(b,[rb,rb,rb])};
 const head=(y,z=0)=>{eg([0,y,z],[.062,.075,.062]);eg([0,y+.085,z-.005],[.055,.04,.05],.008);cn([0,y+.1,z-.01],[0,y+.19,z-.01],.042,.012,.008);for(const e of[-1,1])eg([e*.072,y-.015,z],[.018,.03,.018],.006)};
 const halo=(y,r)=>{const q=new T.TorusGeometry(r,.022,4,seg*2,PI+.7);q.rotateZ(-.35);q.scale(1,1.08,1);q.translate(0,y,-.07);put(q)};
 if(name==='stand'||name==='guard'||name==='bigguard'){const G=name!=='stand';
  cn([-.07,.03,0],[-.05,.27,.01],.032,.05);cn([-.05,.27,.01],[-.02,.47,0],.05,.065);cn([.07,.03,0],[G?.17:.06,.26,.05],.032,.05);cn([G?.17:.06,.26,.05],[.045,.47,0],.05,.065);
  for(const e of[-1,1])eg([e*.08,.025,.03],[.035,.025,.065]);eg([0,.48,0],[.11,.07,.075]);cn([0,.48,0],[G?0:-.025,.69,0],.07,.09);eg([0,.7,0],[.13,.055,.07]);head(.8);
  cn([-.13,.7,0],[-.2,.55,.02],.033,.026);cn([-.2,.55,.02],[-.13,.62,.1],.027,.02);cn([.13,.7,0],[.21,.56,.02],.033,.026);cn([.21,.56,.02],[G?.19:.14,G?.44:.42,.08],.027,.02);
  cn([0,.46,.07],[0,.24,.07],.035,.014);halo(.82,.13);
  if(G){cn([.2,0,.1],[.19,.46,.1],.016,.016,.004);eg([.2,.07,.1],[.06,.075,.06]);eg([0,.905,.03],[.07,.02,.05])}}
 else if(name==='seat'){eg([0,.1,.03],[.24,.075,.13],.04);cn([-.06,.13,.05],[-.25,.11,.08],.065,.05);cn([-.25,.11,.08],[.02,.07,.18],.045,.03);cn([.06,.13,.05],[.2,.14,.14],.065,.048);cn([.2,.14,.14],[.17,.0,.2],.042,.028);
  cn([0,.16,0],[0,.46,-.01],.08,.1);eg([0,.48,-.01],[.15,.065,.075]);head(.6);for(const e of[-1,1]){cn([e*.15,.47,0],[e*.23,.3,.03],.037,.029);cn([e*.23,.3,.03],[e*.11,.22,.14],.03,.022);cn([e*.15,.49,-.04],[e*.27,.45,-.04],.03,.025);cn([e*.27,.45,-.04],[e*.27,.64,-.02],.025,.02);eg([e*.27,.68,-.02],[.03,.045,.02])}halo(.62,.16);eg([0,.02,0],[.3,.035,.16],.01)}
 else if(name==='elephant'){eg([0,.55,-.05],[.3,.34,.22],.1);eg([0,.7,.14],[.2,.2,.15],.08);cn([0,.62,.26],[0,.34,.36],.11,.075,.07);cn([0,.34,.36],[.05,.12,.34],.075,.05,.04);cn([.05,.12,.34],[.15,.11,.36],.05,.035,.03);
  for(const e of[-1,1]){eg([e*.33,.6,.02],[.16,.27,.05],.03);cn([e*.1,.46,.25],[e*.19,.26,.4],.033,.012,.02);cn([e*.2,.36,-.02],[e*.2,.04,.02],.11,.09,.05);eg([e*.12,.76,.27],[.025,.018,.02],.004)}}
 else if(name==='capital'){/* seated-front lion of the national emblem: straight forelegs, smooth full mane */
  cn([0,.34,-.2],[0,.6,0],.19,.19);eg([0,.56,.02],[.2,.24,.17]);eg([0,.74,.05],[.19,.2,.16]);eg([0,.8,.16],[.12,.12,.11]);eg([0,.76,.27],[.075,.055,.065]);eg([0,.69,.24],[.06,.028,.05]);eg([0,.79,.325],[.032,.022,.022]);
  for(const e of[-1,1]){cn([e*.1,.5,.1],[e*.1,.06,.14],.08,.055);eg([e*.1,.04,.18],[.068,.045,.085]);eg([e*.12,.95,.1],[.038,.045,.026]);eg([e*.06,.845,.26],[.02,.014,.014])}
  for(let i=0;i<9;i++){const u=(i-4)/4;cn([u*.17,.7-Math.abs(u)*.02,.13-Math.abs(u)*.05],[u*.12,.46+Math.abs(u)*.1,.15-Math.abs(u)*.04],.04,.012)}}
 else if(name==='lion'){eg([0,.42,-.14],[.2,.24,.26],.08);cn([0,.42,-.02],[0,.66,.1],.17,.15,.08);eg([0,.66,.08],[.24,.25,.18],.06);eg([0,.4,.04],[.19,.27,.15]);eg([0,.74,.19],[.14,.14,.12],.04);eg([0,.69,.3],[.085,.06,.07],.025);eg([0,.62,.27],[.07,.03,.06],.008);eg([0,.725,.355],[.04,.025,.025],.008);
  for(const e of[-1,1]){cn([e*.11,.45,.09],[e*.12,.06,.2],.075,.055,.04);eg([e*.12,.04,.24],[.065,.045,.09],.02);eg([e*.15,.9,.13],[.045,.055,.03],.015);eg([e*.07,.79,.29],[.022,.016,.016],.004)}
  for(let i=0;i<10;i++){const a=i*TAU/10;eg([Math.cos(a)*.21,.69+Math.sin(a)*.22,.09],[.042,.05,.045],.02)}}
 g=mergeGeometries(P);g.userData.shared=true;CACHE.set(name,g);return g}

/* collects placements while the temple is drawn, then makes one instanced mesh per shape */
export class Figures{constructor(far){this.far=far;this.list={}}
 /* world x,y,z of the feet, height h, turn ry, colour */
 add(name,x,y,z,h,ry=0,col='#e9dcb8',w=1){if(this.far)return;(this.list[name]??=[]).push({x,y,z,h,ry,col,w})}
 attach(X){const q=new T.Quaternion(),m=new T.Matrix4(),p=new T.Vector3(),s=new T.Vector3(),up=new T.Vector3(0,1,0),c=new T.Color(),mat=new T.MeshStandardMaterial({color:'#ffffff',roughness:.82,envMapIntensity:.35});
  for(const name in this.list){const L=this.list[name],M=new T.InstancedMesh(shape(name),mat,L.length);L.forEach((a,i)=>{m.compose(p.set(a.x,a.y,a.z),q.setFromAxisAngle(up,a.ry),s.set(a.h*a.w,a.h,a.h));M.setMatrixAt(i,m);M.setColorAt(i,c.set(a.col))});M.castShadow=M.receiveShadow=true;M.computeBoundingSphere();X.add(M)}}}

/* a square-plan moulding from a profile [[how far it sticks out, height], ...] */
export function mould(B,w,d,y,prof,col,kind='cement'){const hw=w/2,hd=d/2;
 for(let i=0;i<prof.length-1;i++){const[a,p]=prof[i],[b,q]=prof[i+1],A=[[-hw-a,y+p,hd+a],[hw+a,y+p,hd+a],[hw+a,y+p,-hd-a],[-hw-a,y+p,-hd-a]],C=[[-hw-b,y+q,hd+b],[hw+b,y+q,hd+b],[hw+b,y+q,-hd-b],[-hw-b,y+q,-hd-b]];
  for(let k=0;k<4;k++){const n=(k+1)%4;B.quad(kind,col,A[k],A[n],C[n],C[k])}}
 const[e,t]=prof[prof.length-1];B.quad(kind,col,[-hw-e,y+t,hd+e],[hw+e,y+t,hd+e],[hw+e,y+t,-hd-e],[-hw-e,y+t,-hd-e])}
/* temple base: foot step, plain band, rounded kumuda, neck, top slab. Height = h */
export const PLINTH=h=>[[.34,0],[.34,.16*h],[.2,.16*h],[.2,.3*h],[.3,.36*h],[.34,.45*h],[.3,.54*h],[.14,.6*h],[.04,.6*h],[.04,.74*h],[.22,.74*h],[.22,.84*h],[.12,.84*h],[.12,h],[0,h]];
/* curved cornice that sheds rain (kapota). Height = h, throws out e */
export const CORNICE=(e,h)=>[[0,0],[e,.05*h],[e*.97,.3*h],[e*.82,.56*h],[e*.55,.76*h],[e*.25,.86*h],[e*.25,h],[0,h]];

export function kalasha(B,x,y,z,s,col='#d9a93c'){B.lathe('metal',col,x,y,z,[[.3,0],[.34,.08],[.14,.16],[.2,.22],[.42,.4],[.44,.52],[.3,.66],[.1,.72],[.2,.8],[.22,.86],[.07,.96],[.1,1.08],[.02,1.3]].map(p=>[p[0]*s,p[1]*s]),B.far?5:14)}
/* horseshoe arch (nasi) with a lion-face crest, facing +z at x,y,z */
export function nasi(B,x,y,z,r,col,fill){if(B.far)return;const A=Array.from({length:15},(_,i)=>{const a=-.45+i*(PI+.9)/14;return[x+Math.cos(a)*r,y+r*.55+Math.sin(a)*r,z]});
 B.pipe('cement',col,A,r*.2,6);B.pipe('cement',col,A.map(p=>[x+(p[0]-x)*.66,y+r*.55+(p[1]-y-r*.55)*.66,z+.01]),r*.09,5);
 B.plate('cement',fill,[[x-r*.6,y+r*.2],[x+r*.6,y+r*.2],[x+r*.6,y+r*.75],[x+r*.32,y+r*1.1],[x,y+r*1.2],[x-r*.32,y+r*1.1],[x-r*.6,y+r*.75]],z-.06,z-.01,{});
 B.lathe('cement',col,x,y+r*1.62,z,[[r*.16,0],[r*.24,r*.12],[r*.1,r*.26],[r*.02,r*.46]],8)}
/* wall pillar: base block, shaft, neck ring, cushion capital, top plate, bracket */
export function pilaster(B,x,y,z,h,w,col,col2){if(B.far)return;const n=8;
 B.box('cement',col,x,y+h*.07,z,w*1.45,h*.14,w*1.2,{r:.02});B.lathe('cement',col2,x,y+h*.14,z,[[w*.62,0],[w*.66,h*.025],[w*.45,h*.05],[w*.45,h*.55],[w*.62,h*.58],[w*.42,h*.61],[w*.4,h*.65],[w*.78,h*.7],[w*.8,h*.73],[w*.45,h*.76]],n);
 B.box('cement',col,x,y+h*.915,z,w*1.75,h*.05,w*1.5,{r:.015});B.box('cement',col2,x,y+h*.955,z,w*1.3,h*.045,w*1.3,{r:.02});B.box('cement',col,x,y+h*.99,z,w*2.3,h*.03,w,{r:.02});
 for(const q of[.3,.45])B.box('cement',col,x,y+h*q,z+w*.45,w*.6,w*.75,w*.14,{r:w*.07})}
/* carved niche: dark recess, two colonettes, eave and arch. The figure is added by the caller. */
export function niche(B,x,y,z,w,h,col,col2){if(B.far)return;B.box('cement','#4a3c2c',x,y+h/2,z-.02,w,h,.03,{r:0});
 B.box('cement',col,x,y-.07,z+.1,w*1.35,.14,.3,{r:.03});for(const e of[-1,1])pilaster(B,x+e*w*.58,y,z+.07,h,w*.13,col,col2);
 B.box('cement',col,x,y+h+.08,z+.12,w*1.55,.13,.34,{r:.04});B.box('cement',col2,x,y+h+.19,z+.08,w*1.25,.1,.24,{r:.03});nasi(B,x,y+h+.22,z+.14,w*.38,col,col2)}
/* miniature shrine with a square curved dome (kuta) */
export function kuta(B,x,y,z,s,col,col2){B.box('cement',col2,x,y+s*.24,z,s*.8,s*.48,s*.8,{r:.03});if(B.far){B.box('cement',col,x,y+s*.72,z,s*.9,s*.5,s*.9,{r:s*.2});return}
 B.at(x,0,z,0,()=>{mould(B,s*.8,s*.8,y+s*.48,CORNICE(s*.14,s*.14),col);mould(B,s*.56,s*.56,y+s*.62,[[0,0],[.0,s*.1],[s*.12,s*.14],[s*.13,s*.26],[s*.06,s*.38],[-s*.08,s*.46],[-s*.22,s*.5]],col);
  for(const e of[-1,1]){B.box('cement',col,e*s*.34,y+s*.24,s*.41,s*.09,s*.48,s*.06,{r:.01});B.box('cement',col,e*s*.34,y+s*.24,-s*.41,s*.09,s*.48,s*.06,{r:.01})}
  nasi(B,0,y+s*.62,s*.42,s*.17,col,col2)});kalasha(B,x,y+s*1.1,z,s*.26)}
/* long miniature shrine with a barrel roof (shala) */
export function shala(B,x,y,z,len,s,col,col2){B.box('cement',col2,x,y+s*.25,z,len,s*.5,s*.6,{r:.03});if(B.far){B.box('cement',col,x,y+s*.72,z,len,s*.45,s*.6,{r:s*.2});return}
 B.box('cement',col,x,y+s*.55,z,len+s*.2,s*.1,s*.82,{r:s*.04});const n=10,A=Array.from({length:n+1},(_,i)=>{const a=i*PI/n;return[Math.cos(a)*s*.36*(1+.12*Math.sin(a*2)**2),y+s*.6+Math.sin(a)*s*.45]}),L=len/2;
 for(let i=0;i<n;i++){const p=A[i],q=A[i+1];B.quad('cement',col,[x-L,p[1],z+p[0]],[x+L,p[1],z+p[0]],[x+L,q[1],z+q[0]],[x-L,q[1],z+q[0]]);for(const e of[-1,1]){const t=[[x+e*L,y+s*.6,z],[x+e*L,p[1],z+p[0]],[x+e*L,q[1],z+q[0]]];e>0?B.tri('cement',col2,...t):B.tri('cement',col2,t[0],t[2],t[1])}}
 for(const e of[-1,1])B.pipe('cement',col,A.map(p=>[x+e*L,p[1],z+p[0]]),s*.05,5);
 for(let i=0;i<=2;i++)kalasha(B,x+(i-1)*len*.3,y+s*1.03,z,s*.2);
 for(const e of[-1,1])B.box('cement',col,x+e*len*.36,y+s*.25,z+s*.31,s*.09,s*.5,s*.05,{r:.01});nasi(B,x,y+s*.6,z+s*.4,s*.16,col,col2)}
/* carved hall pillar with blocks, turned shaft, capital and four drooping brackets */
export function pillar(B,F,x,y,z,h,col,col2){if(B.far){B.box('cement',col,x,y+h/2,z,.45,h,.45,{r:.05});return}
 B.box('cement',col2,x,y+.12,z,.72,.24,.72,{r:.05});B.box('cement',col,x,y+.6,z,.55,.72,.55,{r:.03});
 B.lathe('cement',col,x,y+.96,z,[[.26,0],[.3,.06],[.19,.12],[.19,h*.28],[.27,h*.3],[.19,h*.33]],8);B.box('cement',col2,x,y+.96+h*.33+.16,z,.48,.32,.48,{r:.04});
 const t=y+.96+h*.33+.32;B.lathe('cement',col,x,t,z,[[.18,0],[.23,.05],[.18,.1],[.18,h*.16],[.29,h*.19],[.31,h*.22],[.19,h*.245],[.34,h*.29],[.34,h*.31],[.22,h*.32]],16);
 const top=y+h;B.box('cement',col2,x,top-.32,z,.7,.12,.7,{r:.03});
 for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){B.pipe('cement',col,[[x+a*.2,top-.14,z+b*.2],[x+a*.55,top-.16,z+b*.55],[x+a*.66,top-.34,z+b*.66]],.09,6);B.lathe('cement',col2,x+a*.66,top-.52,z+b*.66,[[.02,0],[.09,.07],[.06,.15],[.02,.18]],6)}
 B.box('cement',col2,x,top-.06,z,1,.12,1,{r:.03});
 for(let k=0;k<4;k++){const a=k*PI/2;F.add('stand',x+Math.sin(a)*.3,y+.3,z+Math.cos(a)*.3,.6,a,col)}}
