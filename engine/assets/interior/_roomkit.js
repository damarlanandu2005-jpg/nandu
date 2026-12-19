// Shared helpers for Builder 4's room sets (not an asset). Walls with holes, doors on hinges, windows, grime decals, night switch, cloth.
import {THREE, P, glow, glass, add, group, canvasTex, rr} from '../_kit.js';
import {bx, cyl, tube, rbx, noise, dotT} from '../../common.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
export const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
export {THREE, P, glow, glass, add, group, canvasTex, rr, bx, cyl, tube, rbx, noise, dotT};

/* ---------- night switch: materials and lights carry userData.night ---------- */
export const nm = (m, dayI, nightI, col) => { m.userData.night = {i: [dayI, nightI], col}; m.emissiveIntensity = dayI; return m; };
export const nl = (l, dayI, nightI) => { l.userData.night = {i: [dayI, nightI]}; l.intensity = dayI; return l; };
export function applyNight(root, u) {
  root.traverse((o) => {
    if (o.isLight && o.userData.night) { const [a, b] = o.userData.night.i; o.intensity = a + (b - a) * u; }
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of ms) { const n = m.userData.night; if (!n) continue; const [a, b] = n.i; if (m.isMeshBasicMaterial) { if (n.opacity) m.opacity = n.opacity[0] + (n.opacity[1] - n.opacity[0]) * u; } else m.emissiveIntensity = a + (b - a) * u; if (n.col) { const c = new THREE.Color(n.col[0]).lerp(new THREE.Color(n.col[1]), u); (m.emissive && !n.base ? m.emissive : m.color).copy(c); } if (n.opacity && !m.isMeshBasicMaterial) m.opacity = n.opacity[0] + (n.opacity[1] - n.opacity[0]) * u; }
  });
}
export const glowSprite = (color, size, p, x, y, z, op = 0.5) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: dotT, color, transparent: true, depthWrite: false, opacity: op, blending: THREE.AdditiveBlending, fog: false})); s.position.set(x, y, z); s.scale.setScalar(size); s.userData.night = true; p?.add(s); s.material.userData.night = {i: [0, 0], opacity: [0, op]}; s.material.opacity = 0; s.material.userData.isSpr = true; return s; };


