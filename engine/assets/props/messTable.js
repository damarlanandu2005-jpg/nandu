// Long mess table with two benches (one each side, along x). messTable({length, plates}). Steel plates with rice and thin dal along the +z side,
// steel tumblers. userData.top, setDal(0..1) fills the plates' dal pool (watery yellow), seatY.
import {THREE, mat, add, group, cyl, bx} from '../../common.js';
const P = (m, p) => { m.userData.pal = p; return m; };
export default function messTable({length = 3.2, plates = 4} = {}) {
  const g = group(), L = length, H = 0.74, top = P(mat('#a39a90', 0.4, 0.3), 'granite'), legM = P(mat('#25252c', 0.5, 0.4), 'blackpaint'), wood = P(mat('#9a6a3c', 0.8), 'wood'), steel = P(mat('#c8ced6', 0.2, 0.9), 'steel');
  bx(L, 0.05, 0.8, top, 0, H, 0, g); for (const x of [-L / 2 + 0.15, L / 2 - 0.15]) for (const z of [-0.32, 0.32]) bx(0.05, H, 0.05, legM, x, H / 2, z, g);
  for (const s of [-1, 1]) { bx(L, 0.05, 0.32, wood, 0, 0.45, s * 0.7, g); for (const x of [-L / 2 + 0.2, L / 2 - 0.2]) bx(0.05, 0.43, 0.25, legM, x, 0.22, s * 0.7, g); }
  const dals = [];
  for (let i = 0; i < plates; i++) { const x = -L / 2 + L * (i + 0.5) / plates; for (const z of [0.22, -0.22]) { if (z < 0 && i % 2) continue; cyl(0.17, 0.15, 0.022, steel, x, H + 0.035, z, g, 20); const rice = add(new THREE.SphereGeometry(0.08, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f6f2e8', 0.8), x - 0.05, H + 0.045, z, g); rice.scale.set(1, 0.5, 1);
      const dal = cyl(0.07, 0.07, 0.008, new THREE.MeshPhysicalMaterial({color: '#e8b428', roughness: 0.05, transparent: true, opacity: 0.88, clearcoat: 1}), x + 0.06, H + 0.05, z, g, 16); dals.push(dal);
      cyl(0.035, 0.03, 0.1, steel, x + 0.18, H + 0.075, z * 1.4, g, 10); } }
  g.userData = {top: H + 0.025, seatY: 0.48, setDal(u) { dals.forEach((d) => { d.scale.set(0.2 + 1.3 * u, 1, 0.2 + 1.3 * u); d.visible = u > 0.02; }); }};
  return g;
}
