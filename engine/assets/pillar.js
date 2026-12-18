// Temple hall pillar in granite with red-white painted base. pillar({height, stone, paint, bracket})
import {THREE, mat, add, group, bx, rbx, cyl, canvasTex, rr} from '../common.js';
const graniteT = (base) => canvasTex(128, 128, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = rr(i, 1) > 0.5 ? 'rgba(255,255,255,.13)' : 'rgba(40,30,20,.14)'; c.fillRect(rr(i, 2) * w, rr(i, 3) * h, 1 + rr(i, 4) * 2.5, 1 + rr(i, 5) * 2.5); } }, [2, 2]);
const stripeT = canvasTex(64, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fbf6ea' : '#c4392a'; c.fillRect(0, i * h / 8, w, h / 8); } });
export default function pillar({height = 2.6, stone = '#9a8f84', paint = true, bracket = true} = {}) {
  const g = group(), gr = mat('#ffffff', 0.7, 0, {map: graniteT(stone)}), gold = mat('#d9a032', 0.35, 0.8, {emissive: '#4a2c00', emissiveIntensity: 0.3});
  bx(0.7, 0.14, 0.7, gr, 0, 0.07, 0, g); rbx(0.52, 0.5, 0.52, paint ? mat('#ffffff', 0.6, 0, {map: stripeT}) : gr, 0, 0.39, 0, g, 0.03);
  const shaftH = height - 0.64 - 0.55; cyl(0.215, 0.215, shaftH, gr, 0, 0.64 + shaftH / 2, 0, g, 8); rbx(0.4, 0.34, 0.4, gr, 0, 0.64 + shaftH * 0.5, 0, g, 0.03);
  for (const y of [0.64 + 0.04, 0.64 + shaftH * 0.5 - 0.2, 0.64 + shaftH * 0.5 + 0.2, 0.64 + shaftH - 0.04]) cyl(0.255, 0.255, 0.06, gold, 0, y, 0, g, 8);
  rbx(0.34, 0.3, 0.34, gr, 0, 0.64 + shaftH + 0.15, 0, g, 0.03);
  const yt = 0.64 + shaftH + 0.3; cyl(0.34, 0.17, 0.17, gr, 0, yt + 0.085, 0, g, 12); cyl(0.36, 0.34, 0.035, gold, 0, yt + 0.185, 0, g, 12); bx(0.62, 0.1, 0.62, gr, 0, yt + 0.24, 0, g);
  if (bracket) { bx(1.3, 0.16, 0.3, gr, 0, yt + 0.37, 0, g); for (const s of [-1, 1]) { const b = bx(0.34, 0.12, 0.26, gr, s * 0.36, yt + 0.27, 0, g); b.rotation.z = s * -0.5; } }
  g.userData.height = height; return g;
}
