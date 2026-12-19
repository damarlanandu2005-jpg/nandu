// One floor's open front corridor, the full 48 m: 6 flats (401-406 style) either side of the 6 m core. corridor({floor:4, lit:1, seed, x0:-24, x1:24, core:0, offerings:0, cameras:auto}).
// Origin (CONTRACT): x=0 centre of the building, y=0 at this floor's corridor floor, z=0 on the flats' wall line (front of flats); the corridor runs +z to 1.8 (outer face of the parapet). Builder 1 places it at (0, 3*floor, 5.35).
// Clear height 2.82 (slab underside), parapet 1.1 + MS grill to 1.55, beams over every flat boundary, a tube light outside every flat, tiled floor. The wall in x -3..3 (the core) is NOT built unless core:1:
// staircase() draws its own front wall x -3..0.4 and lift() x 0.4..3.0 (both use the same z=0 line); core:1 adds both for sheets. x0/x1 build only a slice (sheets).
// Flat doors at x0+1.75 of each 7 m flat; window beside the door; meter box; 6-meter board next to the core; shoe racks, pots, clutter, washing line; offering slots in front of each door.
// userData: doors[], flats[] (door x, number), lamps, offeringSlots[], offerings, cameras[]/cameraMounts[], setLit(u), flicker(t0,dur,off), setNight(u), setCamerasOn(b), setWindowLit(i,u), clock slot (clockAt), standZ, top, length.
import {THREE, P, label, glass, add, group, canvasTex, rr} from '../_kit.js';
import {bx, cyl, tube, rbx} from '../../common.js';
import flatDoor from './flatDoor.js';
import windowUnit from './windowUnit.js';
import staircase from './staircase.js';
import lift from './lift.js';
import tubeLight from '../props/tubeLight.js';
import wallFixture from '../props/wallFixture.js';
import meterBoard from '../props/meterBoard.js';
import shoeRack from '../props/shoeRack.js';
import corridorClutter from '../props/corridorClutter.js';
import offering from '../props/offering.js';
import potPlant from '../nature/potPlant.js';
import cctv from '../props/cctv.js';
import wallClock from '../props/wallClock.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; }, V = (x, y, z) => new THREE.Vector3(x, y, z);
const FLATS = [{n: '01', x0: -24}, {n: '02', x0: -17}, {n: '03', x0: -10}, {n: '04', x0: 3}, {n: '05', x0: 10}, {n: '06', x0: 17}];
// which kitchen windows are lit at night, per floor (read off front_elevation.jpg): flats 1..6 left to right
const LITW = {1: [1, 0, 0, 1, 0, 0], 2: [0, 1, 0, 0, 1, 1], 3: [1, 0, 1, 0, 0, 0], 4: [0, 1, 0, 0, 1, 1], 5: [0, 0, 0, 1, 0, 1]};
const WALLS = [['plaster', '#efdfae'], ['pinkpaint', '#e0a0a8'], ['creampaint', '#efdfae'], ['greenpaint', '#6aa07a'], ['plaster', '#ecdcb8'], ['pinkpaint', '#e0a0a8']];
const NAMES = ['RAO', 'REDDY', 'SHARMA', 'KUMAR', 'NAIDU', 'IYER'], DOORS = ['brown', 'green', 'brown', 'blue', 'brown', 'green'], MATS = ['jute', 'rubber', 'red', 'jute', 'rubber', 'jute'];
export default function corridor({floor = 4, lit = 1, seed = 1, x0 = -24, x1 = 24, core = 0, offerings = 0, cameras, clutter = 1, windowsLit, cut = 0} = {}) {
  const g = group(), H = 2.82, D = 1.8, TH = 0.22, camsOn = cameras ?? (floor === 4), span = x1 - x0, cx = (x0 + x1) / 2;
  g.userData.doors = []; g.userData.flats = []; g.userData.offeringSlots = []; g.userData.offeringSets = []; g.userData.cameras = []; g.userData.cameraMounts = []; g.userData.windows = [];
  const inX = (a, b) => b > x0 && a < x1, clip = (a, b) => [Math.max(a, x0), Math.min(b, x1)];
  // box over x range a..b (clipped to the slice): y0..y1, z0..z1
  const seg = (a, b, y0, y1, z0, z1, m, cast = true) => { if (!inX(a, b)) return null; [a, b] = clip(a, b); return bx(b - a, y1 - y0, z1 - z0, m, (a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2, g, cast); };
  // ------- floor, skirting, ceiling, beams, columns, edge beam -------
  seg(x0, x1, -0.18, 0, -0.22, D, rep(P('#9a9890', 'concrete', 0.9), span / 3, 1), false);
  seg(x0, x1, 0, 0.02, 0.0, D - 0.15, rep(P('#d9cfb8', 'tiles', 0.45), span / 1.0, D / 1.0), false);
  seg(x0, x1, 0.0, 0.021, 0.0, 0.2, rep(P('#8a7f78', 'darktiles', 0.55), span / 0.9, 0.3), false);             // dark border tiles along the wall
  seg(x0, x1, 0.0, 0.021, D - 0.15 - 0.2, D - 0.15, rep(P('#8a7f78', 'darktiles', 0.55), span / 0.9, 0.3), false);   // and along the parapet
  seg(x0, x1, H, H + 0.0, 0, D, rep(P('#f0ede4', 'whitepaint', 0.92), span / 3, 1), false).visible = false;
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(span, D), rep(P('#ece8dc', 'whitepaint', 0.95), span / 3, 1)); ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, H, D / 2); ceil.receiveShadow = true; g.add(ceil);
  const beamM = rep(P('#e6e2d6', 'whitepaint', 0.92), 1, 1), colM = rep(P('#efdfae', 'plaster', 0.92), 1, 2);
  for (const x of [-24, -17, -10, -3, 3, 10, 17, 24]) if (x >= x0 - 0.2 && x <= x1 + 0.2) { bx(0.24, 0.3, D, beamM, x, H - 0.15, D / 2, g, false); bx(0.26, H, 0.26, colM, x, H / 2, D - 0.15 - 0.08, g); bx(0.32, 0.06, 0.32, rep(P('#b3a48c', 'stone', 0.8), 1), x, 0.03, D - 0.15 - 0.08, g, false); bx(0.3, 0.08, 0.3, rep(P('#b3a48c', 'stone', 0.8), 1), x, H - 0.04, D - 0.15 - 0.08, g, false); }
  if (!cut) seg(x0, x1, H - 0.38, H, D - 0.3, D, rep(P('#e6e2d6', 'whitepaint', 0.92), span / 4, 1));             // edge beam above the grill
  // ------- parapet wall, cap, MS grill (instanced bars), end returns -------
  const pm = rep(P('#efdfae', 'plaster', 0.92), span / 2.5, 1), cap = rep(P('#b3a48c', 'stone', 0.8), span / 1.5, 1);
  if (!cut) { seg(x0, x1, 0, 1.1, D - 0.15, D, pm); seg(x0, x1, 1.1, 1.14, D - 0.19, D + 0.02, cap, false); seg(x0, x1, 0.0, 0.1, D - 0.17, D + 0.01, rep(P('#8a7f78', 'cement', 0.9), span / 3, 1), false); }
  if (!cut) { const barM = rep(P('#25252c', 'blackpaint', 0.5), 1), nb = Math.floor(span / 0.11), geo = new THREE.BoxGeometry(0.016, 0.4, 0.016), im = new THREE.InstancedMesh(geo, barM, nb), m4 = new THREE.Matrix4(); im.castShadow = true; im.receiveShadow = true;
    for (let i = 0; i < nb; i++) { const x = x0 + 0.055 + i * 0.11 + (rr(i, seed) - 0.5) * 0.002; m4.makeTranslation(x, 1.34, D - 0.075); im.setMatrixAt(i, m4); } g.add(im);
    seg(x0, x1, 1.14, 1.17, D - 0.1, D - 0.05, barM, false); seg(x0, x1, 1.52, 1.56, D - 0.105, D - 0.045, barM, false); seg(x0, x1, 1.34, 1.355, D - 0.09, D - 0.06, barM, false);
    for (const x of [-24, -17, -10, -3, 3, 10, 17, 24]) if (x >= x0 && x <= x1) bx(0.05, 0.42, 0.05, barM, x + (x < 0 ? 0.14 : -0.14), 1.35, D - 0.075, g, false); }
  // ends: a solid return wall closes each end of the corridor (a plain blank end wall with a vent grill and a notice); the corner you can slip round is where it meets the parapet
  for (const [x, sx] of [[-24, 1], [24, -1]]) if (x >= x0 - 0.01 && x <= x1 + 0.01) { const ex = x + sx * 0.09; bx(0.18, H, D - 0.15, rep(P('#efdfae', 'plaster', 0.93), 1.5, 1.2), ex, H / 2, (D - 0.15) / 2, g); bx(0.06, 0.32, 0.4, P('#25252c', 'blackpaint', 0.5), x + sx * 0.2, 2.35, 0.9, g, false); for (let i = 0; i < 6; i++) bx(0.02, 0.28, 0.012, P('#6a6a72', 'steel', 0.4, 0.5), x + sx * 0.235, 2.35, 0.74 + i * 0.065, g, false); bx(0.02, 0.5, 0.012, P('#e8e0cc', 'paper', 0.8), x + sx * 0.19, 1.5, 0.35, g, false); }
  // ------- flats: wall with real openings, door set, window, meter -------
  const litw = windowsLit ?? LITW[floor] ?? LITW[4];
  FLATS.forEach((f, i) => { const fx0 = f.x0, fx1 = f.x0 + 7; if (!inX(fx0, fx1)) return; const dc = fx0 + 1.75, wc = fx0 + 5.15, ww = 1.5, wl = wc - ww / 2, wr = wc + ww / 2, [pal, col] = WALLS[(i + floor) % WALLS.length], wm = rep(P(col, pal, 0.93), 3, 2.2);
    const wnum = floor + f.n; const bayL = dc - 0.85, bayR = dc + 0.85;
    seg(fx0, bayL, 0, H, -TH, 0, wm); seg(bayR, wl, 0, H, -TH, 0, wm); seg(wl, wr, 0, 1.0, -TH, 0, wm); seg(wl, wr, 2.1, H, -TH, 0, wm); seg(wr, fx1, 0, H, -TH, 0, wm);
    // dado, band and skirting on the wall faces (not across door bay or window)
    const dd = rep(P('#8a7f78', 'cement', 0.9), 3, 1), bd = rep(P('#7a3a22', 'brownpaint', 0.6), 3, 1);
    for (const [a, b] of [[fx0, bayL], [bayR, wl], [wr, fx1]]) { seg(a, b, 0, 0.32, 0, 0.022, dd, false); seg(a, b, 0.32, 0.37, 0, 0.026, bd, false); }
    seg(wl, wr, 0, 0.32, 0, 0.022, dd, false); seg(wl, wr, 0.32, 0.37, 0, 0.026, bd, false);
    // ceiling cornice
    seg(fx0, fx1, H - 0.07, H, 0, 0.04, P('#f2efe6', 'whitepaint', 0.8), false);
    // door set
    if (inX(bayL, bayR)) { const d = flatDoor({number: String(floor) + f.n, name: NAMES[i], wall: ['cream', 'pink', 'cream', 'green', 'cream', 'pink'][i], door: DOORS[i], mat: MATS[i], grill: 1, seed: seed + i, w: 1.7, h: H, lit: litw[i] ? 1 : 0.2}); d.position.set(dc, 0, -TH / 2); g.add(d); g.userData.doors.push(d); }
    g.userData.flats.push({number: String(floor) + f.n, x: dc, i});
    // window with a real opening, behind it the room
    if (inX(wl, wr)) { const w = windowUnit({w: ww, h: 1.1, grill: 1, curtain: 1, lit: litw[i] ? 0.8 : 0, seed: seed + i, sillPlant: 0}); w.position.set(wc, 1.0, 0); g.add(w); g.userData.windows.push(w); w.userData.setLit?.(litw[i] ? 0.8 : 0); }
    // meter box on the wall (flat's own), kitchen side, between door and window
    if (inX(fx0 + 2.75, fx0 + 3.45)) { const m = wallFixture({kind: 'meter', seed: seed + i}); m.position.set(fx0 + 3.2, 1.55, 0); m.scale.setScalar(1.0); g.add(m); }
    // offering slot in front of the door; shoe rack; plant; mat is in the door set
    const slot = group(dc, 0, 1.05, g); slot.rotation.y = 0.12 * (i % 3 - 1); slot.name = 'offeringSlot' + i; g.userData.offeringSlots.push(slot);
    if (offerings) { const o = offering({kind: 'set', seed: seed + i}); slot.add(o); g.userData.offeringSets.push(o); }
    if (clutter) {
      if (inX(fx0 - 0.1, fx0 + 0.9) && i % 2 === 0) { const r = shoeRack({kind: i % 4 === 0 ? 'wood' : 'steel', seed: seed + i, tiers: 2 + (i % 2)}); r.position.set(dc - 1.15, 0, 0.19); r.rotation.y = 0; g.add(r); }
      if (i % 2) { const r = shoeRack({kind: 'wood', seed: seed + i + 4, tiers: 2}); r.position.set(dc + 1.15, 0, 0.19); g.add(r); }
      const pk = ['tulsi', 'croton', 'hibiscus', 'moneyplant', 'tulsi', 'croton'][i]; const p = potPlant({kind: pk, pot: ['clay', 'plastic', 'ceramic', 'clay', 'kota', 'plastic'][i], seed: seed + i, size: 1}); p.position.set(dc + (i % 2 ? -1.25 : 1.15) + (i % 2 ? 0 : 0.0), 0, 0.3 + (i % 2) * 0.12); g.add(p);
    } });
  // ------- wall extras: 6-meter board near the core, extinguisher, notice board, clock slot -------
  { const mb = meterBoard({seed}); mb.position.set(-3.65, 1.5, 0); if (inX(-4.2, -3.1)) { const wm = rep(P('#efdfae', 'plaster', 0.93), 3, 2.2); g.add(mb); } g.userData.meterBoard = mb; }
  if (inX(3.1, 3.6)) { const e = wallFixture({kind: 'extinguisher'}); e.position.set(3.4, 1.2, 0); g.add(e); }
  if (inX(-6.4, -5.4)) { const n = wallFixture({kind: 'notice'}); n.position.set(-6.5, 1.6, 0); g.add(n); }
  // weathering: rain streaks and damp on the wall faces, dirt along the floor; vertical drain pipes on the flat boundaries
  { const stT = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const x = rr(i, 31) * w, ww = 4 + rr(i, 32) * 14, gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(70,58,40,0.34)'); gr.addColorStop(0.55, 'rgba(70,58,40,0.12)'); gr.addColorStop(1, 'rgba(70,58,40,0)'); c.fillStyle = gr; c.fillRect(x, 0, ww, h * (0.5 + rr(i, 33) * 0.5)); }
      const damp = c.createLinearGradient(0, h, 0, h * 0.62); damp.addColorStop(0, 'rgba(60,70,50,0.38)'); damp.addColorStop(1, 'rgba(60,70,50,0)'); c.fillStyle = damp; c.fillRect(0, h * 0.62, w, h * 0.38); for (let i = 0; i < 16; i++) { const x = rr(i, 41) * w, y = rr(i, 42) * h, r = 5 + rr(i, 43) * 22, gr = c.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, 'rgba(90,70,50,0.2)'); gr.addColorStop(1, 'rgba(90,70,50,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); } });
    const stM = new THREE.MeshBasicMaterial({map: stT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, opacity: 0.8}); stM.userData.noWet = true;
    FLATS.forEach((f, i) => { const fx0 = f.x0, fx1 = f.x0 + 7, dc = fx0 + 1.75, wc = fx0 + 5.15; for (const [a, b] of [[fx0, dc - 0.85], [dc + 0.85, wc - 0.75], [wc + 0.75, fx1]]) { if (!(b > x0 && a < x1)) continue; const aa = Math.max(a, x0), bb = Math.min(b, x1), w = bb - aa; const t = stT.clone(); t.needsUpdate = true; t.repeat.set(Math.max(0.3, w / 2.2), 1); t.offset.set(rr(i, a) , 0); const m = stM.clone(); m.map = t; const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, H - 0.05), m); pl.position.set((aa + bb) / 2, H / 2 - 0.0, 0.003); g.add(pl); } });
    for (const x of [-17, -10, 10, 17]) if (x > x0 + 0.2 && x < x1 - 0.2) { const pp = wallFixture({kind: 'pipe', height: H}); pp.position.set(x, 0, 0); g.add(pp); }
    const dirtT = canvasTex(256, 64, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 50; i++) { const x = rr(i, 51) * w, y = rr(i, 52) * h, r = 3 + rr(i, 53) * 10; const gr = c.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, 'rgba(70,55,40,0.22)'); gr.addColorStop(1, 'rgba(70,55,40,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); } c.fillStyle = 'rgba(70,55,40,0.12)'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 8, w, 8); });
    const dm = new THREE.MeshBasicMaterial({map: dirtT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}); dm.userData.noWet = true; dirtT.wrapS = dirtT.wrapT = THREE.RepeatWrapping; dirtT.repeat.set(span / 4, 1); const dp = new THREE.Mesh(new THREE.PlaneGeometry(span, D - 0.15), dm); dp.rotation.x = -Math.PI / 2; dp.position.set(cx, 0.0235, (D - 0.15) / 2); g.add(dp); }
  // wall clock above the extinguisher beside flat 404 (stopped at 1:59; setTime to move it)
  { const clk = wallClock({rim: 'black', hour: 1, minute: 59, size: 1.0}); clk.position.set(3.45, 2.38, 0); if (inX(3.0, 3.9)) g.add(clk); g.userData.clock = clk; g.userData.clockAt = new THREE.Vector3(3.45, 2.38, 0); }
  // wall at the core (the stairs and the lift draw their own fronts; with core:1 we add them)
  if (core) { const st = staircase({from: floor - 1, to: floor, camera: false}); st.position.y = -3; g.add(st); const lf = lift({floor}); g.add(lf); g.userData.stair = st; g.userData.lift = lf; }
  // ------- tube lights outside every flat and at the core -------
  const lamps = [], lampX = [-22.1, -15.1, -8.1, -1.3, 1.8, 4.9, 11.9, 18.9];
  lampX.forEach((x, k) => { if (x < x0 + 0.05 || x > x1 - 0.05) return; const tl = tubeLight({kind: 'tube', phase: k * 1.7}); tl.position.set(x, H, 0.62); g.add(tl); const l = tl.userData.lamp; delete tl.userData.lamp; l.base = 9; l.light.distance = 9; lamps.push(l); });
  // ------- washing line, laundry -------
  const laundry = group(0, 0, 0, g); const cloths = [['#c8302c', 0.5, 0.9], ['#2c62b4', 0.45, 0.7], ['#e8e0cc', 0.6, 1.1], ['#3a8a5a', 0.4, 0.6], ['#e8b82a', 0.5, 0.8]];
  const hang = (x, z0, i) => { const [c, w, h] = cloths[i % cloths.length], m = rep(P(c, 'cloth', 0.95), 1); m.userData.pal = null; delete m.userData.pal; m.color.set(c); m.side = THREE.DoubleSide; const geo = new THREE.PlaneGeometry(w, h, 8, 6), p = geo.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 18 + i) * 0.012 + (p.getY(k) < 0 ? 0.01 : 0) * Math.sin(p.getX(k) * 9)); geo.computeVertexNormals(); const cl = add(geo, m, x, 2.1 - h / 2 - 0.03, z0, laundry); cl.rotation.y = (rr(i, seed) - 0.5) * 0.2; for (const s of [-1, 1]) bx(0.012, 0.05, 0.02, P('#c8302c', 'plasticred', 0.5), x + s * w * 0.4, 2.09, z0, laundry, false); };
  for (const [xa, xb, z] of [[14.2, 16.4, 0.72], [-12.6, -10.8, 0.78]]) if (xa >= x0 && xb <= x1) { const ropeM = P('#e8e0cc', 'paper', 0.9), N = 16, pts = []; for (let k = 0; k <= N; k++) { const u = k / N; pts.push(V(xa + (xb - xa) * u, 2.14 - 0.06 * Math.sin(u * Math.PI), z)); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0045, 4), ropeM, 0, 0, 0, laundry, false);
    for (const x of [xa, xb]) { bx(0.04, 0.04, 0.03, P('#8c9298', 'steel', 0.4, 0.5), x, 2.14, 0.0 + 0.015, laundry, false); tube(V(x, 2.14, 0.03), V(x, 2.14, z), 0.004, 0.004, P('#e8e0cc', 'paper', 0.9), laundry, 4); }
    for (let k = 0; k < 4; k++) hang(xa + 0.3 + k * 0.5, z, k + (xa > 0 ? 0 : 2)); }
  // ------- clutter, plants -------
  if (clutter) {
    const put = (kind, x, z = 0.0, ry = 0, o) => { if (x < x0 + 0.3 || x > x1 - 0.3) return; const it = corridorClutter({kind, seed: seed + Math.floor(x), ...o}); it.position.set(x, 0, z); it.rotation.y = ry; g.add(it); return it; };
    put('dustbin', -15.5, 0.0, 0.2); put('broom', -14.9, 0.0); put('newsBundle', -8.9, 0.0, 0.15); put('milkBag', -8.7, 0.0); put('mopBucket', 12.8, 0.0, -0.3); put('kidsCycle', 11.2, 0.05); put('dustbin', 19.5, 0.0, -0.2); put('milkBag', 5.4, 0.0); put('newsBundle', 5.3, 0.0, 0.0);
    if (inX(-23.8, -23)) { } for (const x of [-23.4, 23.4]) if (x >= x0 && x <= x1) { const p = potPlant({kind: 'palm', pot: 'ceramic', size: 1.3, seed: seed + 9}); p.position.set(x, 0, D - 0.5); g.add(p); }
    for (const x of [-9.0, 3.9]) if (x >= x0 && x <= x1) { const p = potPlant({kind: 'palm', pot: 'plastic', size: 1.1, seed: seed + 5}); p.position.set(x, 0, D - 0.5); g.add(p); }
  }
  // ------- CCTV: 4 mounting points on the 4th floor (stair landing camera is built by staircase) -------
  const mounts = [{name: 'endL', x: -23.55, y: 2.55, z: 0.0, ry: 0.95}, {name: 'endR', x: 23.55, y: 2.55, z: 0.0, ry: -0.95}, {name: 'lift', x: 1.8, y: 2.3, z: D - 0.31, ry: Math.PI}, {name: 'stair', x: 0.18, y: -3 + 1.5 + 2.45, z: -5.58, ry: 0.75, inStair: true}];
  g.userData.cameraMounts = mounts;
  if (camsOn) for (const m of mounts) { if (m.inStair || m.x < x0 + 0.05 || m.x > x1 - 0.05) continue; const c = cctv({kind: 'bullet', tilt: m.name === 'lift' ? 0.45 : 0.3}); c.position.set(m.x, m.y, m.z); c.rotation.y = m.ry; g.add(c); g.userData.cameras.push(c); c.userData.mount = m.name; }
  // ------- state: lights, flicker, night -------
  let litU = lit, fl = null;
  const flick = (t) => { if (!fl) return 1; const k = t - fl.t0; if (k < 0) return 1; if (k > fl.dur) return fl.off ? 0 : 1; const q = Math.sin(k * 61) + Math.sin(k * 27 + 1.3) + Math.sin(k * 103); return q > -0.15 && k < fl.dur * 0.88 ? 1 : 0.04; };
  const drive = (t, world) => { const wl = world && world.mood ? Math.max(0.3, world.mood.lamp) : 1, u = litU * flick(t ?? 0) * wl; lamps.forEach((l, k) => { const kk = u * (1 + (l.flicker ?? 0.03) * Math.sin((t ?? 0) * 23 + l.phase)); l.light.intensity = l.base * kk; l.bulb.emissiveIntensity = 0.08 + 2.6 * kk; l.glow.material.opacity = 0.3 * kk; }); };
  g.userData.setLit = (u) => { litU = u; drive(0); }; g.userData.flicker = (t0, dur = 1.6, off = true) => { fl = {t0, dur, off}; };
  g.userData.setNight = (u) => { g.userData.windows.forEach((w, i) => w.userData.setLit?.(litw[(g.userData.flats[i] || {i}).i] ? 0.8 : 0)); g.userData.meterBoard?.userData.setNight?.(u); for (const d of g.userData.doors) d.userData.setNight?.(u); };
  g.userData.setCamerasOn = (b) => g.userData.cameras.forEach((c) => c.userData.setOn(b)); g.userData.setWindowLit = (i, u) => g.userData.windows[i]?.userData.setLit?.(u);
  g.userData.setOfferings = (u) => g.userData.offeringSets.forEach((o) => o.userData.appear?.(u));
  g.userData.update = (t, world) => { drive(t, world); for (const c of g.userData.cameras) c.userData.update?.(t); for (const o of g.userData.offeringSets) o.userData.update?.(t, world); };
  g.userData.lamps = lamps; g.userData.standZ = 0.95; g.userData.depth = D; g.userData.top = H; g.userData.length = 48; g.userData.bays = 6; drive(0);
  return g;
}
