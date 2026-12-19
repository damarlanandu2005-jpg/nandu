// 20 litre drinking-water can. waterCan({kind:'jar'|'dispenser', count, level}). jar: translucent blue PET can with white snap cap and moulded handle, count cans in a row (x). dispenser: white floor dispenser with a can upside down on top, hot (red) and cold (blue) taps, steel glass on a chain.
// Origin on the floor, centre. Front +z. userData.top.
import {THREE, P, glass, add, group, lathe, rr, canvasTex} from '../_kit.js';
import {bx, cyl, tube, rbx} from '../../common.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
const PROF = [[0.001, 0.0], [0.105, 0.0], [0.128, 0.012], [0.136, 0.05], [0.136, 0.3], [0.13, 0.36], [0.1, 0.4], [0.06, 0.428], [0.048, 0.445], [0.05, 0.462], [0.05, 0.475]];
function jar(level = 0.9, seed = 1, flip = 0) {
  const g = group(), pet = glass(0.5, '#6aa6e0'), wm = new THREE.MeshStandardMaterial({color: '#9ccdf0', roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false}); wm.userData.noWet = true; const cap = rep(P('#f0f0ea', 'plasticwhite', 0.35), 1), tint = P('#2c62b4', 'plasticblue', 0.4);
  lathe(PROF, pet, 0, 0, 0, g, 28);
  const wp = PROF.filter(([, h]) => h <= 0.4 * level + 0.0).map(([r, h]) => [r * 0.965, h + 0.004]); wp.push([0.001, 0.4 * level + 0.004]); lathe(wp, wm, 0, 0, 0, g, 28);
  for (const h of [0.07, 0.1, 0.285, 0.315]) { const r = add(new THREE.TorusGeometry(0.137, 0.004, 6, 32), pet, 0, h, 0, g, false); r.rotation.x = Math.PI / 2; }
  const bt = add(new THREE.TorusGeometry(0.052, 0.006, 6, 20), pet, 0, 0.452, 0, g, false); bt.rotation.x = Math.PI / 2;
  cyl(0.056, 0.054, 0.034, cap, 0, 0.482, 0, g, 22); cyl(0.058, 0.058, 0.01, cap, 0, 0.5, 0, g, 22); const lip = add(new THREE.TorusGeometry(0.057, 0.004, 6, 22), cap, 0, 0.472, 0, g, false); lip.rotation.x = Math.PI / 2;
  const hd = add(new THREE.TorusGeometry(0.045, 0.011, 6, 16, Math.PI), pet, 0.0, 0.395, 0.0, g); hd.rotation.set(0, 0, 0); hd.position.set(0, 0.385, 0.0); hd.scale.set(1, 0.9, 1);
  add(new THREE.TorusGeometry(0.13, 0.006, 6, 30, Math.PI * 1.3), tint, 0, 0.2, 0, g, false).rotation.set(Math.PI / 2, 0, 0.5);
  const lab = add(new THREE.CylinderGeometry(0.1375, 0.1375, 0.11, 28, 1, true, flip ? Math.PI - 1.4 : -1.4, 2.8), new THREE.MeshStandardMaterial({map: canvasTex(256, 64, (c, w, h) => { if (flip) { c.translate(w, h); c.rotate(Math.PI); } c.fillStyle = '#f4f8fc'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c5aa8'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 10, w, 10); c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AQUA PURE', w * 0.4, 34); c.font = 'bold 20px sans-serif'; c.fillStyle = '#c42020'; c.fillText('20 L', w * 0.85, 34); }), roughness: 0.5, side: THREE.DoubleSide}), 0, 0.2, 0, g, false);
  return g; }
export default function waterCan({kind = 'jar', count = 1, level = 0.9, seed = 1} = {}) {
  const g = group();
  if (kind === 'jar') { for (let i = 0; i < count; i++) { const j = jar(level, seed + i); j.position.set((i - (count - 1) / 2) * 0.31, 0, 0); j.rotation.y = i * 1.3; g.add(j); } g.userData.top = 0.5; return g; }
  const body = rep(P('#eceae2', 'plasticwhite', 0.4), 1), steel = rep(P('#b4bac2', 'steel', 0.2, 0.85), 1), red = P('#c8302c', 'plasticred', 0.4), blue = P('#2c62b4', 'plasticblue', 0.4), dark = P('#25252c', 'blackpaint', 0.5);
  rbx(0.34, 0.92, 0.34, body, 0, 0.46, 0, g, 0.025); bx(0.30, 0.01, 0.30, steel, 0, 0.955, 0, g, false); rbx(0.355, 0.04, 0.355, dark, 0, 0.02, 0, g, 0.01);
  bx(0.2, 0.2, 0.01, dark, 0, 0.62, 0.171, g, false); bx(0.22, 0.015, 0.1, steel, 0, 0.5, 0.2, g, false); bx(0.16, 0.012, 0.006, steel, 0, 0.51, 0.25, g, false); bx(0.2, 0.008, 0.07, dark, 0, 0.492, 0.2, g, false);
  for (const [i, c] of [[-1, red], [1, blue]]) { const t = group(i * 0.06, 0.66, 0.185, g); cyl(0.014, 0.014, 0.04, c, 0, 0, 0, t, 10).rotation.x = Math.PI / 2; cyl(0.011, 0.011, 0.04, steel, 0, -0.025, 0.03, t, 8); bx(0.045, 0.012, 0.018, c, 0, 0.022, 0.0, t, false); }
  bx(0.14, 0.03, 0.002, new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.5}), 0, 0.78, 0.172, g, false);
  const cap = group(0, 0.96, 0, g), j = jar(level, seed, 1); j.rotation.x = Math.PI; j.position.y = 0.5; cap.add(j); cyl(0.07, 0.07, 0.01, steel, 0, 0.0, 0, cap, 16); cyl(0.06, 0.07, 0.03, body, 0, 0.0, 0, cap, 16).visible = false;
  tube(V(0.1, 0.66, 0.18), V(0.17, 0.6, 0.2), 0.002, 0.002, steel, g, 4); const gl = group(0.17, 0.5, 0.2, g); cyl(0.032, 0.026, 0.09, steel, 0, 0.045, 0, gl, 14);
  g.userData.top = 1.46; return g;
}
