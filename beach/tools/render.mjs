/* node tools/render.mjs <part> <parts> <outdir> : build once, then render this part's frames (every <parts>-th frame, so heavy shots are shared) */
import {open} from './browser.mjs';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),[part,parts,out]=[+process.argv[2],+process.argv[3],process.argv[4]];
const job=JSON.parse(fs.readFileSync(root+'/job.json')),T0=Date.now(),log=m=>console.log(`[p${part} +${((Date.now()-T0)/1000).toFixed(0)}s] ${m}`);
fs.mkdirSync(out,{recursive:true});
const {p,close}=await open(root,'index.html');p.setDefaultTimeout(0);p.on('console',m=>{if(/STATS/.test(m.text()))log(m.text())});p.on('crash',()=>{log('FAIL page crashed');process.exit(1)});
const total=await p.evaluate(async()=>{window.draw=await S.build();return S.FRAMES});
const all=job.mode==='stills'?job.frames:Array.from({length:total},(_,i)=>i),mine=all.filter((_,i)=>i%parts===part);
log(`built. ${total} frames in the film, this part renders ${mine.length}`);
for(const f of mine){const a=Date.now(),u=await p.evaluate(f=>window.draw(f),f);fs.writeFileSync(`${out}/${String(f).padStart(5,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'));log(`frame ${f} ${((Date.now()-a)/1000).toFixed(1)}s`)}
await close();log('PASS');
