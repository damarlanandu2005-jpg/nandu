// Vehicle parts: a side outline extruded into a hull, a detailed wheel, driving and suspension.
// Build the vehicle itself per story. Turn wheels with: spin.rotation.x = distance / R
import {THREE, mat, add, group, cyl, rbx} from './common.js';
import {TAU, clamp} from './stick.js';

const box = (w, h, d, m, x, y, z, p, r = 0.02) => rbx(w, h, d, m, x, y, z, p, r);

// a side outline in (z, y), pushed out across the width
export function slab(pts, width, m, parent, bevel = 0.07) {
  const s = new THREE.Shape(); pts(s); const g = new THREE.ExtrudeGeometry(s, {depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 18});
  g.rotateY(-Math.PI / 2); g.translate((width - bevel * 2) / 2, 0, 0); return add(g, m, 0, 0, 0, parent);
}
export function wheel({R = 0.46, rubber = mat('#17151c', 0.9), rim: rimM = mat('#f6ead0', 0.3, 0.12), chrome = mat('#e6e9f2', 0.12, 1)} = {}) {
  const g = new THREE.Group(), spin = group(0, 0, 0, g);
  const tyre = add(new THREE.LatheGeometry([[0.27, -0.16], [0.4, -0.17], [0.45, -0.13], [R, -0.08], [R, 0.08], [0.45, 0.13], [0.4, 0.17], [0.27, 0.16]].map(([a, b]) => new THREE.Vector2(a, b)), 40), rubber, 0, 0, 0, spin); tyre.rotation.z = Math.PI / 2;
  for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, t = box(0.17, 0.024, 0.04, rubber, 0, Math.cos(a) * (R + 0.006), Math.sin(a) * (R + 0.006), spin, 0.008); t.rotation.x = a; }
  for (const s of [-1, 1]) { const rim = cyl(0.28, 0.28, 0.05, rimM, s * 0.135, 0, 0, spin, 32); rim.rotation.z = Math.PI / 2; const ring = add(new THREE.TorusGeometry(0.27, 0.022, 8, 40), chrome, s * 0.165, 0, 0, spin, false); ring.rotation.y = Math.PI / 2;
    const cap = add(new THREE.SphereGeometry(0.11, 20, 10), chrome, s * 0.16, 0, 0, spin, false); cap.scale.x = 0.55;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; add(new THREE.SphereGeometry(0.025, 8, 6), chrome, s * 0.17, Math.cos(a) * 0.165, Math.sin(a) * 0.165, spin, false); const slot = add(new THREE.CircleGeometry(0.036, 10), rubber, s * 0.162, Math.cos(a + 0.52) * 0.205, Math.sin(a + 0.52) * 0.205, spin, false); slot.rotation.y = s * Math.PI / 2; } }
  return {g, spin};
}
// arrive at a steady speed, then brake evenly and stop at stopZ at time `arrive`
export const drive = ({arrive, stopZ, v = 11, brake = 2.6}) => (t) => { const tb = arrive - brake, z0 = stopZ - v * brake / 2; if (t >= arrive) return stopZ; if (t >= tb) { const u = t - tb; return z0 + v * u - v * u * u / (2 * brake); } return z0 - v * (tb - t); };
export const speedOf = (pos) => (t) => (pos(t + 0.02) - pos(t - 0.02)) / 0.04;
// sprung body: bounce while moving, nose dips while braking, rocks back after stopping
export function sway(body, t, speed, arrive) {
  const rough = clamp(speed(t) / 8), after = t - arrive;
  const rock = after > 0 ? Math.sin(after * 11) * Math.exp(-after * 3.2) * 0.03 : 0;
  body.position.y = (Math.sin(t * 23) * 0.012 + Math.sin(t * 14.3) * 0.008) * rough + Math.sin(t * 38) * 0.003;
  body.rotation.x = clamp((speed(t - 0.1) - speed(t + 0.1)) / 0.2 / 4.3) * 0.022 - rock; body.rotation.z = Math.sin(t * 7.1) * 0.006 * rough;
}
