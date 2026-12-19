// Balcony front: MS grill with curtains. gardenGrill({w, h, curtain:1, gap:0.5, gapAt:0.2, col:'yellow'}). Origin: centre of the grill's bottom edge, outside is -z, the room side is +z (curtain hangs inside the grill).
// Grill: bottom rail, top rail, vertical bars with scroll pattern and square panels, rusty feet. Curtains: rod + rings, two pleated panels, tie-back; `gap` (0..1) opens a peeping gap at gapAt (-0.5..0.5 of the width).
// userData.peep = world-local point of the gap (where the magnifying glass goes), update(t, world) sways the curtain a little.
import {THREE, P, add, group, canvasTex, rr, bx, cyl, tube, rbx, rep, V, TAU, drape, clothMat, printMat} from './_roomkit.js';
export default function gardenGrill({w = 4.0, h = 1.1, curtain = 1, gap = 0.45, gapAt = 0.15, col = 'yellow', rodH = 2.45, seed = 1} = {}) {
  const g = group(), iron = rep(P('#25252c', 'blackpaint', 0.45), 1), rust = rep(P('#6a3a22', 'bootleather', 0.8), 1), n = Math.round(w / 0.11);
  // grill 1.1 high on a 1.0 m parapet is added by the caller; this is the grill itself starting at y 0
  bx(w, 0.04, 0.05, iron, 0, 0.02, -0.02, g); bx(w, 0.045, 0.05, iron, 0, h - 0.02, -0.02, g); bx(w, 0.03, 0.03, iron, 0, h * 0.5, -0.02, g);
  for (let i = 0; i <= n; i++) { const x = -w / 2 + i * w / n; bx(0.014, h - 0.06, 0.014, iron, x, h / 2, -0.02, g, false); if (i < n) { const px = x + w / n / 2; const sq = add(new THREE.TorusGeometry(0.035, 0.005, 5, 4), iron, px, h * 0.5 + 0.17, -0.02, g, false); sq.rotation.z = Math.PI / 4; const sc = add(new THREE.TorusGeometry(0.03, 0.004, 6, 16, Math.PI * 1.5), iron, px, h * 0.5 - 0.17, -0.02, g, false); sc.rotation.z = i * 1.3; } }
  for (let i = 0; i <= n; i += 2) add(new THREE.SphereGeometry(0.014, 8, 6), iron, -w / 2 + i * w / n, h - 0.03, -0.02, g, false); for (const s of [-1, 1]) bx(0.05, h, 0.05, iron, s * (w / 2 - 0.01), h / 2, -0.02, g);
  for (let i = 0; i < 6; i++) { const rx = bx(0.04 + rr(i, 1) * 0.1, 0.03, 0.006, rust, -w / 2 + rr(i, 2) * w, 0.02 + rr(i, 3) * 0.05, 0.007, g, false); rx.material.transparent = true; rx.material.opacity = 0.7; }
  // curtains hang on a rod high above, passing behind the grill top
  const sway = [];
  if (curtain) { const brass = rep(P('#c8962e', 'brass', 0.3, 0.8), 1), z = 0.18; tube(V(-w / 2 - 0.05, rodH, z), V(w / 2 + 0.05, rodH, z), 0.012, 0.012, brass, g, 8); for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.03, 10, 8), brass, s * (w / 2 + 0.05), rodH, z, g, false);
    const gm = clothMat(col), floral = printMat((c, cw, ch) => { c.fillStyle = {yellow: '#e8c860', green: '#7ab88a', pink: '#e8a0b8'}[col] ?? '#e8c860'; c.fillRect(0, 0, cw, ch); for (let i = 0; i < 28; i++) { const x = rr(i, 1) * cw, y = rr(i, 2) * ch; c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.beginPath(); c.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 8, 5, a, 0, TAU); c.fill(); } c.fillStyle = '#c8602a'; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); } for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(80,120,60,.35)'; c.fillRect(rr(i, 5) * cw, rr(i, 6) * ch, 3, 30); } c.fillStyle = 'rgba(110,80,40,.12)'; for (let i = 0; i < 6; i++) c.fillRect(i * 40, 0, 18, ch); });
    const top = rodH - 0.05, ch = top - 0.1, L = w / 2 + 0.05, gw = gap * 1.0, gc = gapAt * w; // panels: left from -L to gc-gw/2, right from gc+gw/2 to L
    const pw1 = Math.max(0.3, (gc - gw / 2) - (-L)), pw2 = Math.max(0.3, L - (gc + gw / 2));
    for (const [x0, pwid, k] of [[-L, pw1, 1], [gc + gw / 2, pw2, 2]]) { const geo = drape(pwid, ch, {pleats: Math.round(pwid * 6), seed: seed + k, amp: 0.05, seg: 48, hemWave: 0.012}); const m = new THREE.Mesh(geo, floral); m.position.set(x0 + pwid / 2, 0.1 + ch / 2, z); m.castShadow = true; g.add(m); sway.push(m); for (let i = 0; i < Math.round(pwid / 0.08); i++) add(new THREE.TorusGeometry(0.02, 0.004, 5, 10), brass, x0 + 0.04 + i * 0.08, rodH, z, g, false).rotation.y = Math.PI / 2; }
    // tie-back hold-back on the right panel edge
    const hb = add(new THREE.TorusGeometry(0.05, 0.01, 6, 14), P('#c8302c', 'cloth_red', 0.9), gc + gw / 2 + 0.05, 1.1, z, g, false); hb.rotation.y = Math.PI / 2;
    g.userData.peep = V(gc, 1.55, 0.14); g.userData.gapW = gw; }
  g.userData.update = (t) => { sway.forEach((m, i) => { m.rotation.z = Math.sin(t * 0.9 + i) * 0.006; m.position.z = 0.18 + Math.sin(t * 0.7 + i * 2) * 0.004; }); }; return g;
}
