// Security cabin at the gate. securityCabin({lit}). Faces +z (glass front). Origin on the ground, centre. Size 1.5 x 1.5 x 2.4. userData.lamp: interior tube light for the world rig. update(t): none.
import {THREE, P, glass, label, add, group, canvasTex} from '../_kit.js';
import {bx, cyl, rbx, tube} from '../../common.js';
import tubeLight from '../props/tubeLight.js';
import furniture from '../interior/furniture.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
export default function securityCabin({lit = 0} = {}) {
  const g = group(), W = 1.5, D = 1.5, H = 2.3, wall = rep(P('#2f8480', 'teal', 0.6), 2, 1), frame = P('#25252c', 'blackpaint', 0.45), conc = rep(P('#9a9890', 'concrete', 0.9), 2, 1);
  bx(W + 0.2, 0.2, D + 0.2, conc, 0, 0.1, 0, g); bx(W, 0.92, D, wall, 0, 0.66, 0, g);
  const gm = glass(0.28, '#cfe4f0'); for (const s of [-1, 1]) { bx(0.06, H - 1.1, 0.06, frame, s * (W / 2 - 0.03), 1.1 + (H - 1.1) / 2, D / 2 - 0.03, g); bx(0.06, H - 1.1, 0.06, frame, s * (W / 2 - 0.03), 1.1 + (H - 1.1) / 2, -D / 2 + 0.03, g); }
  add(new THREE.PlaneGeometry(W - 0.1, H - 1.2), gm, 0, 1.1 + (H - 1.2) / 2 + 0.05, D / 2 - 0.03, g, false); add(new THREE.PlaneGeometry(W - 0.1, H - 1.2), gm, 0, 1.1 + (H - 1.2) / 2 + 0.05, -D / 2 + 0.03, g, false); for (const s of [-1, 1]) { const p = add(new THREE.PlaneGeometry(D - 0.1, H - 1.2), gm, s * (W / 2 - 0.03), 1.1 + (H - 1.2) / 2 + 0.05, 0, g, false); p.rotation.y = Math.PI / 2; }
  bx(W - 0.04, 0.04, 0.06, frame, 0, 1.12, D / 2 - 0.03, g, false); bx(W - 0.04, 0.04, 0.06, frame, 0, H, D / 2 - 0.03, g, false); bx(0.04, H - 1.1, 0.04, frame, 0, 1.1 + (H - 1.1) / 2, D / 2 - 0.03, g, false);
  const roof = rbx(W + 0.5, 0.1, D + 0.5, rep(P('#c4452f', 'redpaint', 0.6), 2, 2), 0, H + 0.1, 0, g, 0.03); bx(W + 0.4, 0.06, 0.06, rep(P('#e8e4da', 'whitepaint', 0.7), 1), 0, H + 0.02, D / 2 + 0.2, g, false);
  const sign = new THREE.MeshStandardMaterial({map: label('SECURITY', 256, 72, '#c42020', '#ffffff', 'bold 46px sans-serif'), roughness: 0.6}); add(new THREE.PlaneGeometry(0.7, 0.2), sign, 0, 0.9 + 0.0, D / 2 + 0.002, g, false);
  const desk = furniture({kind: 'table', w: 0.9, d: 0.45, cloth: false}); desk.position.set(0, 0.2, -0.0); desk.scale.setScalar(1); g.add(desk); desk.position.set(0.0, 0.2, 0.35); desk.rotation.y = 0;
  const ch = furniture({kind: 'steelChair'}); ch.position.set(0.0, 0.2, -0.2); ch.rotation.y = Math.PI; g.add(ch);
  bx(0.34, 0.03, 0.24, P('#7a2f2a', 'redpaint', 0.6), -0.2, 0.2 + 0.78, 0.35, g, false); bx(0.3, 0.012, 0.2, P('#f2efe6', 'paper', 0.8), -0.2, 0.2 + 0.8, 0.35, g, false);
  cyl(0.04, 0.04, 0.12, P('#c8302c', 'plasticred', 0.4), 0.3, 0.2 + 0.84, 0.33, g, 10);
  const tl = tubeLight({kind: 'tube', length: 0.6, base: 9, phase: 2}); tl.position.set(0, H - 0.05, 0); g.add(tl); g.userData.lamp = tl.userData.lamp; g.userData.lamps = [tl.userData.lamp];
  // door on the +x side (steel, with glass and handle), lit interior, small AC and a tube above the door, notice, rain gutter
  { const dr = group(W / 2 + 0.004, 0.2, 0.0, g); dr.rotation.y = 0; bx(0.04, 1.9, 0.62, rep(P('#2f8480', 'teal', 0.6), 1), 0.0, 0.95, 0.0, dr); bx(0.06, 0.6, 0.4, glass(0.3, '#cfe4f0'), 0.01, 1.3, 0.0, dr, false); bx(0.06, 0.04, 0.05, frame, 0.04, 1.0, 0.22, dr, false); }
  const lm = new THREE.MeshStandardMaterial({color: '#fff6d8', emissive: '#ffe0a0', emissiveIntensity: 0.0, roughness: 0.5}); lm.userData.noWet = true; bx(0.5, 0.03, 0.08, lm, 0.0, H - 0.1, 0.0, g, false);
  const nt = add(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({map: label('VISITORS ENTRY', 192, 128, '#f0ede4', '#a01c1c', 'bold 28px sans-serif'), roughness: 0.7}), -0.45, 1.05, D / 2 + 0.003, g, false);
  const gm2 = new THREE.MeshStandardMaterial({color: '#e8d8a0', emissive: '#ffd890', emissiveIntensity: 0.0, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide}); gm2.userData.noWet = true; add(new THREE.PlaneGeometry(W - 0.16, H - 1.3), gm2, 0, 1.1 + (H - 1.2) / 2 + 0.05, D / 2 - 0.05, g, false);
  g.userData.setNight = (u) => { lm.emissiveIntensity = 0.1 + u * 2.5; gm2.opacity = u * 0.35; gm2.emissiveIntensity = u * 1.2; };
  g.userData.top = H + 0.15; return g;
}
