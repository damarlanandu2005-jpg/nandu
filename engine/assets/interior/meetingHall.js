// Clubhouse meeting hall, a whole room. meetingHall({time, open, seed}). Inside 9.0 x 6.5 x 3.0 m. Origin: floor, centre of the room. +z = door end, -z = table end (banner wall), +x = right when you stand at the door looking in.
// Door (double leaf, 1.4 wide) in the +z wall, a window in each side wall, 3 tube lights, 2 ceiling fans, EMERGENCY MEETING banner, president's table, suspects board, tea set on a side table, 3 rows of plastic chairs, shoe pile, water can.
// userData: setOn(bool) tube lights; setNight(u 0 day .. 0.5 evening .. 1 night) windows; setOpen(u) door leaves; setCut(0 none | 1 door wall off | 2 door wall + ceiling off | 3 table wall off | 4 ceiling off) for sheets; lamps[]; table, board, bell, fans; update(t, world).
import {THREE, P, glass, label, add, group, canvasTex, rr} from '../_kit.js';
import {bx, cyl, rbx, tube} from '../../common.js';
import tubeLight from '../props/tubeLight.js';
import wallClock from '../props/wallClock.js';
import wallFixture from '../props/wallFixture.js';
import potPlant from '../nature/potPlant.js';
import shoePile from '../props/shoePile.js';
import waterCan from '../props/waterCan.js';
import ceilingFan from './ceilingFan.js';
import banner from './banner.js';
import meetingTable from './meetingTable.js';
import {chairRow} from './plasticChair.js';
import plasticChair from './plasticChair.js';
import board from './board.js';
import teaSet from './teaSet.js';
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
const W = 9.0, D = 6.5, H = 3.0, T = 0.2, WX = W / 2, WZ = D / 2;
const sky = (u) => canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h), d = u < 0.25 ? ['#8cc0ee', '#dcecf6', '#f2efe0'] : u < 0.75 ? ['#6a6aa8', '#e89a64', '#f6c27a'] : ['#0e1634', '#1c2a54', '#3a3a62']; g.addColorStop(0, d[0]); g.addColorStop(0.6, d[1]); g.addColorStop(1, d[2]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = u > 0.75 ? '#0a0e20' : u > 0.25 ? '#3a2a40' : '#7a8a8a'; for (let i = 0; i < 7; i++) { const x = i * 40 - 10, bh = 70 + rr(i, 3) * 80; c.fillRect(x, h - bh, 36, bh); if (u > 0.25) for (let k = 0; k < 6; k++) if (rr(i * 9 + k, 4) > 0.5) { c.fillStyle = u > 0.75 ? '#e8c070' : '#f6d890'; c.fillRect(x + 6 + (k % 2) * 14, h - bh + 8 + Math.floor(k / 2) * 18, 8, 10); c.fillStyle = u > 0.75 ? '#0a0e20' : '#3a2a40'; } }
  c.fillStyle = u > 0.75 ? '#10162c' : '#4a6a40'; c.fillRect(0, h - 26, w, 26); });
