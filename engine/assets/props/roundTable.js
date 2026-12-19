// Round banquet table with a white cloth and coloured skirt. roundTable({r, plates, bottles, skirt:'red'|'yellow'}).
// plates: steel plates with biryani around the edge (angle from +z). userData.setFood(i, 0..1) shrinks plate i's heap,
// userData.setStack(i, n) shows n empty plates stacked beside plate i. userData.top (table top height).
import {THREE, mat, add, group, cyl, rr} from '../../common.js';
const P = (m, p) => { m.userData.pal = p; return m; };
export default function roundTable({r = 0.62, plates = 2, bottles = 2, skirt = 'red', seed = 1} = {}) {
  const g = group(), H = 0.76, cloth = P(mat('#f6f0e2', 0.9), 'clothwhite'), sk = P(mat('#c22a2a', 0.9), skirt === 'yellow' ? 'clothyellow' : 'clothred');
  cyl(r, r, 0.04, cloth, 0, H, 0, g, 28); cyl(r + 0.01, r + 0.06, 0.28, cloth, 0, H - 0.15, 0, g, 28);
  const skirtG = new THREE.CylinderGeometry(r + 0.06, r + 0.1, H - 0.3, 28, 1, true); add(skirtG, sk, 0, (H - 0.3) / 2, 0, g); 
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const f = add(new THREE.SphereGeometry(0.06, 6, 4), sk, Math.sin(a) * (r + 0.07), H - 0.3, Math.cos(a) * (r + 0.07), g, false); f.scale.set(1, 0.5, 1); }
  const steel = P(mat('#c8ced6', 0.25, 0.8), 'steel'), rice = mat('#f2a238', 0.8), leg = mat('#8a3a16', 0.6), rim = mat('#e8ecf0', 0.2, 0.9);
  const heaps = [], stacks = [];
  for (let i = 0; i < plates; i++) { const a = (i / plates) * Math.PI * 2, px = Math.sin(a) * r * 0.62, pz = Math.cos(a) * r * 0.62, pg = group(px, H + 0.02, pz, g);
    cyl(0.16, 0.14, 0.025, steel, 0, 0.012, 0, pg, 20); const hp = group(0, 0.025, 0, pg); const h = add(new THREE.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), rice, 0, 0, 0, hp); h.scale.set(1, 0.65, 1);
    const lg = add(new THREE.SphereGeometry(0.045, 8, 6), leg, 0.03, 0.06, 0.02, hp); lg.scale.set(1.4, 0.8, 0.9); heaps.push(hp);
    for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(0.018, 6, 4), mat(k % 2 ? '#fff4d0' : '#d0601c', 0.8), (rr(i, k) - 0.5) * 0.14, 0.05, (rr(i, k + 9) - 0.5) * 0.12, hp, false);
    cyl(0.04, 0.035, 0.1, P(mat('#c8ced6', 0.25, 0.8), 'steel'), px * 0.6 + pz * 0.25, H + 0.07, pz * 0.6 - px * 0.25, g, 10);   // steel glass
    const st = group(px * 0.55 - pz * 0.45, H + 0.02, pz * 0.55 + px * 0.45, g), sl = []; for (let k = 0; k < 4; k++) { const p = cyl(0.16, 0.14, 0.022, steel, 0, 0.012 + k * 0.026, 0, st, 20); p.add(add(new THREE.SphereGeometry(0.05, 6, 4), mat('#e0a050', 0.8), 0.04, 0.008, -0.03, null, false)); p.visible = false; sl.push(p); } stacks.push(sl); }
  for (let i = 0; i < bottles; i++) { const a = (i / Math.max(1, bottles)) * Math.PI * 2 + 0.6, bg = group(Math.sin(a) * 0.18, H + 0.02, Math.cos(a) * 0.18, g);
    const glassM = new THREE.MeshPhysicalMaterial({color: '#3a1a10', roughness: 0.1, transparent: true, opacity: 0.88}); cyl(0.04, 0.045, 0.22, glassM, 0, 0.11, 0, bg, 12); cyl(0.015, 0.035, 0.08, glassM, 0, 0.26, 0, bg, 10); cyl(0.017, 0.017, 0.02, mat('#d9dde2', 0.3, 1), 0, 0.31, 0, bg, 8);
    cyl(0.046, 0.046, 0.06, mat('#e2432f', 0.5), 0, 0.12, 0, bg, 12); }
  const napkin = add(new THREE.ConeGeometry(0.05, 0.12, 4), mat('#f2c230', 0.9), 0, H + 0.08, 0, g); 
  g.userData = {top: H + 0.02, setFood(i, u) { const h = heaps[i]; if (h) { h.scale.setScalar(Math.max(0.001, u)); h.visible = u > 0.02; } }, setStack(i, n) { stacks[i]?.forEach((p, k) => { p.visible = k < n; }); }};
  return g;
}
