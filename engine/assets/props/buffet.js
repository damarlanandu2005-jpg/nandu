// Buffet counter, servers stand at -z, guests at +z. buffet({length}). Long skirted table with a big biryani handi (lid off),
// two steel chafing dishes, raita bowl, stacks of steel plates, and a crate of cool drinks on the ground. userData.top.
import {THREE, mat, add, group, cyl, bx, rbx, rr} from '../../common.js';
const P = (m, p) => { m.userData.pal = p; return m; };
export default function buffet({length = 3.2} = {}) {
  const g = group(), H = 0.82, L = length, cloth = P(mat('#f6f0e2', 0.9), 'clothwhite'), sk = P(mat('#f2c230', 0.9), 'clothyellow'), red = P(mat('#c22a2a', 0.9), 'clothred');
  bx(L, 0.05, 0.8, cloth, 0, H, 0, g); bx(L + 0.02, H - 0.05, 0.02, sk, 0, (H - 0.05) / 2, 0.41, g); for (const x of [-1, 1]) bx(0.02, H - 0.05, 0.8, sk, x * (L / 2 + 0.01), (H - 0.05) / 2, 0, g);
  for (let i = 0; i < Math.round(L / 0.3); i++) { const f = add(new THREE.SphereGeometry(0.1, 8, 4, 0, Math.PI), red, -L / 2 + 0.15 + i * 0.3, H - 0.06, 0.42, g, false); f.scale.set(1, 0.6, 0.3); }
  // big handi: copper pot with a wide mouth full of rice, a leg piece or two on top, lid leaning beside it
  const cop = P(mat('#b86a32', 0.3, 0.6), 'copper'), hx = -L / 2 + 0.6; const pot = add(new THREE.SphereGeometry(0.42, 22, 14), cop, hx, H + 0.36, 0, g); pot.scale.set(1, 0.78, 1);
  cyl(0.33, 0.33, 0.08, cop, hx, H + 0.66, 0, g, 22); add(new THREE.TorusGeometry(0.33, 0.035, 8, 24), cop, hx, H + 0.7, 0, g).rotation.x = Math.PI / 2;
  const rice = add(new THREE.SphereGeometry(0.31, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f2a238', 0.8), hx, H + 0.66, 0, g); rice.scale.set(1, 0.4, 1);
  for (let k = 0; k < 18; k++) add(new THREE.SphereGeometry(0.03, 6, 4), mat(k % 3 ? '#fff2cc' : '#d0601c', 0.8), hx + (rr(k, 1) - 0.5) * 0.4, H + 0.73 + rr(k, 3) * 0.04, (rr(k, 2) - 0.5) * 0.4, g, false);
  for (let k = 0; k < 3; k++) { const lg = add(new THREE.SphereGeometry(0.06, 8, 6), mat('#8a3a16', 0.6), hx + (k - 1) * 0.12, H + 0.76, (k % 2 - 0.5) * 0.12, g, false); lg.scale.set(1.5, 0.8, 0.9); }
  const lid = cyl(0.36, 0.36, 0.03, cop, hx - 0.3, H + 0.42, -0.3, g, 22); lid.rotation.x = 1.2;
  // steam puffs above the pot (kept as small soft spheres)
  const steam = []; for (let k = 0; k < 6; k++) { const s = add(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false}), hx, H + 0.9, 0, g, false); s.castShadow = false; steam.push(s); }
  // chafing dishes
  const steel = P(mat('#c8ced6', 0.2, 0.9), 'steel');
  for (const [k, food] of [[0, '#e8d8a0'], [1, '#c8502a']]) { const x = -L / 2 + 1.45 + k * 0.75; rbx(0.6, 0.14, 0.42, steel, x, H + 0.15, 0, g, 0.03); bx(0.54, 0.02, 0.36, mat(food, 0.7), x, H + 0.22, 0, g, false); for (const z of [-0.18, 0.18]) cyl(0.015, 0.015, 0.12, steel, x - 0.25, H + 0.06, z, g, 6); }
  // plates and glasses
  for (let k = 0; k < 14; k++) cyl(0.16, 0.14, 0.022, steel, L / 2 - 0.35, H + 0.04 + k * 0.024, 0.05, g, 20);
  for (let k = 0; k < 6; k++) cyl(0.04, 0.035, 0.1, steel, L / 2 - 0.75 + (k % 3) * 0.09, H + 0.08, -0.12 + Math.floor(k / 3) * 0.1, g, 10);
  // drinks crate on the ground in front
  const crate = group(L / 2 - 0.4, 0, 0.75, g); rbx(0.5, 0.3, 0.36, P(mat('#c42a2a', 0.4), 'plasticred'), 0, 0.15, 0, crate, 0.03);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const b = group(-0.18 + i * 0.12, 0.3, -0.11 + j * 0.11, crate); const gm = new THREE.MeshPhysicalMaterial({color: j === 1 ? '#2a6a2a' : '#3a1a10', roughness: 0.1, transparent: true, opacity: 0.9}); cyl(0.035, 0.035, 0.12, gm, 0, 0.03, 0, b, 10); cyl(0.013, 0.03, 0.07, gm, 0, 0.12, 0, b, 8); }
  g.userData = {top: H, update(t) { steam.forEach((s, k) => { const u = ((t * 0.5 + k / steam.length) % 1); s.position.set(hx + Math.sin(k * 2 + t) * 0.08 * u, H + 0.8 + u * 0.8, Math.cos(k * 3) * 0.06); s.scale.setScalar(0.6 + u * 1.8); s.material.opacity = 0.35 * (1 - u); }); }};
  return g;
}
