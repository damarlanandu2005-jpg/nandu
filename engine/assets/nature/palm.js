// Coconut palm. palm({height:6, lean:0.5, seed:1}). Curved trunk, crown of drooping fronds with leaflets, a few coconuts.
import {THREE, mat, add, group, rr, swayPart} from '../../common.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
function seg(a, b, r0, r1, m, p) { const d = b.clone().sub(a), len = d.length(), o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
export default function palm({height = 6, lean = 0.5, seed = 1} = {}) {
  const g = group(), H = height, R = (i, k) => rr(i + seed * 53, k);
  const bark = mat('#7a5a40', 0.95); bark.userData.pal = 'bark'; bark.userData.rep = [1, 3];
  const lv = mat('#4e8a24', 0.75, 0, {side: THREE.DoubleSide}); lv.userData.pal = 'leaves';
  const nut = mat('#6a4a2a', 0.7); nut.userData.pal = 'bark';
  const P = (t) => V(lean * H * 0.22 * t * t, H * t, 0), N = 10;
  for (let i = 0; i < N; i++) seg(P(i / N), P((i + 1) / N), (0.034 - 0.014 * i / N) * H, (0.034 - 0.014 * (i + 1) / N) * H, bark, g);
  const top = P(1), K = 14, fronds = [];
  for (let k = 0; k < K; k++) { const fr = group(0, 0, 0, g); fronds.push(fr); const a = k / K * 6.283 + (R(k, 1) - 0.5) * 0.4, len = H * (0.4 + 0.1 * R(k, 2)), ph = 0.35 + 0.9 * R(k, 3), out = V(Math.cos(a) * Math.cos(ph), Math.sin(ph), Math.sin(a) * Math.cos(ph)), sd = V(-Math.sin(a), 0, Math.cos(a));
    const pts = []; for (let j = 0; j <= 12; j++) { const t = j / 12; pts.push(top.clone().addScaledVector(out, len * t).add(V(0, -0.9 * len * t * t + 0.04 * H, 0))); }
    for (let j = 0; j < 12; j += 2) seg(pts[j], pts[j + 2], 0.008 * H, 0.005 * H, bark, fr);
    const pos = [];
    for (let j = 1; j <= 12; j++) { const t = j / 12, p = pts[j], d = pts[Math.min(12, j + 1)].clone().sub(pts[j - 1]).normalize(), lf = 0.19 * H * (0.3 + 0.7 * Math.sin(Math.min(1, t * 1.1) * Math.PI));
      for (const s of [-1, 1]) { const tip = p.clone().addScaledVector(sd, s * lf).add(V(0, -0.7 * lf, 0)).addScaledVector(d, lf * 0.5), b2 = p.clone().addScaledVector(d, lf * 0.4); pos.push(p.x, p.y, p.z, tip.x, tip.y, tip.z, b2.x, b2.y, b2.z); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const uv = []; for (let q = 0; q < pos.length / 9; q++) uv.push(0, 0, 1, 0, 0.5, 1); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
    const o = new THREE.Mesh(geo, lv); o.castShadow = o.receiveShadow = true; fr.add(o); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + R(i, 9); add(new THREE.SphereGeometry(0.035 * H, 10, 8), nut, top.x + Math.cos(a) * 0.05 * H, top.y - 0.04 * H, top.z + Math.sin(a) * 0.05 * H, g); }
  g.userData.update = (t, world) => fronds.forEach((fr, k) => swayPart(fr, top, g, t, world, 0.16, k * 0.37, 0.7 + 0.6 * R(k, 6)));
  return g;
}
