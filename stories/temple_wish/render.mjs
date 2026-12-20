import { chromium } from '../../engine/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const part = Number(process.argv[2] ?? 0);
const parts = Number(process.argv[3] ?? 4);
const preview = process.argv.includes('--preview');
const fps = 24, total = 20 * fps;
if (!Number.isInteger(part) || part < 0 || part >= parts || !Number.isInteger(parts) || parts < 1) throw Error('Invalid part');
const port = 8765;
const server = spawn('python3', ['-m', 'http.server', String(port), '--directory', resolve('stories/temple_wish')], {stdio: 'ignore'});
const delay = (ms) => new Promise(r => setTimeout(r, ms));
let browser;
try {
  await delay(1000);
  browser = await chromium.launch({executablePath: process.env.CHROME, args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
  const page = await browser.newPage({viewport: {width: 720, height: 1280}, deviceScaleFactor: 1});
  await page.addInitScript(() => {window.__CAPTURE = true;});
  page.on('pageerror', error => { console.error('PAGE ERROR:',error); process.exitCode = 1; });
  page.on('console', message => { if (message.type() === 'error') console.error('BROWSER:',message.text()); });
  page.on('requestfailed',request => console.error('REQUEST FAILED:',request.url(),request.failure()));
  const response = await page.goto(`http://127.0.0.1:${port}/`, {waitUntil: 'domcontentloaded',timeout: 120000});
  console.log('Scene HTTP status:',response.status());
  try {
    await page.waitForFunction(() => typeof window.storyFrameAt === 'function' && document.querySelector('#mesh-counter')?.textContent !== '0 meshes', null, {timeout: 40000});
  } catch(e) {
    console.error('Scene state:', await page.evaluate(() => ({title: document.title, mesh:document.querySelector('#mesh-counter')?.textContent, story:typeof window.storyFrameAt, body:document.body?.innerText?.slice(0,160)})));
    throw e;
  }
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.body.classList.add('film'));
  const list = preview ? [0,1.2,3.8,4.6,6,8.8,9,11.3,14.3,14.4,17,19.8].map(t => Math.round(t*fps))
    : Array.from({length: total}, (_,i) => i).filter(n => n % parts === part);
  const dir = preview ? 'preview' : 'frames';
  await mkdir(dir, {recursive: true});
  for (const n of list) {
    const state = await page.evaluate(t => window.storyFrameAt(t), n/fps);
    const jpg = await page.screenshot({type:'jpeg',quality:87,animations:'disabled'});
    await writeFile(`${dir}/${String(n).padStart(4,'0')}.jpg`,jpg);
    if (preview || n % 48 === 0) console.log(`${n}/${total}: shot ${state.shot}: ${state.caption}`);
  }
  await writeFile(`${dir}/part-${part}.json`, JSON.stringify({part,parts,fps,total,frames:list.length}));
} finally {
  if (browser) await browser.close();
  server.kill();
}
