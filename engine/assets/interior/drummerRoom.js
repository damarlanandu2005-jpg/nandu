// Drummer's room (flat 403), whole set: 4.5 x 4 x 3. drummerRoom({cut:'f', night:0}). Origin: floor centre, +z toward the door wall (front), back wall is -z (head of the bed, posters, LED strip).
// cut = letters of walls to hide (b back, f front, l left, r right, c ceiling) with everything mounted on them; default 'f' (camera in front). userData.setNight(u), setCut(s), update(t, world), parts: kit, bed, speaker, strip, laptop.
import {THREE, P, glow, add, group, canvasTex, rr, bx, cyl, tube, rbx, rep, V, TAU, nm, nl, applyNight, shell, door, windowIn, ceilLight, switchBoard, WL, lump, sneaker, glowSprite} from './_roomkit.js';
import drumKit from './drumKit.js';
import bed from './bed.js';
import guitar from './guitar.js';
import speaker from './speaker.js';
import ledStrip from './ledStrip.js';
import poster from './poster.js';
import furniture from './furniture.js';
import ceilingFan from './ceilingFan.js';
import handProp from '../props/handProp.js';
export default function drummerRoom({cut = 'f', night = 0, seed = 3} = {}) {
  const W = 4.5, D = 4, H = 3, DX = -0.86, WZ = 0.5;
  const g = shell({W, D, H, wallPal: 'pinkpaint', floorPal: 'vitrified', seed, switches: {l: [[-1.5, 1.25]]}, cracks: {b: [-0.4, 2.7]},
    holes: {f: [{x: WL.f(DX, 0), y: 0, w: 1, h: 2.1}], r: [{x: WL.r(0, WZ), y: 0.95, w: 1.0, h: 1.1}]}});
  const wl = g.userData.walls, upd = [];
  // door on hinges, window with curtain/grill/moon
  const dr = door({open: 0.55, colour: '#7a4a2a', seed}); dr.position.set(WL.f(DX, 0), 0, 0); wl.f.add(dr);
  const win = windowIn({w: 1.0, h: 1.1, sill: 0.95, curtainCol: 'blue', drawn: 0.5, seed}); win.position.set(WL.r(0, WZ), 0, 0); wl.r.add(win);
  // back wall: LED strip near the ceiling, four posters
  const strip = ledStrip({length: 4.4, colour: 'purple'}); strip.position.set(0, 2.76, 0); wl.b.add(strip);
  const P0 = [['band', -1.75, 1.7, 0.5, 0.7, 0.03], ['cartoon', -0.95, 1.55, 0.42, 0.56, -0.05], ['cricket', -0.2, 1.75, 0.5, 0.7, 0.02], ['space', 1.2, 1.95, 0.5, 0.7, -0.03], ['band', 1.85, 1.6, 0.36, 0.5, 0.06]];
  P0.forEach(([k, x, y, w, h, r], i) => { const p = poster({kind: k === 'band' && i === 4 ? 'map' : k, w, h, seed: i}); p.position.set(x, y, 0.004); p.rotation.z = r; wl.b.add(p); });
  // left wall: switchboard by the door, calendar
  const sb = switchBoard(3); sb.position.set(WL.l(0, 1.45), 1.25, 0); wl.l.add(sb);
  // right wall: guitar on a hanger, below-right of the window
  const gt = guitar({colour: 'sunburst', mount: 'wall'}); gt.position.set(WL.r(0, 1.5), 1.38, 0.0); gt.rotation.z = 0.08; wl.r.add(gt);
  // ceiling: tube light and a fan
  const tl = ceilLight('tube', {nightI: 16}); tl.position.set(-0.07, H, 0.0); g.add(tl);
  const fan = ceilingFan({speed: 0.6}); fan.position.set(0.9, H, 0.2); g.add(fan); upd.push(fan);
  // floor: drum kit on its rug, bed, speaker, study table + chair + laptop
  const kit = drumKit({colour: 'red'}); kit.position.set(-0.9, 0.0, -0.85); g.add(kit); upd.push(kit);
  const bd = bed({sheet: 'blue', messy: 1, seed}); bd.position.set(1.3, 0, -0.9); g.add(bd);
  const spk = speaker({kind: 'tower'}); spk.position.set(-1.98, 0, 1.0); spk.rotation.y = Math.PI / 2 - 0.2 + 0.0; g.add(spk); upd.push(spk);
  const spk2 = speaker({kind: 'small', ring: '#2ad0ff'}); spk2.position.set(-1.9, 0, 0.35); spk2.rotation.y = Math.PI / 2; g.add(spk2);
  const tbl = furniture({kind: 'studyTable', w: 1.2, d: 0.6}); tbl.position.set(0.35, 0, 1.62); g.add(tbl);
  const chair = furniture({kind: 'officeChair'}); chair.position.set(0.5, 0, 0.98); chair.rotation.y = Math.PI + 0.5; g.add(chair);
  const lap = handProp({kind: 'laptop', on: 1}); lap.position.set(0.25, 0.74, 1.62); lap.rotation.y = 0.5; g.add(lap);
  const lamp = handProp({kind: 'lamp'}); lamp.position.set(-0.15, 0.74, 1.78); lamp.rotation.y = 0.4; g.add(lamp);
  const mug = handProp({kind: 'mug'}); mug.position.set(0.75, 0.74, 1.5); g.add(mug); const bk = handProp({kind: 'books'}); bk.position.set(0.68, 0.74, 1.78); bk.rotation.y = 0.3; bk.scale.setScalar(0.9); g.add(bk);
  // clutter: clothes pile, sneakers by the door, water bottle, headphones on kit stool, cables
  const cl = new THREE.MeshStandardMaterial({color: '#fff', roughness: 1}); cl.userData.pal = 'cloth_green'; lump(0.25, 0.12, 0.2, cl, 4, -1.45, 0.06, 1.55, g);
  const cl2 = new THREE.MeshStandardMaterial({color: '#fff', roughness: 1}); cl2.userData.pal = 'cloth_orange'; lump(0.18, 0.08, 0.15, cl2, 6, -1.2, 0.09, 1.4, g).rotation.y = 0.5;
  const sn1 = sneaker('#e8e8ee'), sn2 = sneaker('#3a5ab0'); sn1.position.set(-0.2, 0, 1.15); sn1.rotation.y = 0.9; sn2.position.set(-0.05, 0, 1.3); sn2.rotation.y = 2.4; sn2.scale.setScalar(0.96); g.add(sn1, sn2);
  const bot = cyl(0.04, 0.04, 0.2, new THREE.MeshPhysicalMaterial({color: '#bfe0f0', transparent: true, opacity: 0.45, roughness: 0.1}), -1.5, 0.1, -0.1, g, 12); cyl(0.016, 0.02, 0.03, P('#2a60c8', 'plasticblue', 0.4), -1.5, 0.215, -0.1, g, 10);
  // wall decor: a clock and a chart above the table are hidden with the front wall; a framed photo on the left wall
  const fr = rbx(0.3, 0.22, 0.02, rep(P('#3a2010', 'brownpaint', 0.5), 1), WL.l(0, -0.4), 1.7, 0.012, wl.l, 0.006); add(new THREE.PlaneGeometry(0.26, 0.18), new THREE.MeshStandardMaterial({map: canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#8ab0d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a9a48'; c.fillRect(0, 60, w, 36); for (let i = 0; i < 3; i++) { c.fillStyle = ['#e8956a', '#c8302c', '#2a60c8'][i]; c.beginPath(); c.arc(34 + i * 30, 56, 12, 0, TAU); c.fill(); c.fillRect(24 + i * 30, 66, 20, 24); } }), roughness: 0.4}), WL.l(0, -0.4), 1.7, 0.024, wl.l, false);
  // sticks and a drumstick pair on the snare, stray papers: drumsticks
  for (const s of [-1, 1]) { const st = tube(V(-1.4 + s * 0.02, 0.76, -0.55), V(-1.15 + s * 0.04, 0.72, -0.75 + s * 0.04), 0.008, 0.007, P('#d8b27a', 'wood', 0.5), g, 6); }
  g.userData.parts = {kit, bed: bd, speaker: spk, strip, laptop: lap, door: dr, window: win};
  g.userData.setNight = (u) => { applyNight(g, u); lap.userData.setNight?.(u); }; g.userData.update = (t, world) => { upd.forEach((o) => o.userData.update?.(t, world)); strip.userData.update?.(t); win.userData.moon?.position; };
  g.userData.setCut = ((orig) => (s) => orig(s))(g.userData.setCut); g.userData.setCut(cut); g.userData.setNight(night); return g;
}
