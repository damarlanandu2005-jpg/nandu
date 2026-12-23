import * as T0 from 'three';
import './00_core/fonts.js';
import * as LIB from './library.js';
import {makeRenderer} from './00_core/ricks_style_kit.js';
import {makeStage} from './00_core/stage.js';
import {build,setCam} from './city.js';
window.LIB=LIB;
const log=document.getElementById('log'),say=s=>{log.textContent+=s+'\n'},mark=s=>{try{localStorage.setItem('ricks_step',s)}catch{}};
try{const s=localStorage.getItem('ricks_step');if(s&&s!=='done')say('Last try stopped at: '+s+'\n')}catch{}
const P=[[-90,235,150],[-130,100,18],[-72,14,0],[-27,4.6,0]],L=[[25,0,0],[25,0,0],[30,2,0],[30,3.4,0]];
const bez=(K,u)=>{const v=1-u;return[0,1,2].map(i=>v*v*v*K[0][i]+3*v*v*u*K[1][i]+3*v*u*u*K[2][i]+u*u*u*K[3][i])};
const camera=t=>{const s=Math.min(1,t/5.2),u=s*s*s*(s*(s*6-15)+10);return[...bez(P,u),...bez(L,u),46+6*u]};
const wait=()=>new Promise(r=>setTimeout(r,60));
let used=false;
async function run(full){if(used){say('Reload the page before a second test.');return}used=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{const name=full?'full quality':'light';say('Test: '+name+'. Keep this screen open.');mark(name+', loading');await wait();let t0=performance.now();
  const T=LIB.T;await LIB.load('04_houses','05_city','07_nature','08_animals');const O=window.OPT||{},W=O.w||1920,H=O.h||1080;let R;if(O.aa===false){R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02}else R=makeRenderer(W,H);if(O.shadows===false)R.shadowMap.enabled=false;const st=makeStage(R),world=new T.Group();st.cam.aspect=16/9;document.getElementById('view').appendChild(R.domElement);R.domElement.style.width='100%';R.domElement.style.height='auto';
  R.domElement.addEventListener('webglcontextlost',()=>say('GRAPHICS CRASHED (context lost). Any time shown after this is not real.'));
  const gl=R.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');say('Graphics chip: '+(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'not shown'));
  mark(name+', building the city');await wait();setCam(camera(0));const tick=await build(LIB,world,{full:full?999:0,top:true,lod:full});tick(0);st.show({group:world,setNight(){},update(){}});st.setNight(false);
  const size=O.map||(full?4096:2048),v=new T.Vector3(5,0,0),d=st.sun.position.clone().sub(st.c).normalize();Object.assign(st.sun.shadow.camera,{left:-120,right:120,top:120,bottom:-120,near:1,far:320});st.sun.shadow.camera.updateProjectionMatrix();st.sun.shadow.mapSize.set(size,size);st.sun.shadow.map?.dispose();st.sun.shadow.map=null;st.sun.target.position.copy(v);st.sun.position.copy(v).addScaledVector(d,130);st.cam.near=.6;
  say('City built in '+((performance.now()-t0)/1000).toFixed(1)+' s');
  const px=new Uint8Array(4),one=t=>{const a=performance.now(),c=camera(t);setCam(c);tick(t);st.cam.fov=c[6];st.cam.position.set(c[0],c[1],c[2]);st.cam.lookAt(c[3],c[4],c[5]);st.cam.updateProjectionMatrix();st.sync();st.render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(gl.isContextLost())throw Error('graphics crashed (context lost), so no real time for this frame');return(performance.now()-a)/1000};
  if(O.video){window.stats=()=>({geo:R.info.memory.geometries,tex:R.info.memory.textures,prog:R.info.programs.length,calls:R.info.render.calls,tri_M:+(R.info.render.triangles/1e6).toFixed(1)});window.frame=t=>{one(t);return R.domElement.toDataURL('image/jpeg',.93)};say('READY FOR VIDEO');return}
  mark(name+', first frame');await wait();say('First frame (includes setup): '+one(0).toFixed(2)+' s');
  const times=[];const N=O.at?O.at.length:O.frames||10;for(let i=0;i<N;i++){mark(name+', frame '+(i+1));await wait();const s=one(O.at?O.at[i]:i*6/Math.max(1,N-1));times.push(s);say('Frame '+(i+1)+' of '+N+': '+s.toFixed(2)+' s')}
  const avg=times.reduce((a,b)=>a+b)/N;say('\nAverage: '+avg.toFixed(2)+' s per frame');say('60 s video (1800 frames), drawing only: about '+Math.ceil(avg*1800/60)+' minutes');say('\nTake a screenshot of this and send it to me.');mark('done')
 }catch(e){say('Error: '+e.message)}}
document.getElementById('b1').onclick=()=>run(false);document.getElementById('b2').onclick=()=>run(true);say('Ready. Start with button 1.');
