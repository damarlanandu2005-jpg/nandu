// Coconut palm. palm({height, lean, fronds, seed}). userData.update(t) sways the crown.
import {THREE, mat, add, group, canvasTex, rr} from '../common.js';
const ringT = canvasTex(256, 16, (c, w, h) => { c.fillStyle = '#8a6d4a'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { c.fillStyle = 'rgba(50,30,15,.5)'; c.fillRect(x, 0, 3, h); c.fillStyle = 'rgba(210,180,130,.25)'; c.fillRect(x + 4, 0, 2, h); } }, [26, 1]);
function frond(L, W, N = 14) { const pos = [], col = [], idx = [], c1 = new THREE.Color('#2c6b2a'), c2 = new THREE.Color('#6fbb42'), c = new THREE.Color();
  for (let i = 0; i <= N; i++) { const t = i / N, x = t * L, y = L * (0.3 * t - 0.7 * t * t), w = W * Math.sin(Math.PI * Math.pow(t, 0.65)) * (i % 2 ? 1 : 0.62); c.copy(c1).lerp(c2, t);
    pos.push(x, y, 0, x, y - 0.32 * w, w, x, y - 0.32 * w, -w); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
  for (let i = 0; i < N; i++) { const a = i * 3, b = (i + 1) * 3; idx.push(a, a + 1, b, a + 1, b + 1, b, a, b, a + 2, a + 2, b, b + 2); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; }
export default function palm({height = 5, lean = 0.6, fronds = 16, seed = 1} = {}) {
  const g = group(), tr = mat('#ffffff', 0.9, 0, {map: ringT}), leaf = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.7, side: THREE.DoubleSide});
  const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [lean * 0.25, height * 0.35, 0], [lean * 0.7, height * 0.7, 0.05], [lean, height, 0]].map((p) => new THREE.Vector3(...p)));
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.15, 8), tr); trunk.castShadow = true; g.add(trunk);
  add(new THREE.CylinderGeometry(0.15, 0.26, 0.4, 10), tr, 0, 0.2, 0, g);
  const crown = group(lean, height, 0, g), gf = frond(2.7, 0.62, 18);
  for (let i = 0; i < fronds; i++) { const f = group(0, 0, 0, crown), m = new THREE.Mesh(gf, leaf); m.castShadow = true; f.add(m); f.rotation.y = i / fronds * Math.PI * 2 + rr(i, seed) * 0.4; f.rotation.z = (i % 2 ? 0.55 : 0.15) + rr(i, seed + 3) * 0.25; const s = 0.85 + rr(i, seed + 5) * 0.3; f.scale.set(s, s, s); }
  for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.13, 10, 8), mat('#78a238', 0.6), Math.cos(i * 1.6) * 0.17, -0.2, Math.sin(i * 1.6) * 0.17, crown);
  g.userData.update = (t) => { crown.rotation.z = Math.sin(t * 1.1 + seed) * 0.025; crown.rotation.x = Math.sin(t * 0.8 + seed * 2) * 0.02; }; g.userData.height = height; return g;
}
