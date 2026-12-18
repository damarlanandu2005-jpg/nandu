// Dry thorny country plants. dryScrub({kind:'thorn'|'dead'|'tuft', size, seed}).
//  thorn: low acacia-like bush, many thin bent branches, sparse small leaves. dead: bare tree, forked branches. tuft: yellow dry grass tuft.
// Weak: thorn bush is a stack of thin sticks (no real thorns), no sway.
import {THREE, mat, group, cyl, rr} from '../../common.js';
export default function dryScrub({kind = 'thorn', size = 1, seed = 1} = {}) {
  const g = group(), bark = mat('#ffffff', 0.95); bark.userData.pal = 'bark'; const leaf = mat('#ffffff', 0.9, 0, {side: THREE.DoubleSide}); leaf.userData.pal = 'dryleaf'; const hay = mat('#ffffff', 0.9, 0, {side: THREE.DoubleSide}); hay.userData.pal = 'straw';
  const branch = (x, y, z, len, rx, rz, r, depth) => { const b = cyl(r * 0.6, r, len, bark, 0, 0, 0, null, 5); const piv = group(x, y, z, g); b.position.y = len / 2; piv.add(b); piv.rotation.set(rx, 0, rz); piv.rotation.y = rr(depth + x * 9, seed) * 6.28; b.castShadow = true;
    if (depth > 0) for (let k = 0; k < 2 + (depth > 1 ? 1 : 0); k++) { const q = new THREE.Vector3(0, len, 0).applyEuler(piv.rotation).add(piv.position); branch(q.x, q.y, q.z, len * 0.72, rx + (rr(k + depth, seed + 2) - 0.5) * 1.1, rz + (rr(k + depth, seed + 3) - 0.5) * 1.1, r * 0.62, depth - 1); }
    else if (kind === 'thorn' && rr(len * 31, seed) > 0.35) { const q = new THREE.Vector3(0, len, 0).applyEuler(piv.rotation).add(piv.position), l = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), leaf); l.position.copy(q); l.rotation.set(rr(len * 7, seed) * 3, rr(len * 5, seed) * 6, 0); l.castShadow = true; g.add(l); } };
  if (kind === 'tuft') { for (let i = 0; i < 16; i++) { const a = rr(i, seed) * 6.28, l = 0.25 + rr(i, seed + 1) * 0.35, p = new THREE.Mesh(new THREE.PlaneGeometry(0.05, l), hay); p.position.set(Math.cos(a) * 0.1, l / 2, Math.sin(a) * 0.1); p.rotation.set((rr(i, seed + 2) - 0.5) * 0.7, a, (rr(i, seed + 3) - 0.5) * 0.5); g.add(p); } }
  else if (kind === 'dead') branch(0, 0, 0, 1.6, 0.05, 0.05, 0.1, 3);
  else { for (let i = 0; i < 9; i++) branch(0, 0.02, 0, 0.55, 0.6 + rr(i, seed) * 0.6, (rr(i, seed + 4) - 0.5) * 1.2, 0.025, 3); }
  g.scale.setScalar(size); g.userData.top = 0; return g;
}
