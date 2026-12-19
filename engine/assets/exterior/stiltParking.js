// Stilt (ground floor) parking under the block. stiltParking({W, D, vehicles, seed, core}). Origin centre of the footprint at ground level, front (road side) is +z.
// 9 pillars along x every 6 m in three rows (front, middle, back), 8 numbered bays painted on the floor and on the pillars, kerb along the front with a ramp down to the road, slab soffit with beams, tube lights, bikes and cars in the bays.
// core:1 leaves the middle 6 m (x -3..3) to the block's lift/stair core (no floor or lights there). Floor top is y=0.12 (kerb height); the ramp slopes down to y=0 at z=+9.4.
// userData.setNight(u) switches the soffit tubes. bays: [{n, x, z0, z1}] centres. top 3.0.
import {THREE, P, label, add, group, rr} from '../_kit.js';
import {bx, cyl} from '../../common.js';
import bike from '../vehicles/bike.js';
import car from '../vehicles/car.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
export default function stiltParking({W = 48, D = 14.3, vehicles = 1, seed = 1, core = 1, x0 = -W / 2, x1 = W / 2} = {}) {
  const XA = Math.max(-W / 2, x0), XB = Math.min(W / 2, x1), inX = (x, r = 0) => x + r >= XA && x - r <= XB;
  const g = group(), FZ = D / 2, BZ = -D / 2, FL = 0.12;
  const conc = rep(P('#9a9890', 'concrete', 0.9), 4, 2), floorM = rep(P('#8d8b85', 'concrete', 0.95), 12, 5), pil = rep(P('#c9bfa6', 'plaster', 0.9), 1, 3), pilBase = rep(P('#a8302a', 'redpaint', 0.6), 1), soff = rep(P('#e6e2d6', 'whitepaint', 0.95), 12, 4), beam = rep(P('#d8d2c2', 'whitepaint', 0.95), 12, 1), kerb = rep(P('#b3a48c', 'stone', 0.7), 12, 1), line = P('#f0ede4', 'paper', 0.9), yel = P('#e2b52c', 'ochre', 0.7);
  g.userData.bays = [];
  // floor slab (skip the core), kerb, soffit and beams
  const seg = (core ? [[-W / 2, -3], [3, W / 2]] : [[-W / 2, W / 2]]).map(([a, b]) => [Math.max(a, XA), Math.min(b, XB)]).filter(([a, b]) => b > a);
  for (const [a, b] of seg) { bx(b - a, FL, D, floorM, (a + b) / 2, FL / 2, 0, g, false); bx(b - a, 0.1, 0.18, kerb, (a + b) / 2, FL + 0.01, FZ + 0.05, g, false).scale.y = 1; }
  bx(XB - XA + 0.4, 0.22, D + 0.4, soff, (XA + XB) / 2, 2.89, 0, g, false);
  for (const z of [FZ - 0.2, 0, BZ + 0.2]) bx(XB - XA, 0.4, 0.3, beam, (XA + XB) / 2, 2.6, z, g, false);
  for (let i = 0; i <= 8; i++) if (inX(-W / 2 + i * 6)) bx(0.3, 0.3, D, beam, -W / 2 + i * 6, 2.65, 0, g, false);
  // pillars: three rows, red plinth, white band, number plates
  for (let i = 0; i <= 8; i++) { const x = -W / 2 + i * 6; if (!inX(x)) continue; for (const z of [FZ - 0.2, 0, BZ + 0.2]) { if (core && Math.abs(x) < 3.2 && z !== FZ - 0.2) continue; bx(0.45, 2.78, 0.45, pil, x, 1.51, z, g); bx(0.47, 0.5, 0.47, pilBase, x, FL + 0.25, z, g, false); bx(0.47, 0.12, 0.47, kerb, x, 2.72, z, g, false); bx(0.47, 0.06, 0.47, yel, x, FL + 0.55, z, g, false); } }
  // bays: 8 x 6 m wide, 4.6 deep from the back wall line; lines on the floor, number plate on the pillar and a painted number
  const bayX = (n) => -W / 2 + (n - 0.5) * 6;
  for (let n = 1; n <= 8; n++) { const x = bayX(n); if (!inX(x, 3)) continue; g.userData.bays.push({n, x, z0: BZ + 0.6, z1: FZ - 0.6});
    const lbl = label(String(n), 128, 128, '#e2b52c', '#1a1a1e', 'bold 100px sans-serif', (c, w, h) => { c.strokeStyle = '#1a1a1e'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); });
    const pm = new THREE.MeshStandardMaterial({map: lbl, roughness: 0.6}); const pz = n <= 4 ? 0 : 0; const plate = add(new THREE.PlaneGeometry(0.34, 0.34), pm, x - 3 + 0.0, 1.9, FZ - 0.2 + 0.232, g, false);
    const pl2 = add(new THREE.PlaneGeometry(0.34, 0.34), pm, x - 3, 1.9, BZ + 0.2 - 0.232, g, false); pl2.rotation.y = Math.PI;
    if (!(core && Math.abs(x) < 3.2)) { const num = add(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshStandardMaterial({map: label(String(n), 128, 128, 'rgba(0,0,0,0)', '#e8e4d4', 'bold 110px sans-serif'), transparent: true, roughness: 0.9}), x, FL + 0.003, BZ + 1.0, g, false); num.rotation.x = -Math.PI / 2;
      for (const sx of [-1, 1]) { if (core && Math.abs(x + sx * 3) < 3) continue; bx(0.1, 0.004, D - 2.6, line, x + sx * 2.95, FL + 0.003, 0.0, g, false); } bx(5.9, 0.004, 0.1, line, x, FL + 0.003, FZ - 3.2, g, false); }
  }
  // back wall low (1.0 m) with a painted dado, drains
  const back = rep(P('#efdfae', 'creampaint', 0.92), 12, 1), BL = XB - XA, BC = (XA + XB) / 2; bx(BL, 1.1, 0.22, back, BC, 0.55, BZ - 0.0, g); bx(BL, 0.36, 0.24, rep(P('#a8302a', 'redpaint', 0.6), 12, 1), BC, 0.18, BZ, g, false); bx(BL, 0.06, 0.26, kerb, BC, 1.13, BZ, g, false);
  // ramp: front kerb opening at the left-of-core bay, slope down to the road
  const rx = -20.5, rw = 3.4, rl = 2.6; if (inX(rx, 2)) { const ramp = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.1, Math.hypot(rl, FL)), rep(P('#7a7872', 'concrete', 0.95), 3, 3)); ramp.position.set(rx, FL / 2 - 0.02, FZ + rl / 2); ramp.rotation.x = Math.atan2(FL, rl); ramp.castShadow = false; ramp.receiveShadow = true; g.add(ramp);
  for (const s of [-1, 1]) bx(0.12, 0.2, rl + 0.2, kerb, rx + s * (rw / 2 + 0.06), 0.05, FZ + rl / 2, g, false).rotation.x = 0;
  bx(rw, 0.012, 0.1, yel, rx, FL + 0.01, FZ + 0.05, g, false); }
  // soffit tube lights, shared emissive material
  const tubeM = new THREE.MeshStandardMaterial({color: '#f0f2ff', emissive: '#e4ecff', emissiveIntensity: 0.1, roughness: 0.4}); tubeM.userData.noWet = true; const frameM = P('#8c9298', 'steel', 0.4, 0.5);
  for (let i = 0; i < 8; i++) for (const z of [FZ - 2.6, BZ + 2.6]) { const x = bayX(i + 1); if (!inX(x, 1)) continue; if (core && Math.abs(x) < 3.2) continue; bx(1.25, 0.04, 0.12, frameM, x, 2.76, z, g, false); bx(1.15, 0.03, 0.05, tubeM, x, 2.73, z, g, false); }
  // soffit: damp stains, a cable tray and a water pipe along the front beam; wheel stops and a notice board
  const stn = new THREE.MeshBasicMaterial({color: '#5a4a3a', transparent: true, opacity: 0.16, depthWrite: false}); stn.userData.noWet = true; for (let i = 0; i < 18; i++) { const x = XA + rr(i, seed) * (XB - XA), z = BZ + 1 + rr(i, seed + 1) * (D - 2); const p = new THREE.Mesh(new THREE.CircleGeometry(0.5 + rr(i, 4) * 0.9, 14), stn); p.rotation.x = Math.PI / 2; p.position.set(x, 2.775, z); g.add(p); }
  bx(XB - XA, 0.06, 0.3, P('#8c9298', 'steel', 0.4, 0.5), (XA + XB) / 2, 2.55, FZ - 1.2, g, false); cyl(0.04, 0.04, XB - XA, P('#e6e4da', 'pipewhite', 0.3), (XA + XB) / 2, 2.5, FZ - 1.6, g, 8).rotation.z = Math.PI / 2;
  for (let n = 1; n <= 8; n++) { const x = bayX(n); if (!inX(x, 3) || (core && Math.abs(x) < 3.2)) continue; bx(1.4, 0.12, 0.2, kerb, x, FL + 0.06, BZ + 0.9, g, false); }
  if (inX(-21)) { const nb = group(-21.7, 1.5, BZ + 0.13, g); bx(1.1, 0.8, 0.04, P('#6a3e22', 'brownpaint', 0.5), 0, 0, 0, nb); add(new THREE.PlaneGeometry(1.0, 0.7), new THREE.MeshStandardMaterial({map: label('NO PARKING  VISITORS BY PERMISSION', 320, 220, '#f0ede4', '#a01c1c', 'bold 30px sans-serif'), roughness: 0.7}), 0, 0, 0.025, nb, false); }
  g.userData.setNight = (u) => { tubeM.emissiveIntensity = 0.1 + u * 2.6; };
  if (vehicles) { const V = [[1, 'bike', 'redpaint'], [2, 'car', 'white'], [3, 'bike', 'teal'], [4, 'bike', 'ochre'], [6, 'bike', 'redpaint'], [7, 'car', 'red'], [8, 'bike', 'teal']];
    for (const [n, k, p] of V) { const x = bayX(n) + (rr(n, seed) - 0.5) * 0.6; if (!inX(x, 1)) continue; if (k === 'bike') { for (let j = 0; j < 2; j++) { const b = bike({paint: j ? 'teal' : p, size: 0.95}); b.position.set(x - 0.7 + j * 1.5, FL, BZ + 2.6 + rr(n + j, seed) * 0.8); b.rotation.y = Math.PI / 2 + (rr(n, 5 + j) - 0.5) * 0.3; g.add(b); } } else { const c = car({paint: p === 'white' ? 'white' : 'red'}); c.position.set(x, FL, BZ + 2.6); c.rotation.y = Math.PI / 2; g.add(c); } } }
  g.userData.top = 3.0; g.userData.floorY = FL; return g;
}
