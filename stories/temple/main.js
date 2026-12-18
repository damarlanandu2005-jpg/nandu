// Test film: a man arrives by car at a South Indian Shiva temple and prays. No voice, a plain test of the pipeline.
import {THREE, mat, add, group, bx, cyl, canvasTex, makeSky, lightEnv, sprite, dotT, rr} from '../../engine/common.js';
import {CAST, FACE, face, drawStick, rest, lerp, span, clamp, namaste, aartiPlate} from '../../engine/stick.js';
import {actor} from '../../engine/actor.js';
import car from '../../engine/assets/car.js';
import gopuram from '../../engine/assets/gopuram.js';
import pillar from '../../engine/assets/pillar.js';
import lingamShrine from '../../engine/assets/lingamShrine.js';
import palm from '../../engine/assets/palm.js';
import templeWall from '../../engine/assets/templeWall.js';
import marigoldPot from '../../engine/assets/marigoldPot.js';
import kolam from '../../engine/assets/kolam.js';
import diya from '../../engine/assets/diya.js';

const FPS = 24, DURATION = 19, W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); document.body.append(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, W / H, 0.05, 500);
const sky = makeSky(); scene.background = sky; scene.fog = new THREE.FogExp2('#e2e4dc', 0.0075); lightEnv(renderer, scene, sky, 0.7);
scene.add(new THREE.HemisphereLight('#d6e8ff', '#8a7650', 1.15));
const sun = new THREE.DirectionalLight('#ffe2b0', 3.2); sun.position.set(-8, 20, 6); sun.target.position.set(0, 0, -10); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, {left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 70}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
const updates = [];

