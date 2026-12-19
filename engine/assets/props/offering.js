// The mystery offering left at every door: a brand-new boot, an onion and a red hibiscus.
// offering({kind:'set'|'boot'|'onion'|'flower', seed, lay, tag}). Origin on the floor, boot nose +x.
// 'set' places all three (boot upright in the middle, onion in front, flower laid across). userData.appear(u 0..1) pops them in one after another.
import {THREE, P, glow, ext, label, add, group, rr} from '../_kit.js';
import {bx, cyl, tube} from '../../common.js';
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
const foot = (hw, x0, x1, n = 28) => { const sh = new THREE.Shape(); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; i ? sh.lineTo(x, hw(x)) : sh.moveTo(x, hw(x)); } for (let i = n; i >= 0; i--) { const x = x0 + (x1 - x0) * i / n; sh.lineTo(x, -hw(x)); } return sh; };

export function boot({tag = true, seed = 1} = {}) {
  const g = group(), leather = rep(P('#6a3820', 'bootleather', 0.5, 0.0), 3), sole = rep(P('#34343a', 'rubber', 0.85), 14), lace = P('#f1e8d2', 'paper', 0.9), gold = P('#d4a038', 'gold', 0.3, 0.8), dark = rep(P('#4a2512', 'bootleather', 0.55), 3);
  const hw = (x) => 0.063 * Math.pow(Math.max(0, 1 - (x / 0.17) ** 2), 0.4) * (0.78 + 0.22 * sm(-0.1, 0.05, x));
  const heel = ext(foot(hw, -0.168, -0.07, 12), 0.026, dark, 0, 0.013, 0, g, 0.003); heel.rotation.x = -Math.PI / 2;     // stacked heel (same outline, shorter)
  const so = ext(foot(hw, -0.17, 0.17), 0.026, sole, 0, 0.039, 0, g, 0.004); so.rotation.x = -Math.PI / 2;
  const welt = ext(foot((x) => hw(x) * 0.985, -0.166, 0.166), 0.004, rep(P('#a8794a', 'bootleather', 0.5), 4), 0, 0.0525, 0, g, 0.001); welt.rotation.x = -Math.PI / 2;
  const Hf = [[-0.17, 0.0], [-0.158, 0.05], [-0.13, 0.09], [-0.09, 0.108], [-0.04, 0.105], [0.0, 0.088], [0.04, 0.07], [0.08, 0.058], [0.12, 0.044], [0.15, 0.026], [0.172, 0.0]];
  const Hat = (x) => { for (let i = 0; i < Hf.length - 1; i++) { const [x0, h0] = Hf[i], [x1, h1] = Hf[i + 1]; if (x <= x1) return h0 + (h1 - h0) * sm(x0, x1, x); } return 0; };
  { const NX = 40, NT = 18, pos = [], idx = []; for (let i = 0; i <= NX; i++) { const x = -0.17 + 0.342 * i / NX, h = Hat(x), w = hw(x) * 0.97; for (let j = 0; j <= NT; j++) { const th = Math.PI * j / NT; pos.push(x, 0.05 + h * Math.sin(th), w * Math.cos(th)); } }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NT; j++) { const a0 = i * (NT + 1) + j, b0 = a0 + NT + 1; idx.push(a0, a0 + 1, b0, a0 + 1, b0 + 1, b0); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); const uv = []; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NT; j++) uv.push(i / NX * 3, j / NT * 2); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals(); const body = new THREE.Mesh(geo, leather); body.castShadow = body.receiveShadow = true; g.add(body); }
  const capG = new THREE.SphereGeometry(1, 20, 12, 0, TAU, 0, Math.PI / 2), cap = add(capG, dark, 0.118, 0.05, 0, g); cap.scale.set(0.05, 0.05, 0.057); cap.visible = false;
  const sg = group(-0.095, 0.1, 0, g); sg.rotation.z = 0.1;
  const shaft = cyl(0.052, 0.058, 0.14, leather, 0, 0.07, 0, sg, 24); shaft.scale.z = 0.9;
  const cuff = add(new THREE.TorusGeometry(0.052, 0.0105, 8, 24), P('#7a4426', 'bootleather', 0.4), 0, 0.141, 0, sg); cuff.rotation.x = Math.PI / 2; cuff.scale.y = 0.9;
  const inner = add(new THREE.CircleGeometry(0.05, 20), P('#14100e', 'glossblack', 0.9), 0, 0.138, 0, sg, false); inner.rotation.x = -Math.PI / 2; inner.scale.y = 0.9;
  const pull = tube(V(-0.052, 0.13, 0), V(-0.052, 0.165, 0.0), 0.006, 0.006, dark, sg, 6);
  const tongue = bx(0.012, 0.085, 0.052, dark, -0.026, 0.158, 0, g); tongue.rotation.z = 0.42;
  for (let i = 0; i < 5; i++) { const x = 0.062 - i * 0.026, y = 0.05 + Hat(x), w = hw(x) * 0.97; const crv = new THREE.CatmullRomCurve3([V(x, y * 0.78 + 0.01, -w * 0.78), V(x, y + 0.004, -w * 0.3), V(x - 0.006, y + 0.007, 0), V(x, y + 0.004, w * 0.3), V(x, y * 0.78 + 0.01, w * 0.78)]); add(new THREE.TubeGeometry(crv, 16, 0.0042, 6), lace, 0, 0, 0, g, false); for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.0055, 0.0018, 6, 10), gold, x, y * 0.78 + 0.01, s * w * 0.8, g, false); }
  for (const s of [-1, 1]) { add(new THREE.TorusGeometry(0.014, 0.0038, 6, 14), lace, -0.075, 0.226, 0.0 + s * 0.013, g, false).rotation.y = 0; tube(V(-0.07, 0.224, s * 0.004), V(-0.082, 0.18, s * 0.026), 0.0032, 0.0032, lace, g, 5); }
  if (tag) { const tg = group(-0.06, 0.226, 0.03, g), cardM = new THREE.MeshStandardMaterial({map: label('NEW', 128, 180, '#f4ecd8', '#c8162c', 'bold 52px sans-serif', (c, w, h) => { c.fillStyle = '#c8162c'; c.beginPath(); c.arc(w / 2, 36, 12, 0, TAU); c.fill(); c.fillStyle = '#333'; c.fillRect(24, 140, 80, 4); c.fillRect(24, 152, 52, 4); }), roughness: 0.8});
    const card = bx(0.05, 0.07, 0.003, cardM, 0.0, -0.045, 0.01, tg); tube(V(0, 0, 0), V(0, -0.012, 0.01), 0.0012, 0.0012, lace, tg, 4); tg.rotation.set(-0.15, 0.1, -0.2); g.userData.tag = tg; }
  g.rotation.y = (rr(seed, 2) - 0.5) * 0.4; return g;
}
export function onion({seed = 1} = {}) {
  const g = group(), skin = rep(P('#a8465c', 'onionskin', 0.42, 0.02), 2, 1.4);
  const prof = [[0.001, 0.0], [0.022, 0.001], [0.045, 0.007], [0.064, 0.021], [0.074, 0.044], [0.073, 0.068], [0.063, 0.09], [0.045, 0.108], [0.027, 0.124], [0.014, 0.138], [0.006, 0.15]];
  const geo = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r, h)), 72, 0, TAU), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x), k = 1 + 0.045 * Math.cos(a * 10 + y * 10 + rr(seed, 1) * 6) * sm(0.008, 0.05, y) * (1 - sm(0.11, 0.15, y)) + 0.008 * Math.cos(a * 23 + y * 40); pos.setXYZ(i, x * k, y, z * k); } geo.computeVertexNormals();
  const o = add(geo, skin, 0, 0.012, 0, g); o.scale.set(1, 0.98, 0.96);
  const dry = rep(P('#c9a070', 'jute', 0.9), 2);
  const tip = add(new THREE.ConeGeometry(0.0125, 0.055, 8), dry, 0.004, 0.185, 0, g); tip.rotation.z = 0.2;
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + rr(i, 3), r = 0.014 + rr(i, 4) * 0.014; tube(V(Math.cos(a) * 0.006, 0.014, Math.sin(a) * 0.006), V(Math.cos(a) * r, 0.003, Math.sin(a) * r), 0.0012, 0.0007, P('#efe4cc', 'paper', 0.9), g, 4); }
  g.rotation.set(0.0, rr(seed, 5) * TAU, 0); return g;
}
export function hibiscus({lay = true, seed = 1} = {}) {
  const g = group(), petal = P('#d01a2c', 'petalred', 0.5), throat = P('#5a0412', 'petalred', 0.7), stemM = P('#4e8a24', 'leaves', 0.7), leafM = P('#3c741e', 'leavesdark', 0.6);
  petal.side = THREE.DoubleSide; leafM.side = THREE.DoubleSide;
  const head = group(0, 0, 0, g);
  const ps = new THREE.Shape(); ps.moveTo(0, 0); ps.bezierCurveTo(0.025, 0.012, 0.085, 0.03, 0.082, 0.075); ps.bezierCurveTo(0.078, 0.108, 0.035, 0.12, 0.0, 0.1); ps.bezierCurveTo(-0.035, 0.12, -0.078, 0.108, -0.082, 0.075); ps.bezierCurveTo(-0.085, 0.03, -0.025, 0.012, 0, 0);
  for (let i = 0; i < 5; i++) { const geo = new THREE.ShapeGeometry(ps, 14), p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k); p.setZ(k, y * y * 4.2 + x * x * 3.0 * y * 4 + Math.sin(x * 70 + y * 50 + i * 2) * 0.0022 + Math.sin(y * 120 + x * 30) * 0.0012); } geo.computeVertexNormals(); geo.rotateX(-Math.PI / 2);
    const pm = new THREE.Mesh(geo, petal); pm.castShadow = pm.receiveShadow = true; const hold = group(0, 0, 0, head); hold.rotation.y = i / 5 * TAU; hold.add(pm); pm.rotation.x = -0.1; hold.rotation.x = 0; }
  const th = add(new THREE.CircleGeometry(0.042, 18), throat, 0, 0.006, 0, head, false); th.rotation.x = -Math.PI / 2;
  tube(V(0, 0.002, 0), V(0.018, 0.085, 0.0), 0.0035, 0.0028, P('#c8162c', 'petalred', 0.5), head, 6);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; add(new THREE.SphereGeometry(0.0055, 7, 6), P('#f6c91f', 'gold', 0.6), 0.016 + Math.cos(a) * 0.01, 0.07 + (i % 3) * 0.008, Math.sin(a) * 0.01, head, false); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; add(new THREE.SphereGeometry(0.0045, 6, 5), P('#7a0a1c', 'petalred', 0.5), 0.02 + Math.cos(a) * 0.006, 0.095, Math.sin(a) * 0.006, head, false); }
  const calyx = add(new THREE.ConeGeometry(0.02, 0.03, 6), leafM, 0, -0.012, 0, head, false); calyx.rotation.x = Math.PI;
  const stem = group(0, 0, 0, g); tube(V(0, 0, 0), V(0, -0.24, 0.0), 0.006, 0.0045, stemM, stem, 6);
  const lf = new THREE.Shape(); lf.moveTo(0, 0); lf.bezierCurveTo(0.04, 0.02, 0.05, 0.08, 0, 0.13); lf.bezierCurveTo(-0.05, 0.08, -0.04, 0.02, 0, 0);
  for (const [y, a, s] of [[-0.08, 1, 1], [-0.15, -1, 0.85]]) { const geo = new THREE.ShapeGeometry(lf, 8); geo.rotateX(-Math.PI / 2); const l = new THREE.Mesh(geo, leafM); l.castShadow = true; const hold = group(0.0, y, 0, stem); hold.rotation.z = -a * 0.9; hold.add(l); l.rotation.x = -0.1; l.scale.setScalar(s * 1.2); }
  head.rotation.x = 0; g.userData.head = head;
  const w = group(0, 0, 0); w.add(g);
  if (lay) { g.rotation.z = -Math.PI / 2; head.rotation.set(0, 0, 0); head.rotation.z = Math.PI / 2 - 0.35; head.rotation.x = 0.0; head.scale.setScalar(1.25); w.position.y = 0.014; }  // stem flat on the floor along -x, head facing up
  w.rotation.y = rr(seed, 3) * 0.5; return w;
}
export default function offering({kind = 'set', seed = 1, lay = true, tag = true} = {}) {
  if (kind === 'boot') return boot({tag, seed});
  if (kind === 'onion') return onion({seed});
  if (kind === 'flower') return hibiscus({lay, seed});
  const g = group(), b = boot({tag, seed}), o = onion({seed}), f = hibiscus({lay, seed});
  b.position.set(-0.04, 0, -0.1); b.rotation.y += 0.45; o.position.set(0.2, 0, 0.12); f.position.set(-0.06, 0, 0.26); f.rotation.y = 0.15; f.scale.setScalar(0.85);
  g.add(b, o, f); const parts = [b, o, f];
  g.userData.appear = (u) => parts.forEach((p, i) => { const k = Math.min(1, Math.max(0, (u - i * 0.25) / 0.45)); p.scale.setScalar(Math.max(0.001, k >= 1 ? 1 : k * (1 + Math.sin(k * Math.PI) * 0.18))); });
  return g;
}
