// Desert air cooler (big plastic box on wheels), blows toward +z. airCooler({colour:'white'|'blue', size}). Fan spins in update(t).
import {THREE, mat, add, group, cyl, bx, rbx, canvasTex} from '../../common.js';
const P = (m, p) => { m.userData.pal = p; return m; };
const padT = canvasTex(128, 128, (c) => { c.fillStyle = '#b07a3a'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#7a5020'; c.lineWidth = 2; for (let i = -128; i < 256; i += 10) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 128, 128); c.stroke(); c.beginPath(); c.moveTo(i + 128, 0); c.lineTo(i, 128); c.stroke(); } });
export default function airCooler({colour = 'white', size = 1} = {}) {
  const g = group(), s = group(0, 0, 0, g); s.scale.setScalar(size);
  const body = P(mat('#f4f2ec', 0.4), colour === 'blue' ? 'plasticblue' : 'plastic'), dark = P(mat('#25252c', 0.6), 'blackpaint'), pad = mat('#ffffff', 0.95); pad.map = padT;
  rbx(0.8, 1.25, 0.7, body, 0, 0.75, 0, s, 0.06); rbx(0.84, 0.1, 0.74, P(mat('#2a5ab8', 0.4), 'plasticblue'), 0, 1.4, 0, s, 0.04);
  for (const x of [-1, 1]) { const p = add(new THREE.PlaneGeometry(0.55, 0.85), pad, x * 0.401, 0.78, 0, s, false); p.rotation.y = x * Math.PI / 2; }
  const back = add(new THREE.PlaneGeometry(0.6, 0.85), pad, 0, 0.78, -0.351, s, false); back.rotation.y = Math.PI;
  // front: round fan grille with louvres below
  const fan = group(0, 0.95, 0.36, s); cyl(0.3, 0.3, 0.04, dark, 0, 0, 0, fan, 24).rotation.x = Math.PI / 2;
  const blades = group(0, 0, 0.03, fan); for (let k = 0; k < 4; k++) { const b = rbx(0.08, 0.26, 0.01, P(mat('#e8e4dc', 0.5), 'plastic'), 0, 0.13, 0, null, 0.02); const h = group(0, 0, 0, blades); h.rotation.z = k * Math.PI / 2; h.add(b); }
  for (let k = 0; k < 4; k++) { const r = add(new THREE.TorusGeometry(0.08 + k * 0.07, 0.006, 4, 28), mat('#cfd4da', 0.3, 0.8), 0, 0, 0.05, fan, false); }
  for (let k = 0; k < 4; k++) bx(0.62, 0.03, 0.04, dark, 0, 0.32 + k * 0.08, 0.36, s, false);
  for (const x of [-0.3, 0.3]) for (const z of [-0.25, 0.25]) cyl(0.05, 0.05, 0.05, dark, x, 0.05, z, s, 10).rotation.z = Math.PI / 2;
  g.userData = {update(t) { blades.rotation.z = -t * 14; }};
  return g;
}
