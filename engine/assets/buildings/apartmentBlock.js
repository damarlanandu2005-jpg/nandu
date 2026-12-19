// Sai Nilayam Apartments: ONE model built to stories/apartment/plans (48 x 14.3 m, stilt ground floor, 5 floors, terrace). Coordinates follow CONTRACT.md:
// x -24..24, z -7.15 (back) .. +7.15 (front, road side). Stilt floor y 0..3, floor N slab top at y = 3N, terrace at y = 18. Flats x -24,-17,-10,-3 | 3,10,17 (7 m each), front wall line z = 5.35, open corridor z 5.35..7.15.
// apartmentBlock({seed, modules, vehicles, x0, x1}). modules:1 imports corridor (4th floor, the story corridor), staircase and lift from Builder 2 and aligns them (corridor at (0,3f,5.35), lift/stair per floor). modules:0 builds the shell only (own simple doors) for sheets.
// x0/x1 crop the model to a slice (for sheets only). userData: setNight(u), setCorridorLights(u, floor?), setFlatLit(floor, flat, on), litPattern[floor][flat], corridorY(f)=3f, corridorLength, standZ, floorH, top, width, depth, update(t, world), windows[], stairs[], lifts[], corridor4.
import {THREE, P, label, glow, add, group, rr, canvasTex} from '../_kit.js';
import {bx, cyl, rbx} from '../../common.js';
import windowUnit from './windowUnit.js';
import corridor from './corridor.js';
import staircase from './staircase.js';
import lift from './lift.js';
import acUnit from '../exterior/acUnit.js';
import clothesLine from '../exterior/clothesLine.js';
import stiltParking from '../exterior/stiltParking.js';
import terrace from '../exterior/terrace.js';
import potPlant from '../nature/potPlant.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
const many = (w, h, d, m, pts, p) => { if (!pts.length) return null; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, d), m, pts.length), M = new THREE.Matrix4(); pts.forEach((q, i) => { M.makeTranslation(q[0], q[1], q[2]); im.setMatrixAt(i, M); }); im.castShadow = false; im.receiveShadow = true; p.add(im); return im; };
const LIT = [[1, 0, 0, 1, 0, 0], [0, 1, 0, 0, 1, 1], [1, 0, 1, 0, 0, 0], [0, 1, 0, 0, 1, 1], [0, 0, 0, 1, 0, 1]];   // floors 1..5 (front_elevation.jpg), flats x01..x06
const FLAT_X = [-24, -17, -10, 3, 10, 17], FRONT = 5.35, PZ = 7.15, BACK = -7.15, FH = 3;
export default function apartmentBlock({seed = 1, modules = 1, vehicles = 1, x0 = -24, x1 = 24, corridorFloor = 4, flip = 0, corridor: withCorridor = 1, realLights = 1, floorsOnly} = {}) {
  const g = group(), XA = Math.max(-24, x0), XB = Math.min(24, x1), XL = XB - XA, XC = (XA + XB) / 2, inX = (x, r = 0) => x + r >= XA && x - r <= XB;
  // materials (palettes from look.js; one wall colour per flat so the facade is not one flat tone)
  const WALLS = [['creampaint', '#efdfae'], ['plaster', '#ecdcb8'], ['pinkpaint', '#e0a0a8'], ['creampaint', '#efdfae'], ['plaster', '#ecdcb8'], ['greenpaint', '#a8c8a0']];
  const wallM = WALLS.map(([pal, c], i) => rep(P(c, pal, 0.92), 3, 2)), coreM = rep(P('#d8cdb4', 'plaster', 0.9), 3, 3), cream = rep(P('#efdfae', 'creampaint', 0.92), 12, 2);
  const slabM = rep(P('#e6e2d6', 'whitepaint', 0.9), 12, 1), fascia = rep(P('#8a867c', 'concrete', 0.9), 12, 1), capM = rep(P('#b3a48c', 'stone', 0.8), 12, 1), tileM = rep(P('#d9cfb8', 'tiles', 0.45), 28, 1), skirt = rep(P('#6a5a4a', 'darktiles', 0.6), 12, 1);
  const iron = P('#25252c', 'blackpaint', 0.45), steel = P('#8c9298', 'steel', 0.35, 0.5), brown = rep(P('#6a3e22', 'brownpaint', 0.45), 1), dark = new THREE.MeshStandardMaterial({color: '#2a2630', emissive: '#3a2a22', emissiveIntensity: 0.05, roughness: 0.9}); dark.userData.noWet = true;
  const colM = rep(P('#efe4c8', 'creampaint', 0.9), 1, 3);
  const bars = []; g.userData.windows = []; g.userData.stairs = []; g.userData.lifts = []; g.userData.tubes = {}; g.userData.flatLights = [];
  const flatWin = []; for (let f = 0; f < 5; f++) flatWin.push([[], [], [], [], [], []]);   // [floor][flat] -> window units + glow mats
  const tubeMats = []; for (let f = 0; f <= 5; f++) tubeMats.push([]);
  // ---------- floors 1..5 ----------
  const slabY = (f) => FH * f;
  for (let f = 1; f <= 6; f++) { const yb = slabY(f);          // slab with top at yb (f=6 is the terrace slab)
    if (modules && f <= 5 && XA <= -3 && XB >= 1) {   // leave the stair well open (x -2.8..0.2, z -0.25..4.85) so the flights can be seen
      bx(-2.8 - XA, 0.2, 14.3, slabM, (XA - 2.8) / 2, yb - 0.1, 0, g, false); bx(XB - 0.2, 0.2, 14.3, slabM, (XB + 0.2) / 2, yb - 0.1, 0, g, false);
      bx(3.0, 0.2, 2.3, slabM, -1.3, yb - 0.1, 6.0, g, false); bx(3.0, 0.2, 6.9, slabM, -1.3, yb - 0.1, -3.7, g, false);
    } else bx(XL + 0.0, 0.2, 14.3, slabM, XC, yb - 0.1, 0, g, false);
    bx(XL + 0.1, 0.24, 0.12, fascia, XC, yb - 0.12, PZ + 0.06, g, false); bx(XL + 0.1, 0.24, 0.12, fascia, XC, yb - 0.12, BACK - 0.06, g, false);
    for (const x of [-24, 24]) if (inX(x)) bx(0.12, 0.24, 14.5, fascia, x + Math.sign(x) * 0.06, yb - 0.12, 0, g, false);
    if (f === 6) continue; }
  for (let f = 1; f <= 5; f++) { const yb = slabY(f), isStory = f === corridorFloor;
    // flat bodies behind the front wall, exterior back and end walls
    const BXA = XA <= -24 ? -23.75 : XA, BXB = XB >= 24 ? 23.75 : XB;
    if (!modules) bx(BXB - BXA, 2.8, 12.0, cream, (BXA + BXB) / 2, yb + 1.4, -0.9, g);
    else { for (const [a, b] of [[BXA, Math.min(BXB, -3)], [Math.max(BXA, 3), BXB]]) if (b > a) bx(b - a, 2.8, 12.0, cream, (a + b) / 2, yb + 1.4, -0.9, g);
      if (inX(0, 3)) { bx(2.6, 2.8, 10.85, cream, 1.7, yb + 1.4, (BACK + 3.75) / 2, g);                       // duct / meter room behind the lift
        for (const x of [-2.9, 0.3]) bx(0.2, 2.8, 6.7, cream, x, yb + 1.4, (BACK - 0.45) / 2, g);              // light-well walls beside the stair
        const gb = []; for (let i = 0; i < 12; i++) gb.push([-2.65 + i * 0.28, yb + 1.45, BACK + 0.02]); many(0.05, 2.5, 0.05, iron, gb, g); bx(3.2, 0.06, 0.08, iron, -1.3, yb + 0.25, BACK + 0.02, g, false); bx(3.2, 0.06, 0.08, iron, -1.3, yb + 2.7, BACK + 0.02, g, false);   // back stair grill
        bx(3.0, 0.02, 6.7, dark, -1.3, yb + 0.01, (BACK - 0.45) / 2, g, false); } }
    if (!modules) {
    // corridor floor, skirting, parapet (0.72 wall + cap + grill to 1.1), columns every 6 m
    bx(XL, 0.03, 1.8, tileM, XC, yb + 0.015, 6.25, g, false); bx(XL, 0.1, 0.02, skirt, XC, yb + 0.07, FRONT + 0.01, g, false);
    bx(XL, 0.72, 0.2, cream, XC, yb + 0.36, PZ - 0.1, g); bx(XL, 0.06, 0.28, capM, XC, yb + 0.75, PZ - 0.1, g, false); bx(XL, 0.04, 0.22, skirt, XC, yb + 0.02, PZ - 0.1, g, false);
    const gp = []; for (let x = -24 + 0.06; x <= 24; x += 0.11) if (inX(x)) gp.push([x, yb + 0.78 + 0.17, PZ - 0.1]); many(0.014, 0.34, 0.014, steel, gp, g); bx(XL, 0.035, 0.05, steel, XC, yb + 1.1, PZ - 0.1, g, false);
    for (let i = 0; i <= 8; i++) { const x = -24 + i * 6, xx = Math.min(23.85, Math.max(-23.85, x)); if (inX(xx)) bx(0.28, 3.0 - 0.2, 0.28, colM, xx, yb + 1.4, PZ - 0.14, g); }
    if (inX(-24)) bx(0.25, 2.8, 1.85, cream, -23.875, yb + 1.4, 6.25, g); if (inX(24)) bx(0.25, 2.8, 1.85, cream, 23.875, yb + 1.4, 6.25, g);   // corridor end walls
    // front wall per flat (segments around the door and window), core wall, tube lights
    FLAT_X.forEach((fx, fi) => { if (!inX(fx + 3.5, 3.6)) return; const wm = wallM[fi], zc = FRONT - 0.125, T = 0.25, put = (xa, xb, ya, yb2) => bx(xb - xa, yb2 - ya, T, wm, fx + (xa + xb) / 2, yb + (ya + yb2) / 2, zc, g);
      put(0, 1.26, 0, 2.8); put(2.26, 4.4, 0, 2.8); put(5.8, 7, 0, 2.8); put(1.26, 2.26, 2.1, 2.8); put(4.4, 5.8, 0, 1.0); put(4.4, 5.8, 2.1, 2.8);
      // doorway back (dark room) and window reveal back
      bx(1.0, 2.1, 0.02, dark, fx + 1.76, yb + 1.05, FRONT - 0.26, g, false);
      const lit = LIT[f - 1][fi], win = windowUnit({w: 1.4, h: 1.1, seed: f * 7 + fi, lit: 0, curtainCol: ['red', 'yellow', 'blue', 'green', 'pink', 'orange', 'purple', 'teal'][(f * 3 + fi * 5) % 8], drawn: 0.5 + rr(f, fi) * 0.4, wallCol: WALLS[fi][0]}); win.position.set(fx + 5.1, yb + 1.0, FRONT); g.add(win); flatWin[f - 1][fi].push(win);
      // painted flat number, nameplate, torana over the door, meter box, tube light
      const nm = new THREE.MeshStandardMaterial({map: label(String(400 + fi + 1).replace(/^4/, String(f)), 192, 96, 'rgba(0,0,0,0)', '#a01c1c', 'bold 84px sans-serif'), transparent: true, roughness: 0.8}); nm.userData.noWet = true; add(new THREE.PlaneGeometry(0.62, 0.31), nm, fx + 3.45, yb + 2.35, FRONT + 0.005, g, false);
      if (!(modules && isStory)) {
        const d = group(fx + 1.76, yb, FRONT, g);   // simple hung door in its frame, grill door in front, bell, torana, mat
        bx(1.2, 0.08, 0.1, rep(P('#b3a48c', 'stone', 0.8), 1), 0, 2.16, 0.02, d, false); for (const s of [-1, 1]) bx(0.08, 2.14, 0.1, rep(P('#b3a48c', 'stone', 0.8), 1), s * 0.54, 1.07, 0.02, d, false);
        bx(0.98, 2.06, 0.05, rep(P(['#7a3a22', '#3a6a4a', '#7a3a22', '#2c5a8c', '#7a3a22', '#8a3a3a'][fi], 'brownpaint', 0.5), 1), 0, 1.03, -0.06, d); for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) bx(0.36, 0.5, 0.01, rep(P('#5a2e1a', 'brownpaint', 0.5), 1), -0.22 + k * 0.44, 0.45 + j * 0.62, -0.03, d, false);
        const gl = []; for (let i = 0; i < 9; i++) gl.push([-0.42 + i * 0.105, 1.03, 0.03]); many(0.014, 2.0, 0.014, iron, gl, d); for (const y of [0.1, 1.0, 2.04]) bx(0.98, 0.03, 0.03, iron, 0, y, 0.03, d, false);
        bx(0.2, 0.12, 0.03, P('#c8962e', 'brass', 0.3, 0.8), 0.32, 1.45, 0.02, d, false); bx(0.06, 0.06, 0.03, P('#c8302c', 'plasticred', 0.5), 0.55, 1.3, 0.08, d, false);
        const tr = []; for (let i = 0; i < 9; i++) tr.push([-0.44 + i * 0.11, 2.32 - Math.abs(i - 4) * 0.01, 0.06]); const tm = P('#3c8a2c', 'leaves', 0.7); many(0.07, 0.15, 0.01, tm, tr, d); bx(1.0, 0.02, 0.012, P('#e0b83a', 'ochre', 0.5), 0, 2.4, 0.06, d, false);
        bx(0.9, 0.025, 0.5, rep(P(['#b48e52', '#7a3a2a', '#b48e52'][fi % 3], 'jute', 0.95), 2, 2), 0, 0.03, 0.4, d, false);
        const mb = group(fx + 2.7, yb + 1.45, FRONT, g); bx(0.34, 0.44, 0.1, rep(P('#9aa0a6', 'steel', 0.5, 0.3), 1), 0, 0, 0.05, mb, false); bx(0.26, 0.2, 0.012, glass0, 0, 0.07, 0.108, mb, false); bx(0.26, 0.1, 0.012, iron, 0, -0.12, 0.108, mb, false); }
      const tm2 = new THREE.MeshStandardMaterial({color: '#f0f2ff', emissive: '#e4ecff', emissiveIntensity: 0.05, roughness: 0.4}); tm2.userData.noWet = true; tubeMats[f].push(tm2);
      bx(0.68, 0.035, 0.1, steel, fx + 3.5, yb + 2.78, 6.25, g, false); bx(0.6, 0.03, 0.04, tm2, fx + 3.5, yb + 2.745, 6.25, g, false); });
    // core front wall x -3..3: stair entry (x -0.7..0.4) and lift opening (x 0.65..3.0), grill strip over the stair
    if (inX(0, 3.2)) { const T = 0.25, zc = FRONT - 0.125, put = (xa, xb, ya, yb2) => bx(xb - xa, yb2 - ya, T, coreM, (xa + xb) / 2, yb + (ya + yb2) / 2, zc, g); if (!modules) { put(-3, -0.7, 0, 2.8); put(-0.7, 0.4, 2.3, 2.8); put(0.4, 0.65, 0, 2.8); put(0.65, 3.0, 2.55, 2.8); }
      if (!modules) { bx(6.0, 2.8, 12.25, coreM, 0, yb + 1.4, (BACK + 5.1) / 2 + 0.0, g); }
      else { // grill gate across the stair doorway (x -2.3..-0.3, 2.3 high): two leaves, hinged at the jambs; this is the vertical stair-grill strip seen from the road
        const sgm = new THREE.MeshStandardMaterial({color: '#2a3a58', emissive: '#6a8ab8', emissiveIntensity: 0.15, roughness: 0.3}); sgm.userData.noWet = true; (g.userData.stairGlass = g.userData.stairGlass || []).push(sgm);
        const gates = []; for (const sx of [-1, 1]) { const hg = group(-1.3 + sx * 1.0, yb, FRONT + 0.06, g); const lf = group(0, 0, 0, hg); const bb2 = []; for (let i = 0; i < 4; i++) bb2.push([-sx * (0.08 + i * 0.28), 1.1, 0]); many(0.05, 2.15, 0.05, iron, bb2, lf); bx(1.0, 0.07, 0.07, iron, -sx * 0.5, 0.1, 0, lf, false); bx(1.0, 0.07, 0.07, iron, -sx * 0.5, 2.2, 0, lf, false); bx(1.0, 0.05, 0.05, iron, -sx * 0.5, 1.1, 0, lf, false); gates.push([hg, sx]); }
        (g.userData.stairGates = g.userData.stairGates || []).push(gates); }
      // vertical stair-grill strip (6 bars + frame, glass behind glowing at night with the landing bulb)
      if (!modules) {
      const sg = new THREE.MeshStandardMaterial({color: '#2a3a58', emissive: '#6a8ab8', emissiveIntensity: 0.15, roughness: 0.3}); sg.userData.noWet = true; tubeMats[f].stairGlass = sg; (g.userData.stairGlass = g.userData.stairGlass || []).push(sg);
      add(new THREE.PlaneGeometry(1.7, 1.85), sg, -1.75, yb + 1.75, FRONT + 0.004, g, false); const sb = []; for (let i = 0; i < 6; i++) sb.push([-2.5 + i * 0.3, yb + 1.75, FRONT + 0.04]); many(0.14, 1.9, 0.05, iron, sb, g); bx(1.95, 0.08, 0.1, iron, -1.75, yb + 0.78, FRONT + 0.04, g, false); bx(1.95, 0.08, 0.1, iron, -1.75, yb + 2.72, FRONT + 0.04, g, false);
      for (const x of [-2.75, -0.75]) bx(0.12, 2.0, 0.1, rep(P('#b3a48c', 'stone', 0.8), 1), x, yb + 1.75, FRONT + 0.03, g, false);
      }
      const tl = new THREE.MeshStandardMaterial({color: '#f0f2ff', emissive: '#e4ecff', emissiveIntensity: 0.05, roughness: 0.4}); tl.userData.noWet = true; tubeMats[f].push(tl); bx(0.68, 0.035, 0.1, steel, 1.8, yb + 2.78, 6.25, g, false); bx(0.6, 0.03, 0.04, tl, 1.8, yb + 2.745, 6.25, g, false);
      // meter-room door on the corridor side of the duct
      bx(0.9, 0.05, 0.1, rep(P('#25252c', 'blackpaint', 0.4), 1), -1.8, yb + 0.45, FRONT + 0.02, g, false).visible = false; }
    }
    // balconies on the back (4.2 m wide, 1.5 deep) with sliding door + bedroom window, AC, plants, washing; windows on the end walls
    FLAT_X.forEach((fx, fi) => { if (!inX(fx + 3.5, 3.6)) return; const bxm = fx + 2.1, lit = LIT[f - 1][fi];
      bx(4.2, 0.2, 1.5, slabM, bxm, yb - 0.1, BACK - 0.75, g, false); bx(4.3, 0.2, 0.1, fascia, bxm, yb - 0.1, BACK - 1.5, g, false);
      bx(4.2, 0.55, 0.12, wallM[fi], bxm, yb + 0.275, BACK - 1.44, g); bx(4.28, 0.05, 0.2, capM, bxm, yb + 0.57, BACK - 1.44, g, false); const rp = []; for (let x = -2.05; x <= 2.06; x += 0.12) rp.push([bxm + x, yb + 0.82, BACK - 1.44]); many(0.014, 0.52, 0.014, steel, rp, g); bx(4.2, 0.035, 0.05, steel, bxm, yb + 1.08, BACK - 1.44, g, false);
      for (const s of [-1, 1]) { bx(0.12, 0.55, 1.5, wallM[fi], bxm + s * 2.04, yb + 0.275, BACK - 0.75, g); const sp = []; for (let z = 0.1; z < 1.5; z += 0.12) sp.push([bxm + s * 2.04, yb + 0.82, BACK - z]); many(0.014, 0.52, 0.014, steel, sp, g); }
      { const sk = (xa, xb, ya, yb2) => { const a = Math.max(xa, XA), b = Math.min(xb, XB); if (b > a) bx(b - a, yb2 - ya, 0.25, wallM[fi], (a + b) / 2, yb + (ya + yb2) / 2, BACK + 0.125 - 0.0, g); };
        const L = fx; sk(L, L + 1.0, 0, 2.8); sk(L + 1.0, L + 3.2, 0, 0.1); sk(L + 1.0, L + 3.2, 2.15, 2.8); sk(L + 3.2, L + 5.0, 0, 2.8); sk(L + 5.0, L + 6.2, 0, 1.0); sk(L + 5.0, L + 6.2, 2.0, 2.8); sk(L + 6.2, L + 7, 0, 2.8); }
      const sd = windowUnit({w: 2.2, h: 2.05, grill: 0, seed: f + fi, lit: 0, detail: 0, curtainCol: ['pink', 'yellow', 'green', 'blue'][(f + fi) % 4], drawn: 0.8}); sd.rotation.y = Math.PI; sd.position.set(bxm, yb + 0.1, BACK + 0.0); g.add(sd); flatWin[f - 1][fi].push(sd);
      const bw = windowUnit({w: 1.2, h: 1.0, grill: 1, seed: f * 2 + fi, lit: 0, detail: 0, curtainCol: ['orange', 'blue', 'red', 'green'][(f + fi * 2) % 4]}); bw.rotation.y = Math.PI; bw.position.set(fx + 5.6, yb + 1.0, BACK); g.add(bw); flatWin[f - 1][fi].push(bw);
      if (rr(f * 7 + fi, seed) > 0.45) { const ac = acUnit({size: 0.95}); ac.rotation.y = Math.PI; ac.position.set(bxm + 1.5, yb + 1.2, BACK - 0.0); g.add(ac); ac.position.y = yb + 1.4; ac.position.z = BACK - 0.0; }
      if (rr(f * 3 + fi, seed + 4) > 0.55) { const p = potPlant({kind: ['tulsi', 'croton', 'moneyplant', 'hibiscus'][(f + fi) % 4], size: 0.8, seed: f * 6 + fi}); p.position.set(bxm - 1.4, yb, BACK - 1.2); g.add(p); }
      if (rr(f + fi * 5, seed + 9) > 0.7 && f % 2 === 1) { const cl = clothesLine({length: 3.0, seed: f + fi * 9}); cl.position.set(bxm - 1.5, yb + 2.3, BACK - 1.0); g.add(cl); (g.userData.lines = g.userData.lines || []).push(cl); }
      if (rr(f, fi + 20) > 0.5) { const p = potPlant({kind: 'tulsi', size: 0.7, seed: f + fi}); p.position.set(bxm + 0.5, yb, BACK - 1.3); g.add(p); } });
    for (const s of [-1, 1]) { const ex = s * 24; if (!inX(ex)) continue; const em = wallM[s < 0 ? 0 : 5], skz = (za, zb, ya, yb2) => bx(0.25, yb2 - ya, zb - za, em, s * 23.875, yb + (ya + yb2) / 2, (za + zb) / 2, g);
      skz(-7.15, -5.5, 0, 2.8); skz(-5.5, -4.5, 0, 1.0); skz(-5.5, -4.5, 2.0, 2.8); skz(-4.5, -2.5, 0, 2.8); skz(-2.5, -1.5, 0, 1.0); skz(-2.5, -1.5, 2.0, 2.8); skz(-1.5, 5.35, 0, 2.8);
      for (let k = 0; k < 2; k++) { const w = windowUnit({w: 1.0, h: 1.0, seed: f + k + (s > 0 ? 5 : 0), lit: 0, detail: 0}); w.rotation.y = s * Math.PI / 2; w.position.set(ex, yb + 1.0, -2.0 - k * 3.0); g.add(w); flatWin[f - 1][s < 0 ? 0 : 5].push(w); } cyl(0.05, 0.05, 2.9, P('#e6e4da', 'pipewhite', 0.3), ex + s * 0.1, yb + 1.4, -7.0, g, 10); }
    // floor number digit on the end of the corridor wall
  }
  // ---------- ground (stilt) ----------
  const stilt = stiltParking({vehicles, seed, x0: XA, x1: XB}); g.add(stilt); g.userData.stilt = stilt;
  { const yb = 0, T = 0.25, zc = FRONT - 0.125, put = (xa, xb, ya, yb2, m = coreM) => bx(xb - xa, yb2 - ya, T, m, (xa + xb) / 2, yb + (ya + yb2) / 2, zc, g);
    if (inX(0, 3.2)) { put(-3, -0.7, 0, 2.8); put(-0.7, 0.4, 2.3, 2.8); put(0.4, 0.65, 0, 2.8); put(0.65, 3.0, 2.55, 2.8); bx(0.25, 2.8, 12.25, coreM, -3, 1.4, (BACK + 5.1) / 2, g); bx(0.25, 2.8, 12.25, coreM, 3, 1.4, (BACK + 5.1) / 2, g); bx(0.25, 2.8, 12.25, coreM, -3, 1.4, (BACK + 5.1) / 2, g); bx(6, 0.1, 12.25, rep(P('#9a9890', 'concrete', 0.9), 3, 3), 0, 0.05, (BACK + 5.1) / 2, g, false);
      if (!modules) bx(6.0, 2.8, 12.25, coreM, 0, 1.4, (BACK + 5.1) / 2, g);
      const sign = new THREE.MeshStandardMaterial({map: label('SAI NILAYAM', 512, 96, '#1e3a6a', '#f6f0d8', 'bold 56px sans-serif'), roughness: 0.6}); add(new THREE.PlaneGeometry(2.4, 0.45), sign, -1.8, 2.5, FRONT + 0.005, g, false); } }
  // ---------- terrace ----------
  const ter = terrace({seed, x0: XA, x1: XB}); ter.position.y = 18; g.add(ter); g.userData.terrace = ter;
  // ---------- modules: one corridor per floor (Builder 2 builds the front wall, doors, windows, parapet, tube lights), stair + lift ----------
  if (modules) {
    g.userData.corridors = {}; g.userData.stairGates = null;
    for (let f = 1; f <= 5; f++) { if (floorsOnly && !String(floorsOnly).includes(f)) continue; const c = corridor({floor: f, lit: f === corridorFloor ? 1 : 0, seed: seed + f, x0: XA, x1: XB, core: 0, offerings: 0, cameras: f === corridorFloor, clutter: 1}); c.position.set(0, FH * f, FRONT); g.add(c); g.userData.corridors[f] = c;
      if (f !== corridorFloor) { const ls = []; c.traverse((o) => { if (o.isLight) ls.push(o); }); ls.forEach((o) => o.parent.remove(o)); }   // only the story corridor keeps real point lights (shader cost); other floors glow by emissive only
    }
    g.userData.corridor4 = g.userData.corridors[corridorFloor]; g.userData.lamps4 = g.userData.corridor4?.userData.lamps;
    if (inX(0, 3.2)) { const lo = staircase({from: 0, to: 3, extra: 0, camera: false, moon: 0, cut: 1, seed}); lo.position.set(0, 0, FRONT); g.add(lo); const up = staircase({from: 3, to: 5, extra: 1, camera: true, moon: 1, seed}); up.position.set(0, FH * 3, FRONT); g.add(up); g.userData.stairs.push(lo, up);
      bx(0.2, 9, 5.8, cream, 0.3, 4.5, FRONT - 2.9, g);   // shaft wall on the lift side for the lower stair (cut:1 omits it)
      for (let f = 0; f <= 5; f++) { const lf = lift({floor: f, open: 0, lit: 1, seed}); lf.position.set(0, FH * f, FRONT); g.add(lf); g.userData.lifts.push(lf); } }
  }
  // ---------- night / state ----------
  const setFlatLit = (floor, flat, on) => { for (const w of flatWin[floor - 1][flat]) w.userData.setLit(on ? 0.5 + 0.5 * rr(floor * 7 + flat, seed) : 0); };
  // corridor lights: modules:1 -> drive each corridor's lamp bulbs (4th floor: all on; other floors: every third tube) ; the world rig may override the story corridor's real lights
  const setCorridorLights = (u, floor) => { for (let f = 1; f <= 5; f++) { if (floor && f !== floor) continue;
    if (modules) { const lamps = g.userData.corridors?.[f]?.userData.lamps || []; lamps.forEach((l, i) => { const on = f === corridorFloor || floor || (f * 3 + i) % 3 === 0; const k = on ? u : 0; if (l.bulb) l.bulb.emissiveIntensity = 0.08 + k * 2.6; if (l.glow) l.glow.material.opacity = k * 0.5; if (f === corridorFloor && l.light) l.light.intensity = (l.base || 14) * k; }); }
    else tubeMats[f].forEach((m, i) => { m.emissiveIntensity = 0.05 + (f === corridorFloor || (f * 3 + i) % 3 === 0 || floor ? u * 2.6 : 0); }); } };
  g.userData.setNight = (u) => { for (let f = 1; f <= 5; f++) { for (let fi = 0; fi < 6; fi++) for (const w of flatWin[f - 1][fi]) w.userData.setLit(LIT[f - 1][fi] ? u * (0.5 + 0.5 * rr(f * 7 + fi, seed)) : 0); if (modules) g.userData.corridors[f]?.userData.setNight?.(u); }
    setCorridorLights(u); stilt.userData.setNight(u); ter.userData.setNight(u); for (const m of g.userData.stairGlass || []) m.emissiveIntensity = 0.12 + u * 1.5; for (const s of g.userData.stairs) s.userData.setNight?.(u); for (const l of g.userData.lifts) l.userData.setNight?.(u); };
  const setStairGate = (u) => { for (const gs of g.userData.stairGates || []) for (const [hg, sx] of gs) hg.rotation.y = sx * u * Math.PI / 2 * 0.98; }; g.userData.setStairGate = setStairGate; setStairGate(0);
  g.userData.setCorridorLights = setCorridorLights; g.userData.setFlatLit = setFlatLit; g.userData.litPattern = LIT; g.userData.setNight(0);
  g.userData.corridorY = (f) => FH * f; g.userData.floorH = FH; g.userData.corridorLength = 48; g.userData.standZ = FRONT + 0.9; g.userData.top = 18 + 3.3; g.userData.width = 48; g.userData.depth = 14.3;
  g.userData.update = (t, world) => { for (const c of g.userData.lines || []) c.userData.update(t, world); g.userData.corridor4?.userData.update?.(t, world); for (const l of g.userData.lifts || []) l.userData.update?.(t, world); };
  if (!realLights) { const ls = []; g.traverse((o) => { if (o.isLight) ls.push(o); }); ls.forEach((o) => o.parent?.remove(o)); }   // sheets: strip point/spot lights (shader cost); lamps stay emissive
  if (flip) g.rotation.y = Math.PI;
  return g;
}
const glass0 = (() => { const m = new THREE.MeshStandardMaterial({color: '#8ab0c0', roughness: 0.1, metalness: 0.3}); m.userData.noWet = true; return m; })();
