// Hostel mess shed, open front +z: tin sloped roof on steel posts, half brick walls on the back and sides with a serving window,
// tube lights and ceiling fans under the roof (fans spin in update), a serving counter with a big steel dal pot and rice vessel at the back.
// messShed({w, d, h}). userData.top, counterZ (local z where the cook stands), potPos.
import {THREE, mat, add, group, cyl, bx, rbx} from '../../common.js';
const P = (m, p) => { m.userData.pal = p; return m; };
export default function messShed({w = 9, d = 6, h = 3.2} = {}) {
  const g = group(), wall = P(mat('#ecdcb8', 0.85), 'plaster'), tin = P(mat('#9aa2a8', 0.5, 0.4), 'tin'), post = P(mat('#2f8480', 0.5, 0.3), 'teal'), floorM = P(mat('#b8b4ac', 0.9), 'concrete'), steel = P(mat('#c8ced6', 0.2, 0.9), 'steel'), red = P(mat('#c4452f', 0.6), 'redpaint');
  bx(w + 0.4, 0.15, d + 0.6, floorM, 0, 0.075, 0, g);
  bx(w, h, 0.22, wall, 0, h / 2, -d / 2, g); for (const s of [-1, 1]) bx(0.22, 1.2, d, wall, s * w / 2, 0.6, 0, g); for (const s of [-1, 1]) bx(0.22, 0.2, d, red, s * w / 2, 0.25, 0, g, false); bx(w, 0.2, 0.24, red, 0, 0.25, -d / 2, g, false);
  for (let i = 0; i < 4; i++) for (const z of [d / 2 - 0.1]) cyl(0.07, 0.07, h + 0.3, post, -w / 2 + 0.1 + i * (w - 0.2) / 3, (h + 0.3) / 2, z, g, 8);
  for (const s of [-1, 1]) cyl(0.07, 0.07, h, post, s * (w / 2 - 0.1), h / 2, -d / 2 + 0.2, g, 8);
  const roof = bx(w + 1.0, 0.06, d + 1.4, tin, 0, h + 0.3, 0.1, g); roof.rotation.x = 0.12; roof.material.userData.rep = [6, 1];
  for (let k = 0; k < 14; k++) { const r = bx(0.03, 0.04, d + 1.4, mat('#8a9298', 0.5, 0.4), -w / 2 - 0.4 + k * (w + 0.8) / 13, h + 0.35, 0.1, g, false); r.rotation.x = 0.12; }
  // serving counter at the back with a dal pot, rice vessel, plate stack
  const cz = -d / 2 + 0.9; bx(3.4, 0.9, 0.6, P(mat('#9aa2a8', 0.4, 0.6), 'steel'), 0, 0.6, cz, g);
  const pot = cyl(0.32, 0.28, 0.5, steel, -0.9, 1.3, cz, g, 18); cyl(0.3, 0.3, 0.02, mat('#d8b44a', 0.6), -0.9, 1.54, cz, g, 18);   // dal (thin yellow water)
  cyl(0.36, 0.3, 0.45, steel, 0.2, 1.27, cz, g, 18); add(new THREE.SphereGeometry(0.3, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f6f2e8', 0.8), 0.2, 1.48, cz, g).scale.set(1, 0.35, 1);
  for (let k = 0; k < 12; k++) cyl(0.17, 0.15, 0.022, steel, 1.2, 1.07 + k * 0.024, cz, g, 20);
  // tube lights and fans
  const tubeM = new THREE.MeshStandardMaterial({color: '#ffffff', emissive: '#f4fbff', emissiveIntensity: 0.9}), fans = [];
  for (const x of [-w / 4, w / 4]) { bx(1.2, 0.05, 0.06, mat('#e8e8e8', 0.5), x, h - 0.05, -0.2, g, false); cyl(0.025, 0.025, 1.15, tubeM, x, h - 0.1, -0.2, g, 8).rotation.z = Math.PI / 2;
    const f = group(x, h - 0.15, 1.2, g); cyl(0.015, 0.015, 0.35, mat('#e8e8e8', 0.5), 0, 0.1, 0, f, 6); cyl(0.1, 0.1, 0.1, mat('#e8e8e8', 0.5), 0, -0.1, 0, f, 12);
    const bl = group(0, -0.12, 0, f); for (let k = 0; k < 3; k++) { const a = group(0, 0, 0, bl); a.rotation.y = k * 2.094; bx(0.6, 0.015, 0.12, P(mat('#e8e4dc', 0.5), 'plastic'), 0.38, 0, 0, a, false); } fans.push(bl); }
  // a notice board and a calendar on the back wall
  bx(1.1, 0.8, 0.04, P(mat('#9a6a3c', 0.8), 'wood'), w / 2 - 1.3, 1.9, -d / 2 + 0.13, g, false); for (let k = 0; k < 4; k++) bx(0.25, 0.32, 0.01, mat(['#fff', '#ffe9a0', '#cfe6ff', '#fff'][k], 0.9), w / 2 - 1.65 + k * 0.23, 1.9 + (k % 2) * 0.12, -d / 2 + 0.16, g, false);
  g.userData = {top: h, counterZ: cz - 0.5, potPos: new THREE.Vector3(-0.9, 1.55, cz), update(t) { fans.forEach((f, k) => { f.rotation.y = t * 9 + k; }); }};
  return g;
}
