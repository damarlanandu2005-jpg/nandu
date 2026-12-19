// Electricity pole with a pole-mounted transformer and sagging wires. transformerPole({height, span, wires, seed}). Origin at the foot of the pole, wires run along +x and -x (span metres each side) and one drop to the back (-z) / front.
// Parts: tapered concrete pole with painted band + number plate, H-frame cross arms, 6 pin insulators, drum transformer (grey, cooling fins, bushings, oil gauge, "11KV/433V" plate), fuse cut-outs, earth wire, LT service cable going down, stay wire.
// Wires are catenary tubes (real sag, 3 phases + neutral). userData.wireEnds[] gives the far end points (x, y) to hang the next pole. userData.setSway(t) lets wind move the wires slightly. top.
import {THREE, P, label, add, group, rr} from '../_kit.js';
import {bx, cyl, tube} from '../../common.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; }, V = (x, y, z) => new THREE.Vector3(x, y, z);
export default function transformerPole({height = 9, span = 14, sag = 0.45, seed = 1} = {}) {
  const g = group(), conc = rep(P('#a8a49a', 'concrete', 0.9), 1, 6), iron = rep(P('#25252c', 'blackpaint', 0.45), 1), steel = rep(P('#8c9298', 'steel', 0.4, 0.5), 1), gal = rep(P('#9aa0a6', 'steel', 0.45, 0.6), 1), tf = rep(P('#7a8088', 'steel', 0.5, 0.3), 1), ins = P('#8a5a3a', 'terracotta', 0.4), black = P('#16161a', 'rubber', 0.8), yel = P('#e2b52c', 'ochre', 0.6), red = P('#c4452f', 'redpaint', 0.6), H = height;
  const pole = cyl(0.13, 0.2, H, conc, 0, H / 2, 0, g, 14); bx(0.5, 0.2, 0.5, conc, 0, 0.1, 0, g, false); cyl(0.205, 0.205, 0.5, red, 0, 1.2, 0, g, 14).scale.set(1.0, 1, 1); for (let i = 0; i < 3; i++) cyl(0.2 - i * 0.002, 0.2 - i * 0.002, 0.18, i % 2 ? iron : yel, 0, 1.0 + i * 0.12, 0, g, 14).scale.setScalar(1.004);
  const plate = new THREE.MeshStandardMaterial({map: label('DANGER 11KV', 256, 96, '#c42020', '#ffffff', 'bold 40px sans-serif'), roughness: 0.6}); const dn = add(new THREE.PlaneGeometry(0.28, 0.105), plate, 0, 2.6, 0.18, g, false);
  const pn = new THREE.MeshStandardMaterial({map: label('TS-14/7', 192, 64, '#f0ede4', '#222', 'bold 36px sans-serif'), roughness: 0.6}); add(new THREE.PlaneGeometry(0.22, 0.073), pn, 0, 3.2, 0.172, g, false);
  // cross arms (top): channel arm with pin insulators, and a lower arm for the transformer
  const arm = (y, wd) => { bx(wd, 0.08, 0.1, gal, 0, y, 0.0, g); for (const s of [-1, 1]) { const brace = bx(0.04, 0.04, wd * 0.34, gal, s * wd * 0.28, y - 0.18, 0, g, false); brace.rotation.z = s * 0.7; brace.scale.set(1, 1, 1); } for (const x of [-1, 0, 1]) { cyl(0.012, 0.012, 0.14, iron, x * wd * 0.4, y + 0.1, 0, g, 6); const iss = cyl(0.045, 0.07, 0.1, ins, x * wd * 0.4, y + 0.19, 0, g, 10); cyl(0.04, 0.04, 0.03, ins, x * wd * 0.4, y + 0.26, 0, g, 10); } };
  arm(H - 0.4, 2.0); arm(H - 1.3, 1.6);
  // transformer drum on a bracket platform
  const tp = group(0, H - 3.0, 0.5, g); bx(1.1, 0.1, 0.5, gal, 0, -0.5, -0.15, tp); for (const s of [-1, 1]) bx(0.07, 0.07, 0.7, gal, s * 0.45, -0.5, -0.0, tp, false);
  const dr = cyl(0.4, 0.4, 0.9, tf, 0, 0.0, 0.0, tp, 24); cyl(0.42, 0.42, 0.06, iron, 0, 0.46, 0, tp, 24); cyl(0.42, 0.42, 0.06, iron, 0, -0.46, 0, tp, 24); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.2; bx(0.03, 0.8, 0.12, tf, Math.cos(a) * 0.43, 0, Math.sin(a) * 0.43, tp, false).rotation.y = -a; }
  for (const x of [-0.18, 0, 0.18]) { cyl(0.025, 0.04, 0.14, ins, x, 0.55, 0.0, tp, 8); cyl(0.012, 0.012, 0.08, iron, x, 0.65, 0.0, tp, 6); } for (const x of [-0.22, -0.07, 0.07, 0.22]) cyl(0.02, 0.03, 0.1, ins, x, -0.2, 0.43, tp, 8).rotation.x = Math.PI / 2 - 0.2;
  const og = cyl(0.03, 0.03, 0.03, P('#e8e4da', 'plasticwhite', 0.4), 0.0, 0.1, 0.4, tp, 12); og.rotation.x = Math.PI / 2; const tpl = new THREE.MeshStandardMaterial({map: label('11KV / 433V  100 kVA', 256, 80, '#d8d8d0', '#222', 'bold 28px sans-serif'), roughness: 0.6}); const tpa = add(new THREE.PlaneGeometry(0.34, 0.1), tpl, 0.18, -0.15, 0.41, tp, false);
  // fuse cut-outs, earth wire, LT cable down, stay wire
  for (let i = 0; i < 3; i++) { const f = group(-0.4 + i * 0.4, H - 1.1, 0.1, g); cyl(0.03, 0.03, 0.4, iron, 0, 0, 0, f, 8).rotation.x = 0.3; cyl(0.04, 0.05, 0.1, ins, 0, 0.18, 0, f, 8); }
  tube(V(0.2, H - 3.5, 0.45), V(0.17, 3.0, 0.2), 0.02, 0.02, black, g, 6); tube(V(0.17, 3.0, 0.2), V(0.17, 0.5, 0.2), 0.02, 0.02, black, g, 6); tube(V(0.17, 0.5, 0.2), V(0.9, 0.0, 0.5), 0.02, 0.02, black, g, 6); bx(0.4, 0.4, 0.2, rep(P('#7a8088', 'steel', 0.5, 0.3), 1), 0.17, 2.0, 0.28, g, false);
  const stay = tube(V(0, H - 0.8, 0.0), V(-0.4, 0.0, 4.5), 0.007, 0.007, steel, g, 4); cyl(0.04, 0.04, 0.5, iron, -0.4, 0.25, 4.5, g, 6);
  // sagging wires (4: three phases + neutral) to both sides, drawn as catenary-like curves; far ends reach span m
  // insulator discs on the cut-out arm, LT meter box with a sealed window, oil stain below the drum
  for (const s2 of [-1, 1]) for (let i = 0; i < 3; i++) cyl(0.06 - i * 0.004, 0.06 - i * 0.004, 0.025, ins, s2 * 0.92, H - 0.85 - i * 0.04, 0, g, 10);
  { const mb = group(-0.2, 1.7, 0.2, g); bx(0.38, 0.5, 0.16, rep(P('#9aa0a6', 'steel', 0.5, 0.3), 1), 0, 0, 0.0, mb); bx(0.26, 0.2, 0.012, new THREE.MeshStandardMaterial({color: '#8ab0c0', roughness: 0.2}), 0, 0.08, 0.087, mb, false); bx(0.3, 0.1, 0.012, iron, 0, -0.12, 0.087, mb, false); }
  const oilS = new THREE.Mesh(new THREE.CircleGeometry(0.5, 12), new THREE.MeshBasicMaterial({color: '#1a1410', transparent: true, opacity: 0.3, depthWrite: false})); oilS.rotation.x = -Math.PI / 2; oilS.position.set(0.1, 0.01, 0.3); oilS.material.userData.noWet = true; g.add(oilS);
  const wires = [], wireM = P('#1a1a1e', 'rubber', 0.6); g.userData.wireEnds = [];
  const wire = (p0, p1, sg, r = 0.011) => { const pts = []; const N = 24; for (let i = 0; i <= N; i++) { const u = i / N; const p = p0.clone().lerp(p1, u); p.y -= sg * 4 * u * (1 - u); pts.push(p); } const crv = new THREE.CatmullRomCurve3(pts); const m = add(new THREE.TubeGeometry(crv, 32, r, 5), wireM, 0, 0, 0, g, false); wires.push(m); return m; };
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const dx = (k - 1) * 0.8, a = V(dx, H - 0.4 + 0.3, 0), b = V(s * span, H - 0.9 + (k - 1) * 0.0, (k - 1) * 0.8 * 0 + s * 0.0 + dx * 0.15); wire(V(dx * 0.4 * 2.5 * 0.4, H - 0.4 + 0.3, 0), V(s * span, H - 0.8, 0.0 + (k - 1) * 0.1), sag + k * 0.05); g.userData.wireEnds.push([s * span, H - 0.8]); }
  for (const s of [-1, 1]) wire(V(0, H - 1.3 + 0.3, 0), V(s * span * 0.9, H - 1.7, 0.4), sag * 0.7, 0.009);
  // LT drop to a building (front/back) and a loose service wire
  wire(V(0.2, H - 2.5, 0.2), V(-3.5, 6.4, -9), 0.7, 0.01); wire(V(0.24, H - 2.55, 0.2), V(-3.5, 6.3, -9), 0.8, 0.01);
  g.userData.setSway = (t) => { for (let i = 0; i < wires.length; i++) wires[i].position.y = Math.sin(t * 0.9 + i) * 0.015; };
  g.userData.top = H + 0.5; return g;
}
