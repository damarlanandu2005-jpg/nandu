// Retired uncle's room (flat 405), whole set: 4.5 x 4 x 3. uncleRoom({cut:'f', night:0, tv:0}). Origin: floor centre, +z toward the door wall (front). Back wall (-z) has the TV cabinet and newspaper stand; the front wall (+z) has the garlanded photo, shelf with diya and the wall clock.
// cut = walls to hide (b back, f front, l left, r right, c ceiling), default 'f'; use cut='b' to look at the photo wall from behind. userData.setNight(u), setCut(s), update(t, world), setClock(h, m), tv (the oldTV: tv.userData.setOn).
import {THREE, P, add, group, canvasTex, rr, bx, cyl, tube, rbx, rep, V, TAU, nm, nl, applyNight, shell, door, windowIn, ceilLight, switchBoard, WL, lump, sneaker, glowSprite} from './_roomkit.js';
import oldTV from './oldTV.js';
import cot from './cot.js';
import newspaperStand from './newspaperStand.js';
import furniture from './furniture.js';
import poster from './poster.js';
import ceilingFan from './ceilingFan.js';
import handProp from '../props/handProp.js';
import wallClock from '../props/wallClock.js';
const garland = (len, sag, parent, x, y, z, seedc = 0) => { const cv = new THREE.CatmullRomCurve3([V(-len / 2, 0, 0), V(-len / 4, -sag * 0.75, 0.005), V(0, -sag, 0.01), V(len / 4, -sag * 0.75, 0.005), V(len / 2, 0, 0)]); const pts = cv.getPoints(70), cols = ['#f08a1c', '#f6b81c', '#e8641c', '#f6d040'], g = group(x, y, z, parent); const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshStandardMaterial({color: '#fff', roughness: 0.8}), pts.length), m4 = new THREE.Matrix4(), c = new THREE.Color(); pts.forEach((p, i) => { m4.makeTranslation(p.x, p.y + (i % 2) * 0.008, p.z + (i % 2) * 0.01); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(cols[(i + seedc) % 4])); }); g.add(im); return g; };
export default function uncleRoom({cut = 'f', night = 0, tv = 0, seed = 5, hour = 5, minute = 10} = {}) {
  const W = 4.5, D = 4, H = 3, DX = 1.13, WZ = -0.3;
  const g = shell({W, D, H, wallPal: 'creampaint', floorPal: 'terrazzo', seed, switches: {f: [[-0.2, 1.3]]}, cracks: {r: [0.8, 2.8]},
    holes: {f: [{x: WL.f(DX, 0), y: 0, w: 1, h: 2.1}], l: [{x: WL.l(0, WZ), y: 0.95, w: 1.0, h: 1.1}]}});
  const wl = g.userData.walls, upd = [];
  const dr = door({open: 0.4, colour: '#8a5a34', pal: 'wood', seed, grillDoor: 1}); dr.position.set(WL.f(DX, 0), 0, 0); wl.f.add(dr);
  const win = windowIn({w: 1.0, h: 1.1, sill: 0.95, curtainCol: 'green', drawn: 0.65, seed}); win.position.set(WL.l(0, WZ), 0, 0); wl.l.add(win);
  // front wall: framed old photo with a garland, shelf with diya + agarbatti, clock
  const phx = 0.5, phy = 1.75, fr = group(phx, phy, 0.0, wl.f);
  rbx(0.5, 0.64, 0.03, rep(P('#c8962e', 'gold', 0.35, 0.6), 1), 0, 0, 0.016, fr, 0.01); rbx(0.4, 0.54, 0.02, rep(P('#3a2010', 'brownpaint', 0.5), 1), 0, 0, 0.03, fr, 0.006);
  const pic = new THREE.MeshStandardMaterial({map: canvasTex(200, 270, (c, w, h) => { c.fillStyle = '#d8ccb0'; c.fillRect(0, 0, w, h); const gr = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 170); gr.addColorStop(0, '#e8dcc0'); gr.addColorStop(1, '#a89878'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2018'; c.lineWidth = 5; c.fillStyle = '#e0a888'; for (const [x, hair, sc] of [[66, '#e8e8e8', 1], [138, '#2a2018', 1]]) { c.beginPath(); c.ellipse(x, 100, 28, 34, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = hair; c.beginPath(); c.ellipse(x, 78, 28, 16, 0, Math.PI, TAU); c.fill(); c.fillStyle = x < 100 ? '#f2f2f0' : '#a82a3a'; c.beginPath(); c.moveTo(x - 40, 210); c.quadraticCurveTo(x, 120, x + 40, 210); c.lineTo(x + 40, 270); c.lineTo(x - 40, 270); c.fill(); c.stroke(); c.fillStyle = '#e0a888'; } c.fillStyle = '#1c1218'; for (const x of [58, 74, 130, 146]) { c.beginPath(); c.arc(x, 98, 3, 0, TAU); c.fill(); } c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, 0, w, 60); c.fillStyle = 'rgba(120,90,50,.18)'; c.beginPath(); c.ellipse(150, 230, 40, 20, 0.4, 0, TAU); c.fill(); }), roughness: 0.5});
  add(new THREE.PlaneGeometry(0.36, 0.5), pic, 0, 0, 0.0415, fr, false); garland(0.62, 0.22, fr, 0, 0.35, 0.05, 0); const tikka = add(new THREE.CircleGeometry(0.01, 8), P('#d01a2c', 'petalred', 0.7), 0, 0.12, 0.043, fr, false);
  // shelf below with diya and incense
  rbx(0.46, 0.025, 0.14, rep(P('#6a3e22', 'brownpaint', 0.5), 1), phx, 1.25, 0.07, wl.f, 0.008); for (const s of [-1, 1]) bx(0.02, 0.07, 0.1, rep(P('#6a3e22', 'brownpaint', 0.5), 1), phx + s * 0.18, 1.2, 0.05, wl.f, false);
  const dy = handProp({kind: 'diya'}); dy.position.set(phx - 0.1, 1.2625, 0.07); wl.f.add(dy); upd.push(dy); const ag = cyl(0.025, 0.025, 0.03, rep(P('#c8962e', 'brass', 0.3, 0.8), 1), phx + 0.1, 1.28, 0.07, wl.f, 12); for (let i = 0; i < 3; i++) tube(V(phx + 0.1, 1.295, 0.07), V(phx + 0.1 + (i - 1) * 0.02, 1.37, 0.07 + (i - 1) * 0.01), 0.0015, 0.0015, P('#6a3e22', 'wood', 0.8), wl.f, 3);
  const clk = wallClock({rim: 'wood', hour, minute, second: 0, run: false, size: 1.1}); clk.position.set(-0.4, 2.0, 0.0); wl.f.add(clk); g.userData.clock = clk;
  // calendar and a hanging towel on the right wall; wall switchboard
  const cal = poster({kind: 'map', w: 0.28, h: 0.4, seed: 4}); cal.position.set(WL.r(0, -0.5), 1.6, 0.004); wl.r.add(cal);
  const sb = switchBoard(2); sb.position.set(-0.2, 1.3, 0); wl.f.add(sb);
  const tw = group(WL.r(0, 0.95), 1.55, 0, wl.r); tube(V(0, 0.1, 0.0), V(0, 0.1, 0.1), 0.008, 0.008, rep(P('#c8962e', 'brass', 0.3, 0.8), 1), tw, 6); const tm = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.55, 6, 8), (() => { const m = new THREE.MeshStandardMaterial({color: '#fff', roughness: 1, side: THREE.DoubleSide}); m.userData.pal = 'cloth_white'; return m; })()); tm.position.set(0, -0.14, 0.11); tw.add(tm);
  // ceiling: warm bulb, fan
  const bl = ceilLight('bulb', {col: '#ffd890', nightI: 12}); bl.position.set(-0.1, H, 0); g.add(bl);
  const fan = ceilingFan({speed: 0.7, colour: 'brown'}); fan.position.set(0.7, H, -0.6); g.add(fan); upd.push(fan);
  // furniture
  const ec = furniture({kind: 'easyChair', seed}); ec.position.set(-1.35, 0, -0.95); ec.rotation.y = 1.7; g.add(ec);
  const ns = newspaperStand({papers: 4}); ns.position.set(-0.55, 0, -1.75); g.add(ns);
  const tvs = oldTV({on: tv, cabinet: 1}); tvs.position.set(1.35, 0, -1.72); g.add(tvs); upd.push(tvs);
  const ct = cot({sheet: 'check'}); ct.position.set(1.6, 0, 0.35); g.add(ct);
  const st = furniture({kind: 'sidetable'}); st.position.set(-1.9, 0, 1.0); g.add(st);
  const rd = handProp({kind: 'radio'}); rd.position.set(-1.9, 0.54, 1.0); rd.rotation.y = Math.PI / 2 - 0.3; rd.scale.setScalar(1.1); g.add(rd); upd.push(rd);
  const sp = handProp({kind: 'specsCase'}); sp.position.set(-1.78, 0.54, 1.25); sp.rotation.y = 0.5; g.add(sp);
  const tmb = handProp({kind: 'tumbler'}); tmb.position.set(-1.85, 0.54, 0.72); g.add(tmb);
  const nsp = handProp({kind: 'newspaper'}); nsp.position.set(-0.85, 0.5, -0.9); nsp.scale.setScalar(0.95); // folded paper on the chair arm side: lies on the floor by the chair
  nsp.position.y = 0.012; nsp.position.set(-0.55, 0.012, -0.55); g.add(nsp);
  const sd = sneaker('#c8a060'); sd.scale.set(1, 1, 1.1); sd.position.set(0.55, 0, 1.55); sd.rotation.y = 0.3; g.add(sd); const sd2 = sneaker('#c8a060'); sd2.position.set(0.7, 0, 1.45); sd2.rotation.y = 0.15; g.add(sd2);
  // tea glass on the stand, brass lota near the cot
  const tg = handProp({kind: 'teaGlass'}); tg.position.set(-0.4, 0.725, -1.75); g.add(tg); const lota = cyl(0.07, 0.09, 0.14, rep(P('#c8962e', 'brass', 0.25, 0.85), 1), 0.95, 0.07, 0.95, g, 16);
  g.userData.parts = {tv: tvs, cot: ct, chair: ec, clock: clk, door: dr, window: win};
  g.userData.setClock = (h, m) => clk.userData.setTime(h, m, 0);
  g.userData.setNight = (u) => applyNight(g, u); g.userData.update = (t, world) => upd.forEach((o) => o.userData.update?.(t, world));
  g.userData.setCut(cut); g.userData.setNight(night); return g;
}
