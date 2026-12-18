// asset check sheet (round 1/2/3): node assetsheet.mjs car,car:open,gopuram  ->  asheet.png
// Every asset stands beside a stickman (height and placement). "name:state" calls asset.userData.state(state) if present.
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const items = (process.argv[2] || '').split(',').filter(Boolean), cols = Math.min(3, items.length), rows = Math.ceil(items.length / cols), TW = 640, TH = 720;
const names = [...new Set(items.map((s) => s.split('@')[0].split(':')[0]))];
writeFileSync('_as_in.js', `
import {THREE, makeSky, lightEnv} from './common.js';
import {CAST, FACE, drawStick, rest} from './stick.js';
import {actor} from './actor.js';
import {paintAll} from './look.js';
${names.map((n) => `import ${n} from './assets/${n}.js';`).join('\n')}
const lib = {${names.join(',')}};
const items = ${JSON.stringify(items)}, cols = ${cols}, rows = ${rows}, TW = ${TW}, TH = ${TH};
const out = document.createElement('canvas'); out.width = cols * TW; out.height = rows * TH; document.body.append(out); const oc = out.getContext('2d');
const r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); r.setSize(TW, TH); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.08;
const sky = makeSky();
items.forEach((it, i) => {
  const [ns, view = '3q'] = it.split('@'); const [n, st] = ns.split(':'); const scene = new THREE.Scene(); scene.background = sky; lightEnv(r, scene, sky);
  scene.add(new THREE.HemisphereLight('#cfe6ff', '#6a8a3a', 1.1));
  const sun = new THREE.DirectionalLight('#ffe8bc', 3); sun.position.set(7, 12, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -14, right: 14, top: 14, bottom: -14, far: 60}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({color: '#b9a98a', roughness: 1})); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr);
  const a = lib[n]({state: st}); scene.add(a); paintAll(a); a.userData.state?.(st); a.userData.update?.(3);
  const b = new THREE.Box3().setFromObject(a); const man = actor(scene); man.draw((c) => drawStick(c, CAST.man, rest({face: FACE.calm})));
  const fb = view === 'front' || view === 'back'; const mx = fb ? (b.max.x + b.min.x) / 2 : b.max.x + 0.8, mz = fb ? b.max.z + 0.55 : Math.min(b.max.z + 0.3, 1.5); man.root.position.set(mx, 0, mz);
  const bb = new THREE.Box3().setFromObject(a).union(new THREE.Box3(new THREE.Vector3(mx - 0.4, 0, mz), new THREE.Vector3(mx + 0.4, 1.45, mz)));
  const c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3()), cam = new THREE.PerspectiveCamera(32, TW / TH, 0.1, 400); cam.layers.enableAll();
  const T = 2 * Math.tan(cam.fov * Math.PI / 360), H = s.y * 0.95 / T, dir = {'3q': [0.5, 0.86], side: [0, 1], front: [1, 0.04], back: [-1, 0.04]}[view] || [0.5, 0.86]; let d;
  if (view === 'top') { d = Math.max(H, s.x * 0.8 / 0.6) + 0.4; cam.position.set(c.x + d * 0.3, c.y + d * 0.7, c.z + d * 0.7); cam.lookAt(c.x, 0.2, c.z); }
  else { const wp = view === 'side' ? s.x : view === '3q' ? s.x * 0.8 + s.z * 0.5 : s.z; d = Math.max(H, wp / 0.42) + (view === 'side' ? s.z : s.x) * 0.5; cam.position.set(c.x + d * dir[0], c.y + s.y * 0.1 + 0.4, c.z + d * dir[1]); cam.lookAt(c.x, c.y * 0.9, c.z); }
  man.root.rotation.y = Math.atan2(cam.position.x - mx, cam.position.z - mz);
  r.render(scene, cam); oc.drawImage(r.domElement, (i % cols) * TW, Math.floor(i / cols) * TH);
  oc.fillStyle = '#000a'; oc.fillRect((i % cols) * TW, Math.floor(i / cols) * TH, 190, 26); oc.fillStyle = '#fff'; oc.font = '18px sans-serif'; oc.fillText(it + '  h=' + s.y.toFixed(1), (i % cols) * TW + 6, Math.floor(i / cols) * TH + 19);
});
window.done = true;`);
execSync('npx esbuild _as_in.js --bundle --format=iife --outfile=_as_b.js --log-level=warning');
writeFileSync('_as.html', '<!doctype html><body style="margin:0"><script src="_as_b.js"></script></body>');
const b = await chromium.launch({executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage({viewport: {width: cols * TW, height: rows * TH}});
p.on('pageerror', (e) => { console.log('ERR', e.message); }); p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await p.goto(`file://${process.cwd()}/_as.html`); await p.waitForFunction('window.done', null, {timeout: 120000});
await p.screenshot({path: 'asheet.png'}); await b.close();
