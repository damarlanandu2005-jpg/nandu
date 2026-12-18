// South Indian temple gateway tower. gopuram({tiers:6, width:7, depth:3.4, baseH:2.3, seed:2}). Faces +z (front). The passage in the base is open (a man walks through, door 1.9 high).
// Tiers get smaller going up, each a row of painted niches with little figures; a barrel roof carries 5 gold kalasams (library: props/kalasam.js).
// userData: kalasams = the 5 kalasam groups (lift them for a kalasam change), top = y of the roof ridge, height = total height, tierY = y of each tier floor.
import {THREE, mat, add, group, bx, canvasTex, rr} from '../../common.js';
import kalasam from '../props/kalasam.js';
const PAL = [['#f1e2c2', '#c9452f'], ['#f6d9d2', '#2f7f86'], ['#eaf0d4', '#d28a2a'], ['#f6e7b8', '#a53a63'], ['#e3edf1', '#c9452f'], ['#f2e0c0', '#2f7f86']];
const FIG = ['#d8362c', '#2f8fc4', '#e0a93a', '#3a9a5a', '#a53a8a', '#f08a30'];
const tierTex = (base, band, seed, repeat) => canvasTex(1024, 256, (c, w, h) => {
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
export default function gopuram({tiers = 6, width = 7, depth = 3.4, baseH = 2.3, seed = 2} = {}) {
  const g = group(), stone = mat('#b3a48c', 0.85); stone.userData.pal = 'stone'; stone.userData.rep = [3, 1];
  const red = mat('#c4452f', 0.5); red.userData.pal = 'redpaint', cream = mat('#f1e4c4', 0.8); cream.userData.pal = 'plaster'; const gold = mat('#e2a92c', 0.3, 0.75); gold.userData.pal = 'gold', dark = mat('#5a4636', 0.9);
  const W = width * 1.1, D = depth * 1.12, gate = 1.9, gateH = 1.75, sideW = (W - gate) / 2;
  for (const s of [-1, 1]) { bx(sideW, baseH, D, stone, s * (gate / 2 + sideW / 2), baseH / 2, 0, g); bx(0.26, gateH, D + 0.12, dark, s * (gate / 2 + 0.05), gateH / 2, 0, g); }
  bx(gate + 0.4, baseH - gateH, D, stone, 0, gateH + (baseH - gateH) / 2, 0, g); bx(gate + 0.8, 0.18, D + 0.2, red, 0, gateH + 0.09, 0, g);
  const warm = mat('#d9b27a', 0.9, 0, {emissive: '#8a5a2a', emissiveIntensity: 0.55}); warm.userData.noWet = true;
  for (const s of [-1, 1]) bx(0.04, gateH, D, warm, s * (gate / 2 - 0.1), gateH / 2, 0, g, false);
  bx(gate, 0.04, D, warm, 0, gateH - 0.02, 0, g, false); bx(gate, 0.04, D, dark, 0, 0.02, 0, g, false);
  bx(W + 0.2, 0.14, D + 0.2, cream, 0, baseH + 0.07, 0, g);
  for (const s of [-1, 1]) for (let k = 0; k < Math.max(1, Math.floor((sideW - 0.4) / 1.1)); k++) bx(0.22, baseH - 0.2, 0.1, red, s * (gate / 2 + 0.55 + k * 1.1), (baseH - 0.2) / 2 + 0.1, D / 2 + 0.06, g);   // painted red pilasters on the front
  let y = baseH + 0.14; const tierY = [];
  for (let i = 0; i < tiers; i++) {
    const u = tiers > 1 ? i / (tiers - 1) : 0, w = width * (0.96 - 0.62 * u), d = depth * (0.96 - 0.5 * u), h = 1.25 - 0.09 * i, [b, a] = PAL[(i + seed) % PAL.length];
    const front = new THREE.MeshStandardMaterial({map: tierTex(b, a, i + seed, [Math.max(1, Math.round(w / 3.3)), 1]), roughness: 0.8}), side = new THREE.MeshStandardMaterial({map: tierTex(b, a, i + 9, [Math.max(1, Math.round(d / 3.3)), 1]), roughness: 0.8}), plain = mat(b, 0.9);
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, plain, plain, front, front]); t.position.y = y + h / 2; t.castShadow = t.receiveShadow = true; g.add(t); tierY.push(y);
    const trim = mat(a, 0.75); bx(w + 0.22, 0.1, d + 0.22, trim, 0, y + h + 0.05, 0, g); bx(w + 0.1, 0.05, d + 0.1, cream, 0, y + h + 0.125, 0, g);
    for (let k = 0; k <= Math.round(w / 0.9); k++) for (const zz of [-1, 1]) add(new THREE.ConeGeometry(0.07, 0.2, 8), gold, -w / 2 + 0.05 + k * (w - 0.1) / Math.round(w / 0.9), y + h + 0.25, zz * (d / 2 + 0.06), g, false);   // little spires along the edge
    y += h + 0.15; }
  const wl = width * 0.34 * 0.96 + 0.3, hw = depth * 0.46 * 0.5 + 0.15, hv = 0.95;
  bx(wl, 0.2, hw * 2, cream, 0, y + 0.1, 0, g);
  red.side = THREE.DoubleSide; const vault = add(new THREE.CylinderGeometry(hw, hw, wl, 20, 1, false, 0, Math.PI), red, 0, y + 0.2, 0, g); vault.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const cap = add(new THREE.CircleGeometry(hw, 20, 0, Math.PI), cream, s * wl / 2, y + 0.2, 0, g); cap.rotation.y = s * Math.PI / 2; cap.material = cream; cream.side = THREE.DoubleSide; }
  const top = y + 0.2 + hw; g.userData.kalasams = [];
  for (let k = 0; k < 5; k++) { const kk = kalasam({size: 0.7}); kk.position.set((k - 2) * wl * 0.22, top - 0.1, 0); g.add(kk); g.userData.kalasams.push(kk); }
  g.userData.top = top; g.userData.height = top + 0.7 * 1.35; g.userData.tierY = tierY; return g;
}
