// Lift front in the core, on the corridor side. lift({floor, open, lit, seed}).
// Origin (CONTRACT): x=0, z=0 at the core front-wall line, y=0 at the floor. Builds the core wall from x 0.4 to 3.0 (wall pillar 0.4..0.65, lift bay 0.65..3.0, bay centre x=1.825)
// with granite surround, steel sliding doors (setOpen(u)), floor display (setFloor(n)), call panel, notices, and a lit cabin visible behind the doors. Faces +z, wall behind.
// userData.setOpen(u), setFloor(n), setLit(u), setNight(u), update(t), doorX (1.825), top.
import {THREE, P, glow, label, add, group, canvasTex, rr} from '../_kit.js';
import {bx, cyl, rbx} from '../../common.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
const digits = (n) => canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#080202'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3a22'; c.font = 'bold 96px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff2a10'; c.shadowBlur = 12; c.fillText(String(n), w / 2, h / 2 + 6); });
export default function lift({floor = 4, open = 0, lit = 1, seed = 1, h = 2.82} = {}) {
  const g = group(), CX = 1.825, DW = 0.56, DH = 2.1, OPW = 1.12, T = 0.22, H = h;
  const wm = rep(P('#efdfae', 'plaster', 0.92), 3, 3), dado = rep(P('#8a8078', 'granite', 0.5), 6, 3), steel = rep(P('#b4bac2', 'steel', 0.3, 0.6), 1, 3), gran = rep(P('#7a7068', 'granite', 0.35), 5, 8), dk = P('#25252c', 'blackpaint', 0.45);
  // wall: pillar 0.4..0.65, side panels, header above the door
  const sideA = CX - OPW / 2 - 0.65, sideB = 3.0 - (CX + OPW / 2);
  bx(0.25, H, T, wm, 0.525, H / 2, -T / 2, g); bx(sideA, H, T, wm, 0.65 + sideA / 2, H / 2, -T / 2, g); bx(sideB, H, T, wm, CX + OPW / 2 + sideB / 2, H / 2, -T / 2, g);
  bx(OPW, H - DH - 0.1, T, wm, CX, DH + 0.1 + (H - DH - 0.1) / 2, -T / 2, g);
  // granite cladding (lobby): dado and a frame round the door
  bx(0.4, 0.9, 0.03, gran, 0.525, 0.45, 0.015, g, false); 
  for (const [x0, x1] of [[0.65, CX - OPW / 2 - 0.16], [CX + OPW / 2 + 0.16, 3.0]]) bx(x1 - x0, 0.9, 0.03, dado, (x0 + x1) / 2, 0.45, 0.015, g, false);
  bx(2.35, 0.03, 0.04, steel, CX, 0.91, 0.02, g, false);
  for (const s of [-1, 1]) bx(0.16, DH + 0.12, T + 0.05, gran, CX + s * (OPW / 2 + 0.08), (DH + 0.12) / 2, 0.012, g); bx(OPW + 0.32, 0.18, T + 0.05, gran, CX, DH + 0.09 + 0.06, 0.012, g);
  bx(OPW + 0.1, 0.03, 0.34, steel, CX, 0.015, 0.1, g, false);                  // sill plate
  bx(2.35, 0.06, T + 0.03, P('#f2efe6', 'whitepaint', 0.8), 1.825, H - 0.03, 0.015, g, false);   // cornice
  // cabin behind the doors (lit); shaft box
  const cab = group(CX, 0, -T - 0.05, g), cw = new THREE.MeshStandardMaterial({color: '#e9dfc8', emissive: '#ffe2b0', emissiveIntensity: 0.55 * lit, roughness: 0.6}); cw.userData.noWet = true; cw.userData.pal = null;
  const CW = 1.1, CD = 1.35; bx(CW, DH, 0.04, cw, 0, DH / 2, -CD, cab, false); for (const s of [-1, 1]) bx(0.04, DH, CD, cw, s * CW / 2, DH / 2, -CD / 2, cab, false);
  const ceilM = new THREE.MeshStandardMaterial({color: '#fff6e0', emissive: '#fff0d0', emissiveIntensity: 1.1 * lit, roughness: 0.6}); ceilM.userData.noWet = true; bx(CW, 0.03, CD, ceilM, 0, DH, -CD / 2, cab, false);
  bx(CW, 0.02, CD, rep(P('#8a7f78', 'darktiles', 0.5), 2), 0, 0.01, -CD / 2, cab, false);
  bx(0.8, 1.0, 0.01, new THREE.MeshStandardMaterial({map: canvasTex(64, 96, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d8dee4'); gr.addColorStop(0.5, '#a8b4bc'); gr.addColorStop(1, '#c8d0d6'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(w * 0.15, 0, w * 0.12, h); }), emissive: '#8a98a2', emissiveIntensity: 0.25, metalness: 0.3, roughness: 0.2}), 0, 1.25, -CD + 0.03, cab, false); bx(0.9, 0.04, 0.05, steel, 0, 0.9, -CD + 0.05, cab, false);
  for (const s of [-1, 1]) bx(0.04, 0.04, CD - 0.2, steel, s * (CW / 2 - 0.04), 0.9, -CD / 2, cab, false);
  { const pn = bx(0.02, 0.5, 0.18, steel, CW / 2 - 0.02, 1.2, -0.45, cab, false); for (let i = 0; i < 6; i++) cyl(0.012, 0.012, 0.01, glow(i === 2 ? '#ff9a3a' : '#ffe0a0', 0.6), CW / 2 - 0.035, 1.38 - i * 0.06, -0.45 + (i % 2 ? 0.035 : -0.035), cab, 8).rotation.z = Math.PI / 2; }
  const pl = new THREE.PointLight('#ffe2b0', 0, 4, 2); pl.position.set(CX, 1.8, -0.3); pl.visible = false; g.add(pl);
  // sliding doors
  const doors = []; for (const s of [-1, 1]) { const d = group(CX + s * DW / 2, 0, 0.0, g); bx(DW - 0.005, DH, 0.05, steel, 0, DH / 2, 0, d); for (const x of [-0.14, 0.0, 0.14]) bx(0.01, DH - 0.12, 0.008, P('#8a9098', 'steel', 0.4, 0.5), x, DH / 2, 0.028, d, false);
    bx(DW - 0.03, 0.012, 0.01, P('#8a9098', 'steel', 0.4, 0.5), 0, DH * 0.55, 0.027, d, false); bx(DW - 0.005, 0.1, 0.055, P('#8a9098', 'steel', 0.4, 0.5), 0, 0.05, 0.0, d, false); d.userData.s = s; doors.push(d); }
  // display above the door (emissive digits), arrow; floor label
  const disp = new THREE.MeshStandardMaterial({map: digits(floor), emissive: '#ffffff', emissiveMap: digits(floor), emissiveIntensity: 1.6, roughness: 0.4}); disp.userData.noWet = true;
  rbx(0.3, 0.2, 0.05, P('#25252c', 'glossblack', 0.4), CX, DH + 0.36, 0.045, g, 0.012); add(new THREE.PlaneGeometry(0.15, 0.15), disp, CX - 0.04, DH + 0.36, 0.073, g, false);
  const arrowM = glow('#ff3a22', 1.6); const ar = add(new THREE.ConeGeometry(0.03, 0.05, 3), arrowM, CX + 0.08, DH + 0.36, 0.074, g, false); ar.rotation.z = 0;
  // call panel on the wall to the right of the door, notices
  const px = CX + OPW / 2 + 0.34; rbx(0.12, 0.3, 0.03, P('#b4bac2', 'steel', 0.3, 0.6), px, 1.1, 0.016, g, 0.01);
  const btn = [glow('#ffb04a', 0.5), glow('#ffb04a', 0.5)]; for (let i = 0; i < 2; i++) { cyl(0.027, 0.027, 0.018, P('#c8c4b8', 'steel', 0.3, 0.6), px, 1.18 - i * 0.12, 0.036, g, 16).rotation.x = Math.PI / 2; const gl = cyl(0.016, 0.016, 0.02, btn[i], px, 1.18 - i * 0.12, 0.04, g, 12); gl.rotation.x = Math.PI / 2; }
  for (const [y, d] of [[1.18, 1], [1.06, -1]]) { const a = add(new THREE.ConeGeometry(0.012, 0.02, 3), dk, px, y, 0.052, g, false); a.rotation.z = d > 0 ? 0 : Math.PI; }
  add(new THREE.PlaneGeometry(0.26, 0.2), new THREE.MeshStandardMaterial({map: label('', 256, 200, '#f6f0d8', '#b01818', 'bold 26px sans-serif', (c, w, h) => { c.strokeStyle = '#b01818'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#b01818'; c.font = 'bold 28px sans-serif'; c.textAlign = 'center'; c.fillText('NOTICE', w / 2, 40); c.font = 'bold 22px sans-serif'; c.fillText('FIRE: DO NOT', w / 2, 96); c.fillText('USE THE LIFT', w / 2, 126); c.fillStyle = '#222'; c.fillText('MAX 6 PERSONS', w / 2, 168); }), roughness: 0.6}), px, 1.55, 0.012, g, false);
  add(new THREE.PlaneGeometry(0.4, 0.07), new THREE.MeshStandardMaterial({map: label('LIFT', 192, 40, '#1e3a6a', '#f6f0d8', 'bold 30px sans-serif'), roughness: 0.5}), CX, DH + 0.6, 0.012, g, false);
  const setOpen = (u) => { const k = Math.min(1, Math.max(0, u)); doors[0].position.x = CX - DW / 2 - k * DW * 0.9; doors[1].position.x = CX + DW / 2 + k * DW * 0.9; pl.visible = k > 0.02; pl.intensity = 6 * lit * k; };
  const setFloor = (n) => { const t = digits(n); disp.map = t; disp.emissiveMap = t; disp.needsUpdate = true; g.userData.floor = n; };
  const setLit = (u) => { cw.emissiveIntensity = 0.55 * u; ceilM.emissiveIntensity = 1.1 * u; };
  const setNight = (u) => { for (const b of btn) b.emissiveIntensity = 0.5 + u * 1.0; disp.emissiveIntensity = 1.2 + u * 1.2; };
  g.userData.setOpen = setOpen; g.userData.setFloor = setFloor; g.userData.setLit = setLit; g.userData.setNight = setNight; g.userData.doorX = CX; g.userData.top = H; g.userData.update = () => {};
  setOpen(open); setFloor(floor); return g;
}
