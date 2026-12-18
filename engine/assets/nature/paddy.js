// Paddy field patch. paddy({w:8, d:6, grow:1, ripe:0, density:30, seed:1}). Rows of rice plants (3 blades each) on dark wet mud. Centre at x,z = 0, ground at y = 0.
// userData.setGrow(g) 0..1 grows the plants from seedlings to full height (story time-lapse); update(t, world) sways them with the wind. ripe 0 = green, 1 = golden.
import {THREE, mat, group, rr} from '../../common.js';
export default function paddy({w = 8, d = 6, grow = 1, ripe = 0, density = 30, seed = 1} = {}) {
  const g = group(), mud = mat('#3b2a1c', 0.55); mud.userData.pal = 'mud'; mud.userData.rep = [w / 2, d / 2];
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.6, d + 0.6), mud); ground.rotation.x = -Math.PI / 2; ground.position.y = 0.01; ground.receiveShadow = true; g.add(ground);
  const pos = [], col = [], idx = [], S = 4;   // one blade: 4 rings, bent forward, tapering, darker at the base
  for (let i = 0; i <= S; i++) { const y = i / S, hw = 0.02 * (1 - y * 0.85), z = 0.4 * y * y; pos.push(-hw, y, z, hw, y, z); const c = new THREE.Color().setRGB(0.55 + 0.45 * y, 0.75 + 0.25 * y, 0.5 + 0.2 * y); col.push(c.r, c.g, c.b, c.r, c.g, c.b); if (i < S) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bg.setIndex(idx); bg.computeVertexNormals();
  const cols = Math.round(w * Math.sqrt(density)), rows = Math.round(d * Math.sqrt(density)), N = cols * rows * 3;
  const m = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.6, side: THREE.DoubleSide}); m.userData.noWet = true;
  const im = new THREE.InstancedMesh(bg, m, N); im.castShadow = true; im.frustumCulled = false; g.add(im);
  const P = [], R = (i, k) => rr(i + seed * 91, k); let n = 0, gr = grow, sway = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (let b = 0; b < 3; b++, n++) P.push({x: -w / 2 + (c + 0.5 + (R(n, 1) - 0.5) * 0.7) * w / cols, z: -d / 2 + (r + 0.5 + (R(n, 2) - 0.5) * 0.7) * d / rows, ry: R(n, 3) * 6.28, h: 0.55 + 0.5 * R(n, 4), lx: (R(n, 5) - 0.5) * 0.35, lz: (R(n, 6) - 0.5) * 0.35, ph: R(n, 7) * 6.28, ci: R(n, 8)});
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), cc = new THREE.Color();
  const ripeC = new THREE.Color('#d9b84a'), leaf = new THREE.Color('#6fae3a');
  function place(t = 0, wind = 0, wv = [1, 0]) { const hs = 0.04 + 0.96 * Math.pow(gr, 0.85);
    P.forEach((p, i) => { const sw = wind * (0.14 + 0.1 * Math.sin(t * 2.2 + p.ph + p.x * 0.6)) * (0.7 + 0.3 * Math.sin(t * 0.8 + p.x * 0.3 + p.z * 0.2)); e.set(p.lx + sw * wv[1], p.ry, p.lz - sw * wv[0]); q.setFromEuler(e); sc.set(1, p.h * hs, 1); ps.set(p.x, 0, p.z); M.compose(ps, q, sc); im.setMatrixAt(i, M); });
    im.instanceMatrix.needsUpdate = true; }
  P.forEach((p, i) => { cc.copy(leaf).offsetHSL((p.ci - 0.5) * 0.04, 0, (p.ci - 0.5) * 0.1).lerp(ripeC, ripe * (0.7 + 0.3 * p.ci)); im.setColorAt(i, cc); }); im.instanceColor.needsUpdate = true;
  place();
  g.userData.setGrow = (v) => { gr = Math.min(1, Math.max(0, v)); place(0, 0); };
  g.userData.update = (t, world) => { if (!world) return; const wv = [world.windVec.x, world.windVec.z]; place(t, world.wind.strength, wv); };
  g.userData.size = [w, d]; return g;
}
