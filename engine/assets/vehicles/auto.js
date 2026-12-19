// Auto rickshaw, nose +x, length ~2.7, width 1.4, roof 1.8. auto({paint:'yellow'|'green', size}). Black canvas roof on a frame, open sides,
// driver seat and handlebar, rear bench, one front wheel and two rear wheels. userData.setRoll(dist), userData.top, seat (driver).
import {THREE, mat, add, group, cyl, bx, rbx} from '../../common.js';
const P = (m, p) => { m.userData.pal = p; return m; };
export default function auto({paint = 'yellow', size = 1} = {}) {
  const root = group(), g = group(0, 0, 0, root); g.scale.setScalar(size);
  const body = P(mat('#f2c21e', 0.4), paint === 'green' ? 'greenpaint' : 'yellowpaint'), green = P(mat('#3a8a3a', 0.4), 'greenpaint'), black = P(mat('#1c1c22', 0.6), 'blackpaint'), canvasM = P(mat('#222228', 0.95), 'coal'), rub = mat('#141418', 0.95), chrome = mat('#d9dde2', 0.2, 1);
  const glassM = new THREE.MeshPhysicalMaterial({color: '#cfe6f2', roughness: 0.04, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false}); glassM.userData.noWet = true;
  // floor pan and lower body: front cowl (nose), rear body tub
  bx(2.3, 0.1, 1.2, black, -0.1, 0.38, 0, g);
  rbx(0.7, 0.75, 0.8, body, 0.95, 0.75, 0, g, 0.18); rbx(0.25, 0.5, 0.5, green, 1.32, 0.55, 0, g, 0.1);           // nose and its green lower lip
  rbx(1.3, 0.55, 1.35, green, -0.55, 0.68, 0, g, 0.1); rbx(1.32, 0.12, 1.38, body, -0.55, 0.98, 0, g, 0.05);       // rear tub, yellow band
  // windscreen and roof frame
  const ws = add(new THREE.PlaneGeometry(1.1, 0.6), glassM, 1.05, 1.42, 0, g, false); ws.rotation.y = Math.PI / 2; ws.rotation.x = 0; bx(0.06, 0.06, 1.15, black, 1.08, 1.12, 0, g, false);
  for (const s of [-1, 1]) { cyl(0.025, 0.025, 1.0, black, 1.06, 1.42, s * 0.56, g, 6); cyl(0.025, 0.025, 0.9, black, -1.15, 1.42, s * 0.65, g, 6); }
  rbx(2.3, 0.2, 1.42, canvasM, -0.08, 1.8, 0, g, 0.09);                                                                     // canvas hood along the whole length
  const lip = add(new THREE.CylinderGeometry(0.2, 0.2, 1.42, 12, 1, false, 0, Math.PI / 2), canvasM, 1.02, 1.7, 0, g); lip.rotation.x = Math.PI / 2;   // rounded front edge over the windscreen
  for (const s of [-1, 1]) { const flap = bx(1.2, 0.25, 0.02, canvasM, -0.6, 1.72, s * 0.71, g, false); }
  bx(0.02, 0.5, 1.3, canvasM, -1.18, 1.55, 0, g, false);                                                                  // back canvas
  // seats: driver (front), passengers (rear bench)
  const seat = P(mat('#3b2c24', 0.9), 'leather'); rbx(0.4, 0.12, 0.5, seat, 0.35, 0.92, 0, g, 0.04); rbx(0.5, 0.14, 1.2, seat, -0.75, 0.95, 0, g, 0.05); rbx(0.12, 0.5, 1.2, seat, -1.05, 1.25, 0, g, 0.05);
  // handlebar, headlight, mirror
  bx(0.04, 0.04, 0.75, chrome, 0.7, 1.1, 0, g, false); cyl(0.12, 0.1, 0.12, chrome, 1.32, 0.95, 0, g, 12).rotation.z = Math.PI / 2;
  const lamp = add(new THREE.CircleGeometry(0.09, 14), new THREE.MeshStandardMaterial({color: '#fff6dc', emissive: '#fff0b0', emissiveIntensity: 0.5}), 1.39, 0.95, 0, g, false); lamp.rotation.y = Math.PI / 2;
  // wheels
  const wheels = [], tg = new THREE.CylinderGeometry(0.24, 0.24, 0.14, 18), hg = new THREE.CylinderGeometry(0.12, 0.12, 0.16, 10);
  for (const [x, z] of [[1.0, 0], [-0.75, 0.62], [-0.75, -0.62]]) { const w = group(x, 0.24, z, g); add(tg, rub, 0, 0, 0, w).rotation.x = Math.PI / 2; add(hg, chrome, 0, 0, 0, w, false).rotation.x = Math.PI / 2; wheels.push(w); }
  bx(0.35, 0.06, 0.25, black, 1.0, 0.52, 0, g, false);                                                                     // front mudguard
  root.userData = {top: 1.88 * size, seat: new THREE.Vector3(0.35, 0.98, 0).multiplyScalar(size), setRoll(d) { wheels.forEach((w) => { w.rotation.z = -d / (0.24 * size); }); }};
  return root;
}
