/* node tools/worker.mjs <tag> <outdir> <frame,frame,...> : build once, warm up, render the listed frames, log everything */
import {open} from './browser.mjs';import {root} from './check.mjs';import fs from 'fs';
const [tag,out,list]=process.argv.slice(2),frames=list.split(',').map(Number),REUSE=process.env.REUSE_SHADOWS!=='0';
const T0=Date.now(),log=m=>console.log(`[${tag} +${((Date.now()-T0)/1000).toFixed(0)}s] ${m}`);
fs.mkdirSync(out,{recursive:true});log('starting Chrome');
const {p,close}=await open(root);p.on('console',m=>{if(/STATS/.test(m.text()))log(m.text())});p.on('crash',()=>log('FAIL: page crashed'));
log('building the city (processor work, GPU stays idle here)');
const info=await p.evaluate(async()=>{const T=LIB.T,s=await import('./09_scenes/vizag_shot.js'),[W,H]=s.size;await LIB.load(...s.parts);
 const{makeRenderer}=await import('./00_core/ricks_style_kit.js'),{makeStage}=await import('./00_core/stage.js');const R=makeRenderer(W,H),st=makeStage(R),world=new T.Group();st.cam.aspect=W/H;const tick=await s.build(LIB,world);
 st.show({group:world,setNight(){},update(){}});st.setNight(!!s.night);const q=s.shadow,v=new T.Vector3(...q.at),d=st.sun.position.clone().sub(st.c).normalize(),h=q.half;Object.assign(st.sun.shadow.camera,{left:-h,right:h,top:h,bottom:-h,near:1,far:320});st.sun.shadow.camera.updateProjectionMatrix();st.sun.shadow.mapSize.set(3072,3072);st.sun.shadow.map?.dispose();st.sun.shadow.map=null;st.sun.target.position.copy(v);st.sun.position.copy(v).addScaledVector(d,130);st.cam.near=.05;
 window.R=R;window.frame=t=>{const c=s.camera(t);tick&&tick(t);st.cam.fov=c[6]||45;st.cam.position.set(c[0],c[1],c[2]);st.cam.lookAt(c[3],c[4],c[5]);st.cam.updateProjectionMatrix();st.sync();st.render();const g=R.getContext();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));return R.domElement.toDataURL('image/jpeg',.92)};
 let lod=0;world.traverse(o=>{if(o.isLOD)lod++});const g=R.getContext();
 return{fps:s.fps,seconds:s.seconds,size:W+'x'+H,lod,gpu:g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}});
log(`built. size ${info.size}, buildings with distance detail: ${info.lod}`);log('RENDERER '+info.gpu);
const draw=t=>p.evaluate(t=>window.frame(t),t),sec=a=>((Date.now()-a)/1000).toFixed(1);
// draw the opening view once in every part: loads the scene and gives every part the same shadows
let a=Date.now();await draw(0);log(`WARMUP done in ${sec(a)}s`);
if(REUSE){await p.evaluate(()=>{R.shadowMap.autoUpdate=false});log('SHADOWS reused')}
const times=[];for(const f of frames){const b=Date.now(),u=await draw(f/info.fps);fs.writeFileSync(`${out}/${String(f).padStart(5,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'));times.push(+sec(b));log(`frame ${f} ${sec(b)}s`)}
const lost=await p.evaluate(()=>R.getContext().isContextLost());log(`RESULT frames=${times.length} average=${(times.reduce((x,y)=>x+y,0)/times.length).toFixed(2)}s contextLost=${lost}`);await close();
const bad=!info.lod||lost||times.length!==frames.length;if(bad){log('FAIL');process.exit(1)}log('PASS: game approach on, all frames drawn');
