// Boys' hostel building, front +z. hostel({floors, w, d, text}). Plastered floors with balconies and rails, windows with grills,
// clothes drying on the rails (sway in update), a black water tank and a dish on the roof, a sign board, a gate and compound wall in front.
// userData.top, gateZ (local z of the gate), gateX.
import {THREE, mat, add, group, cyl, bx, rbx, canvasTex, rr} from '../../common.js';
const P = (m, p) => { m.userData.pal = p; return m; };
export default function hostel({floors = 3, w = 12, d = 8, text = 'శ్రీ వెంకటేశ్వర బాయ్స్ హాస్టల్', seed = 1} = {}) {
  const g = group(), fh = 3, H = floors * fh, wall = P(mat('#ecdcb8', 0.85), 'plaster'), trim = P(mat('#2f8480', 0.6), 'teal'), dark = mat('#2a2630', 0.9), rail = P(mat('#25252c', 0.5, 0.4), 'blackpaint'), slab = P(mat('#b8b4ac', 0.9), 'concrete');
  bx(w, H, d, wall, 0, H / 2, -d / 2, g); bx(w + 0.3, 0.3, d + 0.3, slab, 0, 0.15, -d / 2, g);
  const glass = new THREE.MeshPhysicalMaterial({color: '#7a98b0', roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.7}); glass.userData.noWet = true;
  const clothes = [], cols = ['#e2432f', '#2f8fe0', '#f2c230', '#ffffff', '#3aa050', '#9a6ab8', '#ef8a1e', '#1a1a26'];
  for (let f = 0; f < floors; f++) { const y = f * fh;
    bx(w + 0.1, 0.22, d + 0.1, slab, 0, y + fh - 0.1, -d / 2, g, false);
    // windows and doors along the front
    for (let i = 0; i < 5; i++) { const x = -w / 2 + 1.2 + i * (w - 2.4) / 4; const door = f === 0 && i === 2;
      bx(door ? 1.3 : 1.1, door ? 2.3 : 1.2, 0.06, door ? P(mat('#9a6a3c', 0.7), 'wood') : dark, x, y + (door ? 1.15 + 0.3 : 1.6), 0.02, g, false);
      if (!door) { add(new THREE.PlaneGeometry(1.0, 1.1), glass, x, y + 1.6, 0.06, g, false); for (let k = 0; k < 5; k++) bx(0.03, 1.2, 0.04, rail, x - 0.4 + k * 0.2, y + 1.6, 0.1, g, false); bx(1.3, 0.12, 0.25, trim, x, y + 2.3, 0.12, g, false); } }
    if (f > 0) { // balcony slab, rail and drying clothes
      bx(w - 0.4, 0.15, 1.2, slab, 0, y + 0.05, 0.6, g); bx(w - 0.4, 0.06, 0.06, rail, 0, y + 1.05, 1.17, g, false);
      for (let k = 0; k <= 24; k++) bx(0.03, 0.95, 0.03, rail, -w / 2 + 0.25 + k * (w - 0.5) / 24, y + 0.6, 1.17, g, false);
      for (let k = 0; k < 7; k++) { if (rr(k + f * 7, seed) < 0.3) continue; const cl = group(-w / 2 + 1 + k * (w - 2) / 6, y + 1.08, 1.2, g); const sh = rr(k, f + seed) > 0.5;
        const m = P(mat(cols[(k * 3 + f) % 8], 0.95), 'clothwhite'); m.userData.pal = undefined; const piece = bx(sh ? 0.55 : 0.4, sh ? 0.6 : 0.9, 0.02, m, 0, -(sh ? 0.3 : 0.45), 0, cl, false); if (sh) bx(0.9, 0.18, 0.02, m, 0, -0.08, 0, cl, false); clothes.push(cl); } } }
  bx(w, 0.08, 0.3, trim, 0, fh - 0.3, 0.15, g, false);
  // roof: parapet, water tank, dish, stair room
  for (const [x, z, ww, dd] of [[0, 0, w, 0.15], [0, -d, w, 0.15], [-w / 2, -d / 2, 0.15, d], [w / 2, -d / 2, 0.15, d]]) bx(ww, 0.8, dd, wall, x, H + 0.4, z, g);
  bx(2.4, 2.2, 2.4, wall, w / 2 - 2, H + 1.1, -d + 1.6, g); cyl(0.7, 0.7, 1.3, P(mat('#25252c', 0.6), 'blackpaint'), -w / 2 + 2, H + 0.95, -d + 1.5, g, 18);
  for (let k = 0; k < 4; k++) add(new THREE.TorusGeometry(0.71, 0.03, 4, 18), mat('#3a3a44', 0.6), -w / 2 + 2, H + 0.45 + k * 0.33, -d + 1.5, g, false).rotation.x = Math.PI / 2;
  const dish = add(new THREE.SphereGeometry(0.4, 14, 8, 0, Math.PI * 2, 0, 0.9), mat('#e8e8e8', 0.4), 1, H + 1.0, -2, g); dish.rotation.x = -1.0; cyl(0.03, 0.03, 0.8, rail, 1, H + 0.5, -2.1, g, 6);
  // sign board above the ground floor
  const tx = canvasTex(1024, 160, (c, W, Hh) => { c.fillStyle = '#1e4fa0'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#f2c230'; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, Hh - 10); c.font = '800 78px NT, sans-serif'; let fs = 78; while (c.measureText(text).width > W - 60 && fs > 30) { fs -= 4; c.font = `800 ${fs}px NT, sans-serif`; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, W / 2, Hh / 2 + 4); });
  add(new THREE.PlaneGeometry(7, 1.1), new THREE.MeshStandardMaterial({map: tx, roughness: 0.6}), 0, fh - 0.85 + fh, 1.25, g, false);
  // compound wall with a gate in front (gate opening at x = 0)
  const cw = P(mat('#ecdcb8', 0.85), 'plaster'), gz = 4.5;
  for (const s of [-1, 1]) { bx(w / 2 - 1.5, 1.2, 0.25, cw, s * (w / 4 + 0.75), 0.6, gz, g); bx(w / 2 - 1.5, 0.12, 0.35, trim, s * (w / 4 + 0.75), 1.25, gz, g, false); rbx(0.5, 1.8, 0.5, cw, s * 1.5, 0.9, gz, g, 0.03); bx(0.6, 0.15, 0.6, trim, s * 1.5, 1.85, gz, g, false);
    bx(0.25, 1.2, gz, cw, s * w / 2, 0.6, gz / 2, g); }
  const gateM = P(mat('#25252c', 0.5, 0.4), 'blackpaint'); const leaf = group(-1.25, 0, gz, g); for (let k = 0; k < 8; k++) bx(0.04, 1.5, 0.04, gateM, 0.15 + k * 0.15, 0.8, 0, leaf, false); bx(1.25, 0.06, 0.05, gateM, 0.62, 1.5, 0, leaf, false); bx(1.25, 0.06, 0.05, gateM, 0.62, 0.2, 0, leaf, false); leaf.rotation.y = 1.9;
  const yard = add(new THREE.PlaneGeometry(w, gz), P(mat('#b8b4ac', 0.95), 'concrete'), 0, 0.02, gz / 2, g, false); yard.rotation.x = -Math.PI / 2; yard.material.userData.rep = [3, 1];
  // a bike parked in the yard is left to the story; potted plants by the door
  for (const s of [-1, 1]) { cyl(0.22, 0.16, 0.4, P(mat('#c4452f', 0.7), 'redpaint'), s * 1.3, 0.5, 0.6, g, 12); add(new THREE.IcosahedronGeometry(0.32, 1), P(mat('#4e8a24', 0.9), 'leaves'), s * 1.3, 0.95, 0.6, g); }
  g.userData = {top: H, gateZ: gz, gateX: 0, update(t, world) { const s = world ? 0.3 + world.wind.strength : 0.5; clothes.forEach((c, k) => { c.rotation.x = Math.sin(t * 2.2 + k) * 0.12 * s; }); }};
  return g;
}
