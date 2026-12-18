// South Indian temple gateway tower. gopuram({tiers, width, depth, baseH}). The passage in the base is open (walk through).
import {THREE, mat, add, group, bx, rbx, cyl, canvasTex, rr} from '../common.js';
const PAL = [['#f1e2c2', '#c9452f'], ['#f6d9d2', '#2f7f86'], ['#eaf0d4', '#d28a2a'], ['#f6e7b8', '#a53a63'], ['#e3edf1', '#c9452f'], ['#f2e0c0', '#2f7f86']];
const FIG = ['#d8362c', '#2f8fc4', '#e0a93a', '#3a9a5a', '#a53a8a', '#f08a30'];
// one row of painted niches with little figures; tiles along x
export const tierTex = (base, band, seed, repeat) => canvasTex(1024, 256, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h); c.fillStyle = band; c.fillRect(0, 0, w, 30); c.fillRect(0, h - 34, w, 34);
  c.fillStyle = '#fbf3df'; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 30); c.lineTo(x + 16, 46); c.lineTo(x + 32, 30); c.fill(); c.beginPath(); c.moveTo(x, h - 34); c.lineTo(x + 16, h - 50); c.lineTo(x + 32, h - 34); c.fill(); }
  const n = 8, cw = w / n;
  for (let i = 0; i < n; i++) { const x0 = i * cw, cx = x0 + cw / 2;
    c.fillStyle = band; c.fillRect(x0 - 5, 50, 10, h - 100);
    c.fillStyle = '#7a3f2b'; c.beginPath(); c.moveTo(x0 + cw * 0.2, h - 52); c.lineTo(x0 + cw * 0.2, 112); c.arc(cx, 112, cw * 0.3, Math.PI, 0); c.lineTo(x0 + cw * 0.8, h - 52); c.fill();
    c.fillStyle = '#c98a52'; c.beginPath(); c.moveTo(x0 + cw * 0.27, h - 52); c.lineTo(x0 + cw * 0.27, 114); c.arc(cx, 114, cw * 0.23, Math.PI, 0); c.lineTo(x0 + cw * 0.73, h - 52); c.fill();
    const f = FIG[Math.floor(rr(i, seed) * FIG.length)]; c.fillStyle = f; c.beginPath(); c.ellipse(cx, 160, 17, 30, 0, 0, 7); c.fill();
    c.fillStyle = '#f2cf9c'; c.beginPath(); c.arc(cx, 118, 12, 0, 7); c.fill(); c.strokeStyle = f; c.lineWidth = 6; c.beginPath(); c.moveTo(cx - 14, 150); c.lineTo(cx - 26, 128); c.moveTo(cx + 14, 150); c.lineTo(cx + 26, 128); c.stroke();
    c.fillStyle = '#e0a93a'; c.beginPath(); c.arc(cx, 104, 9, Math.PI, 0); c.fill(); }
}, repeat);
const granite = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#b3a998'; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = rr(i, 1) > 0.5 ? 'rgba(255,255,255,.14)' : 'rgba(50,35,20,.14)'; c.fillRect(rr(i, 2) * w, rr(i, 3) * h, 1 + rr(i, 4) * 3, 1 + rr(i, 5) * 3); }
  c.fillStyle = '#c9452f'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); c.fillStyle = '#e8dcc0'; for (let x = 0; x < w; x += 64) c.fillRect(x + 28, 20, 8, h - 40); });