/* ---------- floors: hand-painted tile textures (2 x 2 tiles of 0.6 m per texture) ---------- */
export function floorMat(kind = 'vitrified', rw = 4, rh = 4) {
  const tex = canvasTex(1024, 1024, (c, w, h) => {
    const pal = {vitrified: ['#e8dcc4', '#f0e6d0', '#ddd0b6', '#e4d6bc'], terrazzo: ['#cfc4b0', '#d8cdb8', '#c4b8a2', '#d2c6b0'], redoxide: ['#a84a3a', '#b4543f', '#9a4034', '#a04638'], terracotta: ['#b8623a', '#c47046', '#a85632', '#b86a40']}[kind];
    c.fillStyle = kind === 'redoxide' ? '#7a3a2c' : '#9c9486'; c.fillRect(0, 0, w, h); const n = kind === 'redoxide' ? 1 : 2, tw = w / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * tw, y = j * tw, gp = kind === 'redoxide' ? 0 : 5; c.save(); c.beginPath(); c.rect(x + gp, y + gp, tw - gp * 2, tw - gp * 2); c.clip(); c.fillStyle = pal[(i + j * 2) % 4]; c.fillRect(x, y, tw, tw);
      if (kind === 'vitrified') { for (let k = 0; k < 7; k++) { c.strokeStyle = `rgba(150,120,90,${0.10 + rr(k, i + j * 3) * 0.12})`; c.lineWidth = 1 + rr(k, 4) * 2.5; c.beginPath(); let px = x + rr(k, i * 5 + j) * tw, py = y; c.moveTo(px, py); for (let q = 0; q < 6; q++) { px += (rr(k * 7 + q, i + 9) - 0.5) * 120; py += tw / 6; c.lineTo(px, py); } c.stroke(); } const gr = c.createLinearGradient(x, y, x + tw, y + tw); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(90,70,40,.12)'); c.fillStyle = gr; c.fillRect(x, y, tw, tw); }
      else if (kind === 'terrazzo') { for (let k = 0; k < 360; k++) { c.fillStyle = ['#8a7a68', '#f2ece0', '#a88a6a', '#5a5048', '#c8b898'][k % 5]; c.globalAlpha = 0.8; c.beginPath(); const px = x + rr(k, i + 11 + j * 3) * tw, py = y + rr(k, i + 12 + j * 5) * tw, r = 2 + rr(k, 13) * 6; c.moveTo(px + r, py); for (let q = 1; q < 6; q++) c.lineTo(px + Math.cos(q * 1.1) * r * (0.6 + rr(k + q, 14) * 0.6), py + Math.sin(q * 1.1) * r * (0.6 + rr(k + q, 15) * 0.6)); c.fill(); } c.globalAlpha = 1; }
      else { for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(${kind === 'redoxide' ? '60,20,10' : '60,30,10'},${0.05 + rr(k, 3) * 0.1})`; c.beginPath(); c.arc(x + rr(k, 1 + i) * tw, y + rr(k, 2 + j) * tw, 8 + rr(k, 5) * 40, 0, TAU); c.fill(); } if (kind === 'redoxide') { c.strokeStyle = 'rgba(40,10,5,.35)'; c.lineWidth = 2; for (let k = 0; k < 5; k++) { c.beginPath(); let px = rr(k, 31) * w, py = rr(k, 32) * h; c.moveTo(px, py); for (let q = 0; q < 8; q++) { px += (rr(k * 9 + q, 33) - 0.4) * 90; py += (rr(k * 9 + q, 34) - 0.4) * 60; c.lineTo(px, py); } c.stroke(); } } }
      for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(60,45,30,${0.03 + rr(k, i * 3 + j) * 0.07})`; c.beginPath(); c.arc(x + rr(k, 8) * tw, y + rr(k, 9) * tw, 4 + rr(k, 10) * 24, 0, TAU); c.fill(); } c.restore(); }
    for (let k = 0; k < 24; k++) { c.fillStyle = 'rgba(50,40,28,.10)'; c.beginPath(); c.ellipse(rr(k, 51) * w, rr(k, 52) * h, 30 + rr(k, 53) * 50, 8 + rr(k, 54) * 20, rr(k, 55) * 3, 0, TAU); c.fill(); } }, [rw, rh]);
  const m = new THREE.MeshStandardMaterial({map: tex, roughness: kind === 'vitrified' ? 0.32 : 0.7, metalness: 0}); m.userData.floor = 1; return m;
}

