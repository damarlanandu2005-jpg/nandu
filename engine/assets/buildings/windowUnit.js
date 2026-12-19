// Apartment window. windowUnit({w, h, grill, curtain, curtainCol, lit, open, wall, seed, sillPlant, detail, drawn}). Faces +z, origin at the sill's bottom centre (sill top is y=0.0), wall behind (-z).
// Parts: plastered reveal + lintel + projecting sill with drip, aluminium frame with two sliding glass panes on a track, a lit/dark room panel behind, curtain on a rod (cloth_<colour> palette, pleated, tied to the side when `drawn` < 1), MS grill (grill:1 straight bars, 2 bars + arched scroll) in front.
// wall:1 builds its own wall with a real opening (close shots). detail 'far' (default for the block's back/side windows: 0) drops small parts.
// userData.setLit(u 0..1): u>0.05 warm room light; u<=0.05 dark room that still keeps a faint blue night colour (never black). setOpen(u 0..1) slides pane 2. userData.litMat, size, curtain.
import {THREE, P, glass, add, group} from '../_kit.js';
import {bx, cyl, rbx} from '../../common.js';
import potPlant from '../nature/potPlant.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
const CURT = ['red', 'yellow', 'blue', 'green', 'pink', 'orange', 'purple', 'teal'];
// many equal boxes as one draw call
const many = (w, h, d, m, pts, p) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, d), m, pts.length), M = new THREE.Matrix4(); pts.forEach((q, i) => { M.makeTranslation(q[0], q[1], q[2]); im.setMatrixAt(i, M); }); im.castShadow = false; im.receiveShadow = true; p.add(im); return im; };
export default function windowUnit({w = 1.4, h = 1.1, grill = 1, curtain = 1, lit = 0.6, open = 0, wall = 0, seed = 1, curtainCol, sillPlant = 0, detail = 1, drawn = 0.65, wallCol = 'creampaint'} = {}) {
  const g = group(), col = curtainCol || CURT[seed % CURT.length];
  const frame = rep(P('#dcdad2', 'plasticwhite', 0.45), 1), alum = rep(P('#8c9298', 'steel', 0.4, 0.6), 1), iron = rep(P('#25252c', 'blackpaint', 0.45), 1), sill = rep(P('#b3a48c', 'stone', 0.7), 3, 1), plast = rep(P('#efdfae', wallCol, 0.92), 2, 2), dirt = rep(P('#8a7a68', 'cement', 0.9), 2, 1);
  const Y0 = wall ? 0.75 : 0, c = group(0, Y0 + h / 2, 0, g), T = 0.22;
  if (wall) { const W = w + 1.8, H = h + 1.5, wm = rep(P('#efdfae', wallCol, 0.92), 3, 3); bx(0.9, H, T, wm, -w / 2 - 0.45, H / 2, -T / 2, g); bx(0.9, H, T, wm, w / 2 + 0.45, H / 2, -T / 2, g); bx(w, Y0, T, wm, 0, Y0 / 2, -T / 2, g); bx(w, H - Y0 - h, T, wm, 0, Y0 + h + (H - Y0 - h) / 2, -T / 2, g); }
  // reveal (wall thickness inside the opening) and lintel
  for (const s of [-1, 1]) bx(0.03, h, T, plast, s * (w / 2 + 0.005), 0, -T / 2, c, false); bx(w, 0.03, T, plast, 0, h / 2 + 0.005, -T / 2, c, false); bx(w, 0.03, T, plast, 0, -h / 2 - 0.005, -T / 2, c, false);
  if (detail) { bx(w + 0.24, 0.06, 0.07, plast, 0, h / 2 + 0.1, 0.012, c, false); for (const s of [-1, 1]) bx(0.06, h + 0.1, 0.05, plast, s * (w / 2 + 0.07), 0.03, 0.01, c, false); }
  // room behind: lit/dark panel and a shallow box so the opening never shows through the building
  const gl = new THREE.MeshStandardMaterial({color: '#2a3248', emissive: '#ffc880', emissiveIntensity: 0, roughness: 0.5}); gl.userData.noWet = true;
  add(new THREE.PlaneGeometry(w - 0.06, h - 0.06), gl, 0, 0, -T + 0.02, c, false);
  if (detail) { const lm = new THREE.MeshStandardMaterial({color: '#e8dcc0', emissive: '#ffb860', emissiveIntensity: 0, roughness: 0.9}); lm.userData.noWet = true; lm.userData.pal = 'creampaint'; g.userData.wallMat = lm; }
  // aluminium frame (outer), two sliding panes, centre meeting stile, track
  const fz = -0.05; for (const s of [-1, 1]) bx(0.05, h, 0.07, frame, s * (w / 2 - 0.025), 0, fz, c, false); for (const s of [-1, 1]) bx(w, 0.05, 0.07, frame, 0, s * (h / 2 - 0.025), fz, c, false);
  const gm = glass(0.28, '#b6cfe2'), refl = new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide}); refl.userData.noWet = true;
  const pane = (x, z) => { const p = group(x, 0, z, c), pw = w / 2 - 0.02; add(new THREE.PlaneGeometry(pw, h - 0.1), gm, 0, 0, 0, p, false); for (const s of [-1, 1]) { bx(0.03, h - 0.1, 0.04, frame, s * (pw / 2 - 0.015), 0, 0, p, false); bx(pw, 0.03, 0.04, frame, 0, s * ((h - 0.1) / 2 - 0.015), 0, p, false); }
    if (detail) { const rg = new THREE.PlaneGeometry(pw, h - 0.1, 1, 1), ca = rg.attributes.color; const cols = new Float32Array(4 * 4); const A = [0.16, 0.0, 0.1, 0.0]; for (let i = 0; i < 4; i++) cols.set([1, 1, 1, A[i]], i * 4); rg.setAttribute('color', new THREE.BufferAttribute(cols, 4)); const rm = new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide}); rm.userData.noWet = true; add(rg, rm, 0, 0, 0.003, p, false); } return p; };
  const p1 = pane(-w / 4 + 0.005, -0.02), p2 = pane(w / 4 - 0.005, 0.02); g.userData.p2 = p2;
  bx(0.04, h - 0.08, 0.06, frame, 0, 0, fz + 0.02, c, false); if (detail) { bx(w - 0.1, 0.012, 0.012, alum, 0, -h / 2 + 0.07, 0.04, c, false); const lk = bx(0.02, 0.05, 0.02, alum, 0.03, 0.0, 0.05, c, false); }
  // curtain on a rod behind the glass: pleated, drawn to the sides
  if (curtain) { const cm = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.96, side: THREE.DoubleSide}); cm.userData.pal = 'cloth_' + col; cm.userData.noWet = false; const ch = h - 0.1, cz = -0.11, mk = (cw, x, k) => { const nx = Math.max(10, Math.round(cw * 36)), cg = new THREE.PlaneGeometry(cw, ch, nx, 6), p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) / cw + 0.5) * 11 + k, y = p.getY(i) / ch + 0.5; p.setZ(i, Math.sin(u * 3.1416 * 2) * 0.022 * (0.6 + 0.4 * y)); p.setX(i, p.getX(i) * (1 - 0.06 * (1 - y))); } cg.computeVertexNormals(); return add(cg, cm, x, -0.02, cz, c, false); };
    const dw = Math.min(1, Math.max(0.15, drawn)) * 0.5 * (w - 0.1); const a = mk(dw * 0.95, -w / 2 + 0.05 + dw * 0.475, 0), b = mk(dw * 0.95, w / 2 - 0.05 - dw * 0.475, 2); // two halves drawn to the sides
    for (const s of [-1, 1]) { const tie = bx(0.05, 0.025, 0.05, rep(P('#e8c44a', 'brass', 0.5), 1), s * (w / 2 - 0.05 - dw), -0.1, cz + 0.03, c, false); }
    cyl(0.012, 0.012, w - 0.06, alum, 0, h / 2 - 0.035, cz - 0.01, c, 6).rotation.z = Math.PI / 2; g.userData.curtain = cm;
    const sh = new THREE.MeshStandardMaterial({color: '#f4eee0', roughness: 0.95, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false}); sh.userData.noWet = true; add(new THREE.PlaneGeometry(w - 0.12, h - 0.14), sh, 0, -0.02, cz - 0.03, c, false); g.userData.sheer = sh; }
  // MS grill outside: bars, three rails, side posts, scroll arcs
  if (grill) { const n = Math.round(w / 0.1), pts = []; for (let i = 1; i < n; i++) pts.push([-w / 2 + i * w / n, 0, 0.07]); many(0.014, h - 0.06, 0.014, iron, pts, c); for (const y of [-h / 2 + 0.03, h / 2 - 0.03, 0]) bx(w, 0.026, 0.03, iron, 0, y, 0.07, c, false); for (const s of [-1, 1]) bx(0.03, h, 0.03, iron, s * (w / 2 - 0.015), 0, 0.07, c, false);
    if (grill === 2 || detail) for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.05, 0.007, 6, 16), iron, -w / 2 + (i + 0.5) * w / 3, h / 4, 0.085, c, false);
    if (detail) { for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.05, 0.007, 6, 16), iron, -w / 2 + (i + 0.5) * w / 3, -h / 4, 0.085, c, false); } }
  // sill: projecting stone slab with front drip, stain below
  rbx(w + 0.24, 0.07, 0.3, sill, 0, Y0 - 0.0 - 0.035, 0.07, g, 0.015); rbx(w + 0.1, 0.05, 0.26, rep(P('#9a8c76', 'stone', 0.8), 2, 1), 0, Y0 - 0.1, 0.04, g, 0.01); bx(w + 0.26, 0.025, 0.03, sill, 0, Y0 - 0.07, 0.2, g, false);
  if (detail) { const st = bx(w * 0.7, 0.35, 0.004, dirt, 0, Y0 - 0.25, 0.003, g, false); st.material = new THREE.MeshBasicMaterial({color: '#6a5a48', transparent: true, opacity: 0.12, depthWrite: false}); st.material.userData.noWet = true; }
  if (sillPlant) { const p = potPlant({kind: ['moneyplant', 'tulsi', 'croton'][seed % 3], size: 0.5, seed}); p.position.set(w / 2 - 0.2, Y0 + 0.0, 0.14); g.add(p); }
  const warm = new THREE.Color('#ff9a4a'), cool = new THREE.Color('#34476c');
  const setLit = (u) => { const on = u > 0.05; gl.emissive.set(on ? '#ffc880' : '#3a5488'); gl.emissiveIntensity = on ? 1.1 + u * 1.5 : 0.12; gl.color.set(on ? '#5a4630' : '#2a3248');
    if (g.userData.curtain) { g.userData.curtain.emissive = (on ? warm : cool).clone().multiplyScalar(on ? 0.25 + u * 0.4 : 0.05); if (g.userData.sheer) { g.userData.sheer.emissive = (on ? warm : cool).clone().multiplyScalar(on ? 0.2 + u * 0.3 : 0.03); }; } g.userData.lit = on; };
  const setOpen = (u) => { p2.position.x = w / 4 - 0.005 - u * (w / 2 - 0.08); p2.position.z = 0.02 + 0; };
  setLit(lit); setOpen(open); g.userData.setLit = setLit; g.userData.setOpen = setOpen; g.userData.litMat = gl; g.userData.size = [w, h]; return g;
}
