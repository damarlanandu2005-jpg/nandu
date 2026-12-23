/* One part of the zoom video, drawn with the same page that ran on Colab. Writes frames LO..HI-1 and a timing line for each. */
import {chromium} from 'playwright';import fs from 'fs';
const lo=+process.env.LO,hi=+process.env.HI,out=process.env.DIR,T=()=>Date.now();fs.mkdirSync(out,{recursive:true});
const br=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-watchdog','--disable-gpu-process-crash-limit']});
const p=await br.newPage();p.setDefaultTimeout(0);await p.addInitScript(()=>{window.OPT={video:true}});
let t=T();await p.goto('file://'+process.cwd()+'/city.html');await p.waitForFunction(()=>document.getElementById('log').textContent.includes('Ready'));await p.click('#b2');
await p.waitForFunction(()=>/READY FOR VIDEO|Error:|CRASHED/.test(document.getElementById('log').textContent),null,{polling:2000});
const text=await p.textContent('#log');console.log(text);if(!text.includes('READY FOR VIDEO'))process.exit(1);console.log('open and build seconds',(T()-t)/1000);
for(let i=lo;i<hi;i++){t=T();const u=await p.evaluate(s=>window.frame(s),i/30),data=Buffer.from(u.split(',')[1],'base64');if(data.length<30000)throw Error('empty frame '+i);
 fs.writeFileSync(`${out}/${String(i).padStart(5,'0')}.jpg`,data);console.log('TIMING',JSON.stringify({frame:i,first_in_part:i===lo,seconds:(T()-t)/1000,...await p.evaluate(()=>window.stats())}))}
await br.close();