/* ---------- walls ---------- */
export function wallMesh(w, h, holes, m) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  for (const o of holes) { const p = new THREE.Path(); p.moveTo(o.x - o.w / 2, o.y); p.lineTo(o.x - o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y); p.closePath(); s.holes.push(p); }
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(s), m); mesh.receiveShadow = true; return mesh;
}
// transparent dirt / wear overlay for one wall: skirting grime, damp streaks, soot, scuffs, hand marks near switches
export function grime(w, h, holes, seed = 1, o = {}) {
  const PW = 1024, PH = Math.round(1024 * h / w), cv = canvasTex(PW, PH, (c) => {
    const X = (x) => (x + w / 2) / w * PW, Y = (y) => PH - y / h * PH;
    let g = c.createLinearGradient(0, Y(0), 0, Y(0.7)); g.addColorStop(0, 'rgba(80,58,36,.30)'); g.addColorStop(1, 'rgba(80,58,36,0)'); c.fillStyle = g; c.fillRect(0, Y(0.7), PW, Y(0) - Y(0.7));
    g = c.createLinearGradient(0, Y(h), 0, Y(h - 0.5)); g.addColorStop(0, 'rgba(60,50,40,.2)'); g.addColorStop(1, 'rgba(60,50,40,0)'); c.fillStyle = g; c.fillRect(0, Y(h), PW, Y(h - 0.5) - Y(h));
    for (let i = 0; i < 9; i++) { const x = rr(i, seed) * PW, len = (0.5 + rr(i, seed + 3) * 1.6) / h * PH, wd = 10 + rr(i, seed + 4) * 26; g = c.createLinearGradient(0, Y(h), 0, Y(h) + len); g.addColorStop(0, 'rgba(90,70,40,.20)'); g.addColorStop(1, 'rgba(90,70,40,0)'); c.fillStyle = g; c.fillRect(x, Y(h), wd, len); }
    for (let i = 0; i < 14; i++) { const x = rr(i, seed + 9) * PW, y = Y(0.15 + rr(i, seed + 10) * 2.2), r = 14 + rr(i, seed + 11) * 46; g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(110,85,55,.20)'); g.addColorStop(1, 'rgba(110,85,55,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.lineCap = 'round'; for (let i = 0; i < 16; i++) { c.strokeStyle = 'rgba(70,50,30,.22)'; c.lineWidth = 2 + rr(i, seed + 12) * 3; const x = rr(i, seed + 13) * PW, y = Y(0.2 + rr(i, seed + 14) * 1.0); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + rr(i, seed + 15) * 40, y - 4 + rr(i, seed + 16) * 10); c.stroke(); }
    for (const [sx, sy] of o.switches ?? []) for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(70,50,30,.14)'; c.beginPath(); c.arc(X(sx) + (rr(i, seed + 20) - 0.5) * 70, Y(sy) + (rr(i, seed + 21) - 0.5) * 70, 6 + rr(i, seed + 22) * 12, 0, TAU); c.fill(); }
    if (o.crack) { c.strokeStyle = 'rgba(50,38,28,.55)'; c.lineWidth = 2; c.beginPath(); let x = X(o.crack[0]), y = Y(o.crack[1]); c.moveTo(x, y); for (let i = 0; i < 9; i++) { x += (rr(i, seed + 30) - 0.35) * 26; y += 14 + rr(i, seed + 31) * 22; c.lineTo(x, y); } c.stroke(); }
    c.globalCompositeOperation = 'destination-out'; for (const q of holes) c.fillRect(X(q.x - q.w / 2) - 3, Y(q.y + q.h) - 3, q.w / w * PW + 6, q.h / h * PH + 6);
  });
  const m = new THREE.MeshBasicMaterial({map: cv, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: true}); m.userData.grime = 1;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(0, h / 2, 0.002); p.renderOrder = 1; return p;
}
// shell: four single-sided walls (+z of each wall group faces into the room), floor, ceiling.
export function shell({W = 4.5, D = 4, H = 3, wallPal = 'creampaint', floorPal = 'vitrified', floorRep, holes = {}, seed = 1, thick = 0.16, reveal = 'whitepaint', switches = {}, cracks = {}} = {}) {
  const g = group(), walls = {}, wm = rep(P('#efdfae', wallPal, 0.95), 0.45, 0.45), rm = P('#eee6d0', reveal, 0.9), skm = rep(P('#a8a094', 'concrete', 0.9), 2, 0.2);
  const def = {b: [0, 0, -D / 2, W], f: [Math.PI, 0, D / 2, W], l: [Math.PI / 2, -W / 2, 0, D], r: [-Math.PI / 2, W / 2, 0, D]};
  for (const k of 'bflr') {
    const [ry, x, z, w] = def[k], hs = holes[k] ?? [], wg = group(x, 0, z, g); wg.rotation.y = ry; walls[k] = wg;
    wg.add(wallMesh(w, H, hs, wm)); wg.add(grime(w, H, hs, seed * 7 + k.charCodeAt(0), {switches: switches[k], crack: cracks[k]}));
    for (const o of hs) { const T = thick;
      const top = bx(o.w, 0.04, T, rm, o.x, o.y + o.h - 0.02, -T / 2, wg, false), bot = o.y > 0.01 ? bx(o.w, 0.04, T, rm, o.x, o.y + 0.02, -T / 2, wg, false) : null;
      bx(0.04, o.h, T, rm, o.x - o.w / 2 + 0.02, o.y + o.h / 2, -T / 2, wg, false); bx(0.04, o.h, T, rm, o.x + o.w / 2 - 0.02, o.y + o.h / 2, -T / 2, wg, false); }
    // skirting, cut at holes that reach the floor
    const cuts = hs.filter((o) => o.y < 0.1).sort((a, b) => a.x - b.x); let x0 = -w / 2; for (const o of [...cuts, {x: w / 2 + 0.5, w: 1}]) { const x1 = Math.min(o.x - o.w / 2, w / 2); if (x1 - x0 > 0.05) bx(x1 - x0, 0.1, 0.018, skm, (x0 + x1) / 2, 0.05, 0.009, wg, false); x0 = o.x + o.w / 2; }
  }
  const fm = floorMat(floorPal, floorRep?.[0] ?? W / 1.2, floorRep?.[1] ?? D / 1.2);
  const floor = bx(W + 0.2, 0.14, D + 0.2, fm, 0, -0.058, 0, g, false); floor.receiveShadow = true; g.userData.floor = floor;
  const cm = rep(P('#f6ecd4', 'whitepaint', 0.95), 2, 2); cm.side = THREE.FrontSide; const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), cm); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; g.add(ceil); g.userData.ceil = ceil;
  g.userData.walls = walls;
  g.userData.setCut = (s) => { for (const k of 'bflr') walls[k].visible = !s.includes(k); ceil.visible = s.includes('c') ? false : !s.includes('c'); };
  return g;
}
// world (x,z) -> wall-local x
export const WL = {b: (x, z) => x, f: (x, z) => -x, l: (x, z) => -z, r: (x, z) => z};

