// Pile of footwear left at a hall door. shoePile({n pairs, seed, w, d, mat}). Origin on the floor, centre. Mixed sneakers, formals, chappals, sandals and kid shoes, some stacked or flipped, on a worn jute mat (mat:0 none).
import {THREE, P, add, group, rr, canvasTex} from '../_kit.js';
import {bx} from '../../common.js';
import {shoe} from './shoeRack.js';
const KINDS = ['chappal', 'sneaker', 'chappal', 'formal', 'sandal', 'sneaker', 'chappal', 'kid', 'formal', 'sandal', 'sneaker', 'chappal', 'sandal', 'sneaker'];
export default function shoePile({n = 13, seed = 3, w = 1.3, d = 0.62, mat = 1} = {}) {
  const g = group(), cols = 4, rows = Math.ceil(n / cols);
  if (mat) { const m = P('#b48e52', 'jute', 0.95); m.userData.rep = [3, 1]; bx(w + 0.12, 0.012, d + 0.1, m, 0, 0.006, 0, g, false); const e = P('#7a3a22', 'brownpaint', 0.8); bx(w + 0.12, 0.013, 0.022, e, 0, 0.0065, d / 2 + 0.05 - 0.011, g, false); bx(w + 0.12, 0.013, 0.022, e, 0, 0.0065, -d / 2 - 0.05 + 0.011, g, false); }
  const dirt = add(new THREE.PlaneGeometry(w + 0.5, d + 0.4), new THREE.MeshBasicMaterial({map: canvasTex(256, 128, (c, ww, hh) => { for (let i = 0; i < 40; i++) { const x = rr(i, 1) * ww, y = rr(i, 2) * hh, r = 6 + rr(i, 3) * 22, gg = c.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, 'rgba(70,50,30,' + (0.1 + rr(i, 4) * 0.2) + ')'); gg.addColorStop(1, 'rgba(70,50,30,0)'); c.fillStyle = gg; c.fillRect(x - r, y - r, r * 2, r * 2); } }), transparent: true, depthWrite: false}), 0, 0.003, 0, g, false); dirt.rotation.x = -Math.PI / 2;
  const y0 = mat ? 0.012 : 0.0; let k = 0;
  for (let i = 0; i < n; i++) {
    const kd = KINDS[(i + seed) % KINDS.length], cx = -w / 2 + 0.17 + (i % cols) * (w - 0.34) / (cols - 1) + (rr(i, seed) - 0.5) * 0.12, cz = -d / 2 + 0.12 + Math.floor(i / cols) * (d - 0.24) / Math.max(1, rows - 1) + (rr(i, seed + 4) - 0.5) * 0.08, yaw = (rr(i, seed + 8) - 0.5) * 2.4 + (i % 3 === 0 ? Math.PI : 0), col = ['#2c62b4', '#c8302c', '#3a8a5a', '#d99a38', '#e8e4da', '#7a3a8a', '#16161a', '#e86aa0'][(i * 3 + seed) % 8];
    const useCol = kd === 'formal' || kd === 'sandal' ? undefined : col, a = shoe(kd, useCol, seed + i * 3), b = shoe(kd, useCol, seed + i * 3 + 1), gap = 0.1 + rr(i, 3) * 0.06; const ca = Math.cos(yaw + Math.PI / 2), sa = Math.sin(yaw + Math.PI / 2);
    a.position.set(cx + ca * gap / 2, y0, cz - sa * gap / 2); a.rotation.y = yaw; b.position.set(cx - ca * gap / 2, y0, cz + sa * gap / 2); b.rotation.y = yaw + (rr(i, 6) - 0.5) * 0.7;
    if (rr(i, seed + 12) > 0.72) { b.rotation.z = Math.PI * 0.5 * (rr(i, 4) > 0.5 ? 1 : -1) * 0.85; b.position.y = y0 + 0.05; }
    g.add(a, b); }
  for (let s = 0; s < 5; s++) { const kd = ['sneaker', 'formal', 'chappal', 'kid', 'sneaker'][s], t = shoe(kd, kd === 'formal' ? undefined : ['#2c62b4', '#c8302c', '#3a8a5a', '#d99a38', '#e86aa0'][s], seed + 90 + s), tx = -w / 2 + 0.25 + s * (w - 0.5) / 4 + (rr(s, 2) - 0.5) * 0.1, tz = (rr(s, 3) - 0.5) * 0.2; t.position.set(tx, y0 + 0.065, tz); t.rotation.set((rr(s, 7) - 0.5) * 0.35, rr(s, 9) * 6.28, (rr(s, 8) - 0.5) * 0.3); g.add(t); }
  g.userData.top = 0.14; return g;
}
