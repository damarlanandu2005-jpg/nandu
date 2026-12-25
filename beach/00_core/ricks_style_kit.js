/* RICKS STYLE v1 - the approved look. Every asset (vehicle, road, tree, pillar) uses THIS file.
   three.js 0.160.0 ES modules. Metres, y up, +x = forward / along the road, z = across. */
import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
export {T};
let seed=7;export const reseed=n=>{seed=n};
/* for things built once and kept: they must not change the shape of the next asset */
export const calm=f=>{const k=seed;try{return f()}finally{seed=k}};
export const rnd=(a=0,b=1)=>a+(b-a)*((seed=(seed*16807)%2147483647)/2147483647);
export const SUN_DIR=new T.Vector3(.45,.62,.55).normalize();
export const COLORS={red:'#d91420',yellow:'#f6c927',blue:'#2f7fd6',green:'#2f8f3a',orange:'#e8641c',cream:'#fff0d8',asphalt:'#55535c',dark:'#26242c',soil:'#b98d63',brick:'#c77a62',white:'#f2efe2'};
export function tex(w,h,draw,repeat){const c=document.createElement('canvas');c.width=w;c.height=h;const keep=seed;draw(c.getContext('2d'),w,h);seed=keep;/* drawing a surface must not change the shape of the next asset */const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat)}return t}
/* speckled surface for asphalt, soil, concrete */
export const grain=(base,dots,n)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=dots[i%dots.length];g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(.6,2.2),0,7);g.fill()}};
const cache={};const mk=(k,f)=>cache[k]||(cache[k]=f());
export const mat={
  matte:(c,o={})=>mk('m'+c+JSON.stringify(o),()=>new T.MeshStandardMaterial({color:c,roughness:.82,...o})),
  gloss:c=>mk('g'+c,()=>new T.MeshStandardMaterial({color:c,roughness:.4,envMapIntensity:.55,side:T.DoubleSide})),
  paint:c=>mk('p'+c,()=>new T.MeshPhysicalMaterial({color:c,roughness:.32,metalness:.25,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.15,side:T.DoubleSide})),
  metal:c=>mk('t'+c,()=>new T.MeshStandardMaterial({color:c,roughness:.18,metalness:.9,envMapIntensity:1.2,side:T.DoubleSide})),
  glass:()=>mk('glass',()=>new T.MeshPhysicalMaterial({color:'#8fc4e8',roughness:.03,transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false,envMapIntensity:2.2,clearcoat:1})),
  glow:c=>mk('l'+c,()=>new T.MeshBasicMaterial({color:c}))};
export function put(parent,geo,material,x=0,y=0,z=0){const o=new T.Mesh(geo,typeof material==='string'?mat.gloss(material):material);o.position.set(x,y,z);o.castShadow=!o.material.transparent;o.receiveShadow=true;parent.add(o);return o}
/* rounded box / round cylinder: never use sharp BoxGeometry for visible things */
export const rbox=(p,m,x,y,z,w,h,d,r=.05)=>put(p,new RoundedBoxGeometry(w,h,d,3,Math.max(.002,Math.min(r,w/2-.002,h/2-.002,d/2-.002))),m,x,y,z);
export const cyl=(p,m,x,y,z,rBottom,h,rTop=rBottom,n=24)=>put(p,new T.CylinderGeometry(rTop,rBottom,h,n),m,x,y,z);
export const tube=(p,m,pts,r=.03)=>put(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),Math.max(8,pts.length*10),r,10),m);
/* ASSET CONTRACT: asset('Banyan tree','tree',()=>({group, update(t){...}, parts:{name:Object3D}}))
   group stands on y=0, centred on x=0,z=0, real size in metres. Moving things are separate Object3D
   with the pivot at the hinge / trunk base, listed in parts. update(t) animates (wind, wheels, blink). */
export const ASSETS=[];export const asset=(name,category,build)=>ASSETS.push({name,category,build});
export function makeRenderer(w,h){const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(w,h);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;return R}
const sky=()=>new T.Mesh(new T.SphereGeometry(150,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;void main(){vec3 n=normalize(d);float h=clamp(n.y,0.,1.);vec3 c=mix(vec3(.63,.76,.93),vec3(.09,.28,.72),pow(h,.6));
float k=max(dot(n,normalize(vec3(.45,.62,.55))),0.);c+=vec3(1.,.82,.5)*(pow(k,900.)*9.+pow(k,12.)*.25);
if(n.y<0.)c=mix(c,vec3(.25,.2,.17),min(1.,-n.y*6.));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));
/* warm hard sun + blue sky fill (= bluish shadows) + painted sky + haze + reflections */
export function makeScene(R){const S=new T.Scene();S.fog=new T.Fog('#cfe0f5',26,85);S.add(sky());
  const sun=new T.DirectionalLight('#ffe2b4',3.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:60});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;
  sun.position.copy(SUN_DIR).multiplyScalar(24);S.add(sun,sun.target,new T.HemisphereLight('#8fb6ff','#8a5a44',.95));
  const env=new T.Scene();env.add(sky());const cols=['#f0a63a','#3bb0a4','#e86a7a','#7d8fe0','#e9d27a','#78b85a'];
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2,h=rnd(5,11);const m=new T.Mesh(new T.BoxGeometry(5,h,2),new T.MeshBasicMaterial({color:cols[i%6]}));m.position.set(Math.cos(a)*22,h/2-1,Math.sin(a)*22);m.lookAt(0,h/2-1,0);env.add(m)}
  S.environment=new T.PMREMGenerator(R).fromScene(env,0,.1,200).texture;return{S,sun}}
