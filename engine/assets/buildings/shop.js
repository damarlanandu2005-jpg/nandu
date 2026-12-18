// Street shop, open front, front faces +z. shop({kind:'flower'|'puja', width, depth, height, seed}).
// flower: striped awning, hanging garlands, baskets of marigold/jasmine/rose, buckets of roses. puja: tiled roof, shelves of coconuts,
// kumkum and turmeric cones, incense, camphor, brass lamps, hanging banana bunches. userData.counterZ (z where the seller stands, behind the counter),
// userData.lamp (bulb that comes on at dusk, same as streetLamp), userData.top, width, depth.
import {THREE, mat, add, group, cyl, bx, canvasTex, sprite, dotT, rr} from '../../common.js';
const TAU = Math.PI * 2, pal = (m, p) => { m.userData.pal = p; return m; };
const SP = new THREE.SphereGeometry(1, 7, 5), CONE = new THREE.ConeGeometry(1, 1, 10);
const FL = {marigold: '#f08a1c', yellow: '#f6c91f', jasmine: '#f7f3e6', pink: '#d8478a', rose: '#c4152e', lotus: '#f2a0c0'};
const fm = {}, flowerMat = (k) => fm[k] ??= mat(FL[k], 0.7), ball = (g, m, r, x, y, z, sy = 1) => { const o = add(SP, m, x, y, z, g, false); o.scale.set(r, r * sy, r); return o; };
export default function shop({kind = 'flower', width = 4.2, depth = 2.6, height = 3.1, seed = 1} = {}) {
  const g = group(), W = width, D = depth, H = height, flower = kind === 'flower', R = (i, k = 0) => rr(i + seed * 7, k + 3);
  // floor, back and side walls
  const slab = pal(mat('#b3a48c', 0.9), 'stone'); bx(W + 0.5, 0.14, D + 0.5, slab, 0, 0.07, 0.15, g);
  const wall = pal(mat('#2f8480', 0.8), flower ? 'teal' : 'ochre'), trim = pal(mat('#c4452f', 0.6), 'redpaint');
  bx(W, H, 0.16, wall, 0, H / 2, -D / 2, g); for (const s of [-1, 1]) bx(0.14, H, D, wall, s * (W / 2 - 0.07), H / 2, 0, g);
  bx(W, 0.12, 0.2, trim, 0, 0.2, -D / 2 + 0.05, g);                                                   // skirting stripe on the back wall
  const wood = pal(mat('#9a6a3c', 0.8), 'wood');
  for (const s of [-1, 1]) cyl(0.09, 0.09, H - 0.1, wood, s * (W / 2 - 0.06), H / 2, D / 2 - 0.06, g);   // front posts
  bx(W, 0.2, 0.2, wood, 0, H - 0.5, D / 2 - 0.06, g);                                                  // front beam
  // roof
  const slope = 0.2, roofW = W + 0.7, roofD = D + 1.0;
  if (flower) {                                                                                      // striped cloth awning, scalloped edge
    const st = canvasTex(256, 64, (c) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f7efe0' : '#e8761c'; c.fillRect(i * 256 / 12, 0, 256 / 12 + 1, 64); } }, [1, 1]); st.colorSpace = THREE.SRGBColorSpace;
    const aw = add(new THREE.BoxGeometry(roofW, 0.07, roofD), new THREE.MeshStandardMaterial({map: st, roughness: 0.95}), 0, H + 0.1, 0.35, g); aw.rotation.x = slope;
    for (let i = 0; i < 12; i++) { const sc = add(new THREE.CylinderGeometry(roofW / 24, roofW / 24, 0.07, 10), new THREE.MeshStandardMaterial({color: i % 2 ? '#f7efe0' : '#e8761c', roughness: 0.95}), -roofW / 2 + roofW / 24 + i * roofW / 12, H + 0.1 - Math.sin(slope) * roofD / 2 + 0.0, 0.35 + Math.cos(slope) * roofD / 2, g); sc.rotation.x = Math.PI / 2; }
  } else {                                                                                           // clay tile roof with ridge
    const tile = pal(mat('#c4452f', 0.7), 'redpaint'); const rf = add(new THREE.BoxGeometry(roofW, 0.12, roofD), tile, 0, H + 0.12, 0.3, g); rf.rotation.x = slope;
    for (let i = 0; i < 26; i++) { const t = bx(0.05, 0.05, roofD * 0.98, pal(mat('#a93a30', 0.7), 'redpaint'), -roofW / 2 + 0.2 + i * (roofW - 0.4) / 25, H + 0.2, 0.3, g, false); t.rotation.x = slope; }
    bx(roofW, 0.1, 0.1, trim, 0, H + 0.1 - Math.sin(slope) * roofD / 2 + 0.02, 0.3 + Math.cos(slope) * roofD / 2, g);
  }
  // sign board over the opening, with a small picture (no writing, so it works in every language)
  const board = pal(mat(flower ? '#e8c64a' : '#b13a2b', 0.6), flower ? 'ochre' : 'redpaint'); bx(W * 0.62, 0.55, 0.07, board, 0, H - 0.78, D / 2 + 0.1, g);
  if (flower) { const pm = flowerMat('pink'); for (let i = 0; i < 6; i++) ball(g, pm, 0.1, Math.cos(i / 6 * TAU) * 0.16, H - 0.78 + Math.sin(i / 6 * TAU) * 0.16, D / 2 + 0.17, 0.8); ball(g, flowerMat('yellow'), 0.09, 0, H - 0.78, D / 2 + 0.19); }
  else { const gm = pal(mat('#e2a92c', 0.3, 0.7), 'gold'); cyl(0.14, 0.18, 0.22, gm, 0, H - 0.82, D / 2 + 0.16, g); cyl(0.05, 0.14, 0.1, gm, 0, H - 0.66, D / 2 + 0.16, g); cyl(0.0, 0.05, 0.12, gm, 0, H - 0.55, D / 2 + 0.16, g); }
  // counter
  const cz = D / 2 - 0.55, top = pal(mat('#8a5c34', 0.7), 'wood'); bx(W - 0.5, 0.9, 0.6, flower ? pal(mat('#f1ece0', 0.8), 'plaster') : trim, 0, 0.6, cz, g); bx(W - 0.4, 0.07, 0.72, top, 0, 1.08, cz, g); bx(W - 0.5, 0.08, 0.62, flower ? trim : pal(mat('#e2a92c', 0.5), 'ochre'), 0, 0.2, cz, g); bx(W - 0.5, 0.08, 0.62, flower ? trim : pal(mat('#e2a92c', 0.5), 'ochre'), 0, 0.98, cz, g);
  if (flower) {
    // hanging garlands: seven strands of beads, and two draped across the front
    const cols = ['marigold', 'yellow', 'jasmine', 'pink', 'marigold', 'jasmine', 'rose'];
    cols.forEach((k, i) => { const x = -W / 2 + 0.55 + i * (W - 1.1) / 6, len = 0.9 + R(i, 1) * 0.5; for (let j = 0; j < 11; j++) ball(g, flowerMat(j % 3 === 2 ? cols[(i + 2) % 7] : k), 0.075, x, H - 0.62 - j * len / 11, D / 2 + 0.02, 1.1); cyl(0.008, 0.008, len + 0.1, wood, x, H - 0.6 - len / 2, D / 2 + 0.02, g, 4); });
    for (const [lo, c1, c2] of [[0.34, 'marigold', 'yellow'], [0.2, 'jasmine', 'pink']]) for (let j = 0; j <= 30; j++) { const u = j / 30; ball(g, flowerMat(j % 4 < 2 ? c1 : c2), 0.07, -W / 2 + 0.2 + u * (W - 0.4), H - 0.62 - lo * Math.sin(u * Math.PI) - 0.0, D / 2 + 0.2, 1); }
    // baskets heaped with flowers on the counter, buckets of roses on the floor
    ['marigold', 'jasmine', 'yellow', 'pink', 'rose'].forEach((k, i) => { const x = -W / 2 + 0.7 + i * (W - 1.4) / 4, bs = pal(mat('#b88a52', 0.9), 'wood'); cyl(0.3, 0.22, 0.2, bs, x, 1.22, cz + 0.05, g);
      for (let n = 0; n < 26; n++) { const a = R(n + i * 9, 2) * TAU, r = Math.sqrt(R(n + i * 9, 3)) * 0.26, h = Math.sqrt(Math.max(0, 1 - (r / 0.3) ** 2)) * 0.15; ball(g, flowerMat(n % 7 === 0 ? 'yellow' : k), 0.075, x + Math.cos(a) * r, 1.34 + h, cz + 0.05 + Math.sin(a) * r, 0.8); } });
    for (const x of [-W / 2 + 0.45, W / 2 - 0.45]) { const bk = pal(mat('#2f8480', 0.5, 0.3), 'teal'); cyl(0.26, 0.2, 0.55, bk, x, 0.42, D / 2 + 0.55, g); for (let n = 0; n < 16; n++) { const a = R(n + x * 5, 4) * TAU, r = Math.sqrt(R(n, 5)) * 0.2; ball(g, flowerMat(x < 0 ? 'rose' : 'lotus'), 0.09, x + Math.cos(a) * r, 0.74 + R(n, 6) * 0.1, D / 2 + 0.55 + Math.sin(a) * r, 0.9); } }
  } else {
    // shelves on the back wall
    const sh = [1.25, 1.85, 2.45], coco = mat('#6a4a2a', 0.9), fibre = mat('#8a6a42', 1), cloth = mat('#f4efe0', 0.9), kum = mat('#c4161c', 0.8), tur = mat('#f0b010', 0.8), inc = ['#2f7a4a', '#c4452f', '#e2a92c', '#4a3a8a'].map((c) => mat(c, 0.8));
    const brass = pal(mat('#c8962e', 0.35, 0.8), 'brass'), plate = pal(mat('#c8962e', 0.35, 0.8), 'brass');
    sh.forEach((y, r) => { bx(W - 0.5, 0.06, 0.5, wood, 0, y, -D / 2 + 0.33, g); bx(W - 0.5, 0.5, 0.03, pal(mat('#8a1c1c', 0.8), 'redpaint'), 0, y + 0.3, -D / 2 + 0.1, g, false); const n = 9, x0 = -W / 2 + 0.55;
      for (let i = 0; i < n; i++) { const x = x0 + i * (W - 1.1) / (n - 1), z = -D / 2 + 0.33;
        if (r === 0) { ball(g, i % 3 ? coco : fibre, 0.16, x, y + 0.19, z); ball(g, fibre, 0.05, x - 0.04, y + 0.28, z + 0.13); }              // coconuts
        else if (r === 1) { cyl(0.19, 0.19, 0.03, plate, x, y + 0.05, z, g); const k = i % 3; if (k === 0) { const c = add(CONE, kum, x, y + 0.2, z, g, false); c.scale.set(0.15, 0.3, 0.15); } else if (k === 1) { const c = add(CONE, tur, x, y + 0.18, z, g, false); c.scale.set(0.15, 0.3, 0.15); } else bx(0.2, 0.12, 0.2, cloth, x, y + 0.11, z, g, false); }   // kumkum, turmeric, camphor
        else { if (i % 2) { cyl(0.08, 0.1, 0.1, brass, x, y + 0.08, z, g); const c = add(CONE, brass, x, y + 0.25, z, g, false); c.scale.set(0.07, 0.22, 0.07); } else for (let s = 0; s < 5; s++) cyl(0.02, 0.02, 0.42, inc[(i + s) % 4], x + (s - 2) * 0.035, y + 0.24, z + (s % 2) * 0.03, g, 4); } } });   // lamps, incense
    // banana bunches hanging from the beam
    const ban = mat('#e8c93a', 0.6); [-1, 0, 1].forEach((s, k) => { const x = s * W * 0.3, y = H - 0.6, z = D / 2 + 0.02; cyl(0.025, 0.025, 0.3, mat('#4a6a24', 0.9), x, y - 0.12, z, g, 5);
      for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) { const f = cyl(0.06, 0.04, 0.58, ban, x + (i - 2) * 0.07, y - 0.5 - row * 0.05, z + (row ? 0.07 : -0.01), g, 6); f.rotation.z = (i - 2) * 0.1; f.rotation.x = row ? 0.12 : -0.05; } });
    // counter: plates with flowers and leaves, coconut pile on the floor
    for (let i = 0; i < 4; i++) { const x = -W / 2 + 0.8 + i * (W - 1.6) / 3; cyl(0.24, 0.2, 0.05, plate, x, 1.14, cz, g); for (let n = 0; n < 8; n++) ball(g, n % 2 ? flowerMat('marigold') : flowerMat('jasmine'), 0.06, x + (R(n + i * 3, 2) - 0.5) * 0.3, 1.2 + R(n, 3) * 0.06, cz + (R(n + i, 4) - 0.5) * 0.3, 0.8); }
    for (let l = 0; l < 3; l++) for (let i = 0; i < 4 - l; i++) ball(g, coco, 0.13, W / 2 - 0.55 + (i - (3 - l) / 2) * 0.27, 0.27 + l * 0.22, D / 2 + 0.55 + l * 0.0, 1.0);
  }
  // a bulb that the world switches on at dusk (same interface as the street lamp)
  const bulbM = new THREE.MeshStandardMaterial({color: '#fff2c8', emissive: '#ffcf70', emissiveIntensity: 0.1, roughness: 0.4}); bulbM.userData.noWet = true;
  const bulb = add(new THREE.SphereGeometry(0.08, 12, 8), bulbM, 0, H - 0.7, D / 2 - 0.5, g, false), light = new THREE.PointLight('#ffc977', 0, 9, 2); light.position.set(0, H - 0.75, D / 2 - 0.5); g.add(light);
  const glow = sprite(dotT, '#ffb55a', g, {opacity: 0, fog: false}); glow.material.blending = THREE.AdditiveBlending; glow.position.copy(bulb.position); glow.scale.setScalar(1.2);
  g.userData.lamp = {light, bulb: bulbM, glow, base: 9, flicker: 0.03, phase: seed}; g.userData.lampPos = bulb.position.clone();
  g.userData.counterZ = cz - 0.55; g.userData.top = H + 0.4; g.userData.width = W; g.userData.depth = D;
  return g;
}
