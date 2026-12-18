// Tree family. tree({kind:'neem', height:3, seed:1, lean:0}). height = total height in world units (a stickman is 1.4).
// Small tree and big tree are the same function with a different height, not two files.
import {THREE, mat, add, group, rr, swayPart} from '../../common.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
function branch(a, b, r0, r1, m, p) { const d = b.clone().sub(a), len = d.length(), o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
function blob(r, m, x, y, z, p, sy = 0.8) { const o = add(new THREE.IcosahedronGeometry(r, 2), m, x, y, z, p); o.scale.set(1, sy, 1); return o; }
// Everything above the trunk goes into one group that the wind can bend about the trunk top. No world = nothing moves, same picture as before.
function crownOf(g, from, pivot, amp, to) { const cr = new THREE.Group(); for (const c of g.children.slice(from, to)) cr.add(c); g.add(cr); g.userData.update = (t, world) => swayPart(cr, pivot, g, t, world, amp * (4 / (4 + pivot.y)) * 2); }
export default function tree({kind = 'neem', height = 3, seed = 1, lean = 0} = {}) {
  const g = group(), H = height, R = (i, k) => rr(i + seed * 37, k); g.rotation.z = lean;
  const bark = mat('#7a5a40', 0.95); bark.userData.pal = 'bark'; bark.userData.rep = [1, 2];
  const lv = mat('#4e8a24', 0.85); lv.userData.pal = 'leaves'; lv.userData.rep = [2, 2];
  const lv2 = mat('#2e6418', 0.9); lv2.userData.pal = 'leavesdark'; lv2.userData.rep = [2, 2];
  if (kind === 'banyan') { const bt = V(0, 0.32 * H, 0); branch(V(0, 0, 0), bt, 0.09 * H, 0.07 * H, bark, g); const nTrunk = g.children.length;
    for (let i = 0; i < 14; i++) { const a = R(i, 1) * 6.28, d = (0.12 + 0.6 * R(i, 2)) * H, c = V(Math.cos(a) * d, (0.5 + 0.22 * R(i, 3)) * H, Math.sin(a) * d); branch(bt, c, 0.03 * H, 0.015 * H, bark, g); blob((0.2 + 0.1 * R(i, 4)) * H, i % 3 === 0 ? lv2 : lv, c.x, c.y, c.z, g, 0.6); }
    blob(0.3 * H, lv, 0, 0.78 * H, 0, g, 0.55); const nCrown = g.children.length; crownOf(g, nTrunk, bt, 0.03, nCrown);
    for (let j = 0; j < 12; j++) { const a = R(j, 7) * 6.28, d = (0.2 + 0.4 * R(j, 8)) * H, thick = j < 3; branch(V(Math.cos(a) * d, 0.5 * H, Math.sin(a) * d), V(Math.cos(a) * d * 1.03, 0, Math.sin(a) * d * 1.03), (thick ? 0.04 : 0.022) * H, (thick ? 0.034 : 0.016) * H, bark, g); }
    return g; }
  if (kind !== 'neem') throw new Error('tree kind not built: ' + kind);
  const top = V(0.02 * H, 0.45 * H, 0); branch(V(0, 0, 0), top, 0.05 * H, 0.032 * H, bark, g); const nTrunk = g.children.length;
  for (let i = 0; i < 7; i++) { const a = R(i, 1) * 6.28, d = (0.08 + 0.2 * R(i, 2)) * H, c = V(Math.cos(a) * d, (0.58 + 0.3 * R(i, 3)) * H, Math.sin(a) * d);
    branch(top, c, 0.02 * H, 0.012 * H, bark, g); blob((0.2 + 0.08 * R(i, 4)) * H, i % 3 === 0 ? lv2 : lv, c.x, c.y, c.z, g); }
  blob(0.24 * H, lv, 0.02 * H, 0.95 * H, 0, g, 0.75);
  crownOf(g, nTrunk, top, 0.05);
  return g;
}
