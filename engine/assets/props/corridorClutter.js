// Everyday clutter outside Indian flat doors. corridorClutter({kind:'dustbin'|'broom'|'mopBucket'|'newsBundle'|'milkBag'|'kidsCycle'|'set', seed, tint})
// Origin on the floor, wall behind (-z), item centred in x. Everything stands or leans by itself on the floor, except milkBag which hangs on a wall hook (origin on the wall, hook at y 1.3).
// 'set' = a few of them side by side along the wall (about 2.6 m long, centred), userData.items.
import {THREE, P, glow, glass, label, add, group, canvasTex, rr, ext} from '../_kit.js';
import {bx, cyl, tube, rbx} from '../../common.js';
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
const lathe = (pts, m, x, y, z, p, seg = 28) => add(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg), m, x, y, z, p);
const news = (seed, i) => canvasTex(128, 96, (c, w, h) => { c.fillStyle = ['#e8e0cc', '#ddd6c2', '#efe8d6'][(seed + i) % 3]; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2a2a'; c.fillRect(6, 6, w - 12, 12); for (let k = 0; k < 6; k++) c.fillRect(6, 26 + k * 10, 20 + rr(k + i, seed) * 70, 3); c.fillStyle = '#9a8f78'; c.fillRect(w / 2 + 14, 26, 38, 30); });
function dustbin(seed, tint) {
  const g = group(), body = P(tint ?? ['#2c62b4', '#2c8a5a', '#c8302c'][seed % 3], 'plasticblue', 0.4); body.userData.pal = null; delete body.userData.pal; body.color.set(tint ?? ['#2c62b4', '#2c8a5a', '#c8302c'][seed % 3]);
  const ink = body.clone(); ink.color.multiplyScalar(0.8);
  lathe([[0.001, 0], [0.13, 0], [0.145, 0.01], [0.175, 0.4], [0.18, 0.42], [0.185, 0.43], [0.18, 0.435], [0.17, 0.43]], body, 0, 0, 0.0, g, 28).position.z = 0.2;
  const holder = group(0, 0, 0.2, g);
  for (let i = 0; i < 3; i++) { const r = add(new THREE.TorusGeometry(0.172 + i * 0.0015, 0.005, 6, 28), ink, 0, 0.12 + i * 0.12, 0, holder, false); r.rotation.x = Math.PI / 2; }
  // lid (slightly ajar), handle, spilled paper
  const lid = group(0, 0.43, 0, holder); lid.position.set(0, 0.43, 0); const lm = lathe([[0.001, 0.045], [0.06, 0.04], [0.19, 0.012], [0.195, 0.0], [0.188, -0.005]], ink, 0, 0, 0, lid, 28); const hd = add(new THREE.TorusGeometry(0.03, 0.007, 6, 14, Math.PI), ink, 0, 0.044, 0, lid, false); hd.rotation.z = 0; lid.rotation.set(-0.12, 0, 0.05); lid.position.z = 0.02;
  for (let i = 0; i < 3; i++) { const pp = add(new THREE.PlaneGeometry(0.1, 0.07), new THREE.MeshStandardMaterial({map: news(seed, i), roughness: 0.9, side: THREE.DoubleSide}), 0.05 * (i - 1), 0.425, 0.12 + i * 0.02, g, false); pp.rotation.set(-1.2 + i * 0.3, 0.3 * i, 0.4 * i); }
  const bag = add(new THREE.SphereGeometry(0.05, 10, 8), P('#e8e4d8', 'plasticwhite', 0.5), 0.18, 0.04, 0.42, g); bag.scale.set(1, 0.6, 0.9);
  g.userData.top = 0.5; return g;
}
function broom(seed) {
  const g = group(), stick = rep(P('#a07a4a', 'wood', 0.7), 1), grass = rep(P('#c9a45a', 'jute', 0.95), 2), cord = P('#6a4a2a', 'jute', 0.8);
  const pivot = group(0, 0.0, 0.08, g); pivot.rotation.set(-0.1, 0, 0.0); const tilt = group(0, 0, 0, pivot); tilt.rotation.x = -0.12;
  // soft (phool) broom: head of grass tied at the neck, spreading out at the bottom. Leaning on the wall, head down.
  tube(V(0, 0.28, 0), V(0, 1.45, -0.05), 0.011, 0.011, stick, g, 8);
  const pts = [[0.001, 0], [0.065, 0.0], [0.075, 0.08], [0.052, 0.2], [0.025, 0.3], [0.019, 0.34]], head = lathe(pts, grass, 0, 0.0, 0.0, g, 14); head.position.set(0, 0.0, 0.0); head.rotation.x = -0.0;
  for (let i = 0; i < 80; i++) { const a = i * 2.399, r = 0.025 + rr(i, seed) * 0.045; tube(V(Math.cos(a) * 0.02, 0.25, Math.sin(a) * 0.02), V(Math.cos(a) * r, 0.0, Math.sin(a) * r), 0.0022, 0.0015, grass, g, 3); }
  for (const y of [0.25, 0.29]) { const t = add(new THREE.TorusGeometry(0.024, 0.0055, 5, 12), cord, 0, y, 0, g, false); t.rotation.x = Math.PI / 2; }
  g.rotation.x = 0.0; g.position.set(0, 0, 0.06); g.children.forEach((c) => { }); const lean = group(0, 0, 0); lean.add(g); g.rotation.x = -0.075; return lean;
}
function mopBucket(seed) {
  const g = group(), yel = P('#f2c12a', 'ochre', 0.4); yel.userData.pal = null; delete yel.userData.pal; yel.color.set('#e8b82a'); const grey = P('#8c9298', 'steel', 0.4, 0.5), wh = P('#e8e4d8', 'plasticwhite', 0.45);
  const wat = new THREE.MeshStandardMaterial({color: '#6a7a78', roughness: 0.1, metalness: 0.2}); wat.userData.noWet = true;
  const bk = lathe([[0.001, 0.0], [0.15, 0.0], [0.19, 0.01], [0.22, 0.28], [0.225, 0.3], [0.21, 0.3], [0.195, 0.28]], yel, 0, 0, 0.26, g, 28);
  add(new THREE.CircleGeometry(0.2, 24), wat, 0, 0.23, 0.26, g, false).rotation.x = -Math.PI / 2;
  const hdl = add(new THREE.TorusGeometry(0.2, 0.007, 6, 18, Math.PI), grey, 0, 0.3, 0.26, g, false); hdl.rotation.y = Math.PI / 2;
  // wringer on the back + wheel
  rbx(0.2, 0.12, 0.16, wh, 0, 0.22, 0.05, g, 0.02); for (const s of [-1, 1]) cyl(0.04, 0.04, 0.02, P('#16161a', 'rubber', 0.8), s * 0.17, 0.04, 0.4, g, 10).rotation.z = Math.PI / 2;
  // mop: stick leaning on the wall, cotton head dripping into the bucket
  tube(V(0.0, 0.3, 0.18), V(0.05, 1.5, 0.02), 0.012, 0.012, rep(P('#a07a4a', 'wood', 0.7), 1), g, 8);
  const cot = P('#e6dfcf', 'cloth', 0.95); for (let i = 0; i < 40; i++) { const a = i * 2.399, r = 0.015 + rr(i, seed) * 0.03; tube(V(0, 0.34, 0.17), V(Math.cos(a) * r, 0.18 - rr(i, 3) * 0.06, 0.2 + Math.sin(a) * r), 0.004, 0.0035, cot, g, 3); }
  add(new THREE.SphereGeometry(0.03, 8, 6), cot, 0, 0.34, 0.17, g, false); g.userData.top = 1.5; return g;
}
function newsBundle(seed) {
  const g = group(), cord = P('#b48e52', 'jute', 0.9);
  const n = 18; for (let i = 0; i < n; i++) { const yaw = (rr(i, seed) - 0.5) * 0.08, ox = (rr(i, seed + 1) - 0.5) * 0.015; const pm = new THREE.MeshStandardMaterial({map: news(seed, i), roughness: 0.92}); const b = bx(0.32, 0.009, 0.45, pm, ox, 0.0045 + i * 0.0092, 0.25, g); b.rotation.y = yaw; }
  const H = n * 0.0092; for (const x of [-0.06, 0.07]) { bx(0.006, H + 0.012, 0.47, cord, x, H / 2, 0.25, g, false); const c2 = bx(0.32, 0.006, 0.006, cord, 0, H + 0.004, 0.25 + (x > 0 ? 0.16 : -0.16), g, false); c2.visible = false; }
  bx(0.015, 0.008, 0.015, cord, 0.0, H + 0.008, 0.25, g, false); g.userData.top = H; return g;
}
function milkBag(seed) {
  const g = group(), wire = P('#16161a', 'glossblack', 0.4), cl = rep(P('#c8a85a', 'jute', 0.9), 2);
  // wall hook, bag hanging from it with milk sachets and a curd packet
  bx(0.05, 0.05, 0.01, P('#8c9298', 'steel', 0.4, 0.5), 0, 1.35, 0.005, g, false); const hk = add(new THREE.TorusGeometry(0.02, 0.0045, 6, 12, Math.PI * 1.5), P('#c8962e', 'brass', 0.3, 0.8), 0, 1.33, 0.025, g, false); hk.rotation.x = Math.PI / 2 * 0;
  const bag = group(0, 1.12, 0.07, g); const body = add(new THREE.CylinderGeometry(0.1, 0.085, 0.2, 14, 1, true), new THREE.MeshStandardMaterial({map: canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#e8e0c8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2c62b4'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#c8302c'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('DAILY', w / 2, 46); c.fillText('FRESH', w / 2, 76); }), roughness: 0.85, side: THREE.DoubleSide}), 0, 0, 0, bag); body.scale.set(1.15, 1, 0.7);
  add(new THREE.CircleGeometry(0.085, 14), cl, 0, -0.1, 0, bag, false).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const pk = rbx(0.09, 0.14, 0.03, new THREE.MeshStandardMaterial({color: i < 2 ? '#e8f0fa' : '#f4e8c0', roughness: 0.4}), -0.04 + i * 0.045, 0.06, 0.0, bag, 0.008); pk.rotation.set(0, (i - 1) * 0.25, (i - 1) * 0.12); const lbl = bx(0.06, 0.04, 0.005, P(i < 2 ? '#2c62b4' : '#c8302c', 'plasticblue', 0.5), -0.04 + i * 0.045, 0.07, 0.016, bag, false); lbl.rotation.set(0, (i - 1) * 0.25, (i - 1) * 0.12); }
  for (const s of [-1, 1]) tube(V(s * 0.09, 0.09, 0.0), V(s * 0.02, 0.23, -0.05 + 0.03), 0.006, 0.006, cl, bag, 5); bag.rotation.z = 0.03; g.userData.top = 1.4; return g;
}
function kidsCycle(seed, tint) {
  const g = group(), col = tint ?? ['#d8284a', '#2c8ad8', '#f2a21c'][seed % 3], fr = P(col, 'plasticred', 0.35); fr.userData.pal = null; delete fr.userData.pal; fr.color.set(col); const blk = P('#16161a', 'rubber', 0.8), chr = P('#c8ced6', 'steel', 0.25, 0.8);
  const R = 0.17, wheel = (x, z, r, tire = 0.016) => { const w = group(x, r, z, g); const t = add(new THREE.TorusGeometry(r, tire, 8, 28), blk, 0, 0, 0, w); t.rotation.y = Math.PI / 2; t.rotation.set(0, 0, 0); const rim = add(new THREE.TorusGeometry(r - tire, 0.004, 5, 28), chr, 0, 0, 0, w, false); rim.rotation.set(0, 0, 0);
    for (let i = 0; i < (r > 0.1 ? 12 : 6); i++) { const a = i / (r > 0.1 ? 12 : 6) * TAU; tube(V(0, 0, 0), V(Math.cos(a) * (r - tire), Math.sin(a) * (r - tire), 0), 0.0016, 0.0016, chr, w, 3); } cyl(0.012, 0.012, 0.05, chr, 0, 0, 0, w, 8).rotation.x = Math.PI / 2; w.rotation.y = Math.PI / 2; return w; };
  // cycle lies along x with the wheels in the xy plane; the wheel groups rotate y by 90 so tori face z: build tori in xy
  const mk = (x, r) => { const w = group(x, r, 0, g); add(new THREE.TorusGeometry(r, 0.016, 8, 28), blk, 0, 0, 0, w); add(new THREE.TorusGeometry(r - 0.016, 0.004, 5, 28), chr, 0, 0, 0, w, false); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; tube(V(0, 0, 0), V(Math.cos(a) * (r - 0.016), Math.sin(a) * (r - 0.016), 0), 0.0016, 0.0016, chr, w, 3); } cyl(0.012, 0.012, 0.045, chr, 0, 0, 0, w, 8).rotation.x = Math.PI / 2; return w; };
  const wB = mk(-0.3, R), wF = mk(0.3, R * 0.92);
  // frame: low step-through, seat post, fork, handlebar with streamers and a basket, chain guard, pedals, training wheels
  tube(V(-0.3, R, 0), V(-0.12, 0.3, 0), 0.012, 0.012, fr, g, 8); tube(V(-0.12, 0.3, 0), V(0.22, 0.26, 0), 0.013, 0.013, fr, g, 8); tube(V(0.22, 0.26, 0), V(0.3, R * 0.92, 0), 0.012, 0.012, fr, g, 8); tube(V(-0.12, 0.3, 0), V(-0.06, 0.1, 0), 0.012, 0.012, fr, g, 8); tube(V(-0.06, 0.1, 0), V(-0.3, R, 0), 0.01, 0.01, fr, g, 8);
  tube(V(-0.14, 0.3, 0), V(-0.17, 0.43, 0), 0.01, 0.01, chr, g, 8); rbx(0.17, 0.045, 0.1, P('#16161a', 'rubber', 0.6), -0.18, 0.455, 0, g, 0.02);
  tube(V(0.3, R * 0.92, 0.04), V(0.24, 0.5, 0.0), 0.009, 0.009, chr, g, 6); tube(V(0.3, R * 0.92, -0.04), V(0.24, 0.5, 0.0), 0.009, 0.009, chr, g, 6); tube(V(0.22, 0.26, 0), V(0.24, 0.5, 0), 0.012, 0.012, fr, g, 6);
  const bar = tube(V(0.22, 0.52, -0.2), V(0.22, 0.52, 0.2), 0.009, 0.009, chr, g, 6); for (const s of [-1, 1]) { tube(V(0.22, 0.52, s * 0.2), V(0.21, 0.52, s * 0.22), 0.012, 0.012, blk, g, 6); for (let k = 0; k < 4; k++) tube(V(0.2, 0.52, s * 0.225), V(0.17 - k * 0.0, 0.42 - k * 0.0, s * (0.235 + k * 0.01)), 0.0035, 0.0025, P(['#f2c12a', '#c8302c', '#2c62b4', '#3a8a5a'][k], 'plasticred', 0.5), g, 3); }
  const bsk = add(new THREE.CylinderGeometry(0.07, 0.06, 0.07, 10, 1, true), P('#c8a85a', 'jute', 0.9), 0.3, 0.55, 0.0, g, false); bsk.material.side = THREE.DoubleSide;
  const pedal = group(-0.06, 0.1, 0, g); for (const s of [-1, 1]) { tube(V(0, 0, 0), V(0, -0.05 * s, s * 0.09), 0.006, 0.006, chr, pedal, 5); bx(0.06, 0.012, 0.03, blk, 0, -0.05 * s, s * 0.105, pedal, false); }
  add(new THREE.TorusGeometry(0.055, 0.005, 6, 18), chr, -0.1, 0.12, 0.045, g, false).visible = true;
  for (const s of [-1, 1]) { tube(V(-0.3, R, s * 0.02), V(-0.3, 0.07, s * 0.14), 0.005, 0.005, chr, g, 5); const tw = group(-0.3, 0.06, s * 0.15, g); add(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12), P('#d8d8d0', 'plasticwhite', 0.5), 0, 0, 0, tw).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.052, 0.052, 0.034, 12), blk, 0, 0, 0, tw, false).rotation.x = Math.PI / 2; }
  const lean = group(0, 0, 0); g.position.z = 0.38; lean.add(g); lean.userData.top = 0.6; return lean;
}
export default function corridorClutter({kind = 'dustbin', seed = 1, tint} = {}) {
  if (kind === 'dustbin') return dustbin(seed, tint); if (kind === 'broom') return broom(seed); if (kind === 'mopBucket') return mopBucket(seed); if (kind === 'newsBundle') return newsBundle(seed); if (kind === 'milkBag') return milkBag(seed); if (kind === 'kidsCycle') return kidsCycle(seed, tint);
  const g = group(), items = [], put = (k, x, ry = 0) => { const it = corridorClutter({kind: k, seed: seed + items.length}); it.position.x = x; it.rotation.y = ry; g.add(it); items.push(it); };
  put('dustbin', -1.0, 0.2); put('broom', -0.55, 0); put('mopBucket', -0.12, -0.3); put('newsBundle', 0.45, 0.15); put('kidsCycle', 1.1, 0.0);
  g.userData.items = items; return g;
}
