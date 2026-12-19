// Monobloc plastic chair, faces +z (you sit looking toward +z). plasticChair({colour:'white'|'red'|'blue', size}). userData.seatY.
import {THREE, mat, add, group, bx, rbx} from '../../common.js';
const PAL = {white: ['#f4f2ec', 'plastic'], red: ['#c42a2a', 'plasticred'], blue: ['#2a5ab8', 'plasticblue']};
export default function plasticChair({colour = 'white', size = 1} = {}) {
  const g = group(), s = group(0, 0, 0, g); s.scale.setScalar(size); const [c, p] = PAL[colour] ?? PAL.white, m = mat(c, 0.35); m.userData.pal = p;
  rbx(0.46, 0.05, 0.44, m, 0, 0.45, 0, s, 0.03);
  for (const x of [-0.2, 0.2]) for (const z of [-0.18, 0.18]) { const l = rbx(0.05, 0.47, 0.06, m, x * 1.08, 0.22, z * 1.1, s, 0.02); l.rotation.z = -x * 0.25; l.rotation.x = z * 0.25; }
  for (const x of [-0.21, 0.21]) { const a = rbx(0.05, 0.05, 0.4, m, x, 0.66, 0.0, s, 0.02); const ap = rbx(0.04, 0.2, 0.04, m, x, 0.56, 0.17, s, 0.015); }
  const back = rbx(0.46, 0.42, 0.04, m, 0, 0.78, -0.22, s, 0.03); back.rotation.x = -0.15;
  for (let k = 0; k < 3; k++) { const sl = rbx(0.07, 0.2, 0.05, mat('#3a3a40', 0.6), -0.1 + k * 0.1, 0.8, -0.235, s, 0.02); sl.rotation.x = -0.15; sl.castShadow = false; }   // the slots in the back
  g.userData = {seatY: 0.48 * size}; return g;
}