/* ---------- cloth: curtain / hanging cloth with folds ---------- */
export function drape(w, h, {pleats = 7, amp = 0.045, seg = 40, sag = 0, seed = 1, gather = 1, hemWave = 0.02} = {}) {
  const geo = new THREE.PlaneGeometry(w, h, seg, 12), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), v = (h / 2 - y) / h; const k = Math.sin((x / w + 0.5) * pleats * TAU + seed) , k2 = Math.sin((x / w + 0.5) * pleats * 2.3 * TAU + seed * 2) * 0.35; const a = amp * (0.35 + 0.65 * v) * (k + k2) * 0.9; p.setZ(i, a + noise(x * 3 + seed, y * 2) * 0.012); p.setY(i, y - sag * Math.sin((x / w + 0.5) * Math.PI) * v + Math.sin(x * 14 + seed) * hemWave * v * v); p.setX(i, x * (1 - (1 - gather) * (1 - v) * 0)); }
  geo.computeVertexNormals(); return geo;
}
export const clothMat = (col) => { const m = new THREE.MeshStandardMaterial({color: '#fff', roughness: 0.95, side: THREE.DoubleSide}); m.userData.pal = 'cloth_' + col; return m; };
export const printMat = (draw, w = 256, h = 256, rough = 0.95) => new THREE.MeshStandardMaterial({map: canvasTex(w, h, draw), roughness: rough, side: THREE.DoubleSide});

