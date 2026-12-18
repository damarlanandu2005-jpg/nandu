// Kalasam: the gold pot-and-spike that crowns a temple tower. kalasam({size:1, cut:0, seeds:1})
//   size 1 = 1.35 tall. cut:1 takes a wedge out of the front so you can see the seeds inside (close-ups). seeds:0 = empty. Closed + no seeds = what sits on the gopuram.
// Seeds are a mound of small grains (paddy gold, red, green, brown, white) that glow a little. userData.top = height of the tip.
import {THREE, mat, add, group, rr} from '../../common.js';
const PROF = [[0, 0], [0.36, 0], [0.38, 0.05], [0.3, 0.1], [0.34, 0.15], [0.46, 0.28], [0.53, 0.42], [0.47, 0.58], [0.31, 0.68], [0.25, 0.74], [0.3, 0.79], [0.33, 0.84], [0.2, 0.88], [0.19, 0.93], [0.13, 0.98], [0.07, 1.14], [0.03, 1.28], [0, 1.35]];
const rAt = (y) => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][1]) { const [r0, y0] = PROF[i - 1], [r1, y1] = PROF[i], u = (y - y0) / (y1 - y0 || 1); return r0 + (r1 - r0) * u; } return 0; };
export default function kalasam({size = 1, cut = 0, seeds = 1, seed = 1} = {}) {
  const g = group(), gold = mat('#e2a92c', 0.3, 0.75); gold.userData.pal = 'gold'; gold.side = THREE.DoubleSide;
  const pts = PROF.map(([r, y]) => new THREE.Vector2(r, y)), open = cut ? Math.PI * 1.45 : Math.PI * 2;
  const lathe = new THREE.Mesh(new THREE.LatheGeometry(pts, 40, cut ? 0.5 * Math.PI + (Math.PI * 2 - open) / 2 : 0, open), gold); lathe.castShadow = lathe.receiveShadow = true; g.add(lathe);
  for (const [y, r] of [[0.15, 0.36], [0.68, 0.32], [0.84, 0.33]]) { const t = add(new THREE.TorusGeometry(r, 0.025, 8, 40), gold, 0, y, 0, g); t.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; if (cut && Math.cos(a) > 0.4) continue; const p = add(new THREE.SphereGeometry(0.07, 10, 8), gold, Math.cos(a) * 0.5, 0.36, Math.sin(a) * 0.5, g); p.scale.set(0.8, 1.5, 0.8); p.position.set(Math.cos(a) * 0.47, 0.34, Math.sin(a) * 0.47); }   // petals on the belly
  add(new THREE.TorusGeometry(0.31, 0.03, 8, 30), gold, 0, 0.1, 0, g).rotation.x = Math.PI / 2;
  if (seeds && cut) {   // a mound of grains seen through the opening
    const cols = ['#e6b94a', '#d8a02e', '#c2432f', '#4f8a2e', '#7a4a2a', '#efe6c8'], gm = cols.map((c) => { const m = new THREE.MeshStandardMaterial({color: c, roughness: 0.55, emissive: c, emissiveIntensity: 0.18}); m.userData.noWet = true; return m; });
    const N = 1500, geo = new THREE.SphereGeometry(0.028, 6, 5), ims = gm.map((m) => new THREE.InstancedMesh(geo, m, N)), cnt = gm.map(() => 0), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < N * 3; i++) { const a = rr(i, 1 + seed) * Math.PI * 2, y = 0.17 + 0.3 * Math.pow(rr(i, 3 + seed), 0.8), rad = Math.sqrt(rr(i, 2 + seed)) * Math.max(0.05, rAt(y) * 0.82 - 0.03 - (y - 0.17) * 0.25), k = Math.floor(rr(i, 4 + seed) * 6); if (cnt[k] >= N) continue;
      e.set(rr(i, 5) * 6, rr(i, 6) * 6, 0); q.setFromEuler(e); M.compose(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad), q, new THREE.Vector3(1.4, 0.8, 1)); ims[k].setMatrixAt(cnt[k]++, M); }
    ims.forEach((m, k) => { m.count = cnt[k]; m.instanceMatrix.needsUpdate = true; m.castShadow = false; g.add(m); });
    const inside = mat('#7a4a14', 0.9); inside.side = THREE.BackSide; inside.userData.noWet = true; const inner = new THREE.Mesh(new THREE.LatheGeometry(pts.slice(0, 11).map((p) => new THREE.Vector2(p.x * 0.93, p.y)), 30, lathe.geometry.parameters.phiStart, open), inside); g.add(inner);
  }
  g.scale.setScalar(size); g.userData.top = 1.35 * size; g.userData.glowy = true; return g;
}