/* ---------- ground: sand, road, sidewalk, courtyard paving ---------- */
const tile = (base, line, rep, n = 4) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = rr(i, 1) > 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(40,30,20,.08)'; c.fillRect(rr(i, 2) * w, rr(i, 3) * h, 2 + rr(i, 4) * 5, 2 + rr(i, 5) * 5); } c.strokeStyle = line; c.lineWidth = 3; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * w / n, 0); c.lineTo(i * w / n, h); c.moveTo(0, i * h / n); c.lineTo(w, i * h / n); c.stroke(); } }, rep);
const plane = (w, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; scene.add(o); return o; };
plane(400, 400, mat('#cbb98f', 1), 0, 0, 0);
plane(200, 12.8, mat('#ffffff', 0.95, 0, {map: canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#4b4b52'; c.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { c.fillStyle = rr(i, 1) > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.1)'; c.fillRect(rr(i, 2) * w, rr(i, 3) * h, 2, 2); } c.fillStyle = '#e9e4d4'; c.fillRect(0, 4, w, 4); c.fillRect(0, h - 8, w, 4); c.fillRect(40, h / 2 - 3, 180, 6); c.fillRect(300, h / 2 - 3, 180, 6); }, [25, 1])}), 0, 0.01, 9.7);
bx(200, 0.12, 1.7, mat('#d7c9a8', 0.9), 0, 0.06, 2.65, scene, false); bx(200, 0.16, 0.2, mat('#b9ab8c', 0.9), 0, 0.08, 3.5, scene, false);
plane(30, 36, mat('#ffffff', 0.9, 0, {map: tile('#bdae93', 'rgba(90,70,50,.35)', [15, 18], 2)}), 0, 0.012, -17.5);

/* ---------- the temple: wall, gate tower, hall, shrine ---------- */
const gate = gopuram(); gate.position.set(0, 0, 0); scene.add(gate);
for (const s of [-1, 1]) { const w = templeWall({length: 26}); w.position.set(s * (3.85 + 13), 0, 0); scene.add(w); const sw = templeWall({length: 36}); sw.rotation.y = Math.PI / 2; sw.position.set(s * 15.8, 0, -18); scene.add(sw); }
const bw = templeWall({length: 32}); bw.position.set(0, 0, -36); scene.add(bw);
const shrine = lingamShrine(); shrine.position.set(0, 0.012, -22); scene.add(shrine); updates.push(shrine.userData.update);
bx(2.6, 0.14, 0.7, mat('#c9bba0', 0.85), 0, 0.07, -20.4, scene); bx(2.9, 0.1, 0.5, mat('#c9bba0', 0.85), 0, 0.05, -20.05, scene);
const pil = pillar({height: 2.9});
for (const z of [-6, -8.5, -11, -13.5]) for (const x of [-1.7, 1.7, -4.2, 4.2]) { const p = pil.clone(); p.position.set(x, 0.012, z); scene.add(p); }
bx(11.6, 0.34, 10.2, mat('#c25a35', 0.8, 0, {emissive: '#4a1a08', emissiveIntensity: 0.2}), 0, 3.35, -10.2, scene); bx(11.9, 0.14, 10.5, mat('#e3d4b0', 0.8), 0, 3.1, -10.2, scene);
for (const z of [-6, -8.5, -11, -13.5]) bx(11.4, 0.22, 0.42, mat('#9a8f84', 0.8), 0, 3.0, z, scene);
for (const [x, z] of [[0, -7.2], [0, -9.7], [0, -12.2]]) { const L = new THREE.PointLight('#ffb468', 4.5, 9, 2); L.position.set(x, 2.5, z); scene.add(L); add(new THREE.SphereGeometry(0.06, 10, 8), mat('#ffd890', 0.4, 0, {emissive: '#ffb050', emissiveIntensity: 1.6}), x, 2.62, z, scene, false); const gl = sprite(dotT, '#ffb050', scene, {opacity: 0.28, fog: false}); gl.position.set(x, 2.62, z); gl.scale.set(0.6, 0.6, 1); gl.material.blending = THREE.AdditiveBlending; }
for (const [x, z] of [[-1.2, -5.4], [1.2, -5.4], [-1.2, -14.2], [1.2, -14.2]]) { const d = diya({stand: 1.1, light: false}); d.position.set(x, 0.012, z); scene.add(d); updates.push(d.userData.update); }
for (const [x, z] of [[-0.6, -19.2], [0.6, -19.2], [-0.2, -19.5], [0.2, -19.5]]) { const d = diya({size: 0.8}); d.position.set(x, 0.012, z); scene.add(d); updates.push(d.userData.update); }

/* ---------- life around the gate: palms, flowers, kolam, hills, birds ---------- */
for (const [x, z, h, l, s] of [[-7, 2.7, 6.2, 0.7, 1], [-12.5, 2.6, 7.4, -0.6, 2], [-18, 2.8, 6.6, 0.5, 3], [7, 2.6, 6.8, -0.7, 4], [12, 2.7, 7.6, 0.6, 5], [17.5, 2.8, 6.4, -0.5, 6], [-9, -3, 8, 0.5, 7], [10, -3.5, 7.4, -0.6, 8], [-10, -16, 7, 0.4, 9], [9.5, -19, 8, -0.5, 10], [-9.5, -26, 7.5, 0.6, 11], [11, -27, 8, -0.4, 12], [-24, -4, 8, 0.5, 13], [25, -5, 7.5, -0.5, 14]]) { const p = palm({height: h, lean: l, seed: s}); p.position.set(x, 0, z); p.rotation.y = rr(s, 9) * 6; scene.add(p); updates.push(p.userData.update); }
for (const [x, z, s] of [[-1.6, 2.5, 1], [1.6, 2.5, 1.1], [-2.5, 2.2, 0.8], [2.5, 2.2, 0.9], [-4.6, 2.4, 1], [4.6, 2.4, 1]]) { const m = marigoldPot({size: s}); m.position.set(x, 0.12, z); scene.add(m); }
{ const k = kolam({size: 2.8}); k.position.set(0, 0.125, 2.7); scene.add(k); const k2 = kolam({size: 2.6, rows: 3}); k2.position.set(0, 0.012, -3.6); scene.add(k2); const k3 = kolam({size: 2.2}); k3.position.set(0, 0.012, -17.6); scene.add(k3); }
for (const [x, z, r, c] of [[-60, -110, 40, '#7d9a78'], [-15, -120, 52, '#86a283'], [45, -115, 46, '#7a9876'], [85, -105, 38, '#8aa586']]) { const hl = add(new THREE.SphereGeometry(r, 18, 10), mat(c, 1), x, -r * 0.62, z, scene, false); hl.scale.set(1.5, 1, 1); }
const birdT = canvasTex(64, 32, (c) => { c.strokeStyle = '#2a2020'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(4, 8); c.quadraticCurveTo(20, 4, 32, 22); c.quadraticCurveTo(44, 4, 60, 8); c.stroke(); });
const birds = Array.from({length: 7}, (_, i) => { const b = sprite(birdT, '#ffffff', scene, {fog: false}); b.scale.set(0.9, 0.45, 1); return b; });

/* ---------- the car ---------- */
const auto = car(); auto.position.set(-16, 0, 5); scene.add(auto);

/* ---------- people ---------- */
const hero = actor(scene), pujari = actor(scene), ex1 = actor(scene, 260), ex2 = actor(scene, 260);
const EX2 = {hair: '#241a18', top: 'kurta', c1: '#f1e7cf', c2: '#d28a2a', tilak: true};
const walkQ = (q, yaw, amp = 1) => rest({yaw, lean: yaw ? 0.08 : 0, hip: [0, 0.45 + Math.abs(Math.cos(q)) * 0.03], fA: [0.11 + Math.sin(q) * 0.18 * (yaw ? 1 : 0), 0.02 + Math.max(0, Math.cos(q)) * 0.11], fB: [-0.11 - Math.sin(q) * 0.18 * (yaw ? 1 : 0), 0.02 + Math.max(0, -Math.cos(q)) * 0.11], kB: yaw ? 1 : -1, hA: [0.27 + Math.sin(q) * 0.03, 0.46], hB: [-0.27 - Math.sin(q) * 0.03, 0.46], face: FACE.calm});
const face2cam = (a, x, z) => { a.root.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z); };
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

// camera per shot: [start time, end time, from {pos, look}, to {pos, look}]
const SHOTS = [
  [0, 4, {p: [-1.2, 2.0, 19.5], l: [0, 5.2, 0]}, {p: [-1.0, 2.2, 16.5], l: [0, 5.0, 0]}],
  [4, 7, {p: [2.6, 1.6, 13.6], l: [-1.2, 1.3, 6.2]}, {p: [2.2, 1.6, 12.6], l: [-0.8, 1.3, 6.4]}],
  [7, 10.5, null, null],
  [10.5, 14, {p: [0.3, 1.6, -15.6], l: [0, 1.9, -2]}, {p: [0.1, 1.6, -14.8], l: [0, 1.9, -2]}],
  [14, 19, {p: [0.9, 1.5, -13.2], l: [0.0, 1.3, -20.4]}, {p: [0.35, 1.4, -14.6], l: [-0.05, 1.4, -20.5]}],
];
window.frame = (t) => {
  // car arrives, brakes, door opens, closes
  const drive = clamp(t / 3.2), x = lerp(-16, -1.6, 1 - Math.pow(1 - drive, 2.2));
  auto.position.x = x; auto.rotation.z = -Math.sin(Math.PI * clamp((t - 2.3) / 1.2)) * 0.012; auto.userData.setRoll(x + 16);
  auto.userData.setDoor(span(t, 4.3, 5.0) * (1 - span(t, 6.0, 6.6)));
  // hero path
  let hx, hz, hy = 0, pose, yaw = 0, sc = 1, vis = true;
  if (t < 4.8) vis = false;
  else if (t < 5.8) { const u = span(t, 4.8, 5.8); hx = -1.62; hz = lerp(6.1, 7.0, u); sc = lerp(0.88, 1, u); pose = rest({face: FACE.calm, tilt: 0.03, hA: [0.3, 0.4], hB: [-0.27, 0.46]}); }
  else if (t < 10.5) { const s = (t - 5.8) * 1.55, A = 3.42, Bl = 5.4; let px, pz; if (s < A) { px = -1.62 + s; pz = 7.0; } else { const u = Math.min(1, (s - A) / Bl); px = 1.8 - 1.8 * u; pz = 7.0 - 5.1 * u; } hx = px; hz = pz; pose = walkQ(t * 9, 0.6); yaw = 0.6; }
  else if (t < 15) { if (t < 14) { hx = 0; hz = lerp(-4.2, -9.4, clamp((t - 10.5) / 3.5)); } else { const u = span(t, 14, 15); hx = lerp(-0.2, -0.75, u); hz = lerp(-16.4, -18.2, u); } pose = walkQ(t * 10.5, 0); if (t > 14.95) pose = rest({face: FACE.calm}); }
  else { hx = -0.75; hz = -18.2; const b = Math.sin(t * 1.4) * 0.5 + 0.5; pose = rest({hip: [0, 0.45 - b * 0.012], tilt: 0.05 + b * 0.05, hA: [0.05, 0.77], hB: [-0.05, 0.77], face: face('calm', {eye: 'sleep'}), over: (c, h) => namaste(c, h)}); }
  hero.root.visible = vis;
  if (vis) { hero.root.position.set(hx, hy, hz); hero.root.scale.set(1, sc, 1); face2cam(hero, hx, hz); hero.card.material.color.set(t < 10.5 ? '#ffffff' : '#f6e9d4'); hero.draw((c) => drawStick(c, CAST.man, pose)); }
  // pujari with the aarti plate (in the shrine all the time)
  { const w = t * 2.4, plate = [0.36 + Math.cos(w) * 0.09, 0.62 + Math.sin(w) * 0.07]; pujari.root.position.set(0.75, 0.16, -20.6); face2cam(pujari, 0.75, -20.6); pujari.card.material.color.set('#fbe6c4');
    pujari.draw((c) => drawStick(c, CAST.pujari, rest({hip: [0, 0.45 + Math.sin(t * 1.3) * 0.004], tilt: Math.sin(t * 1.1) * 0.03, hA: plate, hB: [-0.25, 0.5], face: face('calm'), over: (c, h) => aartiPlate(c, h.A, t)}))); }
  // two people walking on the pavement
  { const x1 = lerp(12, -9, clamp(t / 14)); ex1.root.position.set(x1, 0.12, 2.45); ex1.root.visible = t < 14; face2cam(ex1, x1, 2.45); ex1.draw((c) => drawStick(c, CAST.woman, walkQ(t * 8.5 + 1, -0.6))); }
  { const x2 = lerp(-12, 6, clamp((t - 1) / 11)); ex2.root.position.set(x2, 0.12, 2.1); ex2.root.visible = t > 1 && t < 12; face2cam(ex2, x2, 2.1); ex2.draw((c) => drawStick(c, EX2, walkQ(t * 8 + 2, 0.6))); }
  birds.forEach((b, i) => { const a = t * (0.35 + i * 0.03) + i * 1.7; b.position.set(Math.cos(a) * (6 + i), 12.5 + Math.sin(a * 1.3) * 1.2 + i * 0.4, 2 + Math.sin(a) * 3); b.scale.set(0.9, 0.2 + Math.abs(Math.sin(t * 9 + i)) * 0.35, 1); });
  updates.forEach((f) => f(t));
  // camera
  const sh = SHOTS.find((s) => t < s[1]) ?? SHOTS[SHOTS.length - 1], u = span(t, sh[0], sh[1]); let p, l;
  if (sh[2]) { p = mix(sh[2].p, sh[3].p, u); l = mix(sh[2].l, sh[3].l, u); } else { p = [hx + 0.7, 1.7, hz + 8.5]; l = [hx + 0.1, 1.4, hz - 0.5]; }
  if (window.VIEW) { camera.position.set(...window.VIEW.p); camera.lookAt(...window.VIEW.l); } else { camera.position.set(...p); camera.lookAt(...l); }
  camera.fov = t >= 14 ? 62 : 45; camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/jpeg', 0.93);
};
window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.done = true;