/* ---------- door on hinges in a frame. Origin: centre of the opening on the floor, +z into the room. ---------- */
export function door({w = 1, h = 2.1, open = 0.7, colour = '#7a4a2a', pal = 'brownpaint', seed = 1, T = 0.16, grillDoor = 0} = {}) {
  const g = group(), fr = rep(P('#6a3e22', 'brownpaint', 0.5), 1), leafM = rep(P(colour, pal, 0.55), 1), br = rep(P('#c8962e', 'brass', 0.3, 0.8), 1), steel = rep(P('#8c9298', 'steel', 0.35, 0.6), 1), dark = P('#2a1a10', 'brownpaint', 0.6);
  bx(0.08, h + 0.08, T + 0.04, fr, -w / 2 - 0.04, h / 2 + 0.04, -T / 2 + 0.02, g); bx(0.08, h + 0.08, T + 0.04, fr, w / 2 + 0.04, h / 2 + 0.04, -T / 2 + 0.02, g); bx(w + 0.16, 0.08, T + 0.04, fr, 0, h + 0.04, -T / 2 + 0.02, g);
  bx(w, 0.02, T * 0.9, rep(P('#5a4a3a', 'concrete', 0.9), 1), 0, 0.01, -T / 2, g, false);
  const hinge = group(-w / 2 + 0.01, 0, -0.03, g); hinge.rotation.y = -open; const lw = w - 0.03;
  bx(lw, h - 0.02, 0.045, leafM, lw / 2, h / 2, 0, hinge);
  for (const s of [-1, 1]) { // raised panels both faces
    for (const [py, ph] of [[0.55, 0.7], [1.45, 0.62], [1.86, 0.2]]) { const pw = ph < 0.3 ? lw - 0.3 : lw - 0.3; bx(pw, ph, 0.012, leafM, lw / 2, py, s * 0.027, hinge, false); bx(pw + 0.03, 0.012, 0.016, dark, lw / 2, py + ph / 2 + 0.006, s * 0.025, hinge, false); bx(pw + 0.03, 0.012, 0.016, dark, lw / 2, py - ph / 2 - 0.006, s * 0.025, hinge, false); }
    // knob + back plate + latch
    const kx = lw - 0.07; bx(0.045, 0.2, 0.006, br, kx, 1.02, s * 0.025, hinge, false); const kn = add(new THREE.SphereGeometry(0.03, 14, 10), br, kx, 1.02, s * 0.065, hinge, false);
  }
  bx(0.04, 0.02, 0.07, steel, lw - 0.03, 1.3, 0.0, hinge, false); // bolt
  const kick = bx(lw - 0.12, 0.2, 0.008, rep(P('#c8962e', 'brass', 0.3, 0.7), 1), lw / 2, 0.14, 0.027, hinge, false);
  for (const y of [0.25, 1.1, 1.85]) { cyl(0.011, 0.011, 0.09, steel, 0.0, y, 0.0, hinge, 8); bx(0.03, 0.1, 0.05, steel, 0.015, y, 0.0, hinge, false); }
  if (grillDoor) { const iron = P('#25252c', 'blackpaint', 0.45); const gg = group(0, 0, 0.05, g); for (let i = 0; i <= 10; i++) bx(0.018, h - 0.1, 0.018, iron, -w / 2 + 0.05 + i * (w - 0.1) / 10, h / 2, 0, gg, false); for (const y of [0.08, 0.7, 1.4, h - 0.08]) bx(w - 0.04, 0.03, 0.03, iron, 0, y, 0, gg, false); }
  g.userData.setOpen = (u) => { hinge.rotation.y = -u; }; return g;
}