export default function meetingHall({time = 0.5, open = 0.3, seed = 1, fanSpeed = 2.2} = {}) {
  const g = group(), S = 2.4;
  const wallM = rep(P('#f0e2a8', 'creampaint', 0.95), 1), dadoM = rep(P('#4f8a62', 'greenpaint', 0.8), 1), ceilM = rep(P('#e6e0cc', 'whitepaint', 0.95), 1), tileM = rep(P('#d9cfb8', 'tiles', 0.55), 3.75, 2.7), slabM = rep(P('#8a8780', 'concrete', 0.95), 3, 2), lineM = P('#6a3e22', 'brownpaint', 0.5);
  const wp = (w, h, d, m, x, y, z) => { const geo = new THREE.BoxGeometry(w, h, d), pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv; for (let i = 0; i < pos.count; i++) { const px = pos.getX(i) + x, py = pos.getY(i) + y, pz = pos.getZ(i) + z, ay = Math.abs(nor.getY(i)), az = Math.abs(nor.getZ(i)); let u, v; if (ay > 0.5) { u = px; v = pz; } else if (az > 0.5) { u = px; v = py; } else { u = pz; v = py; } uv.setXY(i, u / S, v / S); } return add(geo, m, x, y, z, g); };
  // floor, walls, ceiling
  bx(W + 2 * T, 0.3, D + 2 * T, slabM, 0, -0.153, 0, g, false); const fl = add(new THREE.PlaneGeometry(W, D), tileM, 0, 0, 0, g, false); fl.rotation.x = -Math.PI / 2;
  const scuff = canvasTex(1024, 740, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = rr(i, 1) * w, y = rr(i, 2) * h, r = 20 + rr(i, 3) * 60, gg = c.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, 'rgba(70,50,30,' + (0.05 + rr(i, 4) * 0.1) + ')'); gg.addColorStop(1, 'rgba(70,50,30,0)'); c.fillStyle = gg; c.fillRect(x - r, y - r, r * 2, r * 2); } c.strokeStyle = 'rgba(60,40,30,0.18)'; c.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = rr(i, 8) * w, y = rr(i, 9) * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + rr(i, 10) * 70, y + (rr(i, 11) - 0.5) * 20); c.stroke(); } c.fillStyle = 'rgba(40,30,20,0.18)'; c.fillRect(0, h - 40, w, 40); c.fillRect(0, 0, w, 26); c.fillRect(0, 0, 26, h); c.fillRect(w - 26, 0, 26, h); });
  const sc = add(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({map: scuff, transparent: true, depthWrite: false}), 0, 0.003, 0, g, false); sc.rotation.x = -Math.PI / 2; sc.material.userData.noWet = true;
  const walls = {front: group(0, 0, 0, g), back: group(0, 0, 0, g), ceil: group(0, 0, 0, g)}, side = group(0, 0, 0, g);
  const keep = g; const tgt = (p, f) => { const a = g.children.length; f(); const added = g.children.splice(a); added.forEach((o) => p.add(o)); };
  tgt(walls.back, () => wp(W + 2 * T, H, T, wallM, 0, H / 2, -WZ - T / 2));
  for (const s of [-1, 1]) { const x = s * (WX + T / 2); tgt(side, () => { wp(T, H, 3.45 - 0.6 + 0.0, wallM, x, H / 2, (-3.45 + -0.6) / 2); wp(T, H, 3.45 - 1.0, wallM, x, H / 2, (1.0 + 3.45) / 2); wp(T, 1.0, 1.6, wallM, x, 0.5, 0.2); wp(T, H - 2.2, 1.6, wallM, x, (2.2 + H) / 2, 0.2); }); }
  tgt(walls.front, () => { wp(WX - 0.7 + T, H, T, wallM, (-WX - 0.7) / 2 - T / 2, H / 2, WZ + T / 2); wp(WX - 0.7 + T, H, T, wallM, (WX + 0.7) / 2 + T / 2, H / 2, WZ + T / 2); wp(1.4, H - 2.1, T, wallM, 0, (2.1 + H) / 2, WZ + T / 2); });
  tgt(walls.ceil, () => { wp(W + 2 * T, 0.2, D + 2 * T, ceilM, 0, H + 0.1, 0); for (const z of [-0.95, 2.1]) bx(W, 0.3, 0.24, ceilM, 0, H - 0.15, z, g); });
  // dado band and picture rail (inside faces)
  const dado = (w, x, y, z, ry) => { const d = group(x, 0, z, g); d.rotation.y = ry; bx(w, 0.95, 0.012, dadoM, 0, 0.475, 0.006, d, false); bx(w, 0.05, 0.02, lineM, 0, 0.975, 0.01, d, false); bx(w, 0.03, 0.014, lineM, 0, 0.015, 0.007, d, false); bx(w, 0.012, 0.014, new THREE.MeshStandardMaterial({color: '#e8d8a0', roughness: 0.8}), 0, 0.945, 0.007, d, false); return d; };
  tgt(walls.back, () => dado(W, 0, 0, -WZ, 0)); tgt(side, () => { dado(D, -WX, 0, 0, Math.PI / 2); dado(D, WX, 0, 0, -Math.PI / 2); }); tgt(walls.front, () => { dado(WX - 0.7, -(WX + 0.7) / 2, 0, WZ, Math.PI); dado(WX - 0.7, (WX + 0.7) / 2, 0, WZ, Math.PI); });
  // stains on walls and ceiling
  const stain = (w, h, x, y, z, ry, a = 0.5, rot = 0) => { const m = new THREE.MeshBasicMaterial({map: canvasTex(128, 128, (c) => { const gg = c.createRadialGradient(64, 40, 4, 64, 64, 60); gg.addColorStop(0, 'rgba(110,80,40,' + a + ')'); gg.addColorStop(0.6, 'rgba(120,90,50,' + a * 0.4 + ')'); gg.addColorStop(1, 'rgba(120,90,50,0)'); c.fillStyle = gg; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false}); m.userData.noWet = true; const p = add(new THREE.PlaneGeometry(w, h), m, x, y, z, g, false); p.rotation.y = ry; return p; };
  tgt(walls.back, () => { stain(1.2, 0.9, -3.4, 2.6, -WZ + 0.004, 0, 0.45); stain(0.8, 0.5, 1.6, 2.85, -WZ + 0.004, 0, 0.3); });
  tgt(side, () => { stain(1.4, 1.0, -WX + 0.004, 2.65, 2.5, Math.PI / 2, 0.4); stain(0.9, 0.7, WX - 0.004, 2.7, -1.9, -Math.PI / 2, 0.38); });
  // door
  const door = group(0, 0, WZ + T / 2, g), dm = rep(P('#6a3e22', 'brownpaint', 0.45), 1, 2), frm = rep(P('#5a3018', 'brownpaint', 0.5), 1), brass = P('#c8962e', 'brass', 0.3, 0.7);
  for (const s of [-1, 1]) bx(0.09, 2.14, 0.24, frm, s * 0.745, 1.07, 0, door); bx(1.58, 0.09, 0.24, frm, 0, 2.145, 0, door); bx(1.5, 0.04, 0.3, rep(P('#9a9890', 'concrete', 0.9), 1), 0, 0.02, 0.02, door, false);
  const leaves = []; for (const s of [-1, 1]) { const hg = group(s * 0.7, 0, -0.03, door), lf = group(-s * 0.34, 0, 0, hg); bx(0.68, 2.08, 0.045, dm, 0, 1.06, 0, lf); for (const f of [-1, 1]) { bx(0.5, 0.78, 0.014, frm, 0, 1.55, f * 0.025, lf, false); bx(0.5, 0.62, 0.014, frm, 0, 0.62, f * 0.025, lf, false); bx(0.44, 0.72, 0.01, dm, 0, 1.55, f * 0.03, lf, false); bx(0.44, 0.56, 0.01, dm, 0, 0.62, f * 0.03, lf, false); }
    bx(0.62, 0.18, 0.012, P('#a8a090', 'steel', 0.4, 0.5), 0, 0.12, 0.027, lf, false); const hd = cyl(0.012, 0.012, 0.16, brass, -s * 0.28 * -1 + (s > 0 ? -0.56 : 0.0) * 0, 1.0, 0.04, lf, 8); hd.position.x = s * -0.0 + (s < 0 ? 0.28 : -0.28); bx(0.04, 0.2, 0.01, brass, hd.position.x, 1.0, 0.03, lf, false); for (const y of [0.3, 1.0, 1.8]) cyl(0.015, 0.015, 0.1, brass, s * 0.0 + (s < 0 ? -0.34 : 0.34) * 1.0, y, 0.0, lf, 8).visible = false; hg.userData.s = s; leaves.push(hg); }
  g.userData.setOpen = (u) => { leaves[0].rotation.y = -u * 1.5; leaves[1].rotation.y = u * 1.5; }; g.userData.setOpen(open);
  // windows
  const wins = [], winMats = [];
  for (const s of [-1, 1]) { const w = group(s * WX, 1.0, 0.2, g); w.rotation.y = -s * Math.PI / 2; const fr = rep(P('#ece8dc', 'plasticwhite', 0.4), 1), iron = rep(P('#25252c', 'blackpaint', 0.45), 1), stone = rep(P('#b3a48c', 'stone', 0.7), 2, 1), cw = 1.6, ch = 1.2;
    for (const k of [-1, 1]) bx(0.06, ch, 0.08, fr, k * (cw / 2 - 0.03), ch / 2, -0.1, w); for (const k of [0, 1]) bx(cw, 0.06, 0.08, fr, 0, k * (ch - 0.06) + 0.03, -0.1, w); bx(0.05, ch - 0.1, 0.07, fr, 0, ch / 2, -0.1, w);
    const gm = glass(0.32, '#bcd0e0'); for (const k of [-1, 1]) { const pn = group(k * cw / 4, ch / 2, -0.11 + k * 0.02, w); add(new THREE.PlaneGeometry(cw / 2 - 0.05, ch - 0.1), gm, 0, 0, 0, pn, false); bx(cw / 2 - 0.04, 0.03, 0.025, fr, 0, ch / 2 - 0.06, 0, pn, false); bx(cw / 2 - 0.04, 0.03, 0.025, fr, 0, -ch / 2 + 0.06, 0, pn, false); }
    for (let i = 0; i <= 14; i++) cyl(0.007, 0.007, ch + 0.06, iron, -cw / 2 + 0.02 + i * (cw - 0.04) / 14, ch / 2, -0.2, w, 6); for (const y of [0.02, ch / 2, ch - 0.02]) bx(cw + 0.06, 0.025, 0.02, iron, 0, y + 0.0, -0.2, w, false); bx(0.03, ch + 0.08, 0.03, iron, -cw / 2 - 0.02, ch / 2, -0.2, w, false); bx(0.03, ch + 0.08, 0.03, iron, cw / 2 + 0.02, ch / 2, -0.2, w, false);
    bx(cw + 0.14, 0.04, 0.16, stone, 0, -0.02, -0.04, w); bx(cw + 0.1, 0.03, 0.05, stone, 0, ch + 0.015, 0.0, w, false);
    const sm = new THREE.MeshBasicMaterial({map: sky(time), side: THREE.DoubleSide}); sm.userData.noWet = true; winMats.push(sm); add(new THREE.PlaneGeometry(3.2, 2.6), sm, 0, ch / 2 + 0.2, -0.9, w, false);
    // curtains with pleats, rod
    const cu = rep(P('#efe4c8', 'cloth_white', 0.95), 1); cu.side = THREE.DoubleSide; tube(V(-cw / 2 - 0.2, ch + 0.28, 0.1), V(cw / 2 + 0.2, ch + 0.28, 0.1), 0.012, 0.012, iron, w, 6); for (const k of [-1, 1]) cyl(0.025, 0.02, 0.05, iron, k * (cw / 2 + 0.22), ch + 0.28, 0.1, w, 8).rotation.z = Math.PI / 2;
    for (const k of [-1, 1]) { const cg = new THREE.PlaneGeometry(0.62, 1.55, 40, 6), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i); cp.setZ(i, 0.035 * Math.sin(x / 0.62 * TAU * 4 + 0.3) * (0.5 + 0.5 * (0.5 - y / 1.55)) + 0.0); cp.setX(i, x * (1 - 0.0) + (y < 0 ? 0 : 0) + k * 0.0); } cg.computeVertexNormals(); const cur = add(cg, cu, k * (cw / 2 - 0.12), ch + 0.2 - 0.775, 0.1, w, false); cur.rotation.z = k * 0.0; add(new THREE.CylinderGeometry(0.012, 0.012, 0.0001), cu, 0, 0, 0, w, false).visible = false; }
    wins.push(w); }
  g.userData.setNight = (u) => { for (const m of winMats) { m.map = sky(u); m.needsUpdate = true; } }; g.userData.setNight(time);
  // lights and fans
  const lamps = []; const tl = [];
  for (const [x, z] of [[0, -2.3], [-1.5, 0.2], [1.5, 0.2]]) { const t = tubeLight({kind: 'tube', length: 1.2, base: 5, phase: x + z}); t.position.set(x, H, z); g.add(t); lamps.push(t.userData.lamp); tl.push(t); }
  const fans = []; for (const [x, z, sp] of [[-3.0, 0.4, fanSpeed], [3.0, 0.4, fanSpeed]]) { const f = ceilingFan({speed: sp, drop: 0.35, colour: 'cream'}); f.position.set(x, H, z); g.add(f); fans.push(f); }
  g.userData.setOn = (v) => { for (const l of lamps) { l.light.intensity = v ? l.base : 0; l.bulb.emissiveIntensity = v ? 2.6 : 0.08; l.glow.material.opacity = v ? 0.3 : 0; } g.userData.on = !!v; }; g.userData.setOn(true);
  g.userData.lamps = lamps; g.userData.lamp = lamps[0]; g.userData.fans = fans;
  // banner and wall things
  const bn = banner({w: 7.0, h: 0.9, seed}); bn.position.set(0, 2.35, -WZ); g.add(bn);
  const frame = (w, h, x, y, z, ry, who, garland) => { const f = group(x, y, z, g); f.rotation.y = ry; const wd = rep(P('#4a2a14', 'brownpaint', 0.4), 1); for (const s of [-1, 1]) { bx(0.04, h, 0.04, wd, s * (w / 2 - 0.02), 0, 0.02, f); bx(w, 0.04, 0.04, wd, 0, s * (h / 2 - 0.02), 0.02, f); } add(new THREE.PlaneGeometry(w - 0.08, h - 0.08), new THREE.MeshStandardMaterial({map: canvasTex(160, 200, (c, cw, ch) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, cw, ch); c.fillStyle = who ? '#8a6a52' : '#cfc3a0'; if (who) { c.beginPath(); c.arc(80, 78, 30, 0, TAU); c.fill(); c.fillStyle = '#f2efe4'; c.fillRect(40, 108, 80, 90); c.fillStyle = '#2a2a30'; c.fillRect(50, 48, 60, 14); } else { c.fillStyle = '#2a3a6a'; c.font = 'bold 20px serif'; c.textAlign = 'center'; c.fillText('CERTIFICATE', 80, 60); c.fillStyle = 'rgba(40,40,60,0.5)'; for (let i = 0; i < 7; i++) c.fillRect(25, 80 + i * 14, 110, 3); c.fillStyle = '#c42020'; c.beginPath(); c.arc(120, 175, 14, 0, TAU); c.fill(); } }), roughness: 0.4}), 0, 0, 0.042, f, false);
    if (garland) { const gm = P('#e8902a', 'cloth_orange', 0.9); for (let i = 0; i < 14; i++) { const a = i / 13, xx = (a - 0.5) * (w - 0.04); add(new THREE.SphereGeometry(0.022, 8, 6), i % 3 ? gm : P('#d01a2c', 'petalred', 0.8), xx, h / 2 - 0.04 - Math.sin(a * Math.PI) * 0.11, 0.06, f, false); } } return f; };
  frame(0.5, 0.65, 4.0, 1.95, -WZ + 0.0, 0, 1, 1); frame(0.45, 0.35, -4.05, 2.1, -WZ, 0, 0, 0);
  const clk = wallClock({rim: 'black', hour: 7, minute: 2, size: 1.0}); clk.position.set(0, 2.5, WZ); clk.rotation.y = Math.PI; g.add(clk);
  const sw = wallFixture({kind: 'switch'}); sw.position.set(1.25, 1.35, WZ); sw.rotation.y = Math.PI; g.add(sw); const ex = wallFixture({kind: 'extinguisher'}); ex.position.set(-1.3, 1.25, WZ); ex.rotation.y = Math.PI; g.add(ex);
  const nb = wallFixture({kind: 'notice'}); nb.position.set(-WX, 1.5, 2.3); nb.rotation.y = Math.PI / 2; nb.scale.setScalar(1.3); g.add(nb);
  // carpet under the chairs
  const carpet = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#8a1e26'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = ['#c8962e', '#2a3a6a', '#e8dcc0'][i % 3]; c.fillRect(0, 12 + i * 6, w, i % 2 ? 2 : 4); c.fillRect(0, h - 28 - i * 6, w, i % 2 ? 2 : 4); } for (let x = 0; x < w; x += 32) { c.fillStyle = '#d8b050'; c.beginPath(); c.moveTo(x, h / 2); c.lineTo(x + 16, h / 2 - 22); c.lineTo(x + 32, h / 2); c.lineTo(x + 16, h / 2 + 22); c.closePath(); c.fill(); c.fillStyle = '#2a3a6a'; c.beginPath(); c.moveTo(x + 6, h / 2); c.lineTo(x + 16, h / 2 - 11); c.lineTo(x + 26, h / 2); c.lineTo(x + 16, h / 2 + 11); c.closePath(); c.fill(); } for (let i = 0; i < 2000; i++) { c.fillStyle = 'rgba(0,0,0,' + rr(i, 1) * 0.12 + ')'; c.fillRect(rr(i, 2) * w, rr(i, 3) * h, 3, 1); } });
  const cp = add(new THREE.PlaneGeometry(7.9, 3.5), new THREE.MeshStandardMaterial({map: carpet, roughness: 1}), 0, 0.008, 0.85, g, false); cp.rotation.x = -Math.PI / 2;
  // table, president's chair, board, side table with tea
  const tb = meetingTable({}); tb.position.set(0, 0, -1.6); g.add(tb); g.userData.table = tb; g.userData.bell = tb.userData.bell;
  const pc = plasticChair({colour: 'white', arms: 1}); pc.position.set(0, 0, -2.45); g.add(pc); const tw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.5), rep(P('#e8e0cc', 'cloth_white', 0.95), 1)); tw.position.set(0, 0.74, -0.325); tw.rotation.x = -0.25; pc.add(tw);
  const bd = board({kind: 'suspects', w: 1.6, h: 1.2}); bd.position.set(3.2, 0, -1.6); g.add(bd); g.userData.board = bd;
  const st = group(-3.5, 0, -1.6, g), dw = rep(P('#6a3e22', 'brownpaint', 0.45), 2), tp = rep(P('#9a6a3c', 'wood', 0.5), 2); bx(0.95, 0.04, 0.6, tp, 0, 0.72, 0, st); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(0.05, 0.7, 0.05, dw, sx * 0.42, 0.35, sz * 0.25, st); bx(0.85, 0.025, 0.5, tp, 0, 0.2, 0, st); bx(0.9, 0.06, 0.02, dw, 0, 0.67, 0.28, st, false);
  const ts = teaSet({kind: 'tray'}); ts.position.set(-0.2, 0.74, 0.0); st.add(ts); const fk = teaSet({kind: 'flask'}); fk.position.set(0.3, 0.74, -0.12); st.add(fk); const pl = teaSet({kind: 'plate'}); pl.position.set(0.28, 0.74, 0.17); pl.scale.setScalar(0.9); st.add(pl); g.userData.tea = [ts, fk, pl];
  const tray2 = teaSet({kind: 'glasses'}); tray2.position.set(0.05, 0.74, 0.2); st.add(tray2);
  // chairs: 3 rows facing the table
  for (const [z, sd] of [[-0.22, 1], [0.7, 2], [1.62, 3]]) { const r = chairRow({n: 12, pitch: 0.58, seed: sd}); r.position.set(0, 0, z); r.rotation.y = Math.PI; g.add(r); }
  // near the door: shoes, water
  const sp = shoePile({n: 11, seed: 3}); sp.position.set(-3.5, 0, 2.62); sp.rotation.y = 0.05; g.add(sp);
  const wd = waterCan({kind: 'dispenser'}); wd.position.set(4.15, 0, 2.85); g.add(wd); const wj = waterCan({kind: 'jar', count: 2}); wj.position.set(3.45, 0, 2.95); g.add(wj);
  // furniture and plants for fullness
  const al = group(-WX + 0.27, 0, -2.6, g); al.rotation.y = Math.PI / 2; const grey = rep(P('#7e8b88', 'steel', 0.4, 0.4), 1), stl = rep(P('#8c9298', 'steel', 0.35, 0.6), 1); bx(1.0, 1.9, 0.5, grey, 0, 0.95, 0, al); for (const s of [-1, 1]) { bx(0.48, 1.8, 0.014, grey, s * 0.245, 0.95, 0.255, al); for (let i = 0; i < 6; i++) bx(0.36, 0.012, 0.004, stl, s * 0.245, 1.5 + i * 0.05, 0.263, al, false); bx(0.02, 0.14, 0.02, stl, s * 0.04, 1.0, 0.27, al, false); } bx(0.2, 0.06, 0.004, new THREE.MeshStandardMaterial({map: label('RECORDS', 128, 32, '#f4f1e6', '#16161a', 'bold 20px sans-serif'), roughness: 0.6}), -0.245, 1.7, 0.264, al, false); bx(0.2, 0.06, 0.006, P('#f2efe6', 'paper', 0.8), 0.245, 1.7, 0.264, al, false);
  const pa = potPlant({kind: 'croton', pot: 'clay'}); pa.position.set(4.15, 0, -2.85); g.add(pa); const pb = potPlant({kind: 'palm', pot: 'ceramic'}); pb.position.set(-4.12, 0, 1.9); g.add(pb);
  const bin = group(4.2, 0, 1.75, g); cyl(0.17, 0.14, 0.4, rep(P('#3a8a5a', 'greenpaint', 0.6), 1), 0, 0.2, 0, bin, 14); cyl(0.175, 0.175, 0.02, P('#2a6a44', 'greenpaint', 0.6), 0, 0.4, 0, bin, 14); for (let i = 0; i < 3; i++) bx(0.1, 0.07, 0.08, P('#f1e8d2', 'paper', 0.8), (i - 1) * 0.04, 0.43 + i * 0.01, 0, bin, false);
  // cut-away for sheets
  g.userData.setCut = (m) => { walls.front.visible = !(m === 1 || m === 2); walls.ceil.visible = !(m === 2 || m === 4); walls.back.visible = m !== 3; bn.visible = m !== 3; door.visible = !(m === 1 || m === 2); clk.visible = sw.visible = ex.visible = walls.front.visible; };
  g.userData.setT = () => {};
  g.userData.update = (t, world) => { for (const f of fans) f.userData.update(t, world); bn.userData.update(t); tb.userData.bell?.userData.update?.(t); for (const c of g.userData.tea) c.userData.update?.(t); wd.userData.update?.(t); bd.userData.update?.(t, world); pa.userData.update?.(t, world); pb.userData.update?.(t, world); };
  g.userData.size = {w: W, d: D, h: H}; g.userData.top = H; return g;
}