export default function gopuram({tiers = 7, width = 7, depth = 3.4, baseH = 2.3, seed = 2} = {}) {
  const g = group(), gold = mat('#e0a92a', 0.3, 0.8, {emissive: '#6a3d00', emissiveIntensity: 0.3}), gm = mat('#ffffff', 0.85, 0, {map: granite});
  const W = width * 1.1, D = depth * 1.12, gate = 1.9, gateH = 1.75, sideW = (W - gate) / 2;
  for (const s of [-1, 1]) { const b = bx(sideW, baseH, D, gm, s * (gate / 2 + sideW / 2), baseH / 2, 0, g); b.material = gm; bx(0.26, gateH, D + 0.12, mat('#8d8478', 0.7), s * (gate / 2 + 0.05), gateH / 2, 0, g); }
  bx(gate + 0.4, baseH - gateH, D, gm, 0, gateH + (baseH - gateH) / 2, 0, g); bx(gate + 0.8, 0.18, D + 0.2, mat('#c9452f', 0.7), 0, gateH + 0.09, 0, g); cyl(0.3, 0.3, 0.08, gold, 0, baseH - 0.16, D / 2 + 0.05, g, 20).rotation.x = Math.PI / 2;
  const warm = mat('#d9b27a', 0.9, 0, {emissive: '#8a5a2a', emissiveIntensity: 0.55});
  for (const s of [-1, 1]) bx(0.04, gateH, D, warm, s * (gate / 2 - 0.1), gateH / 2, 0, g, false);
  bx(gate, 0.04, D, warm, 0, gateH - 0.02, 0, g, false); bx(gate, 0.04, D, mat('#c9b48e', 0.9), 0, 0.02, 0, g, false);
  bx(W + 0.2, 0.14, D + 0.2, mat('#e3d4b0', 0.8), 0, baseH + 0.07, 0, g);
  let y = baseH + 0.14; const kal = [];
  for (let i = 0; i < tiers; i++) {
    const u = tiers > 1 ? i / (tiers - 1) : 0, w = width * (0.96 - 0.62 * u), d = depth * (0.96 - 0.5 * u), h = 0.98 - 0.065 * i, [b, a] = PAL[(i + seed) % PAL.length];
    const front = mat('#ffffff', 0.8, 0, {map: tierTex(b, a, i + seed, [Math.max(1, Math.round(w / 3.3)), 1])}), side = mat('#ffffff', 0.8, 0, {map: tierTex(b, a, i + 9, [Math.max(1, Math.round(d / 3.3)), 1])}), plain = mat(a, 0.8);
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, plain, plain, front, front]); t.position.y = y + h / 2; t.castShadow = t.receiveShadow = true; g.add(t);
    bx(w + 0.22, 0.1, d + 0.22, mat(a, 0.75), 0, y + h + 0.05, 0, g); bx(w + 0.1, 0.05, d + 0.1, mat('#f3ead2', 0.8), 0, y + h + 0.125, 0, g);
    for (const zz of [-1, 1]) for (let k = 0; k <= Math.round(w / 0.9); k++) kal.push([-w / 2 + 0.05 + k * (w - 0.1) / Math.round(w / 0.9), y + h + 0.2, zz * (d / 2 + 0.06)]);
    y += h + 0.15; }
  const kg = new THREE.ConeGeometry(0.07, 0.2, 8), km = new THREE.InstancedMesh(kg, gold, kal.length); kal.forEach((p, i) => km.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p))); km.castShadow = true; g.add(km);
  const wl = width * 0.34 * 0.96 + 0.3, hw = depth * 0.46 * 0.5 + 0.15, hv = 0.95, prof = new THREE.Shape(); prof.moveTo(-hw, 0); for (let k = 0; k <= 16; k++) { const a = Math.PI * k / 16; prof.lineTo(-hw * Math.cos(a), hv * Math.sin(a)); }
  const vg = new THREE.ExtrudeGeometry(prof, {depth: wl, bevelEnabled: false}); vg.translate(0, 0, -wl / 2);
  const vault = new THREE.Mesh(vg, [mat('#f1d9a8', 0.8, 0, {emissive: '#5a3a10', emissiveIntensity: 0.15}), mat('#c25a35', 0.75, 0, {emissive: '#5a2210', emissiveIntensity: 0.2})]); vault.rotation.y = Math.PI / 2; vault.position.y = y; vault.castShadow = true; g.add(vault);
  const top = y + hv; for (let k = 0; k < 5; k++) { const x = (k - 2) * wl * 0.22;
    cyl(0.13, 0.15, 0.1, gold, x, top + 0.03, 0, g, 12); add(new THREE.SphereGeometry(0.13, 12, 10), gold, x, top + 0.18, 0, g); cyl(0.03, 0.08, 0.1, gold, x, top + 0.3, 0, g, 10); add(new THREE.ConeGeometry(0.06, 0.28, 10), gold, x, top + 0.48, 0, g); }
  g.userData.height = top + 0.6; return g;
}
