// South Indian temple sanctum tower (vimana). vimana({tiers:4, size:5.6, baseH:2.4, seed:1}). Faces +z. Square base with a door and pilasters, 'tiers' smaller stepped storeys
// with niche rows and little corner shrines, an eight-sided neck, a ribbed gold-banded dome and a gold kalasam (library: props/kalasam.js) on top.
// userData: top (tip of the kalasam), height, size, kalasam (the group).
import {THREE, mat, add, group, bx, cyl, canvasTex, rr} from '../../common.js';
import kalasam from '../props/kalasam.js';
const pal = (m, p) => { m.userData.pal = p; return m; };
const PALS = [['#f1e2c2', '#c9452f'], ['#f6d9d2', '#2f7f86'], ['#eaf0d4', '#d28a2a'], ['#f6e7b8', '#a53a63']];
const FIG = ['#d8362c', '#2f8fc4', '#e0a93a', '#3a9a5a', '#a53a8a', '#f08a30'];
const niche = (base, band, seed, rep) => canvasTex(512, 128, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h); c.fillStyle = band; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 16, w, 16);
  const n = 6, cw = w / n; for (let i = 0; i < n; i++) { const x0 = i * cw + cw * 0.18, ww = cw * 0.64; c.fillStyle = '#3a2418'; c.beginPath(); c.moveTo(x0, h - 20); c.lineTo(x0, 56); c.quadraticCurveTo(x0 + ww / 2, 14, x0 + ww, 56); c.lineTo(x0 + ww, h - 20); c.fill();
    c.fillStyle = FIG[Math.floor(rr(i + seed, 3) * 6)]; c.beginPath(); c.arc(x0 + ww / 2, 58, 11, 0, 7); c.fill(); c.fillRect(x0 + ww / 2 - 8, 68, 16, h - 92); c.fillStyle = '#e0a93a'; c.fillRect(x0 + ww / 2 - 3, 36, 6, 8); }
}, [rep, 1]);
export default function vimana({tiers = 4, size = 5.6, baseH = 2.4, seed = 1} = {}) {
  const g = group(), stone = pal(mat('#b3a48c', 0.9), 'stone'), plaster = pal(mat('#f1e4c4', 0.8), 'plaster'), red = pal(mat('#c4452f', 0.7), 'redpaint'), gold = pal(mat('#e2a92c', 0.3, 0.7), 'gold'); gold.userData.gloss = true;
  const dark = mat('#241410', 1); let y = 0;
  for (let i = 0; i < 2; i++) { const s = size + 1.6 - i * 0.5; bx(s, 0.22, s, stone, 0, y + 0.11, 0, g); y += 0.22; }                      // two plinth steps
  const stripe = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#f4ecdc'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { c.fillStyle = '#c4452f'; c.fillRect(x + 8, 0, 32, h); } }, [size / 1.6, 1]);
  bx(size, baseH, size, new THREE.MeshStandardMaterial({map: stripe, roughness: 0.85}), 0, y + baseH / 2, 0, g); const y0 = y; y += baseH;
  // door with pediment on the front, pilasters at the corners, cornice
  bx(1.5, 1.9, 0.12, dark, 0, y0 + 0.95, size / 2 + 0.01, g); bx(2.0, 0.25, 0.3, plaster, 0, y0 + 2.05, size / 2 + 0.1, g); for (const s of [-1, 1]) { bx(0.22, 2.0, 0.3, plaster, s * 0.85, y0 + 1.0, size / 2 + 0.1, g); bx(0.4, baseH, 0.4, plaster, s * (size / 2 - 0.1), y0 + baseH / 2, size / 2 - 0.1, g); bx(0.4, baseH, 0.4, plaster, s * (size / 2 - 0.1), y0 + baseH / 2, -size / 2 + 0.1, g); }
  bx(size + 0.3, 0.25, size + 0.3, red, 0, y + 0.12, 0, g); bx(size + 0.5, 0.1, size + 0.5, plaster, 0, y + 0.3, 0, g); y += 0.35;
  // stepped storeys
  let s = size - 0.4;
  for (let i = 0; i < tiers; i++) {
    const [b, band] = PALS[(i + seed) % 4], h = 1.15, tx = niche(b, band, i + seed * 5, s / 1.5), m = new THREE.MeshStandardMaterial({map: tx, roughness: 0.85}); tx.colorSpace = THREE.SRGBColorSpace;
    bx(s, h, s, m, 0, y + h / 2, 0, g); y += h; const cm = pal(mat(band, 0.6), 'redpaint'); bx(s + 0.3, 0.16, s + 0.3, cm, 0, y + 0.08, 0, g); bx(s + 0.4, 0.07, s + 0.4, plaster, 0, y + 0.2, 0, g); y += 0.24;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const k = group(sx * (s / 2 + 0.02), y + 0.17, sz * (s / 2 + 0.02), g); bx(0.4, 0.34, 0.4, plaster, 0, 0, 0, k); const r = add(new THREE.ConeGeometry(0.36, 0.34, 4), cm, 0, 0.32, 0, k); r.rotation.y = Math.PI / 4; add(new THREE.SphereGeometry(0.06, 6, 5), gold, 0, 0.55, 0, k, false); }
    s *= 0.84;
  }
  // neck, dome, gold bands, kalasam
  const neckR = s * 0.52; cyl(neckR, neckR * 1.05, 0.6, plaster, 0, y + 0.3, 0, g, 8); y += 0.6;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; const n = bx(0.34, 0.5, 0.1, dark, Math.sin(a) * neckR * 0.99, y - 0.3, Math.cos(a) * neckR * 0.99, g, false); n.rotation.y = a; }
  const prof = [[0, 0], [1.0, 0], [1.12, 0.1], [1.0, 0.25], [1.08, 0.55], [0.95, 0.9], [0.7, 1.2], [0.42, 1.42], [0.2, 1.58], [0, 1.65]].map(([r, h]) => new THREE.Vector2(r * neckR * 1.25, h * neckR * 1.25));
  const dome = add(new THREE.LatheGeometry(prof, 24), red, 0, y, 0, g); const dH = prof[prof.length - 1].y;
  for (let i = 0; i < 3; i++) { const t = [0.25, 0.55, 0.9][i] / 1.65 * dH, r = prof.reduce((a, p, j) => a ?? (prof[j + 1] && t <= prof[j + 1].y ? p.x + (prof[j + 1].x - p.x) * (t - p.y) / (prof[j + 1].y - p.y) : null), null) ?? neckR; const ring = add(new THREE.TorusGeometry(r * 1.01, 0.045, 6, 28), gold, 0, y + t, 0, g, false); ring.rotation.x = Math.PI / 2; }
  y += dH;
  const k = kalasam({size: neckR * 0.9, seeds: 0}); k.position.y = y - 0.05; g.add(k);
  g.userData.kalasam = k; g.userData.top = y - 0.05 + (k.userData.top ?? 1.35) * neckR * 0.9; g.userData.height = g.userData.top; g.userData.size = size;
  return g;
}
