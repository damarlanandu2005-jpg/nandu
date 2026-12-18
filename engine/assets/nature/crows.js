// A small flock of crows circling slowly. crows({n, radius, height, seed}). Centred on the group's x,z at height `height`; userData.update(t) flies them.
// Weak: wings are two flat flaps, no head shape; seen only small and far.
import {THREE, mat, group, rr} from '../../common.js';
export default function crows({n = 5, radius = 6, height = 9, seed = 1} = {}) {
  const g = group(), m = mat('#ffffff', 0.9, 0, {side: THREE.DoubleSide}); m.userData.pal = 'coal'; const birds = [];
  for (let i = 0; i < n; i++) { const b = group(0, 0, 0, g), body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), m); body.scale.set(1.8, 0.8, 0.8); b.add(body); const wing = (s) => { const w = group(0, 0, 0, b), f = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), m); f.position.z = s * 0.17; w.add(f); return w; }; birds.push({b, wl: wing(-1), wr: wing(1), ph: rr(i, seed) * 6.28, r: radius * (0.6 + 0.5 * rr(i, seed + 1)), h: height + rr(i, seed + 2) * 2, sp: 0.35 + 0.15 * rr(i, seed + 3)}); }
  g.userData.update = (t) => birds.forEach(({b, wl, wr, ph, r, h, sp}) => { const a = t * sp + ph; b.position.set(Math.cos(a) * r, h + Math.sin(a * 2.3) * 0.5, Math.sin(a) * r); b.rotation.y = -a; const f = Math.sin(t * 11 + ph) * 0.7; wl.rotation.x = f; wr.rotation.x = -f; });
  g.userData.top = 0; return g;
}
