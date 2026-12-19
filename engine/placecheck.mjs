// node placecheck.mjs <story entry>   story must set window.placeReport = () => checkPlacement(cams). Prints faults and a 4x6 map per camera key (digits = assets covering that cell).
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const entry = process.argv[2]; execSync(`npx esbuild ${entry} --bundle --format=iife --loader:.woff2=dataurl --loader:.txt=text --define:SCALE=0.05 --outfile=_pc.js --log-level=warning`);
writeFileSync('_pc.html', '<!doctype html><body style="margin:0"><script src="_pc.js"></script></body>');
const b = await chromium.launch({executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), p = await b.newPage();
p.on('pageerror', (e) => { console.log('ERR', e.message); process.exit(1); });
await p.goto(`file://${process.cwd()}/_pc.html`); await p.waitForFunction('window.done', null, {timeout: 120000});
const r = await p.evaluate(() => window.placeReport()); if (await p.evaluate(() => !!window.camReport)) console.log('camera:', JSON.stringify(await p.evaluate(() => window.camReport()))); console.log(r.faults.length ? 'FAULTS (' + r.faults.length + '):\n- ' + r.faults.join('\n- ') : 'no faults'); console.log('\nviews:\n' + r.views.join('\n')); await b.close();
