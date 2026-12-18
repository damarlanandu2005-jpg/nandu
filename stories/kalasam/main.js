// "Kalasam" short (Telugu, 33.6 s). Voice lines (from voicetimes, gap 0.35): see SHOTS. Narrator only: nobody speaks, so mouths stay closed.
import {THREE, mat, group, add, sprite, dotT} from '../../engine/common.js';
import {CAST, FACE, drawStick, rest, lerp, span, clamp, namaste} from '../../engine/stick.js';
import {actor} from '../../engine/actor.js';
import {paintTex, paintAll} from '../../engine/look.js';
import {makeGrade} from '../../engine/grade.js';
import {makeWorld} from '../../engine/world.js';
import {makeCamera} from '../../engine/camera.js';
import {place, checkPlacement} from '../../engine/place.js';
import gopuram from '../../engine/assets/buildings/gopuram.js';
import kalasam from '../../engine/assets/props/kalasam.js';
import templeWall from '../../engine/assets/props/templeWall.js';
import paddy from '../../engine/assets/nature/paddy.js';
import tree from '../../engine/assets/nature/tree.js';
import palm from '../../engine/assets/nature/palm.js';
import bike from '../../engine/assets/vehicles/bike.js';
import streetLamp from '../../engine/assets/props/streetLamp.js';
import timeline from './weather.json';
import fontUrl from '../../engine/node_modules/@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-800-normal.woff2';
const W = 1080, H = 1920, TOTAL_S = 33.6, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W * SCALE, H * SCALE);
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, W / H, 0.05, 600); camera.layers.enableAll();
const world = makeWorld({renderer, scene, camera, timeline, focus: new THREE.Vector3(2, 0, -4), shadow: 30}), grade = makeGrade(renderer, Math.round(W * SCALE), Math.round(H * SCALE));
/* ---------- ground: earth everywhere, stone paving in the temple plaza ---------- */
const earth = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({map: paintTex('earth', {repeat: [60, 60]}), roughness: 1})); earth.rotation.x = -Math.PI / 2; earth.position.y = -0.01; earth.receiveShadow = true; scene.add(earth);
const pav = new THREE.Mesh(new THREE.PlaneGeometry(30, 26), new THREE.MeshStandardMaterial({map: paintTex('stone', {repeat: [15, 13]}), roughness: 0.9})); pav.rotation.x = -Math.PI / 2; pav.position.set(0, 0.012, 3); pav.receiveShadow = true; scene.add(pav);
/* ---------- the temple ---------- */
const GZ = -10, gop = place(scene, gopuram({tiers: 6}), {z: GZ, name: 'gopuram'});
const wallW = [[-8.85, 'wallL1'], [-18.85, 'wallL2'], [8.85, 'wallR1'], [18.85, 'wallR2']]; wallW.forEach(([x, n]) => place(scene, templeWall({length: 10}), {x, z: GZ, name: n}));
[[-6, -16.5, 7.5, 1, 'neemBackL'], [6.5, -16, 6.5, 4, 'neemBackR'], [-15, -15.5, 8, 6, 'neemFarL'], [16, -15.5, 7, 8, 'neemFarR']].forEach(([x, z, h, s, n]) => place(scene, tree({height: h, seed: s}), {x, z, name: n}));
[[-9.5, -7.5, 8, 'palmL1'], [10, -7.5, 9, 'palmR1'], [-21.5, -5, 7, 'palmL2'], [24, -11, 8, 'palmR2']].forEach(([x, z, h, n], i) => place(scene, palm({height: h, lean: i % 2 ? -0.4 : 0.5, seed: i + 2}), {x, z, name: n, overlapOK: ['wallL1', 'wallR1', 'wallR2', 'wallL2']}));
place(scene, tree({height: 3.4, seed: 5}), {x: -8.5, z: 1.5, name: 'plazaTreeL'});
place(scene, bike({paint: 'teal', size: 0.9}), {x: -3.4, z: 8, face: 0.6, name: 'bike'}); place(scene, tree({height: 2.4, seed: 11}), {x: 3.6, z: 7.6, name: 'saplingFront'}); place(scene, tree({height: 3, seed: 7}), {x: 9.5, z: 6.5, name: 'plazaTreeR'});
place(scene, streetLamp({base: 18}), {x: -5.5, z: 8.5, name: 'lampL'}); place(scene, streetLamp({base: 18, phase: 2}), {x: 5.5, z: 8.5, face: Math.PI, name: 'lampR'});
const field = place(scene, paddy({w: 9, d: 7, grow: 0.05, density: 26}), {x: 22, z: 1.5, name: 'paddy', ground: true});
place(scene, paddy({w: 8, d: 6, grow: 1, ripe: 0.6, density: 18, seed: 5}), {x: 23, z: -6.5, name: 'paddyOld', ground: true}); place(scene, paddy({w: 7, d: 6, grow: 1, density: 18, seed: 9}), {x: 32, z: 2, name: 'paddyFar', ground: true});
[[16, -5.5, 8, 'palmField3'], [29, -3, 7, 'palmField4']].forEach(([x, z, h, n], i) => place(scene, palm({height: h, lean: i % 2 ? 0.4 : -0.5, seed: i + 20}), {x, z, name: n}));
[].forEach(([x, z, h, n], i) => place(scene, tree({height: h, seed: i + 30}), {x, z, name: n}));
/* ---------- kalasam on the gopuram: closed ones, an open one with seeds, one that is lifted and replaced ---------- */
const kc = gop.userData.kalasams[2], ky = gop.userData.top - 0.1, KP = new THREE.Vector3(0, ky, GZ);
const kcut = kalasam({size: 0.7, cut: 1}); kcut.position.copy(KP); kcut.rotation.y = -Math.PI / 2; kcut.visible = false; scene.add(kcut);
const knew = kalasam({size: 0.7}); knew.position.copy(KP); knew.visible = false; scene.add(knew);
const gold = mat('#e2a92c', 0.3, 0.75); gold.userData.pal = 'gold'; const ped = add(new THREE.CylinderGeometry(0.22, 0.28, 0.14, 16), gold, KP.x, KP.y - 0.04, KP.z, scene); ped.visible = false;
const rope = mat('#8a6a44', 0.9), ropes = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), rope); m.visible = false; scene.add(m); return m; });
const setRope = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.visible = true; };
paintAll(scene); world.register(scene);
/* ---------- glints (the "treasure"), flashes, falling seeds ---------- */
const glints = Array.from({length: 90}, (_, i) => { const s = sprite(dotT, '#ffd36a', scene, {opacity: 0, fog: false}); s.material.blending = THREE.AdditiveBlending; s.material.depthWrite = false; const r = (k) => { const v = Math.sin((i + 1) * 91.3 + k * 17.7) * 43758.5; return v - Math.floor(v); };
  s.userData = {x: (r(1) - 0.5) * 9, y: 0.6 + r(2) * (gop.userData.height - 0.6), z: GZ + 1.9 + r(3) * 0.6, ph: r(4) * 6.3, sz: 0.25 + r(5) * 0.35, sp: 2 + r(6) * 2.5}; s.position.set(s.userData.x, s.userData.y, s.userData.z); return s; });
