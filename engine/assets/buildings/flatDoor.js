// One flat's front door set into a corridor wall bay. Faces +z (corridor side), wall behind. Origin on the floor, centre of the bay.
// flatDoor({number:'4B', name, wall:'cream'|'blue'|'green'|'pink', door:'brown'|'green'|'white'|'blue', open:0..1, grill:0..1 (steel gate, 0 none, 1 closed visible), lit, mat:'jute'|'rubber'|'red', toran, w, h})
// Bay is 2.6 wide, 3.0 high, wall 0.22 thick (z -0.11..0.11). userData.setOpen(u), setGrill(u): 0 open / 1 closed. userData.standZ = where a person stands in front.
import {THREE, P, glow, glass, label, ext, add, group, canvasTex, rr} from '../_kit.js';
import {bx, cyl, tube, rbx, dotT, sprite} from '../../common.js';
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
export default function flatDoor({number = '4B', name = 'RAO', wall = 'cream', door = 'brown', open = 0, grill = 0, lit = 1, mat: matKind = 'jute', toran = true, w = 2.6, h = 3.0, seed = 1, grillOpen = 0, kolam = true} = {}) {
  const g = group(), T = 0.22, OW = 0.98, OH = 2.12, wp = {cream: 'creampaint', blue: 'bluepaint', green: 'greenpaint', pink: 'pinkpaint'}[wall], dp = {brown: 'brownpaint', green: 'greenpaint', white: 'whitepaint', blue: 'bluepaint'}[door];
  const wm = rep(P('#efdfae', wp, 0.92), 3, 3), dado = rep(P('#6a5a4a', 'cement', 0.9), 3, 1), band = rep(P('#7a3a22', 'brownpaint', 0.6), 3, 1);
  const sideW = (w - OW) / 2;
  for (const s of [-1, 1]) { bx(sideW, h, T, wm, s * (OW / 2 + sideW / 2), h / 2, 0, g); bx(sideW + 0.02, 0.32, T + 0.025, dado, s * (OW / 2 + sideW / 2), 0.16, 0.0125, g); bx(sideW + 0.02, 0.05, T + 0.03, band, s * (OW / 2 + sideW / 2), 0.345, 0.015, g, false); }
  bx(OW, h - OH, T, wm, 0, OH + (h - OH) / 2, 0, g);
  bx(w, 0.06, T + 0.03, P('#f2efe6', 'whitepaint', 0.8), 0, h - 0.03, 0.015, g, false);                        // ceiling cornice
  const frame = rep(P('#6a3e22', 'brownpaint', 0.5), 1);
  for (const s of [-1, 1]) bx(0.07, OH + 0.04, T + 0.04, frame, s * (OW / 2 + 0.01), (OH + 0.04) / 2, 0.0, g); bx(OW + 0.16, 0.08, T + 0.04, frame, 0, OH + 0.02, 0.0, g);
  // interior behind the opening (lit room), visible when the door opens
  const room = group(0, 0, -T / 2, g); const warm = new THREE.MeshStandardMaterial({color: '#ffe2b0', emissive: '#ffcf80', emissiveIntensity: 0.9 * lit, roughness: 0.9}); warm.userData.noWet = true;
  bx(2.4, 0.02, 2.4, rep(P('#d9cfb8', 'tiles', 0.5), 3), 0, 0.01, -1.2, room, false); bx(2.4, 3, 0.04, warm, 0, 1.5, -2.4, room, false); bx(0.04, 3, 2.4, rep(P('#efdfae', 'creampaint', 0.9), 2), -1.2, 1.5, -1.2, room, false); bx(0.04, 3, 2.4, rep(P('#efdfae', 'creampaint', 0.9), 2), 1.2, 1.5, -1.2, room, false); bx(2.4, 0.04, 2.4, rep(P('#f0ede4', 'whitepaint', 0.9), 2), 0, 3, -1.2, room, false);
  bx(0.7, 0.45, 0.45, rep(P('#8a6aa8', 'cloth', 0.9), 1), -0.5, 0.25, -1.9, room); bx(0.7, 0.5, 0.12, rep(P('#8a6aa8', 'cloth', 0.9), 1), -0.5, 0.52, -2.1, room);       // a sofa in the lit room
  const pl = new THREE.PointLight('#ffd9a0', 0, 7, 2); pl.position.set(0, 1.9, -0.6); pl.visible = false; room.add(pl);
  // door leaf on a hinge at the left edge
  const hinge = group(-OW / 2 + 0.03, 0, 0, g), leaf = group(OW / 2 - 0.03, 0, 0, hinge), dm = rep(P('#6a3e22', dp, 0.42), 1);
  bx(OW - 0.06, OH - 0.04, 0.05, dm, 0, (OH - 0.04) / 2 + 0.02, 0, leaf);
  for (const cx of [-0.19, 0.19]) for (const [cy, ch] of [[1.74, 0.5], [1.15, 0.5], [0.52, 0.76]]) { bx(0.3, ch, 0.014, P('#5a3018', dp, 0.5), cx, cy, 0.03, leaf, false); bx(0.3 - 0.06, ch - 0.06, 0.006, dm, cx, cy, 0.038, leaf, false); }
  const brass = P('#c8962e', 'brass', 0.3, 0.8);
  bx(0.05, 0.22, 0.012, brass, 0.38, 1.0, 0.04, leaf, false); cyl(0.012, 0.012, 0.08, brass, 0.38, 1.04, 0.07, leaf, 10).rotation.x = Math.PI / 2; const lever = bx(0.12, 0.02, 0.02, brass, 0.33, 1.04, 0.1, leaf, false); cyl(0.02, 0.02, 0.012, brass, 0.38, 0.93, 0.045, leaf, 12).rotation.x = Math.PI / 2;
  cyl(0.012, 0.012, 0.02, brass, 0.0, 1.55, 0.045, leaf, 12).rotation.x = Math.PI / 2; add(new THREE.SphereGeometry(0.007, 8, 6), glass(0.7, '#9ab4d0'), 0, 1.55, 0.056, leaf, false);   // peephole
  hinge.userData = {}; const setOpen = (u) => { hinge.rotation.y = u * 1.55; const o = u > 0.02; room.children.forEach(() => 0); pl.visible = u > 0.02; pl.intensity = lit * u * 12; spill.visible = u > 0.02; spill.material.opacity = 0.55 * lit * Math.min(1, u * 2); };
  // light spill on the corridor floor when open
  const spillT = canvasTex(128, 256, (c, ww, hh) => { const gr = c.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(255,214,150,0.95)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = gr; c.fillRect(0, 0, ww, hh); const gx = c.createLinearGradient(0, 0, ww, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.25, 'rgba(0,0,0,0)'); gx.addColorStop(0.75, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = gx; c.fillRect(0, 0, ww, hh); });
  const spill = add(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({map: spillT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false}), 0, 0.012, 1.0, g, false); spill.rotation.x = -Math.PI / 2; spill.visible = false;
  // name plate, number plate, bell, toran
  const plate = (txt, W, H, bg, fg, font) => new THREE.MeshStandardMaterial({map: label(txt, 256, Math.round(256 * H / W), bg, fg, font, (c, ww, hh) => { c.strokeStyle = fg; c.lineWidth = 5; c.strokeRect(6, 6, ww - 12, hh - 12); }), roughness: 0.5, metalness: 0.1});
  rbx(0.34, 0.14, 0.02, P('#7a4a2a', 'wood', 0.5), 0.78, 1.62, T / 2 + 0.01, g, 0.01); add(new THREE.PlaneGeometry(0.3, 0.1), plate(name, 0.3, 0.1, '#f1e8d2', '#2a1a10', 'bold 70px serif'), 0.78, 1.62, T / 2 + 0.022, g, false);
  rbx(0.26, 0.12, 0.02, P('#2c62b4', 'bluepaint', 0.4), 0, OH + 0.22, T / 2 + 0.01, g, 0.01); add(new THREE.PlaneGeometry(0.22, 0.08), plate(number, 0.22, 0.08, '#2c62b4', '#ffffff', 'bold 80px sans-serif'), 0, OH + 0.22, T / 2 + 0.022, g, false);
  rbx(0.09, 0.14, 0.03, P('#efe8d8', 'plasticwhite', 0.4), -0.78, 1.28, T / 2 + 0.015, g, 0.01); cyl(0.018, 0.018, 0.012, P('#c8302c', 'plasticred', 0.3), -0.78, 1.28, T / 2 + 0.036, g, 14).rotation.x = Math.PI / 2;
  rbx(0.09, 0.13, 0.03, P('#efe8d8', 'plasticwhite', 0.4), -0.78, 1.5, T / 2 + 0.015, g, 0.01).scale.set(1, 0.7, 1);
  if (toran) { const sg = P('#4e8a24', 'leaves', 0.6); sg.side = THREE.DoubleSide; const cv = new THREE.CatmullRomCurve3([V(-OW / 2 - 0.03, OH + 0.0, T / 2 + 0.04), V(0, OH - 0.07, T / 2 + 0.06), V(OW / 2 + 0.03, OH + 0.0, T / 2 + 0.04)]); add(new THREE.TubeGeometry(cv, 14, 0.004, 4), P('#c8a85a', 'jute', 0.7), 0, 0, 0, g, false);
    const lf = new THREE.Shape(); lf.moveTo(0, 0); lf.bezierCurveTo(0.03, -0.04, 0.025, -0.1, 0, -0.14); lf.bezierCurveTo(-0.025, -0.1, -0.03, -0.04, 0, 0);
    for (let i = 0; i < 13; i++) { const p = cv.getPoint((i + 0.5) / 13), geo = new THREE.ShapeGeometry(lf, 6), l = new THREE.Mesh(geo, i % 4 === 2 ? P('#f08a1c', 'ochre', 0.7) : sg); l.material.side = THREE.DoubleSide; l.castShadow = true; l.position.copy(p); l.rotation.z = (rr(i, 3) - 0.5) * 0.4; g.add(l); } }
  // small framed god picture, bulb holder above the door
  const pic = canvasTex(64, 80, (c, w, h) => { c.fillStyle = '#f2d890'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8302c'; c.font = 'bold 54px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OM', w / 2, h / 2 + 2); c.strokeStyle = '#c8962e'; c.lineWidth = 3; c.strokeRect(3, 3, w - 6, h - 6); }); rbx(0.17, 0.21, 0.022, P('#c8962e', 'brass', 0.4, 0.5), -0.78, 1.8, T / 2 + 0.011, g, 0.008); add(new THREE.PlaneGeometry(0.14, 0.18), new THREE.MeshStandardMaterial({map: pic, roughness: 0.6}), -0.78, 1.8, T / 2 + 0.024, g, false);
  { const vg = bx(0.34, 0.08, 0.02, P('#25252c', 'blackpaint', 0.5), 0.78, OH + 0.3, T / 2 + 0.01, g, false); for (let i = 0; i < 6; i++) bx(0.03, 0.012, 0.012, P('#e6e4da', 'plasticwhite', 0.4), 0.65 + i * 0.05, OH + 0.3, T / 2 + 0.022, g, false); }
  // doormat in front
  const mw = 0.86, md = 0.52, mz = T / 2 + 0.45;
  if (matKind === 'jute') { bx(mw, 0.018, md, rep(P('#b48e52', 'jute', 0.95), 3, 2), 0, 0.009, mz, g, false); bx(mw - 0.08, 0.02, md - 0.08, P('#8a4a22', 'jute', 0.95), 0, 0.01, mz, g, false); add(new THREE.PlaneGeometry(0.62, 0.2), new THREE.MeshStandardMaterial({map: label('WELCOME', 256, 80, '#c4a064', '#3a2210', 'bold 52px sans-serif'), roughness: 1}), 0, 0.0215, mz, g, false).rotation.x = -Math.PI / 2; }
  else if (matKind === 'red') { bx(mw, 0.018, md, rep(P('#c8302c', 'plasticred', 0.9), 3, 2), 0, 0.009, mz, g, false); bx(mw - 0.1, 0.02, md - 0.1, P('#16161a', 'rubber', 0.9), 0, 0.01, mz, g, false); }
  else bx(mw, 0.018, md, rep(P('#232327', 'rubber', 0.95), 4, 3), 0, 0.009, mz, g, false);
  // kolam: dot-grid rice-flour pattern on the floor in front of the mat (the offering set is laid on it)
  if (kolam) { const kt = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const sp = 25, rows = [1, 3, 5, 7, 5, 3, 1]; c.lineCap = 'round'; const wet = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 128); wet.addColorStop(0, 'rgba(60,44,30,.38)'); wet.addColorStop(0.85, 'rgba(60,44,30,.3)'); wet.addColorStop(1, 'rgba(60,44,30,0)'); c.fillStyle = wet; c.beginPath(); c.arc(w / 2, h / 2, 128, 0, 6.3); c.fill();
      c.strokeStyle = 'rgba(206,52,40,.95)'; c.lineWidth = 11; c.beginPath(); c.arc(w / 2, h / 2, 118, 0, 6.3); c.stroke(); c.strokeStyle = 'rgba(255,255,255,1)'; c.lineWidth = 5; c.beginPath(); c.arc(w / 2, h / 2, 106, 0, 6.3); c.stroke();
      for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, px = w / 2 + Math.cos(a) * 96, py = h / 2 + Math.sin(a) * 96; c.beginPath(); c.ellipse(px, py, 15, 7, a, 0, 6.3); c.stroke(); }
      c.lineWidth = 4;
      rows.forEach((n, r) => { for (let i = 0; i < n; i++) { const x = w / 2 + (i - (n - 1) / 2) * sp, y = h / 2 + (r - 3) * sp * 0.86; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 3.6, 0, 6.3); c.fill(); c.lineWidth = 4; c.beginPath(); c.arc(x, y, sp * 0.52, 0, 6.3); c.stroke(); } });
      c.lineWidth = 4; for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < rows[r]; i++) { const x = w / 2 + (i - (rows[r] - 1) / 2) * sp, y = h / 2 + (r - 3) * sp * 0.86, x2 = w / 2 + (i - (rows[r] - 1) / 2) * sp + (rows[r + 1] > rows[r] ? 0.5 : -0.5) * sp, y2 = y + sp * 0.86; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2 + 6, (y + y2) / 2, x2, y2); c.stroke(); } });
    const kp = add(new THREE.PlaneGeometry(0.74, 0.74), new THREE.MeshStandardMaterial({map: kt, transparent: true, roughness: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}), 0, 0.0215, T / 2 + 1.06, g, false); kp.rotation.x = -Math.PI / 2; g.userData.kolam = kp; }
  // steel safety gate in front of the door (swings out on its left hinge)
  const gh = group(-OW / 2 - 0.01, 0, T / 2 + 0.07, g), gl = group(0.5, 0, 0, gh), gm = P('#25252c', 'blackpaint', 0.45); gm.userData.pal = 'blackpaint';
  const GW = 1.02, GH = OH + 0.02; for (const x of [-GW / 2, GW / 2]) bx(0.045, GH, 0.04, gm, x, GH / 2, 0, gl); for (const y of [0.04, 0.9, 1.5, GH - 0.03]) bx(GW, 0.045, 0.04, gm, 0, y, 0, gl);
  for (let i = 1; i < 10; i++) bx(0.016, GH - 0.1, 0.02, gm, -GW / 2 + i * GW / 10, GH / 2, 0, gl, false); for (const y of [0.45, 1.3]) for (let i = 0; i < 5; i++) { const sc = add(new THREE.TorusGeometry(GW / 10 * 0.9, 0.006, 5, 14), gm, -GW / 2 + (i * 2 + 1) * GW / 10, y, 0, gl, false); } for (let i = 0; i < 4; i++) { const sc = bx(GW - 0.1, 0.012, 0.012, gm, 0, 1.1 + i * 0.09, 0.02, gl, false); sc.visible = false; }
  const setGrill = (u) => { gh.visible = u > 0.01; gh.rotation.y = -(1 - u) * 1.8 * (grillOpen ? 1 : 1); }; g.userData.setGrill = setGrill; setGrill(grill); setOpen(open); g.userData.setOpen = setOpen; g.userData.standZ = T / 2 + 0.9;
  g.userData.update = (t) => {}; return g;
}