/* ---------- window seen from inside. Origin: centre of the sill line on the wall, +z into the room, outside is -z. ---------- */
export function windowIn({w = 1.0, h = 1.1, sill = 0.95, curtainCol = 'red', drawn = 0.55, grill = 1, T = 0.16, seed = 1, sillBox = 1} = {}) {
  const g = group(0, sill, 0), fr = rep(P('#e8e6de', 'plasticwhite', 0.4), 1), al = rep(P('#8c9298', 'steel', 0.4, 0.6), 1), iron = P('#25252c', 'blackpaint', 0.45), stone = rep(P('#b3a48c', 'stone', 0.7), 2, 1);
  for (const s of [-1, 1]) { bx(0.05, h, 0.09, fr, s * (w / 2 - 0.025), h / 2, -0.06, g); bx(w, 0.05, 0.09, fr, 0, s > 0 ? h - 0.025 : 0.025, -0.06, g); }
  bx(0.04, h - 0.1, 0.07, fr, 0, h / 2, -0.06, g);
  const gm = glass(0.28, '#bcd0e0'); for (const s of [-1, 1]) { const p = group(s * w / 4, h / 2, -0.05 + (s > 0 ? 0.02 : 0), g); add(new THREE.PlaneGeometry(w / 2 - 0.05, h - 0.1), gm, 0, 0, 0, p, false); for (const y of [-1, 1]) bx(w / 2 - 0.03, 0.03, 0.025, al, 0, y * (h / 2 - 0.06), 0, p, false); bx(0.03, h - 0.08, 0.025, al, -s * (w / 4 - 0.03), 0, 0, p, false); bx(0.03, h - 0.08, 0.025, al, s * (w / 4 - 0.02), 0, 0, p, false); const hdl = bx(0.015, 0.12, 0.02, al, -s * (w / 4 - 0.035), -0.05, 0.02, p, false); }
  // the world outside: a sky card + neighbour block silhouette with lit windows (day colours, night colours)
  const out = new THREE.MeshBasicMaterial({map: canvasTex(256, 256, (c, W2, H2) => { let gr = c.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#e8e0d0'); c.fillStyle = gr; c.fillRect(0, 0, W2, H2); c.fillStyle = '#c8c0b0'; c.fillRect(20, 130, 90, 126); c.fillRect(140, 90, 100, 166); c.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { c.fillRect(28 + i * 28, 140 + j * 22, 14, 12); } for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) { if (rr(i * 7 + j, seed) > 0.4) c.fillRect(150 + i * 30, 100 + j * 22, 16, 12); } c.fillStyle = '#e8f4ff'; c.beginPath(); c.arc(60, 60, 20, 0, TAU); c.fill(); }), color: '#c8e4ff', fog: false, toneMapped: false}); out.userData.night = {i: [0, 0], col: ['#c8e4ff', '#4a64a8'], base: 1};
  add(new THREE.PlaneGeometry(w * 1.4, h * 1.4), out, 0, h / 2, -0.3, g, false);
  const moon = glowSprite('#cfe0ff', 0.6, g, w * 0.25, h * 0.72, -0.28, 0.9);
  if (grill) { for (let i = 1; i < Math.round(w / 0.1); i++) bx(0.014, h - 0.06, 0.014, iron, -w / 2 + i * w / Math.round(w / 0.1), h / 2, -0.14, g, false); for (const y of [0.04, h / 2, h - 0.04]) bx(w, 0.024, 0.024, iron, 0, y, -0.14, g, false); }
  if (sillBox) rbx(w + 0.2, 0.05, 0.3, stone, 0, -0.02, 0.07, g, 0.01);
  // curtain: rod, rings, two panels with pleats, drawn amount
  const cm = clothMat(curtainCol), rod = tube(V(-w / 2 - 0.2, h + 0.18, 0.12), V(w / 2 + 0.2, h + 0.18, 0.12), 0.012, 0.012, rep(P('#c8962e', 'brass', 0.3, 0.8), 1), g, 8);
  for (const s of [-1, 1]) { add(new THREE.SphereGeometry(0.025, 8, 6), rep(P('#c8962e', 'brass', 0.3, 0.8), 1), s * (w / 2 + 0.2), h + 0.18, 0.12, g, false); const pw = (w / 2 + 0.2) * (0.4 + drawn * 0.6) * 0.62 + 0.1; const c1 = new THREE.Mesh(drape(pw, h + 0.35, {pleats: 6, seed: seed + s, amp: 0.05}), cm); c1.position.set(s * (w / 2 + 0.2 - pw / 2 + 0.02 - (1 - drawn) * 0.0), h / 2 - 0.12, 0.14); c1.castShadow = true; g.add(c1); for (let i = 0; i < 6; i++) { const rx = s * (w / 2 + 0.2 - pw / 2 + (i / 5 - 0.5) * pw); add(new THREE.TorusGeometry(0.02, 0.004, 5, 10), rep(P('#c8962e', 'brass', 0.3, 0.8), 1), rx, h + 0.18, 0.12, g, false); } }
  g.userData.moon = moon; return g;
}
// ceiling light: kind 'tube' (cool white) or 'bulb' (hanging, warm). Origin at the ceiling. Adds a PointLight that is off by day.
export function ceilLight(kind = 'tube', {col = '#fff6e8', nightI = 14, dayI = 0, H = 3} = {}) {
  const g = group(), plastic = rep(P('#f2f0e8', 'plasticwhite', 0.35), 1);
  if (kind === 'tube') { bx(1.25, 0.05, 0.1, plastic, 0, -0.03, 0, g, false); const tm = new THREE.MeshStandardMaterial({color: '#e8f0ff', emissive: '#e8f4ff', emissiveIntensity: 0.3, roughness: 0.3}); tm.userData.noWet = true; nm(tm, 0.25, 2.2); cyl(0.016, 0.016, 1.2, tm, 0, -0.07, 0, g, 10).rotation.z = Math.PI / 2; for (const s of [-1, 1]) bx(0.05, 0.04, 0.06, plastic, s * 0.62, -0.06, 0, g, false); }
  else { cyl(0.025, 0.03, 0.05, plastic, 0, -0.025, 0, g, 12); tube(V(0, -0.05, 0), V(0, -0.3, 0), 0.006, 0.006, P('#16161a', 'rubber', 0.8), g, 5); cyl(0.022, 0.026, 0.05, P('#222', 'blackpaint', 0.5), 0, -0.34, 0, g, 12); const bm = new THREE.MeshStandardMaterial({color: '#fff2c8', emissive: '#ffd890', emissiveIntensity: 0.3, roughness: 0.3, transparent: true, opacity: 0.95}); bm.userData.noWet = true; nm(bm, 0.3, 3); add(new THREE.SphereGeometry(0.05, 14, 12), bm, 0, -0.42, 0, g, false); }
  const l = new THREE.PointLight(col, 0, 9, 1.6); l.position.set(0, kind === 'tube' ? -0.2 : -0.5, 0); nl(l, dayI, nightI); g.add(l); glowSprite(col, 0.9, g, 0, kind === 'tube' ? -0.12 : -0.42, 0, 0.35); return g;
}
export function switchBoard(n = 2) { const g = group(), pl = rep(P('#efe9d8', 'plasticwhite', 0.4), 1); rbx(0.09 + n * 0.04, 0.12, 0.012, pl, 0, 0, 0.006, g, 0.004); for (let i = 0; i < n; i++) bx(0.025, 0.04, 0.012, P('#f8f6ee', 'plasticwhite', 0.3), -0.02 * (n - 1) + i * 0.04, 0.02, 0.014, g, false); const so = rbx(0.07, 0.06, 0.012, P('#e8e2d0', 'plasticwhite', 0.4), 0, -0.035, 0.014, g, 0.004); for (const s of [-1, 1]) cyl(0.004, 0.004, 0.004, P('#16161a', null, 0.5), s * 0.012, -0.035, 0.022, g, 6).rotation.x = Math.PI / 2; return g; }
// lumpy soft thing (clothes pile, cushion): superellipsoid with noise
export function lump(hx, hy, hz, mat, seed = 1, x = 0, y = 0, z = 0, p) {
  const geo = new THREE.SphereGeometry(1, 24, 16), q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const sx = q.getX(i), sy = q.getY(i), sz = q.getZ(i), n = 1 + 0.18 * (noise(sx * 2.2 + seed, sz * 2.2 + sy) - 0.5) * 2; q.setXYZ(i, sx * hx * n, Math.max(sy, -0.2) * hy * n, sz * hz * n); } geo.computeVertexNormals(); return add(geo, mat, x, y, z, p);
}
export function sneaker(col = '#e8e8ee', seed = 1) {
  const g = group(), sole = rep(P('#f2f0e6', 'rubberwhite', 0.8), 1), up = P(col, null, 0.85), dk = P('#2a2a30', 'rubber', 0.8);
  rbx(0.1, 0.03, 0.27, sole, 0, 0.015, 0, g, 0.012); const t = add(new THREE.SphereGeometry(1, 14, 10), up, 0, 0.055, 0.07, g); t.scale.set(0.048, 0.04, 0.1); rbx(0.085, 0.07, 0.11, up, 0, 0.065, -0.07, g, 0.025); for (let i = 0; i < 3; i++) bx(0.05, 0.004, 0.006, P('#f2f0e6', null, 0.8), 0, 0.085 + 0.0, 0.0 - i * 0.025 + 0.02, g, false).rotation.x = -0.3; bx(0.09, 0.012, 0.03, dk, 0, 0.1, -0.12, g, false);
  return g;
}
