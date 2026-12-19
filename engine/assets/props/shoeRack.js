// Shoe rack that stands against a wall (back at -z, front +z). shoeRack({kind:'wood'|'steel', tiers, seed, shoes}). Origin on the floor, centre.
// Also exports shoe(kind, colour): one shoe, nose +x, ~0.27 long. kinds: sneaker, formal, chappal, sandal, kid.
import {THREE, P, ext, add, group, rr} from '../_kit.js';
import {bx, cyl, tube} from '../../common.js';
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
const outline = (L, W, x0, x1) => { const hw = (x) => W * Math.pow(Math.max(0, 1 - ((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2), 0.42) * (0.8 + 0.2 * sm(x0 + L * 0.2, x0 + L * 0.7, x)); const sh = new THREE.Shape(), n = 22; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; i ? sh.lineTo(x, hw(x)) : sh.moveTo(x, hw(x)); } for (let i = n; i >= 0; i--) { const x = x0 + (x1 - x0) * i / n; sh.lineTo(x, -hw(x)); } return {sh, hw}; };
const COL = {sneaker: ['#2c62b4', '#c8302c', '#e8e4da', '#3a8a5a', '#d99a38'], formal: ['#16161a', '#4a2412', '#2a1a10'], chappal: ['#2c62b4', '#c8302c', '#3a8a5a', '#d99a38', '#6a3a8a'], sandal: ['#5a2f1a', '#8a5a38', '#16161a'], kid: ['#e84a3a', '#2c8ad8', '#f2c12a', '#e86aa0']};
export function shoe(kind = 'sneaker', color, seed = 1) {
  const g = group(), c = color ?? COL[kind][Math.floor(rr(seed, 1) * COL[kind].length)], L = kind === 'kid' ? 0.19 : 0.27, W = kind === 'kid' ? 0.04 : 0.05, x0 = -L / 2, x1 = L / 2;
  const {sh, hw} = outline(L, W, x0, x1), upper = rep(P(c, kind === 'formal' ? 'glossblack' : kind === 'sneaker' || kind === 'kid' ? 'plasticwhite' : 'rubber', 0.45), 6), sole = rep(P(kind === 'sneaker' || kind === 'kid' ? '#f2f0e8' : '#1c1c20', kind === 'sneaker' || kind === 'kid' ? 'rubberwhite' : 'rubber', 0.8), 8);
  upper.color.set(c); upper.userData.keepColor = c; delete upper.userData.pal; if (kind === 'sneaker' || kind === 'kid' || kind === 'formal') upper.userData.pal = kind === 'formal' ? 'glossblack' : null; if (!upper.userData.pal) delete upper.userData.pal;
  const thick = kind === 'chappal' || kind === 'sandal' ? 0.014 : 0.024, so = ext(sh, thick, sole, 0, thick / 2, 0, g, 0.002); so.rotation.x = -Math.PI / 2;
  if (kind === 'chappal' || kind === 'sandal') { const stM = rep(P(c, 'rubber', 0.6), 4); stM.color.set(c); delete stM.userData.pal;
    const post = tube(V(L * 0.3, thick, 0), V(L * 0.3, thick + 0.012, 0), 0.006, 0.006, stM, g, 6);
    for (const s of [-1, 1]) { tube(V(L * 0.3, thick + 0.01, 0), V(L * 0.02, thick + 0.028, s * W * 0.9), 0.0075, 0.0075, stM, g, 6); tube(V(L * 0.02, thick + 0.028, s * W * 0.9), V(L * 0.02, thick, s * W * 0.95), 0.0075, 0.0075, stM, g, 6); }
    if (kind === 'sandal') { tube(V(-L * 0.38, thick, -W * 0.7), V(-L * 0.3, thick + 0.025, 0), 0.007, 0.007, stM, g, 6); tube(V(-L * 0.38, thick, W * 0.7), V(-L * 0.3, thick + 0.025, 0), 0.007, 0.007, stM, g, 6); tube(V(-L * 0.3, thick + 0.025, 0), V(-L * 0.2, thick + 0.04, 0), 0.007, 0.007, stM, g, 6); }
    return g; }
  const Hf = kind === 'formal' ? [[0, 0.0], [0.06, 0.046], [0.3, 0.052], [0.5, 0.06], [0.7, 0.06], [0.9, 0.06], [1, 0.03]] : [[0, 0.0], [0.05, 0.046], [0.25, 0.066], [0.45, 0.07], [0.62, 0.062], [0.85, 0.05], [1, 0.0]];
  const Hat = (u) => { for (let i = 0; i < Hf.length - 1; i++) { const [u0, h0] = Hf[i], [u1, h1] = Hf[i + 1]; if (u <= u1) return h0 + (h1 - h0) * sm(u0, u1, u); } return 0; };
  const NX = 28, NT = 12, pos = [], idx = []; for (let i = 0; i <= NX; i++) { const u = i / NX, x = x1 - L * u, h = Hat(u) * (kind === 'kid' ? 0.8 : 1), w = hw(x) * 0.96; for (let j = 0; j <= NT; j++) { const th = Math.PI * j / NT; pos.push(x, thick + h * Math.sin(th), w * Math.cos(th)); } }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); const uv = []; for (let i = 0; i <= NX; i++) for (let j = 0; j <= NT; j++) uv.push(i / NX * 2, j / NT); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals(); const body = new THREE.Mesh(geo, upper); body.castShadow = body.receiveShadow = true; g.add(body);
  const cuff = add(new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2), P('#101014', 'rubber', 0.9), -L * 0.3, thick + 0.036, 0, g, false); cuff.scale.set(0.045, 0.02, 0.034);
  if (kind !== 'formal') { for (let i = 0; i < 3; i++) bx(0.004, 0.004, W * 1.1, P('#f4f0e6', 'paper', 0.9), L * (0.12 - i * 0.065), thick + 0.07 - i * 0.004 + (i === 2 ? 0.0 : 0.0), 0, g, false); if (kind === 'sneaker') bx(0.12, 0.012, 0.004, P('#ffffff', 'paper', 0.8), -0.02, thick + 0.03, W * 0.95, g, false); }
  return g;
}
export default function shoeRack({kind = 'wood', tiers = 3, seed = 1, shoes = 1, w = 0.9, d = 0.32} = {}) {
  const g = group(), H = 0.34 + tiers * 0.3 - 0.3, wood = kind === 'wood' ? rep(P('#9a6a3c', 'wood', 0.6), 2) : rep(P('#aab0b8', 'steel', 0.35, 0.6), 2), side = kind === 'wood' ? P('#7e5230', 'wood', 0.6) : P('#8c9298', 'steel', 0.4, 0.6);
  for (const s of [-1, 1]) for (const zz of [-1, 1]) bx(0.03, H, 0.03, side, s * (w / 2 - 0.015), H / 2, zz * (d / 2 - 0.015), g);
  for (let t = 0; t < tiers + 1; t++) { const y = t === 0 ? 0.12 : 0.12 + t * 0.3; if (kind === 'wood') for (let k = 0; k < 4; k++) bx(w - 0.02, 0.022, d / 4 - 0.01, wood, 0, y, -d / 2 + d / 8 + k * d / 4, g); else bx(w - 0.02, 0.02, d - 0.02, wood, 0, y, 0, g); }
  if (kind === 'steel') for (let t = 1; t <= tiers; t++) bx(w - 0.02, 0.012, 0.012, side, 0, 0.12 + t * 0.3 + 0.01, d / 2 - 0.02, g);
  if (shoes) { const kinds = ['sneaker', 'chappal', 'formal', 'sandal', 'kid', 'sneaker', 'chappal', 'formal', 'sneaker']; let n = 0;
    for (let t = 0; t < tiers; t++) { const y = 0.12 + t * 0.3 + 0.011; for (let k = 0; k < 3; k++) { if (rr(seed * 5 + t, k + 9) < 0.08) continue; const kd = kinds[(n++ + seed) % kinds.length], x = -w / 2 + 0.17 + k * (w - 0.22) / 2, yaw = (rr(t * 3 + k, seed) - 0.5) * 0.7;
        for (const s of [-1, 1]) { const sh = shoe(kd, undefined, seed + t * 7 + k * 3 + (s > 0 ? 1 : 0)); sh.position.set(x + s * 0.065, y, (rr(k + t, seed) - 0.5) * 0.04 + 0.01); sh.rotation.y = -Math.PI / 2 + yaw * 0.6 + (s > 0 ? 0.08 : -0.08) + (rr(k, t + seed) > 0.85 && s > 0 ? 1.4 : 0); g.add(sh); } } }
    const topPair = shoe('formal', undefined, seed + 77); topPair.position.set(-0.15, H + 0.0, 0.0); const tb = bx(0.5, 0.02, 0.28, wood, 0, H + 0.01, 0, g, false); const tp = shoe('sandal', undefined, seed + 3); tp.position.set(-0.27, H + 0.021, 0.0); tp.rotation.y = -Math.PI / 2; g.add(tp); const tp2 = shoe('sandal', undefined, seed + 4); tp2.position.set(-0.13, H + 0.021, 0.0); tp2.rotation.y = -Math.PI / 2; g.add(tp2); const fl = shoe('chappal', '#c8302c', seed + 40); fl.position.set(w / 2 + 0.2, 0.0, d / 2 + 0.2); fl.rotation.y = 0.4; g.add(fl); const fr = shoe('chappal', '#c8302c', seed + 41); fr.position.set(w / 2 + 0.1, 0.0, d / 2 + 0.25); fr.rotation.y = 1.1; g.add(fr); }
  g.userData.top = H; return g;
}
