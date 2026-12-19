// Neighbouring house / small apartment building beside the compound. neighbourBuilding({floors, w, d, style, seed}). Origin on the ground, centre of the front; front (road side) is +z, body extends to -d.
// style 'flats' (default): 3-4 storeys, painted wall in a pastel, slab bands, windows with sills/lintels/grills + balconies, parapet, rooftop tank + dish. style 'house': 2 storeys with sloped-roof porch. Windows are lit or dark by seed (about 45 % lit warm at night).
// userData.setNight(u): lit windows glow warm (curtain tint), dark windows keep a faint blue. userData.top, windows[].
import {THREE, P, label, add, group, rr} from '../_kit.js';
import {bx, cyl, rbx} from '../../common.js';
import windowUnit from '../buildings/windowUnit.js';
import waterTank from './waterTank.js';
import acUnit from './acUnit.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
const SCHEMES = [['pinkpaint', '#e0a0a8', '#c8706c'], ['greenpaint', '#a8c8a0', '#5a8a5a'], ['plaster', '#ecdcb8', '#a8602a'], ['bluepaint', '#8fb0d8', '#3a5a8a'], ['creampaint', '#efdfae', '#8a3a2a']];
export default function neighbourBuilding({floors = 4, w = 14, d = 11, style = 'flats', seed = 1} = {}) {
  const g = group(), sc = SCHEMES[seed % SCHEMES.length], FH = 3.0, wall = rep(P(sc[1], sc[0], 0.92), 4, 3), band = rep(P(sc[2], 'redpaint', 0.7), 6, 1), slab = rep(P('#cfcabd', 'whitepaint', 0.9), 6, 1), iron = P('#25252c', 'blackpaint', 0.45), conc = rep(P('#9a9890', 'concrete', 0.9), 4, 1), cap = rep(P('#b3a48c', 'stone', 0.8), 4, 1), steel = P('#8c9298', 'steel', 0.35, 0.5);
  const nf = style === 'house' ? 2 : floors, H = nf * FH; g.userData.windows = [];
  bx(w + 0.4, 0.5, d + 0.4, conc, 0, 0.25, -d / 2, g); bx(w - 0.5, H, d - 0.25, rep(P('#d8c8a8', 'plaster', 0.9), 3, 3), 0, 0.5 + H / 2, -d / 2 - 0.125, g); bx(w + 0.06, 0.55, d + 0.06, rep(P('#7a6a58', 'cement', 0.9), 4, 1), 0, 0.5 + 0.275, -d / 2, g, false);
  const cols = Math.max(2, Math.round(w / 3.4));
  for (let f = 0; f < nf; f++) { const y0 = 0.5 + f * FH, cw = w / cols;
    for (let i = 0; i < cols; i++) { const x = -w / 2 + (i + 0.5) * cw; bx(cw, 1.0, 0.25, wall, x, y0 + 0.5, -0.125, g); bx(cw, 0.9, 0.25, wall, x, y0 + 2.55, -0.125, g); for (const sx of [-1, 1]) bx((cw - 1.3) / 2, 1.1, 0.25, wall, x + sx * (0.65 + (cw - 1.3) / 4), y0 + 1.55, -0.125, g); }
    for (const s of [-1, 1]) { const za = [-d, -d / 2 - 0.5, -d / 2 + 0.5, 0]; bx(0.25, FH, d / 2 - 0.5, wall, s * (w / 2 - 0.125), y0 + FH / 2, -d * 0.75 - 0.25, g); bx(0.25, 1.0, 1.0, wall, s * (w / 2 - 0.125), y0 + 0.5, -d / 2, g); bx(0.25, 1.0, 1.0, wall, s * (w / 2 - 0.125), y0 + 2.5, -d / 2, g); bx(0.25, FH, d / 2 - 0.5, wall, s * (w / 2 - 0.125), y0 + FH / 2, -d * 0.25 + 0.25, g); }
    bx(w + 0.3, 0.2, d + 0.3, slab, 0, y0 + FH - 0.0, -d / 2, g, false); bx(w + 0.32, 0.12, 0.1, band, 0, y0 + FH - 0.0, 0.2, g, false);
    for (let i = 0; i < cols; i++) { const x = -w / 2 + (i + 0.5) * w / cols, lit = rr(f * 9 + i, seed) > 0.52, wu = windowUnit({w: 1.3, h: 1.15, grill: f === 0 || rr(i, seed + f) > 0.4 ? 1 : 0, lit: 0, seed: seed + f * 5 + i, detail: 0, wallCol: sc[0], curtainCol: ['pink', 'yellow', 'blue', 'green', 'orange', 'white'][(f + i + seed) % 6], drawn: 0.3 + rr(i, f) * 0.6}); wu.position.set(x, y0 + 1.0, 0.0); g.add(wu); g.userData.windows.push({w: wu, lit, tv: rr(f * 4 + i, seed + 8) > 0.72}); wu.userData.setLit(0);
      if (f > 0 && f < nf && i % 2 === 1 && style !== 'house' && rr(f + i, seed + 5) > 0.35) { const ac = acUnit({size: 0.8}); ac.position.set(x + 1.1, y0 + 0.5, 0.0); g.add(ac); }
      if (f > 0 && i % 2 === 0 && style !== 'house') { bx(2.0, 0.14, 0.9, slab, x, y0 - 0.07 + 0.0, 0.45, g, false); bx(2.0, 0.55, 0.08, wall, x, y0 + 0.275, 0.9, g); for (let k = 0; k < 14; k++) bx(0.014, 0.4, 0.014, steel, x - 0.95 + k * 0.146, y0 + 0.8, 0.9, g, false); bx(2.0, 0.035, 0.05, steel, x, y0 + 1.02, 0.9, g, false); for (const sx of [-1, 1]) bx(0.08, 1.0, 0.9, wall, x + sx * 0.96, y0 + 0.5, 0.45, g, false); } }
    for (const s of [-1, 1]) { const wu = windowUnit({w: 1.0, h: 1.0, grill: 1, lit: 0, seed: f + seed, detail: 0, wallCol: sc[0]}); wu.rotation.y = s * Math.PI / 2; wu.position.set(s * w / 2, y0 + 1.0, -d / 2); g.add(wu); g.userData.windows.push({w: wu, lit: rr(f, seed + s * 3) > 0.5}); wu.userData.setLit(0); } }
  // door/gate at ground (front), parapet, roof stuff
  bx(1.3, 2.1, 0.1, rep(P('#6a3e22', 'brownpaint', 0.45), 1), -w / 2 + 1.0, 0.5 + 1.05, 0.04, g); bx(1.5, 0.12, 0.2, cap, -w / 2 + 1.0, 0.5 + 2.2, 0.05, g, false);
  const topY = 0.5 + H; bx(w + 0.2, 0.9, 0.2, wall, 0, topY + 0.45, 0.1 - 0.0, g); bx(w + 0.2, 0.9, 0.2, wall, 0, topY + 0.45, -d + 0.0, g); for (const s of [-1, 1]) bx(0.2, 0.9, d, wall, s * (w / 2 + 0.0), topY + 0.45, -d / 2, g); bx(w + 0.3, 0.06, 0.3, cap, 0, topY + 0.93, 0.1, g, false);
  if (style !== 'house') { const t = waterTank({size: 0.9}); t.position.set(w / 4, topY, -d * 0.55); g.add(t); bx(2.2, 2.4, 2.0, wall, -w / 4, topY + 1.2, -d * 0.7, g); bx(2.4, 0.12, 2.2, conc, -w / 4, topY + 2.45, -d * 0.7, g, false); }
  const setNight = (u) => { for (const o of g.userData.windows) { o.w.userData.setLit(o.lit ? u * (0.5 + 0.5 * rr(o.w.id, seed)) : 0); if (o.tv && o.lit) { const m = o.w.userData.litMat; m.emissive.set(u > 0.05 ? '#9cc8ff' : '#3a5488'); } } }; g.userData.setNight = setNight; setNight(0);
  g.userData.top = topY + 3; g.userData.width = w; g.userData.depth = d; return g;
}