const flash = sprite(dotT, '#fff0b0', scene, {opacity: 0, fog: false}); flash.material.blending = THREE.AdditiveBlending; flash.material.depthWrite = false; flash.position.copy(KP).add(new THREE.Vector3(0, 0.5, 0.6));
const SEEDS = 80, sg = new THREE.SphereGeometry(0.035, 6, 5), seeds = Array.from({length: 6}, (_, k) => { const m = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({color: ['#e6b94a', '#d8a02e', '#c2432f', '#4f8a2e', '#7a4a2a', '#efe6c8'][k], roughness: 0.6}), SEEDS); m.frustumCulled = false; m.castShadow = false; scene.add(m); return m; });
const rn = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, MX = new THREE.Matrix4();
/* ---------- people ---------- */
const hero = actor(scene), ex1 = actor(scene, 300), ex2 = actor(scene, 300), EX2 = {hair: '#241a18', top: 'kurta', c1: '#f1e7cf', c2: '#d28a2a', tilak: true};
const walkQ = (q, yaw) => rest({yaw, lean: yaw ? 0.08 : 0, hip: [0, 0.45 + Math.abs(Math.cos(q)) * 0.03], fA: [0.11 + Math.sin(q) * 0.18 * (yaw ? 1 : 0), 0.02 + Math.max(0, Math.cos(q)) * 0.11], fB: [-0.11 - Math.sin(q) * 0.18 * (yaw ? 1 : 0), 0.02 + Math.max(0, -Math.cos(q)) * 0.11], kB: yaw ? 1 : -1, hA: [0.27 + Math.sin(q) * 0.03, 0.46], hB: [-0.27 - Math.sin(q) * 0.03, 0.46], face: FACE.calm});
const face2cam = (a, x, z) => { a.root.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z); };
/* ---------- camera: one shot per voice line (t = when the line starts) ---------- */
const cam = makeCamera(camera, [
  {t: 0,     pos: [0, 2.2, 17],             look: [0, 5.5, -10],       fov: 62, to: {pos: [0, 3.4, 12.5], look: [0, 7.2, -10], fov: 60}, move: 4.8},               // 1 wide: every old temple has a treasure
  {t: 5.18,  fly: 0.7, pos: [-6.5, 1.6, 10],          look: [-3.6, 1.3, 5.5],    fov: 50, to: {pos: [-4.2, 1.55, 9.4], look: [-2.2, 1.3, 5.5]}, move: 1.9},                   // 2 but we do not notice (man walks past)
  {t: 7.61,  fly: 0.9, pos: [2.2, 1.4, 9.2],          look: [-1.2, 1.4, 5.5],    fov: 42, to: {pos: [1.2, 1.45, 8.2], fov: 38}, move: 3.5},                                    // 3 we even bow and go
  {t: 11.36, fly: 0.9, pos: [0, 1.4, 9],              look: [0, 2, -10],         fov: 55, move: 0.5},                                                                          // 4 "that is..." (tilt up)
  {t: 12.08, fly: 0.75, pos: [3.2, ky + 0.9, -4.8], look: [0, ky + 0.7, GZ], fov: 40, to: {pos: [2.2, ky + 0.9, -6.2], fov: 34}, move: 2.2},                         // 5 the kalasam on the gopuram
  {t: 14.39, pos: [0.6, ky + 0.75, -6.9],   look: [0, ky + 0.55, GZ],  fov: 34, to: {pos: [0.3, ky + 0.7, -7.7], fov: 30}, move: 3.8},                               // 6 seeds inside, for future generations
  {t: 18.47, fly: 0.6, pos: [4.4, ky + 1.2, -5.2],    look: [0, ky + 2.5, GZ],   fov: 50, to: {pos: [-3.6, ky + 3.0, -5.4], look: [0, ky + 3.4, GZ], fov: 55}, move: 4.8},   // 7-8 replaced every 10 to 12 years
  {t: 23.85, fly: 1.3, pos: [15, 2.3, 8.5], look: [22, 0.6, 0],        fov: 55, to: {pos: [18.5, 2.0, 6.5], look: [22, 0.5, 0], fov: 50}, move: 3.4},                // 9 seeds grow crops again
  {t: 27.51, fly: 1.0, pos: [15, 1.55, 8.2], look: [15.4, 1.35, 3.0],  fov: 38, to: {pos: [15.1, 1.5, 7.2], fov: 34}, move: 1.7},                                   // 10 did you know?
  {t: 29.25, pos: [16.4, 1.6, 7.0],         look: [15.4, 1.4, 3.0],    fov: 36, to: {pos: [15.8, 1.55, 6.2]}, move: 1.2},                                            // 11 tell in the comments
  {t: 30.5,  fly: 0.9, pos: [14, 3.2, 15],  look: [8, 5, GZ],          fov: 60, to: {pos: [8, 4, 17], look: [4, 5.5, GZ]}, move: 3},                                 // 12 subscribe (pull back to the temple)
], {total: TOTAL_S});
/* ---------- captions and graphics (drawn on top of the 3D picture) ---------- */
const CAPS = [[0, 5.0, 'ప్రతి పాత గుడిలోనూ మనకు తెలియని కొన్ని కోట్ల విలువైన నిధులు ఉంటాయి…'], [5.18, 7.3, 'కానీ మనం వాటిని పట్టించుకోం.'], [7.61, 11.2, 'అసలు విషయం ఏంటంటే, మనం వాటికి మొక్కి మరీ వెళ్తాం!'], [11.36, 14.3, 'అదే—గుడి గోపురం పైన ఉండే కలశం!'], [14.39, 18.3, 'అందులో మన భవిష్యత్ తరాల కోసం విత్తనాలు భద్రపరుస్తారు.'], [18.47, 23.6, 'అందుకే ప్రతి 10 లేదా 12 ఏళ్లకు ఒకసారి ఆ కలశాలను మారుస్తారు.'], [23.85, 27.3, 'అలా తీసిన విత్తనాలతో మళ్లీ పంటలు కూడా పండించవచ్చు!'], [27.51, 29.1, 'మీకు ఈ విషయం ముందే తెలుసా?'], [29.25, 30.4, 'కామెంట్‌లో చెప్పండి!'], [30.5, 33.6, 'ఇలాంటి వీడియోల కోసం సబ్‌స్క్రైబ్ చేయండి!']];
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; const cx = out.getContext('2d'); let fontOK = false;
const rrect = (x, y, w, h, r) => { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); };
function wrap(text, maxW) { const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const t = cur ? cur + ' ' + w : w; if (cx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur); return lines; }
function caption(t) { const c = CAPS.find((q) => t >= q[0] && t < q[1]); if (!c) return; const u = ease((t - c[0]) / 0.18), size = 64; cx.save(); cx.translate(W / 2, 1360); cx.scale(0.88 + 0.12 * u, 0.88 + 0.12 * u); cx.globalAlpha = u; cx.font = `800 ${size}px NT`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  const L = wrap(c[2], 900); L.forEach((l, i) => { const y = (i - (L.length - 1) / 2) * size * 1.5; cx.lineWidth = 14; cx.strokeStyle = '#120a06'; cx.strokeText(l, 0, y); cx.fillStyle = '#fffdf4'; cx.fillText(l, 0, y); }); cx.restore(); }
function banner() { cx.save(); cx.font = '800 50px NT'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; const s = 'గుడిలో దాగిన కోట్ల నిధి!', w = cx.measureText(s).width + 90; rrect(W / 2 - w / 2, 250, w, 120, 26); cx.fillStyle = 'rgba(255,255,255,.96)'; cx.fill(); cx.fillStyle = '#2a1608'; cx.fillText(s, W / 2, 312); cx.restore(); }
function pop(t, a, b, fn) { if (t < a || t > b) return; const u = ease((t - a) / 0.25), d = ease((b - t) / 0.2); cx.save(); cx.globalAlpha = Math.min(u, d); fn(0.8 + 0.2 * u + Math.sin((t - a) * 9) * 0.02 * (1 - u)); cx.restore(); }
function gfx(t) {
  pop(t, 19.55, 23.3, (k) => { cx.translate(W / 2, 640); cx.scale(k, k); cx.font = '800 220px NT'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.lineWidth = 26; cx.strokeStyle = '#2a1204'; cx.strokeText('10–12', 0, 0); cx.fillStyle = '#ffd23c'; cx.fillText('10–12', 0, 0); cx.font = '800 96px NT'; cx.strokeText('ఏళ్లు', 0, 150); cx.fillStyle = '#fff'; cx.fillText('ఏళ్లు', 0, 150); });
  pop(t, 27.6, 29.2, (k) => { cx.translate(W * 0.78, 560 + Math.sin(t * 6) * 10); cx.rotate(0.15 * Math.sin(t * 5)); cx.scale(k, k); cx.font = '800 300px NT'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = 30; cx.lineJoin = 'round'; cx.strokeStyle = '#2a1204'; cx.strokeText('?', 0, 0); cx.fillStyle = '#ffd23c'; cx.fillText('?', 0, 0); });
  pop(t, 29.3, 30.45, (k) => { cx.translate(W / 2, 600); cx.scale(k, k); rrect(-230, -110, 460, 220, 60); cx.fillStyle = '#fff'; cx.fill(); cx.lineWidth = 10; cx.strokeStyle = '#2a1204'; cx.stroke(); cx.beginPath(); cx.moveTo(-70, 108); cx.lineTo(-110, 190); cx.lineTo(0, 108); cx.closePath(); cx.fillStyle = '#fff'; cx.fill(); cx.stroke(); for (let i = 0; i < 3; i++) { const on = ((t - 29.3) * 4) % 4 > i; cx.beginPath(); cx.arc(-110 + i * 110, 0, 30 * (on ? 1 : 0.6), 0, 7); cx.fillStyle = on ? '#e2432f' : '#b5aaa0'; cx.fill(); } });
  pop(t, 30.7, 33.7, (k) => { const press = ease((t - 32.1) / 0.2), done = t > 32.2; cx.translate(W / 2 - 40, 640); cx.scale(k * (1 - 0.06 * Math.sin(press * Math.PI)), k * (1 - 0.06 * Math.sin(press * Math.PI))); rrect(-300, -80, 600, 160, 80); cx.fillStyle = done ? '#7d7770' : '#e22b2b'; cx.fill(); cx.lineWidth = 10; cx.strokeStyle = '#2a1204'; cx.stroke();
    cx.font = '800 60px NT'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText(done ? 'సబ్‌స్క్రైబ్డ్' : 'సబ్‌స్క్రైబ్', 20, 4);
    cx.save(); cx.translate(380, 0); cx.rotate(done ? Math.sin((t - 32.2) * 18) * 0.35 * Math.max(0, 1 - (t - 32.2)) : 0); cx.beginPath(); cx.moveTo(-34, 30); cx.quadraticCurveTo(-34, -40, 0, -46); cx.quadraticCurveTo(34, -40, 34, 30); cx.lineTo(44, 40); cx.lineTo(-44, 40); cx.closePath(); cx.fillStyle = '#ffd23c'; cx.fill(); cx.lineWidth = 8; cx.strokeStyle = '#2a1204'; cx.stroke(); cx.beginPath(); cx.arc(0, 52, 11, 0, 7); cx.fillStyle = '#2a1204'; cx.fill(); cx.restore(); });
}
/* ---------- one frame ---------- */
window.frame = (t) => {
  cam.set(t);
  // glints: strong while the voice speaks about the treasure and the kalasam, calm otherwise
  const gi = (t < 5.2 ? 1 : t > 11.3 && t < 18.4 ? 0.9 : 0.3) * (t > 23.8 ? 0 : 1); glints.forEach((s) => { const d = s.userData; s.material.opacity = gi * Math.pow(Math.max(0, Math.sin(t * d.sp + d.ph)), 3) * 0.95; s.scale.setScalar(d.sz * (0.7 + 0.3 * Math.sin(t * d.sp + d.ph))); });
  // kalasam: closed -> opened (seeds) -> lifted on ropes -> new one lowered
  const open = t >= 14.38 && t < 18.6, lift = ease((t - 19.5) / 2.4), lifting = t >= 19.3 && t < 21.9, lower = ease((t - 22.0) / 1.0), lowering = t >= 21.9 && t < 23.1;
  kc.visible = !open && t < 19.5 || t >= 23.1 && false; kcut.visible = open; knew.visible = lowering || t >= 23.1; ped.visible = (t >= 19.5 && t < 23.0);
  kc.visible = (!open && t < 19.5); const old = KP.clone().add(new THREE.Vector3(0, 4.5 * lift, 0)), nw = KP.clone().add(new THREE.Vector3(0, 4.5 * (1 - lower), 0));
  if (lifting) { kc.visible = true; kc.position.set(0, old.y - GZ * 0, 0); kc.position.copy(old).sub(gop.position); kc.rotation.y = lift * 3; } else { kc.position.set(KP.x, KP.y, KP.z).sub(gop.position); kc.rotation.y = 0; }
  if (lowering) knew.position.copy(nw); else knew.position.copy(KP);
  ropes.forEach((r, i) => { r.visible = false; const top = new THREE.Vector3((i ? 1 : -1) * 0.5, KP.y + 7, GZ - 0.5); if (lifting) setRope(r, old.clone().add(new THREE.Vector3((i ? 1 : -1) * 0.32, 0.75, 0)), top); else if (lowering) setRope(r, nw.clone().add(new THREE.Vector3((i ? 1 : -1) * 0.32, 0.75, 0)), top); });
  const fl = Math.max(Math.exp(-Math.pow((t - 14.38) * 5, 2)), Math.exp(-Math.pow((t - 12.4) * 4, 2)) * 0.8, Math.exp(-Math.pow((t - 22.0) * 5, 2)), Math.exp(-Math.pow((t - 23.0) * 5, 2)) * 0.7); flash.material.opacity = fl * 0.9; flash.scale.setScalar(2.2 + fl * 3); flash.position.set(KP.x, KP.y + 0.5 + (lifting ? 4.5 * lift : 0), KP.z + 0.9);
  // seeds fall into the field (24.3 - 26.2), the plants grow while the line says so
  const fx = field.position.x, fz = field.position.z; seeds.forEach((m, k) => { let n = 0; for (let i = k; i < SEEDS * 6; i += 6) { const j = Math.floor(i / 6), t0 = 24.2 + rn(i, 1) * 0.9, a = t - t0; if (a < 0 || a > 1.6) continue; const y = 14 - 11 * a * a - 0.0; if (y < 0.1) continue; MX.makeTranslation(fx + (rn(i, 2) - 0.5) * 8, y, fz + (rn(i, 3) - 0.5) * 6); m.setMatrixAt(n++, MX); } m.count = n; m.instanceMatrix.needsUpdate = true; });
  field.userData.setGrow(ease((t - 24.9) / 2.5)); field.userData.update(t, world);
  // people
  const walkRight = (x0, x1, a, b, tt) => lerp(x0, x1, clamp((tt - a) / (b - a)));
  let hx, hz = 5.5, pose; const vis = t < 17.5 || t > 22.6;
  if (t < 7.2) { hx = walkRight(-9, -1.6, 0, 7.2, t); pose = walkQ(t * 5.2, 1); }
  else if (t < 10.4) { hx = -1.6; const b = ease((t - 8.4) / 0.5) * (1 - ease((t - 9.3) / 0.5)); pose = rest({hip: [0, 0.45 - b * 0.03], lean: 0.02 + b * 0.16, tilt: 0.05 + b * 0.1, hA: [0.06, 0.78], hB: [-0.06, 0.78], face: FACE.calm, over: (c, h) => namaste(c, h)}); }
  else if (t < 22.6) { hx = walkRight(-1.6, 15.4, 10.4, 22.6, t); hz = lerp(5.5, 3.0, clamp((t - 10.4) / 12.2)); pose = walkQ(t * 5.2, 1); }
  else { hx = 15.4; hz = 3.0; const q = t > 29.2; pose = rest({hip: [0, 0.45], tilt: 0.04 * Math.sin(t * 2), hA: [q ? 0.3 : 0.27, q ? 0.7 : 0.5], hB: [-0.27, 0.46], face: t < 29.2 ? FACE.shock : FACE.laugh}); }
  hero.root.visible = vis; hero.root.position.set(hx, 0.012, hz); face2cam(hero, hx, hz); hero.card.material.color.copy(world.mood?.char ?? new THREE.Color('#fff')); hero.draw((c) => drawStick(c, CAST.man, pose));
  const x1 = walkRight(13, -13, 0, 16, t); ex1.root.visible = t < 16; ex1.root.position.set(x1, 0.012, 3.4); face2cam(ex1, x1, 3.4); ex1.card.material.color.copy(world.mood?.char ?? new THREE.Color('#fff')); ex1.draw((c) => drawStick(c, CAST.woman, walkQ(t * 4.6 + 1, -1)));
  const x2 = walkRight(-13, 12, 2, 20, t); ex2.root.visible = t > 2 && t < 20; ex2.root.position.set(x2, 0.012, 2.2); face2cam(ex2, x2, 2.2); ex2.card.material.color.copy(world.mood?.char ?? new THREE.Color('#fff')); ex2.draw((c) => drawStick(c, EX2, walkQ(t * 4.2 + 2, 1)));
  const m = world.update(t); [hero, ex1, ex2].forEach((a) => a.card.material.color.copy(m.char));
  grade.render(scene, camera, m.grade, cam.fade(t));
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, out.width, out.height); cx.drawImage(renderer.domElement, 0, 0); cx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  if (fontOK) { banner(); gfx(t); caption(t); }
  return out.toDataURL('image/jpeg', 0.93);
};
window.placeReport = () => checkPlacement(cam.keys({every: 0.5})); window.camReport = () => cam.check();
window.TOTAL = Math.round(TOTAL_S * 24); window.FPS = 24;
new FontFace('NT', `url(${fontUrl})`, {weight: '800'}).load().then((f) => { document.fonts.add(f); fontOK = true; window.done = true; }).catch((e) => { console.error('font', e); window.done = true; });
