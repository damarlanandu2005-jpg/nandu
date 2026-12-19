// Small event stage, front +z: low platform with red carpet, a flex backdrop (text and a picture of houses), a mic stand at the front,
// two speaker boxes on tripods, and a flower-pot pair. stage({w, d, text}). userData.top (floor height), micPos (local, the mic head).
import {THREE, mat, add, group, cyl, bx, rbx, canvasTex} from '../../common.js';
const P = (m, p) => { m.userData.pal = p; return m; };
export function flexTex(text, sub = '', w = 1024, h = 512) { return canvasTex(w, h, (c) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1e6fd0'); g.addColorStop(0.6, '#5aa8f0'); g.addColorStop(1, '#3a9a3a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { const x = 80 + i * 150, y = h * 0.62, hh = 90 + (i % 3) * 30; c.fillStyle = ['#f6e2b0', '#f8f0e0', '#f2c8a0'][i % 3]; c.fillRect(x, y - hh, 120, hh); c.fillStyle = '#c4452f'; c.beginPath(); c.moveTo(x - 12, y - hh); c.lineTo(x + 60, y - hh - 50); c.lineTo(x + 132, y - hh); c.fill(); c.fillStyle = '#5a8ac0'; c.fillRect(x + 20, y - hh + 25, 30, 30); c.fillRect(x + 70, y - hh + 25, 30, 30); }
  c.fillStyle = '#3a8a2a'; c.fillRect(0, h * 0.62, w, h); c.font = `800 ${Math.round(h * 0.17)}px NT, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = '#7a1408'; c.strokeText(text, w / 2, h * 0.17); c.fillStyle = '#ffd23c'; c.fillText(text, w / 2, h * 0.17);
  if (sub) { c.font = `800 ${Math.round(h * 0.08)}px NT, sans-serif`; c.lineWidth = 8; c.strokeStyle = '#123'; c.strokeText(sub, w / 2, h * 0.82); c.fillStyle = '#fff'; c.fillText(sub, w / 2, h * 0.82); }
  c.strokeStyle = '#f2c230'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); }); }
export default function stage({w = 4.2, d = 2.4, text = 'శ్రీ సాయి గ్రీన్ సిటీ', sub = 'ఓపెన్ ప్లాట్లు'} = {}) {
  const g = group(), H = 0.45, dark = P(mat('#25252c', 0.6), 'blackpaint'), steel = P(mat('#c8ced6', 0.3, 0.8), 'steel');
  bx(w, H, d, P(mat('#9a6a3c', 0.8), 'wood'), 0, H / 2, 0, g); const cp = bx(w - 0.1, 0.02, d - 0.1, P(mat('#c22a2a', 1), 'clothred'), 0, H + 0.01, 0, g, false);
  bx(w + 0.02, 0.12, 0.02, P(mat('#f2c230', 0.9), 'clothyellow'), 0, H - 0.08, d / 2 + 0.01, g, false);
  for (let k = 0; k < 2; k++) bx(1.0, 0.15, 0.35, P(mat('#9a6a3c', 0.8), 'wood'), 0, 0.075 + k * 0.15, d / 2 + 0.2 + (1 - k) * 0.17, g);   // steps
  // backdrop
  for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) cyl(0.04, 0.04, 3.2, steel, x, 1.6, -d / 2 + 0.1, g, 8); bx(w - 0.1, 0.06, 0.06, steel, 0, 3.15, -d / 2 + 0.1, g, false);
  add(new THREE.PlaneGeometry(w - 0.2, 2.0), new THREE.MeshStandardMaterial({map: flexTex(text, sub), roughness: 0.8}), 0, H + 1.55, -d / 2 + 0.13, g, false);
  // mic stand at the front of the stage
  const mx = 0.3, mz = d / 2 - 0.35, mic = group(mx, H, mz, g); for (let k = 0; k < 3; k++) { const l = cyl(0.012, 0.012, 0.35, dark, Math.cos(k * 2.1) * 0.12, 0.12, Math.sin(k * 2.1) * 0.12, mic, 6); l.rotation.z = Math.cos(k * 2.1) * 0.8; l.rotation.x = -Math.sin(k * 2.1) * 0.8; }
  cyl(0.014, 0.014, 1.15, dark, 0, 0.75, 0, mic, 6); const arm = cyl(0.012, 0.012, 0.3, dark, 0, 1.38, 0.1, mic, 6); arm.rotation.x = 1.0; const head = add(new THREE.SphereGeometry(0.04, 10, 8), P(mat('#4a4a56', 0.4, 0.6), 'blackpaint'), 0, 1.46, 0.22, mic, false); head.scale.set(1, 1.3, 1);
  // speakers on tripods, either side
  for (const s of [-1, 1]) { const sp = group(s * (w / 2 + 0.6), 0, d / 2 - 0.3, g); for (let k = 0; k < 3; k++) { const l = cyl(0.015, 0.015, 0.9, dark, Math.cos(k * 2.1) * 0.22, 0.42, Math.sin(k * 2.1) * 0.22, sp, 6); l.rotation.z = Math.cos(k * 2.1) * 0.5; l.rotation.x = -Math.sin(k * 2.1) * 0.5; }
    cyl(0.02, 0.02, 0.9, dark, 0, 1.2, 0, sp, 6); rbx(0.45, 0.7, 0.4, dark, 0, 1.9, 0, sp, 0.04); const c1 = cyl(0.15, 0.15, 0.02, mat('#3a3a44', 0.3), 0, 1.78, 0.21, sp, 18); c1.rotation.x = Math.PI / 2; const c2 = cyl(0.06, 0.06, 0.02, mat('#3a3a44', 0.3), 0, 2.08, 0.21, sp, 12); c2.rotation.x = Math.PI / 2; sp.rotation.y = -s * 0.3; }
  for (const s of [-1, 1]) { const pot = cyl(0.18, 0.13, 0.35, P(mat('#c4452f', 0.7), 'redpaint'), s * (w / 2 - 0.35), H + 0.18, d / 2 - 0.3, g, 14); const pl = add(new THREE.IcosahedronGeometry(0.28, 1), P(mat('#4e8a24', 0.9), 'leaves'), s * (w / 2 - 0.35), H + 0.6, d / 2 - 0.3, g); }
  g.userData = {top: H, micPos: new THREE.Vector3(mx, H + 1.46, mz + 0.22)};
  return g;
}
