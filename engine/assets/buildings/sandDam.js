// Cut-away slice of a dry river bed, seen from the front (+z): dry crust on top, sand below, bedrock at the bottom.
// sandDam({mode:'hole'|'dam', w, d}). One unit down = one foot. Sand is 6 units deep, bedrock 2 more. Origin: middle of the surface.
//  mode 'hole': a hole in the sand with a ruler. set({dig, marks, water, seep}, t)  dig 0..1 = 0..4 ft, marks 0..4 = ruler ticks lit, water 0..1 rises in the hole.
//  mode 'dam':  sand body left of a stone wall. set({wall, fill, rain, water, sun, filter}, t)
//    wall 0..1 stones laid (from bedrock up), fill 0..1 sand poured back in, rain 0..1 drops falling, water 0..1 level of the stored water,
//    sun 0..1 sun rays that bounce off the dry crust, filter 0..1 clean drops sinking through the grains.
// Everything is a function of the numbers given, so any frame renders alone. userData.top = 0, userData.height = 8.
import {THREE, mat, bx, group, canvasTex, sprite, dotT, rr} from '../../common.js';
const SAND_D = 6, ROCK_D = 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pm = (pal, rep, rough = 0.95) => { const m = mat('#ffffff', rough); m.userData.pal = pal; m.userData.rep = rep; return m; };
const rulerTex = canvasTex(128, 640, (c, w, h) => { c.fillStyle = '#f4ead0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a2a1a'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
  c.fillStyle = '#3a2a1a'; c.font = '800 54px NT, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) { const y = 8 + (h - 16) * i / 4; c.fillRect(4, y - 3, 56, 6); if (i) c.fillText(String(i), 66, y); } });
export default function sandDam({mode = 'hole', w = 7, d = 3.2, lift = 0, state} = {}) {
  const g = group(0, lift, 0), H = SAND_D + ROCK_D, hw = 1.1, wallX = 1.6, wallT = 0.7, U = g.userData;
  const rock = pm('granite', [w / 2, 1], 0.9), sand = pm('sand', [w / 3, 2]), sandB = pm('wetsand', [w / 3, 2]), crust = pm('earth', [w / 2, 0.3]), soil = pm('earth', [w / 3, 2]), stone = pm('stone', [1, 1], 0.85);
  bx(w, ROCK_D, d, rock, 0, -SAND_D - ROCK_D / 2, 0, g, false);
  const backM = pm('wetsand', [w / 3, 3]); bx(w, SAND_D, 0.1, backM, 0, -SAND_D / 2, -d / 2 + 0.05, g, false);          // back of the trench, so the hole is a real hole
  const crustP = (x0, x1) => { const o = bx(1, 0.12, d, crust, 0, 0.06, 0, g, false); o.scale.x = x1 - x0; o.position.x = (x0 + x1) / 2; return o; };   // dry crust on top
  const sandMesh = (x0, x1, m) => { const o = bx(1, 1, d, m, 0, 0, 0, g, false); o.userData.x0 = x0; o.userData.x1 = x1; return o; };
  const fit = (o, y0, y1) => { const x0 = o.userData.x0, x1 = o.userData.x1; o.scale.set(Math.max(0.001, x1 - x0), Math.max(0.001, y1 - y0), 1); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); o.visible = y1 - y0 > 0.01 && x1 - x0 > 0.01; };
  // water: translucent, in front of the sand, so the wet body can be seen from the side
  const wm = new THREE.MeshStandardMaterial({color: '#3d9fe0', transparent: true, opacity: 0.6, roughness: 0.12, metalness: 0.1, depthWrite: false}); wm.userData.noWet = true;
  const water = bx(1, 1, 0.04, wm, 0, 0, d / 2 + 0.03, g, false); water.renderOrder = 3; water.visible = false;
  const wl = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.06), new THREE.MeshBasicMaterial({color: '#d8f2ff', transparent: true, opacity: 0.9, depthWrite: false})); wl.position.z = d / 2 + 0.06; wl.renderOrder = 4; wl.visible = false; g.add(wl);
  const drops = Array.from({length: 46}, () => { const s = sprite(dotT, '#bfe6ff', g, {opacity: 0, fog: false}); s.scale.setScalar(0.08); s.material.depthWrite = false; s.renderOrder = 5; return s; });
  const glint = Array.from({length: 22}, () => { const s = sprite(dotT, '#ffffff', g, {opacity: 0, fog: false}); s.material.blending = THREE.AdditiveBlending; s.material.depthWrite = false; s.renderOrder = 6; return s; });
  // small things stuck on the front face so the cut-away is not a plain block: sand grains, pebbles, roots, a worm hole; hidden where the sand is dug out
  const decor = [], dg = new THREE.SphereGeometry(1, 7, 5), gm = [pm('sand', [1, 1]), pm('wetsand', [1, 1]), pm('granite', [1, 1], 0.85)];
  const addD = (kind, x, y, sx, sy, mi, rz = 0) => { const m = new THREE.Mesh(dg, gm[mi]); m.scale.set(sx, sy, 0.022); m.position.set(x, y, d / 2 + 0.005); m.rotation.z = rz; m.castShadow = false; g.add(m); decor.push({m, x, y, kind}); };
  for (let i = 0; i < 230; i++) { const x = -w / 2 + 0.15 + rr(i, 11) * (w - 0.3), y = -0.25 - rr(i, 12) * (SAND_D - 0.35), r = 0.04 + rr(i, 13) * 0.07; addD('grain', x, y, r * 1.2, r, i % 3 === 0 ? 1 : 0, rr(i, 14) * 3); }
  for (let i = 0; i < 16; i++) { const x = -w / 2 + 0.3 + rr(i, 21) * (w - 0.6), y = -0.6 - rr(i, 22) * (SAND_D - 1.0), r = 0.13 + rr(i, 23) * 0.2; addD('stone', x, y, r * 1.3, r, 2, rr(i, 24) * 3); }
  const rootM = pm('bark', [1, 1]);
  for (let i = 0; i < 7; i++) { const x = -w / 2 + 0.35 + rr(i, 31) * (w - 0.7), len = 0.8 + rr(i, 32) * 1.5, r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, len, 5), rootM); r.position.set(x, -len / 2 - 0.05, d / 2 + 0.014); r.rotation.z = (rr(i, 33) - 0.5) * 0.6; g.add(r); decor.push({m: r, x, y: -len / 2, kind: 'root'}); }
  const decorShow = (fn) => decor.forEach((o) => { o.m.visible = fn(o.x, o.y, o.kind); });
  if (mode === 'hole') {
    const L = sandMesh(-w / 2, -hw, sand), R = sandMesh(hw, w / 2, sand), C = sandMesh(-hw, hw, sandB); fit(L, -SAND_D, 0); fit(R, -SAND_D, 0); crustP(-w / 2, -hw); crustP(hw, w / 2);
    const ruler = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 4.2), new THREE.MeshStandardMaterial({map: rulerTex, roughness: 0.7})); ruler.position.set(-hw - 0.5, -2.05, d / 2 + 0.09); g.add(ruler);
    const tick = Array.from({length: 4}, (_, i) => { const s = sprite(dotT, '#ffd23c', g, {opacity: 0, fog: false}); s.scale.setScalar(0.9); s.position.set(-hw - 0.5, -(i + 1) * 1.0 - 0.0, d / 2 + 0.25); s.material.blending = THREE.AdditiveBlending; s.material.depthWrite = false; return s; });
    U.set = ({dig = 0, marks = 0, water: wu = 0, seep = 0} = {}, t = 0) => {
      const depth = 4 * clamp(dig); fit(C, -SAND_D, -depth); C.visible = depth < SAND_D - 0.01; decorShow((x, y, k) => (Math.abs(x) > hw + 0.05 || y < -depth - 0.05) && !(k === 'root' && Math.abs(x) < hw + 0.2));
      tick.forEach((s, i) => { s.material.opacity = clamp(marks - i) * (0.6 + 0.4 * Math.sin(t * 6 + i)); });
      const lvl = Math.max(0, wu) * 1.5, show = wu > 0.001; water.visible = wl.visible = show;
      if (show) { water.scale.set(2 * hw, Math.max(0.01, lvl), 1); water.position.set(0, -depth + lvl / 2, d / 2 + 0.03); wl.scale.set(2 * hw, 1, 1); wl.position.set(0, -depth + lvl, d / 2 + 0.06); wl.material.opacity = 0.55 + 0.35 * Math.sin(t * 5); }
      drops.forEach((s, i) => { const on = seep > 0 && i < 20, ph = (t * (0.5 + 0.3 * rr(i, 1)) + rr(i, 2)) % 1; s.visible = on; if (on) { s.position.set((rr(i, 3) - 0.5) * 2 * hw * 0.9, -depth + ph * (lvl + 0.5), d / 2 + 0.1); s.material.opacity = seep * (1 - ph) * 0.9; } });
      glint.forEach((s, i) => { const on = show, ph = (t * 1.4 + rr(i, 5) * 6.28), a = Math.max(0, Math.sin(ph)); s.visible = on; if (on) { s.position.set((rr(i, 6) - 0.5) * 2 * hw * 0.9, -depth + rr(i, 7) * lvl, d / 2 + 0.12); s.scale.setScalar(0.06 + 0.1 * a); s.material.opacity = a * 0.9; } });
    };
  } else {
    const SL = sandMesh(-w / 2, wallX - wallT / 2, sand), ER = sandMesh(wallX + wallT / 2, w / 2, soil); fit(ER, -SAND_D, 0); crustP(wallX + wallT / 2, w / 2); const crustL = crustP(-w / 2, wallX - wallT / 2);
    const ROWS = 15, rowH = SAND_D / ROWS, rows = Array.from({length: ROWS}, (_, i) => { const m = bx(wallT, rowH * 0.96, d * 0.98, stone, wallX, -SAND_D + (i + 0.5) * rowH, 0, g, false); m.visible = false; return m; });
    const rays = Array.from({length: 7}, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 3.2), new THREE.MeshBasicMaterial({color: '#ffd978', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false})); m.renderOrder = 7; g.add(m); return m; });
    const back = Array.from({length: 7}, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 1.5), new THREE.MeshBasicMaterial({color: '#fff6c8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false})); m.renderOrder = 7; g.add(m); return m; });
    U.set = ({wall = 0, fill = 0, rain = 0, water: wu = 0, sun = 0, filter = 0} = {}, t = 0) => {
      rows.forEach((m, i) => { const u = clamp(wall * ROWS - i); m.visible = u > 0; m.position.x = wallX + (1 - u) * -1.6; m.scale.set(1, 1, 1); });
      const top = -SAND_D + SAND_D * clamp(fill); fit(SL, -SAND_D, top); SL.visible = fill > 0.01; crustL.visible = fill > 0.97; decorShow((x, y, k) => (x > wallX + wallT / 2 + 0.05 && k !== 'stone') || (x > wallX + wallT / 2 + 0.05 && k === 'stone') || (x < wallX - wallT / 2 - 0.05 && y < top - 0.08 && k !== 'root') || (x < wallX - wallT / 2 - 0.05 && k === 'root' && fill > 0.97));
      const lvl = SAND_D * 0.62 * clamp(wu), x0 = -w / 2, x1 = wallX - wallT / 2, show = wu > 0.001;
      water.visible = wl.visible = show; if (show) { water.scale.set(x1 - x0, Math.max(0.01, lvl), 1); water.position.set((x0 + x1) / 2, -SAND_D + lvl / 2, d / 2 + 0.03); wl.scale.set(x1 - x0, 1, 1); wl.position.set((x0 + x1) / 2, -SAND_D + lvl, d / 2 + 0.06); wl.material.opacity = 0.5 + 0.3 * Math.sin(t * 4); }
      drops.forEach((s, i) => { const k = i < 30 ? 'rain' : 'filter', amt = k === 'rain' ? rain : filter, ph = (t * (0.35 + 0.25 * rr(i, 1)) + rr(i, 2)) % 1, xr = x0 + 0.3 + rr(i, 3) * (x1 - x0 - 0.6); s.visible = amt > 0.01 && (k === 'rain' ? true : true);
        if (!s.visible) return; const ytop = k === 'rain' ? 1.5 : -0.2, ybot = Math.max(-SAND_D + lvl, -SAND_D + 0.2); s.position.set(xr, ytop + (ybot - ytop) * ph, d / 2 + 0.1); s.material.opacity = amt * (ph < 0.9 ? 0.95 : (1 - ph) * 9); s.material.color.set(k === 'rain' ? '#8ec8ee' : '#e8fbff'); s.scale.setScalar(k === 'rain' ? 0.17 : 0.12); });
      glint.forEach((s, i) => { const on = show && wu > 0.15, a = Math.max(0, Math.sin(t * 1.6 + rr(i, 5) * 6.28)); s.visible = on; if (on) { s.position.set(x0 + 0.3 + rr(i, 6) * (x1 - x0 - 0.6), -SAND_D + 0.2 + rr(i, 7) * Math.max(0.1, lvl - 0.3), d / 2 + 0.12); s.scale.setScalar(0.07 + 0.11 * a); s.material.opacity = a * 0.85 * clamp(wu * 2); } });
      rays.forEach((m, i) => { const x = -w / 2 + 0.7 + i * (w - 1.4) / 6; m.position.set(x - 0.7, 1.6, d / 2 + 0.2); m.rotation.z = -0.42; m.material.opacity = clamp(sun) * (0.2 + 0.08 * Math.sin(t * 3 + i)); m.visible = sun > 0.01; });
      back.forEach((m, i) => { const x = -w / 2 + 0.7 + i * (w - 1.4) / 6; m.position.set(x + 0.45, 0.7, d / 2 + 0.2); m.rotation.z = 0.42; m.material.opacity = clamp(sun) * 0.4 * (0.5 + 0.5 * Math.sin(t * 3 + i + 1)); m.visible = sun > 0.01; });
    };
  }
  const PRE = {dug: {dig: 1, marks: 4, water: 0.9, seep: 1}, half: {dig: 0.5, marks: 2}, built: {wall: 1, fill: 1, water: 0.8, filter: 1, sun: 1}, wall: {wall: 0.7, fill: 0.2}, rain: {wall: 1, fill: 1, rain: 1, water: 0.3}};
  U.state = (s) => U.set(PRE[s] ?? {}, 1.3); U.set(PRE[state] ?? {}, 1.3); U.top = 0; U.height = H; U.width = w; U.depth = d; U.sandDepth = SAND_D; U.wallX = wallX; U.holeW = hw;
  return g;
}
