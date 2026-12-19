// Terrace (roof) of the apartment block. terrace({W, D, seed}). Origin at the centre of the roof slab top (y=0 is the terrace floor). Front (road side) is +z.
// Parapet 1.2 m all round with cap and drain spouts, 2 black plastic water tanks (x -15 and +15), 2 dish antennas (x -10 and +6) with TV masts, the lift machine room over the core (x -2.5..2.5), stair head-room door, a name board in Telugu and English on the front parapet, tube/bulb on the machine room, clothes of the roof, solar-less pipes.
// userData.setNight(u): board lamp + bulb glow. top = height of the machine room above the terrace.
import {THREE, P, label, add, group, canvasTex, rr} from '../_kit.js';
import {bx, cyl, tube, rbx} from '../../common.js';
import waterTank from './waterTank.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; }, V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
export default function terrace({W = 48, D = 14.3, seed = 1, x0 = -W / 2, x1 = W / 2} = {}) {
  const XA = Math.max(-W / 2, x0), XB = Math.min(W / 2, x1), XC = (XA + XB) / 2, XL = XB - XA, inX = (x, r = 0) => x + r >= XA && x - r <= XB;
  const g = group(), PH = 1.2, wall = rep(P('#efdfae', 'creampaint', 0.92), 8, 1), cap = rep(P('#b3a48c', 'stone', 0.8), 8, 1), conc = rep(P('#9a9890', 'concrete', 0.9), 6, 3), iron = P('#25252c', 'blackpaint', 0.45), white = P('#e6e4da', 'plasticwhite', 0.4), core = rep(P('#d8cdb4', 'plaster', 0.9), 3, 2);
  g.userData.lit = [];
  // roof floor: waterproofing screed with slope lines, parapet and cap
  bx(XL - 0.4, 0.04, D - 0.4, rep(P('#8d8b85', 'concrete', 0.95), 10, 5), XC, 0.02, 0, g, false);
  for (const z of [D / 2 - 0.1, -D / 2 + 0.1]) bx(XL, PH, 0.22, wall, XC, PH / 2, z, g);
  for (const x of [W / 2 - 0.1, -W / 2 + 0.1]) if (inX(x)) bx(0.22, PH, D, wall, x, PH / 2, 0, g);
  for (const z of [D / 2 - 0.1, -D / 2 + 0.1]) bx(XL + 0.1, 0.07, 0.3, cap, XC, PH + 0.035, z, g, false); for (const x of [W / 2 - 0.1, -W / 2 + 0.1]) if (inX(x)) bx(0.3, 0.07, D, cap, x, PH + 0.035, 0, g, false);
  for (let i = 0; i < 6; i++) if (inX(-W / 2 + 4 + i * 8.5)) bx(0.14, 0.2, 0.3, conc, -W / 2 + 4 + i * 8.5, 0.35, D / 2 + 0.0, g, false);   // drain spouts
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(0.012, 0.9, 0.01, iron, 0, 0, 0, g, false).visible = false;
  for (const z of [D / 2 - 0.1, -D / 2 + 0.1]) bx(XL, 0.12, 0.25, rep(P('#a8302a', 'redpaint', 0.6), 8, 1), XC, 0.9, z, g, false);
  // roof clutter: cable bundle, bucket, plastic chair, drying rack, solar-less pipes
  if (inX(-4)) { const bk = cyl(0.17, 0.13, 0.26, rep(P('#c4452f', 'plasticred', 0.5), 1), -4.5, 0.17, 4.0, g, 12); cyl(0.12, 0.12, 0.02, iron, -4.5, 0.3, 4.0, g, 12); }
  if (inX(-12)) { for (let i = 0; i < 5; i++) bx(0.03, 1.2, 0.03, iron, -12 + i * 0.4, 0.62, 3.2, g, false); bx(1.7, 0.03, 0.03, iron, -11.2, 1.2, 3.2, g, false); bx(1.7, 0.03, 0.03, iron, -11.2, 0.45, 3.2, g, false); }
  // water tanks on plinths
  for (const [x, z, sz, rot] of [[-14.8, -2.5, 1.5, 0], [14.8, -2.5, 1.5, 0]]) { if (!inX(x, 1)) continue; const t = waterTank({size: sz}); t.position.set(x, 0, z); t.rotation.y = rot; g.add(t); }
  const tp = rep(P('#e6e4da', 'pipewhite', 0.3), 1); bx(0.03, 0.03, 0.03, tp, 0, 0, 0, g, false).visible = false;
  // dishes: pole, mount arm, dish and LNB arm
  for (const [x, z, a] of [[-10, -4.2, 0.35], [6.2, -4.5, -0.45]]) { if (!inX(x, 2)) continue; const d = group(x, 0, z, g); d.rotation.y = a; bx(0.5, 0.12, 0.5, conc, 0, 0.06, 0, d, false); cyl(0.04, 0.04, 1.6, iron, 0, 0.9, 0, d, 8);
    const arm = group(0, 1.6, 0, d); arm.rotation.x = -0.75; const dish = add(new THREE.SphereGeometry(0.62, 28, 10, 0, TAU, 0, 0.7), P('#e6e4da', 'plasticwhite', 0.4), 0, 0, 0, arm); dish.material.side = THREE.DoubleSide; dish.rotation.x = Math.PI / 2; dish.position.z = 0.0; dish.scale.set(1, 0.38, 1);
    tube(V(0, 0, 0.05), V(0, 0, 0.78), 0.012, 0.012, iron, arm, 5); cyl(0.04, 0.04, 0.1, iron, 0, 0, 0.8, arm, 8).rotation.x = Math.PI / 2; for (const s of [-1, 1]) tube(V(s * 0.3, 0.0, 0.1), V(0, 0, 0.78), 0.006, 0.006, iron, arm, 4);
    // ladder-type TV antenna on a second mast
    const m = group(1.1, 0, 0.0, d); cyl(0.025, 0.025, 2.8, iron, 0, 1.4, 0, m, 6); for (let i = 0; i < 6; i++) { bx(0.015, 0.015, 0.9 - i * 0.1, iron, 0, 1.0 + i * 0.35, 0, m, false).rotation.y = 0; const e = bx(0.9 - i * 0.1, 0.012, 0.012, iron, 0, 1.0 + i * 0.35, 0.0, m, false); e.rotation.y = Math.PI / 2; }
    for (const s of [-1, 1]) tube(V(0, 2.6, 0), V(s * 1.6, 0, s * 1.0 + 0.0), 0.003, 0.003, iron, d, 3); }
  // lift machine room over the core, with door, vent louvres, bulb, stair head-room beside it
  const showCore = inX(0, 3), mr = group(0, 0, -1.0, showCore ? g : undefined); bx(5.0, 3.3, 4.6, core, 0, 1.65, 0, mr); bx(5.3, 0.14, 4.9, conc, 0, 3.37, 0, mr, false); for (const z of [-2.35, 2.35]) bx(5.3, 0.2, 0.06, rep(P('#a8302a', 'redpaint', 0.6), 3, 1), 0, 3.15, z, mr, false); bx(5.1, 0.06, 4.7, rep(P('#c8b896', 'stone', 0.8), 3, 3), 0, 0.03, 0, mr, false); bx(5.12, 0.3, 4.62, rep(P('#a8302a', 'redpaint', 0.6), 3, 1), 0, 0.15, 0, mr, false);
  bx(1.0, 2.1, 0.08, rep(P('#6a3e22', 'brownpaint', 0.5), 1), -1.2, 1.05, 2.33, mr, false); bx(1.12, 2.2, 0.06, rep(P('#b3a48c', 'stone', 0.8), 1), -1.2, 1.1, 2.3, mr, false); bx(0.05, 0.1, 0.03, P('#c8962e', 'brass', 0.3, 0.8), -0.85, 1.0, 2.39, mr, false);
  for (let i = 0; i < 6; i++) bx(0.9, 0.025, 0.04, iron, 1.4, 1.9 + i * 0.1, 2.32, mr, false); bx(0.95, 0.65, 0.03, iron, 1.4, 2.17, 2.3, mr, false);
  const bulbM = new THREE.MeshStandardMaterial({color: '#fff2c8', emissive: '#ffcf70', emissiveIntensity: 0.1}); bulbM.userData.noWet = true; add(new THREE.SphereGeometry(0.08, 10, 8), bulbM, -0.2, 2.75, 2.45, mr, false); bx(0.18, 0.2, 0.14, white, -0.2, 2.9, 2.38, mr, false).scale.y = 0.4; g.userData.lit.push(bulbM);
  const hr = group(0, 0, 3.4, g); if (showCore) {
  bx(3.2, 2.6, 3.0, core, -3.0, 1.3, 0.0, g); bx(3.4, 0.14, 3.2, conc, -3.0, 2.67, 0.0, g, false); bx(0.9, 2.0, 0.08, rep(P('#6a3e22', 'brownpaint', 0.5), 1), -3.4, 1.0, 1.54, g, false); g.remove(hr); }
  // pipes and a ladder from the terrace to the machine room roof
  if (showCore) for (const x of [-1.8, -1.55]) bx(0.04, 2.8, 0.04, iron, x, 1.4, 1.3, g, false); if (showCore) for (let i = 0; i < 9; i++) bx(0.25, 0.025, 0.025, iron, -1.675, 0.3 + i * 0.3, 1.3, g, false);
  if (inX(6.5)) { cyl(0.05, 0.05, 1.1, tp, 6.5, 0.55, 3.0, g, 8); cyl(0.05, 0.05, 3.0, tp, 6.5, 1.1, 1.5, g, 8).rotation.x = Math.PI / 2; }
  // name board: large blue board with Telugu and English, standing on the front parapet, two small flood lamps
  const tel = 'సాయి నిలయం అపార్ట్‌మెంట్స్', eng = 'SAI NILAYAM APARTMENTS';
  const tex = canvasTex(2048, 360, (c, w, h) => { c.fillStyle = '#1b4a9c'; c.fillRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.14)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2d86a'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff8e0'; c.font = 'bold 128px "Noto Sans Telugu","Gautami",Unifont,sans-serif'; c.fillText(tel, w / 2, 112); c.fillStyle = '#f6e8a0'; c.font = 'bold 118px sans-serif'; c.fillText(eng, w / 2, 262); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 40; i++) c.fillRect(rr(i, 3) * w, rr(i, 4) * h, 90, 3); });
  const bm = new THREE.MeshStandardMaterial({map: tex, roughness: 0.55, emissive: '#1b4a9c', emissiveMap: tex, emissiveIntensity: 0.0}); bm.userData.noWet = true; g.userData.lit.push(bm);
  const bd = group(0, PH + 0.0, D / 2 - 0.1, inX(0, 4) ? g : undefined); bx(8.2, 1.5, 0.12, P('#1e3a6a', 'bluepaint', 0.5), 0, 0.75 + 0.0, -0.04, bd); add(new THREE.PlaneGeometry(8.0, 1.4), bm, 0, 0.75, 0.025, bd, false); for (const x of [-3.5, 0, 3.5]) bx(0.1, 0.3, 0.1, iron, x, -0.0, -0.0, bd, false); for (const s of [-1, 1]) { bx(0.1, 1.5, 0.1, iron, s * 4.1, 0.75, -0.04, bd, false); bx(0.5, 0.1, 0.22, iron, s * 2.5, 1.6, 0.14, bd, false); }
  g.userData.setNight = (u) => { for (const m of g.userData.lit) m.emissiveIntensity = m.emissiveMap ? u * 0.55 : 0.1 + u * 2.2; };
  g.userData.top = 3.5; g.userData.width = W; g.userData.depth = D; return g;
}
