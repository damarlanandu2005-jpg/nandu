// Inner shrine with a Shiva lingam: black polished stone on a pedestal, marigold garland, ash stripes, lamps, warm light.
// lingamShrine({width, height, depth}); opening faces +z. userData.update(t) flickers the lamps.
import {THREE, mat, add, group, bx, rbx, cyl, canvasTex, rr} from '../common.js';
import diya from './diya.js';
import {tierTex} from './gopuram.js';
const granite = (base) => canvasTex(128, 128, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { c.fillStyle = rr(i, 1) > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(50,35,20,.13)'; c.fillRect(rr(i, 2) * w, rr(i, 3) * h, 1 + rr(i, 4) * 3, 1 + rr(i, 5) * 3); } }, [3, 2]);
export default function lingamShrine({width = 3.4, height = 2.5, depth = 2.6} = {}) {
  const g = group(), wall = mat('#ffffff', 0.85, 0, {map: granite('#b8a98e')}), inner = mat('#c2a77a', 0.9, 0, {emissive: '#6a4a1a', emissiveIntensity: 0.35}), gold = mat('#e0a92a', 0.3, 0.8, {emissive: '#6a3d00', emissiveIntensity: 0.35}), update = [];
  const T = 0.4, open = 1.7, openH = 2.0, sideW = (width - open) / 2;
  bx(width, 0.16, depth, mat('#d8c9a8', 0.8), 0, 0.08, 0, g); bx(width, height, T, wall, 0, height / 2, -depth / 2 + T / 2, g);
  for (const s of [-1, 1]) { bx(T, height, depth, wall, s * (width / 2 - T / 2), height / 2, 0, g); bx(sideW - T, height, T, wall, s * (open / 2 + (sideW - T) / 2), height / 2, depth / 2 - T / 2, g); bx(0.26, openH, T + 0.1, mat('#8d8478', 0.7), s * (open / 2 + 0.05), openH / 2, depth / 2 - T / 2, g); }
  bx(open + 0.5, height - openH, T, wall, 0, openH + (height - openH) / 2, depth / 2 - T / 2, g); bx(width - 0.2, 0.14, depth - 0.2, inner, 0, 0.18, 0, g, false);
  bx(width - T * 2 + 0.01, 0.1, depth, mat('#d8c9a8', 0.8), 0, height + 0.05, 0, g);
  // inside back wall: warm, with a gold arch frame (prabhavali)
  bx(width - T * 2, height - 0.3, 0.05, inner, 0, 0.18 + (height - 0.3) / 2, -depth / 2 + T + 0.03, g, false);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 8, 32, Math.PI), gold); arc.position.set(0, 0.55, -depth / 2 + T + 0.08); g.add(arc);
  for (const s of [-1, 1]) cyl(0.05, 0.05, 0.55, gold, s * 0.85, 0.55 - 0.27, -depth / 2 + T + 0.08, g, 8);
  // pedestal and lingam
  const z0 = -0.1; rbx(1.1, 0.26, 1.1, mat('#2f3139', 0.3, 0.2), 0, 0.3, z0, g, 0.05); rbx(0.4, 0.07, 0.5, mat('#2f3139', 0.3, 0.2), 0, 0.28, z0 + 0.7, g, 0.02);
  const lg = new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.31, 0.04], [0.26, 0.09], [0.23, 0.12], [0.23, 0.75], [0.2, 0.9], [0.13, 1.0], [0.04, 1.04], [0, 1.05]].map(([x, y]) => new THREE.Vector2(x, y)), 28);
  const ling = new THREE.Mesh(lg, mat('#3a3e4a', 0.16, 0.35, {emissive: '#141a26', emissiveIntensity: 0.6})); ling.position.set(0, 0.43, z0); ling.castShadow = true; g.add(ling);
  for (let i = 0; i < 3; i++) { const r = 0.236 - i * 0.004, y = 0.43 + 0.55 + i * 0.065; const a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.011, 6, 28, Math.PI * 1.25), mat('#f3efe6', 0.5, 0, {emissive: '#f3efe6', emissiveIntensity: 0.25})); a.rotation.x = Math.PI / 2; a.rotation.z = Math.PI * 0.375; a.position.set(0, y, z0); g.add(a); }
  add(new THREE.SphereGeometry(0.02, 8, 8), mat('#d8362c', 0.5, 0, {emissive: '#d8362c', emissiveIntensity: 0.6}), 0, 0.43 + 0.86, z0 + 0.19, g, false);
  const marig = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.045, 0), mat('#ffffff', 0.7), 70); const col = new THREE.Color();
  for (let i = 0; i < 70; i++) { const a = i / 70 * Math.PI * 2, r = 0.29 + (i % 2) * 0.03; marig.setMatrixAt(i, new THREE.Matrix4().makeTranslation(Math.cos(a) * r, 0.43 + 0.55 + (i % 3) * 0.015 - Math.sin(a * 2) * 0.01, z0 + Math.sin(a) * r)); marig.setColorAt(i, col.set(rr(i, 7) > 0.5 ? '#f58a1f' : '#ffb21f')); } g.add(marig);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; add(new THREE.IcosahedronGeometry(0.04, 0), mat(rr(i, 4) > 0.5 ? '#f58a1f' : '#ffc030', 0.7), Math.cos(a) * 0.3, 0.43 + 0.1, z0 + Math.sin(a) * 0.3, g, false); }
  // lamps either side
  for (const s of [-1, 1]) { const d = diya({stand: 1.1, size: 1}); d.position.set(s * 1.15, 0.16, 0.5); g.add(d); update.push(d.userData.update); }
  const L = new THREE.PointLight('#ffb060', 7, 8, 2); L.position.set(0, 1.5, 0.6); g.add(L);
  // roof: three stepped tiers, a dome and a finial
  let y = height + 0.1; for (let i = 0; i < 3; i++) { const w = width * (0.92 - i * 0.2), d = depth * (0.92 - i * 0.2), h = 0.55; const f = mat('#ffffff', 0.8, 0, {map: tierTex(['#f1e2c2', '#f6d9d2', '#eaf0d4'][i], ['#c9452f', '#2f7f86', '#d28a2a'][i], i + 4, [Math.max(1, Math.round(w / 2.6)), 1])});
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [f, f, mat('#c9452f', 0.8), mat('#c9452f', 0.8), f, f]); t.position.y = y + h / 2; t.castShadow = true; g.add(t); bx(w + 0.16, 0.08, d + 0.16, mat('#c9452f', 0.8), 0, y + h + 0.04, 0, g); y += h + 0.08; }
  add(new THREE.SphereGeometry(0.42, 18, 12), mat('#e8d9b8', 0.7), 0, y + 0.25, 0, g); cyl(0.05, 0.12, 0.2, gold, 0, y + 0.72, 0, g, 10); add(new THREE.ConeGeometry(0.07, 0.4, 10), gold, 0, y + 1.0, 0, g);
  const red = mat('#c9452f', 0.7); bx(width + 0.06, 0.22, 0.08, red, 0, height - 0.3, depth / 2 + 0.03, g); bx(width + 0.06, 0.18, 0.08, red, 0, 0.3, depth / 2 + 0.03, g); for (const s of [-1, 1]) { bx(0.16, height, 0.1, mat('#e8dcc0', 0.8), s * (width / 2 - 0.1), height / 2, depth / 2 + 0.04, g); add(new THREE.SphereGeometry(0.1, 10, 8), gold, s * (width / 2 - 0.1), height + 0.25, depth / 2 - 0.1, g); }
  g.userData.update = (t) => update.forEach((f) => f(t)); g.userData.height = y + 1.2; return g;
}
