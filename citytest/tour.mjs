/* node tour.mjs scene   env: DIR, LO, HI (frame numbers at FPS), FPS, W, H, TIMES="0.5,2" for stills, LIGHT=1 lighter city */
import {chromium} from 'playwright';import fs from 'fs';
const[scene]=process.argv.slice(2),E=process.env,fps=+(E.FPS||24),out=E.DIR||'frames';fs.mkdirSync(out,{recursive:true});
const br=await chromium.launch({...(E.CHROME?{executablePath:E.CHROME}:{}),args:['--no-sandbox','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog','--disable-gpu-process-crash-limit']});
const p=await br.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(o=>{window.OPT=o},{scene,w:+(E.W||1920),h:+(E.H||1080),cityOpt:E.LIGHT?{full:0,top:true,lod:false}:undefined});
let t0=Date.now();await p.goto('file://'+process.cwd()+'/tour.html');await p.waitForFunction(()=>window.ready||window.fail,null,{polling:1000});
const fail=await p.evaluate(()=>window.fail);if(fail){console.log(fail);process.exit(1)}console.log(scene,'built in',(Date.now()-t0)/1000);
const list=E.TIMES?E.TIMES.split(',').map((t,i)=>[i,+t]):[...Array(+E.HI-+E.LO)].map((_,k)=>[+E.LO+k,(+E.LO+k)/fps]);
for(const[i,t]of list){t0=Date.now();const u=await p.evaluate(t=>window.frame(t),t),d=Buffer.from(u.split(',')[1],'base64');fs.writeFileSync(`${out}/${String(i).padStart(5,'0')}.jpg`,d);console.log('TIMING',scene,i,(Date.now()-t0)/1000,d.length)}
await br.close();
