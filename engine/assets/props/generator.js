// Diesel generator set in a sound-proof canopy on a concrete plinth. generator({kVA, seed, running}). Faces +z (door and control panel side), origin on the ground, centre.
// Canopy 2.2 x 0.9 x 1.3 m with louvred side doors, exhaust stack with rain cap, fuel tank under the set, battery, earthing rod, cable trench cover, danger plate, small "SAI POWER" plate. Cables run to the wall (+x side).
// userData.setRun(u) shakes the canopy a little and shows the green lamp; update(t) shakes when running.
import {THREE, P, label, add, group, rr} from '../_kit.js';
import {bx, cyl, tube, rbx} from '../../common.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; }, V = (x, y, z) => new THREE.Vector3(x, y, z);
export default function generator({kVA = 62, seed = 1, running = 0} = {}) {
  const g = group(), conc = rep(P('#9a9890', 'concrete', 0.9), 3, 2), can = rep(P('#3d6c9a', 'bluepaint', 0.5), 3, 2), steel = rep(P('#8c9298', 'steel', 0.4, 0.5), 2, 1), iron = rep(P('#25252c', 'blackpaint', 0.45), 1), rust = rep(P('#7a4a32', 'brownpaint', 0.8), 1), yellow = P('#e2b52c', 'ochre', 0.6), red = P('#c4452f', 'redpaint', 0.6);
  bx(2.7, 0.22, 1.7, conc, 0, 0.11, 0, g); bx(2.8, 0.05, 1.8, rep(P('#b3a48c', 'stone', 0.7), 2, 1), 0, 0.23, 0, g, false);
  const body = group(0, 0.26, 0, g), W = 2.2, H = 1.25, D = 0.95;
  bx(W, H, D, can, 0, 0.35 + H / 2, 0, body); bx(W + 0.04, 0.08, D + 0.04, iron, 0, 0.33, 0, body, false); bx(W + 0.06, 0.05, D + 0.06, iron, 0, 0.35 + H, 0, body, false);
  for (let i = 0; i < 4; i++) bx(0.012, H - 0.12, 0.012, iron, -W / 2 + 0.55 * (i + 0.5) * 0 + (i - 1.5) * 0.55, 0.35 + H / 2, D / 2 + 0.003, body, false).visible = false;
  // louvred doors on the front (two) with handles and hinges, lower fuel tank skirt
  for (let k = 0; k < 2; k++) { const x = -0.55 + k * 1.1; bx(1.0, H - 0.15, 0.02, rep(P('#3a6490', 'bluepaint', 0.5), 1), x, 0.35 + H / 2, D / 2 + 0.012, body, false); for (let j = 0; j < 10; j++) bx(0.7, 0.025, 0.02, iron, x, 0.55 + j * 0.085, D / 2 + 0.028, body, false).rotation.x = 0.4; bx(0.03, 0.18, 0.04, steel, x + (k ? -0.42 : 0.42), 0.95, D / 2 + 0.04, body, false); for (const y of [0.55, 1.45]) cyl(0.015, 0.015, 0.05, steel, x + (k ? 0.5 : -0.5), y, D / 2 + 0.03, body, 6); }
  // control panel on the +x end: lit display, keys, red stop button, lamp
  const pnl = group(W / 2 + 0.0, 0.35 + 0.8, 0.0, body); bx(0.05, 0.42, 0.55, iron, 0.03, 0, 0, pnl); const dM = new THREE.MeshStandardMaterial({color: '#111', emissive: '#7cff9a', emissiveIntensity: 0.3 + running * 0.8, roughness: 0.4}); dM.userData.noWet = true; const gl = bx(0.01, 0.1, 0.22, dM, 0.06, 0.1, 0, pnl, false); cyl(0.03, 0.03, 0.02, red, 0.065, -0.05, -0.15, pnl, 12).rotation.z = Math.PI / 2; cyl(0.015, 0.015, 0.02, steel, 0.065, -0.05, 0.1, pnl, 8).rotation.z = Math.PI / 2; g.userData.lamp = dM;
  // plates
  const pl = new THREE.MeshStandardMaterial({map: label('SAI POWER  ' + kVA + ' kVA', 320, 64, '#e2b52c', '#1a1a1e', 'bold 34px sans-serif'), roughness: 0.6}); add(new THREE.PlaneGeometry(0.5, 0.1), pl, 0.55, 1.5, D / 2 + 0.035, body, false);
  const dn = new THREE.MeshStandardMaterial({map: label('DANGER 415V', 256, 96, '#c42020', '#ffffff', 'bold 40px sans-serif'), roughness: 0.6}); add(new THREE.PlaneGeometry(0.22, 0.083), dn, -0.9, 1.5, D / 2 + 0.035, body, false);
  // exhaust: pipe up through the roof, elbow and rain cap, plus silencer on the roof
  cyl(0.09, 0.09, 0.65, steel, -0.8, 0.35 + H + 0.35, -0.15, body, 12); cyl(0.115, 0.115, 0.5, rust, -0.45, 0.35 + H + 0.14, -0.15, body, 12).rotation.z = Math.PI / 2; cyl(0.07, 0.07, 1.1, steel, -0.8, 0.35 + H + 0.9, -0.15, body, 10); cyl(0.11, 0.0, 0.05, iron, -0.8, 0.35 + H + 1.48, -0.15, body, 12).rotation.x = 0; bx(0.14, 0.03, 0.14, iron, -0.8, 0.35 + H + 1.5, -0.15, body, false);
  // earth rod, battery, cable run to the wall and trench cover
  cyl(0.012, 0.012, 0.9, steel, -1.35, 0.3, 0.72, g, 6); bx(0.3, 0.2, 0.18, iron, 1.45, 0.34, 0.5, g, false); for (const x of [1.4, 1.5]) cyl(0.014, 0.014, 0.03, red, x, 0.46, 0.5, g, 6);
  const cab = P('#1a1a1e', 'rubber', 0.8); tube(V(1.1, 0.9, 0.0), V(1.65, 0.9, 0.0), 0.04, 0.04, cab, g, 8); tube(V(1.65, 0.9, 0.0), V(1.65, 0.0, 0.1), 0.04, 0.04, cab, g, 8); bx(0.8, 0.04, 1.0, rep(P('#7a7872', 'concrete', 0.95), 2), 1.95, 0.02, 0.1, g, false);
  const bd = []; for (let i = 0; i < 3; i++) bd.push(i); bx(0.05, 0.5, 0.05, yellow, -1.5, 0.35, 0.9, g, false); bx(1.0, 0.04, 0.04, yellow, -1.5, 0.6, 0.9, g, false).visible = false;
  // plinth kerb, jerrycan, hinges, lifting eyes, hour-meter lamp, drip tray
  for (const [x, z, w2, d2] of [[0, 0.88, 2.8, 0.06], [0, -0.88, 2.8, 0.06], [-1.38, 0, 0.06, 1.76], [1.38, 0, 0.06, 1.76]]) bx(w2, 0.08, d2, rep(P('#b3a48c', 'stone', 0.7), 2, 1), x, 0.27, z, g, false);
  const jc = group(-1.2, 0.0, 1.35, g); bx(0.34, 0.45, 0.16, rep(P('#2c62b4', 'plasticblue', 0.5), 1), 0, 0.23, 0, jc); bx(0.14, 0.06, 0.1, iron, 0.0, 0.5, 0, jc, false); jc.rotation.y = 0.4;
  for (const x of [-0.95, 0.95]) { const ey = add(new THREE.TorusGeometry(0.05, 0.012, 6, 12), iron, x, 0.26 + 0.35 + H + 0.08, 0.2, g, false); ey.rotation.y = Math.PI / 2; }
  for (const k of [-1, 1]) for (const y of [0.55, 1.45]) cyl(0.012, 0.012, 0.06, iron, k * (W / 2 - 0.02) * 0 + (k < 0 ? -1.1 : 1.1), 0.26 + y, D / 2 + 0.02, g, 6);
  // stains and oil patch
  const oil = new THREE.Mesh(new THREE.CircleGeometry(0.4, 14), new THREE.MeshBasicMaterial({color: '#1a1410', transparent: true, opacity: 0.35, depthWrite: false})); oil.rotation.x = -Math.PI / 2; oil.position.set(0.3, 0.001, 1.1); oil.material.userData.noWet = true; g.add(oil);
  g.userData.update = (t) => { if (g.userData.running) body.position.set((Math.sin(t * 60) * 0.0015), 0.26, Math.cos(t * 55) * 0.0015); }; g.userData.running = running; g.userData.setRun = (u) => { g.userData.running = u > 0; dM.emissiveIntensity = 0.3 + u * 0.8; if (!u) body.position.set(0, 0.26, 0); };
  g.userData.top = 3.1; return g;
}
