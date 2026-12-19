// AC tourist bus (the kind real-estate ventures hire), nose +x, length ~11, width 2.5, roof ~3.2.
// bus({stripe:'red'|'teal'|'ochre', door: 1|-1 (side of the door, +z or -z), banner: [text, text, text] | null, size})
// Real glass with rows of seats inside, roof AC unit, mirrors on arms, destination board, wipers, folding door with steps.
// userData.setRoll(dist) turns the wheels, userData.setDoor(0..1) opens the door, userData.doorPos (local point at the bottom step),
// userData.top (roof), userData.bannerZ. Banner text needs the story's Telugu font loaded as 'NT' before building (falls back otherwise).
import {THREE, mat, add, group, cyl, bx, rbx, canvasTex} from '../../common.js';
const PAINT = {red: ['#c4452f', 'redpaint'], teal: ['#2f8480', 'teal'], ochre: ['#d99a38', 'ochre']};
const P = (m, p) => { m.userData.pal = p; return m; };
function bannerTex(parts) {
  return canvasTex(2048, 284, (c, w, h) => {
    c.fillStyle = '#fff8e8'; c.fillRect(0, 0, w, h);
    const blocks = [[0, 540, '#d8231f', '#fff'], [540, 860, '#ffd23c', '#7a1408'], [1400, 648, '#1e6fd0', '#fff']];
    blocks.forEach(([x, bw, bg, fg], i) => { c.fillStyle = bg; c.fillRect(x, 0, bw, h); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x, 0, bw, 18); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, h - 18, bw, 18);
      const txt = parts[i] ?? ''; let fs = i === 1 ? 130 : 118; c.font = `800 ${fs}px NT, sans-serif`; while (c.measureText(txt).width > bw - 50 && fs > 40) { fs -= 4; c.font = `800 ${fs}px NT, sans-serif`; }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = i === 1 ? '#fff6d0' : 'rgba(0,0,0,.45)'; c.strokeText(txt, x + bw / 2, h / 2 + 6); c.fillStyle = fg; c.fillText(txt, x + bw / 2, h / 2 + 6); });
    // little biryani pot picture in the yellow block corner
    c.fillStyle = '#7a3a12'; c.beginPath(); c.ellipse(1360, 190, 30, 22, 0, 0, 7); c.fill(); c.fillStyle = '#f2a238'; c.beginPath(); c.ellipse(1360, 171, 26, 10, 0, 0, 7); c.fill();
    c.strokeStyle = '#3a2a20'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); for (const x of [24, w - 24]) for (const y of [24, h - 24]) { c.fillStyle = '#c8ccd2'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
  });
}
export const BOARD = ['ఫ్రీ ఏసీ బస్!', 'ఫ్రీ మటన్ బిర్యానీ!', 'సండే వెంచర్ విజిట్!'];
export default function bus({stripe = 'red', door = 1, banner = null, size = 1} = {}) {
  if (banner === 'board') banner = BOARD;
  const root = group(), g = group(0, 0, 0, root); g.scale.setScalar(size);
  const L = 11, Wd = 2.5, H = 3.2, floor = 0.95, [sc, sp] = PAINT[stripe] ?? PAINT.red;
  const body = P(mat('#f1ece0', 0.35, 0.2), 'carpaint'), str = P(mat(sc, 0.4, 0.1), sp), black = P(mat('#1c1c22', 0.6), 'blackpaint'), rub = mat('#141418', 0.95), chrome = mat('#d9dde2', 0.2, 1);
  const glassM = new THREE.MeshPhysicalMaterial({color: '#bcd8e8', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.38, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false}); glassM.userData.noWet = true;
  const tint = new THREE.MeshPhysicalMaterial({color: '#6f8fa8', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false}); tint.userData.noWet = true;
  // chassis skirt and lower body up to the window line (1.75); the cabin above is glass with pillars
  bx(L - 0.2, 0.35, Wd - 0.15, black, 0, 0.62, 0, g);
  const winY0 = 1.78, winY1 = 2.78;
  const dx = 4.25, dW = 0.95, segs = (s) => (s === door ? [[-L / 2, dx - dW / 2], [dx + dW / 2, L / 2]] : [[-L / 2, L / 2]]);   // the door side has a gap
  for (const s of [-1, 1]) {
    for (const [a, b] of segs(s)) { const w = b - a, m = (a + b) / 2; rbx(w, winY0 - 0.75, 0.08, body, m, (winY0 + 0.75) / 2, s * Wd / 2, g, 0.03);
      bx(w - 0.04, 0.16, 0.1, str, m, winY0 - 0.12, s * (Wd / 2 + 0.005), g, false); bx(w - 0.04, 0.07, 0.1, str, m, 0.98, s * (Wd / 2 + 0.005), g, false); }
    rbx(L, H - winY1, 0.08, body, 0, (H + winY1) / 2, s * Wd / 2, g, 0.03);
    add(new THREE.PlaneGeometry(L - 1.6, winY1 - winY0), tint, -0.45, (winY0 + winY1) / 2, s * (Wd / 2 - 0.01), g, false).rotation.y = s > 0 ? 0 : Math.PI;
    for (let i = 0; i <= 7; i++) bx(0.09, winY1 - winY0, 0.1, black, -5.25 + i * 1.22, (winY0 + winY1) / 2, s * Wd / 2, g, false);
  }
  // front: big windscreen, grille, lights, destination board
  const fx = L / 2; rbx(0.1, winY0 - 0.6, Wd, body, fx, (winY0 + 0.6) / 2, 0, g, 0.04);
  const ws = add(new THREE.PlaneGeometry(Wd - 0.16, H - winY0 - 0.42), glassM, fx + 0.03, (winY0 + H - 0.42) / 2, 0, g, false); ws.rotation.y = Math.PI / 2;
  rbx(0.1, 0.4, Wd, body, fx, H - 0.2, 0, g, 0.04);
  const dest = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#120808'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff9a2a'; for (let i = 0; i < 46; i++) for (let j = 0; j < 5; j++) if ((i * 7 + j * 3) % 5 < 3 && i % 9 !== 8) { c.beginPath(); c.arc(16 + i * 10.5, 14 + j * 9, 3, 0, 7); c.fill(); } });
  add(new THREE.PlaneGeometry(1.7, 0.26), new THREE.MeshStandardMaterial({map: dest, emissive: '#ff8a20', emissiveMap: dest, emissiveIntensity: 0.6}), fx + 0.06, H - 0.2, 0, g, false).rotation.y = Math.PI / 2;
  bx(0.06, 0.32, 1.3, black, fx + 0.06, 1.05, 0, g, false); bx(0.06, 0.08, Wd - 0.1, str, fx + 0.05, 1.45, 0, g, false); bx(0.06, 0.05, Wd - 0.1, str, fx + 0.05, 1.33, 0, g, false); bx(0.04, 0.16, 0.45, mat('#f4f4ee', 0.6), fx + 0.24, 0.45, 0, g, false); for (let k = 0; k < 4; k++) bx(0.03, 0.03, 1.2, chrome, fx + 0.1, 0.94 + k * 0.08, 0, g, false);
  const head = new THREE.MeshStandardMaterial({color: '#fff6dc', emissive: '#fff0b0', emissiveIntensity: 0.4, roughness: 0.2}), tail = new THREE.MeshStandardMaterial({color: '#b01418', emissive: '#e02020', emissiveIntensity: 0.35, roughness: 0.3});
  for (const s of [-1, 1]) { rbx(0.1, 0.2, 0.42, head, fx + 0.05, 1.05, s * 0.95, g, 0.06); bx(0.06, 0.1, 0.18, mat('#e8a020', 0.4), fx + 0.06, 0.85, s * 1.05, g, false); }
  rbx(0.26, 0.26, Wd + 0.06, black, fx + 0.1, 0.6, 0, g, 0.08); 
  for (const s of [-1, 1]) { const wp = bx(0.03, 0.03, 0.9, black, fx + 0.08, winY0 + 0.1, s * 0.5, g, false); wp.rotation.x = s * 0.5; }
  for (const s of [-1, 1]) { const arm = bx(0.5, 0.04, 0.04, black, fx + 0.25, H - 0.35, s * (Wd / 2 + 0.05), g, false); arm.rotation.z = -0.5; rbx(0.06, 0.42, 0.22, black, fx + 0.48, H - 0.78, s * (Wd / 2 + 0.12), g, 0.03); add(new THREE.PlaneGeometry(0.18, 0.36), mat('#cfe0ee', 0.05, 1), fx + 0.44, H - 0.78, s * (Wd / 2 + 0.12), g, false).rotation.y = -Math.PI / 2; }
  // back
  const bkx = -L / 2; rbx(0.1, H - 0.6, Wd, body, bkx, (H + 0.6) / 2, 0, g, 0.04); add(new THREE.PlaneGeometry(Wd - 0.5, 0.8), tint, bkx - 0.06, 2.3, 0, g, false).rotation.y = -Math.PI / 2;
  for (const s of [-1, 1]) rbx(0.08, 0.5, 0.22, tail, bkx - 0.04, 1.1, s * 1.0, g, 0.04); bx(0.06, 0.07, Wd, str, bkx - 0.04, 1.55, 0, g, false); rbx(0.26, 0.26, Wd + 0.06, black, bkx - 0.1, 0.6, 0, g, 0.08);
  bx(0.03, 0.18, 0.55, mat('#f6d44a', 0.6), bkx - 0.07, 0.95, 0, g, false); for (const z of [0.85, 1.05]) bx(0.04, 2.0, 0.04, chrome, bkx - 0.1, 2.05, z, g, false); for (let k = 0; k < 7; k++) bx(0.04, 0.03, 0.24, chrome, bkx - 0.1, 1.2 + k * 0.28, 0.95, g, false);
  const rw = bx(0.03, 0.03, 0.8, black, bkx - 0.08, 1.95, -0.3, g, false); rw.rotation.x = 0.4;
  // roof with the AC unit
  rbx(L, 0.1, Wd, body, 0, H, 0, g, 0.05); rbx(3.2, 0.3, 1.6, P(mat('#e4ddd0', 0.5), 'carpaint'), -0.8, H + 0.18, 0, g, 0.1);
  for (let k = 0; k < 6; k++) bx(0.36, 0.02, 1.3, black, -2.1 + k * 0.52, H + 0.34, 0, g, false);
  // inside: floor, aisle, rows of seats with headrests, a curtain or two, the driver's seat and wheel
  bx(L - 0.3, 0.06, Wd - 0.2, P(mat('#3a3028', 0.95), 'leather'), 0, floor + 0.55, 0, g, false);
  const seat = P(mat('#8a2a2a', 0.9), 'leather'), seat2 = mat('#c8b8a0', 0.9);
  for (let r = 0; r < 9; r++) for (const z of [-0.9, -0.48, 0.48, 0.9]) { const x = 3.2 - r * 0.98; if (door * z > 0 && x > 2.6) continue; const s1 = rbx(0.42, 0.14, 0.38, seat, x, floor + 0.98, z, g, 0.04); s1.castShadow = false; const b1 = rbx(0.12, 0.75, 0.38, seat, x - 0.2, floor + 1.4, z, g, 0.04); b1.castShadow = false; bx(0.13, 0.16, 0.36, seat2, x - 0.2, floor + 1.72, z, g, false); }
  rbx(0.5, 0.16, 0.45, seat, 4.4, floor + 1.05, -door * 0.75, g, 0.05); const sw = add(new THREE.TorusGeometry(0.22, 0.03, 8, 20), black, 4.95, floor + 1.45, -door * 0.75, g, false); sw.rotation.y = Math.PI / 2; sw.rotation.x = 0.5;
  bx(0.5, 0.5, Wd - 0.2, black, 5.15, floor + 0.85, 0, g, false);
  for (const s of [-1, 1]) for (const x of [-3.5, 0.2]) { const cu = bx(0.5, 0.95, 0.02, P(mat('#2f7a9a', 0.95), 'teal'), x, (winY0 + winY1) / 2, s * (Wd / 2 - 0.08), g, false); cu.castShadow = false; }
  // the door: two glass leaves on the door side near the front, with steps
  const dz = door * (Wd / 2 + 0.01), dgrp = group(dx, 0, dz, g); const leaves = [];
  for (const k of [-1, 1]) { const lf = group(k * dW / 4, 0, 0, dgrp); add(new THREE.PlaneGeometry(dW / 2 - 0.03, H - 1.0), glassM, 0, (H - 1.0) / 2 + 0.75, 0, lf, false); bx(dW / 2, 0.06, 0.05, black, 0, 0.78, 0, lf, false); bx(dW / 2, 0.06, 0.05, black, 0, H - 0.25, 0, lf, false); bx(0.05, H - 1.0, 0.05, black, k * (dW / 4 - 0.02), (H - 1.0) / 2 + 0.75, 0, lf, false); leaves.push([lf, k]); }
  // cut the body where the door is: a dark doorway box behind the glass so the side panel does not show through
  const dark = mat('#2a2420', 0.95); bx(0.06, H - 0.9, 0.7, dark, dx + dW / 2 + 0.1, (H - 0.9) / 2 + 0.7, door * (Wd / 2 - 0.4), g, false);   // the driver's cabin wall seen through the door
  for (const e of [-1, 1]) bx(0.06, winY1 - 0.7, 0.1, black, dx + e * dW / 2, (winY1 + 0.7) / 2, door * Wd / 2, g, false);
  for (let k = 0; k < 2; k++) bx(dW - 0.1, 0.06, 0.3, P(mat('#6a6a72', 0.6, 0.5), 'blackpaint'), dx, 0.42 + k * 0.32, door * (Wd / 2 - 0.1 - k * 0.22), g);
  bx(0.04, 1.3, 0.04, chrome, dx - dW / 2 + 0.05, 1.5, door * (Wd / 2 - 0.12), g, false);
  // wheels: front pair, double rear pair, arches
  const wheels = [], tyreG = new THREE.CylinderGeometry(0.5, 0.5, 0.32, 24), hubG = new THREE.CylinderGeometry(0.26, 0.26, 0.34, 16);
  for (const x of [3.5, -2.9, -3.95]) for (const s of [-1, 1]) { const w = group(x, 0.5, s * (Wd / 2 - 0.14), g); const ty = add(tyreG, rub, 0, 0, 0, w); ty.rotation.x = Math.PI / 2; const hb = add(hubG, chrome, 0, 0, 0, w, false); hb.rotation.x = Math.PI / 2;
    for (let k = 0; k < 6; k++) { const n = add(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 6), black, Math.cos(k / 6 * 6.283) * 0.17, Math.sin(k / 6 * 6.283) * 0.17, 0, w, false); n.rotation.x = Math.PI / 2; } wheels.push(w);
    const arch = add(new THREE.TorusGeometry(0.6, 0.05, 6, 16, Math.PI), black, x, 0.5, s * (Wd / 2 + 0.02), g, false); }
  // banner on both sides (flex sheet tied under the windows, with ropes)
  if (banner) { const tx = bannerTex(banner), bm = new THREE.MeshStandardMaterial({map: tx, roughness: 0.75}); bm.userData.noWet = true;
    for (const s of [-1, 1]) { const b = add(new THREE.PlaneGeometry(7.2, 1.0), bm, -1.15, 1.25, s * (Wd / 2 + 0.06), g, false); b.rotation.y = s > 0 ? 0 : Math.PI; } }
  root.userData = {top: H * size, length: L * size, width: Wd * size, door, bannerZ: Wd / 2 + 0.06, doorPos: new THREE.Vector3(dx, 0.1, door * (Wd / 2 + 0.5)).multiplyScalar(size),
    setRoll(dist) { const a = -dist / (0.5 * size); wheels.forEach((w) => { w.rotation.z = a; }); },
    setDoor(u) { leaves.forEach(([lf, k]) => { lf.position.x = k * (dW / 4 + u * dW * 0.42); lf.position.z = door * u * 0.12; }); },
    state(s) { if (s === 'open') this.setDoor(1); }};
  return root;
}
