// Rooftop plastic water tank (black, ribbed) on a concrete plinth with pipes. waterTank({size, litres}). Origin on the roof, centre of the plinth.
import {THREE, P, lathe, label, add, group, rr} from '../_kit.js';
import {bx, cyl, tube, rbx} from '../../common.js';
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
export default function waterTank({size = 1} = {}) {
  const g = group(), S = size, plastic = rep(P('#23242a', 'glossblack', 0.35, 0.05), 2, 1), pipe = P('#e6e4da', 'pipewhite', 0.3), conc = rep(P('#9a9890', 'concrete', 0.9), 3, 1), lid = P('#2c62b4', 'plasticblue', 0.35);
  bx(1.5 * S, 0.3 * S, 1.5 * S, conc, 0, 0.15 * S, 0, g); const R = 0.62 * S;
  lathe([[0.001, 0], [R * 0.9, 0.0], [R * 0.98, 0.02 * S], [R, 0.08 * S], [R, 1.0 * S], [R * 0.97, 1.08 * S], [R * 0.8, 1.17 * S], [R * 0.55, 1.2 * S], [0.001, 1.2 * S]], plastic, 0, 0.3 * S, 0, g, 40);
  for (const y of [0.35, 0.62, 0.9]) { const rib = add(new THREE.TorusGeometry(R + 0.006 * S, 0.014 * S, 6, 40), plastic, 0, (0.3 + y) * S, 0, g); rib.rotation.x = Math.PI / 2; }
  cyl(0.2 * S, 0.22 * S, 0.06 * S, lid, 0, 1.52 * S, 0, g, 24); cyl(0.17 * S, 0.19 * S, 0.04 * S, lid, 0, 1.57 * S, 0, g, 24); const hnd = add(new THREE.TorusGeometry(0.06 * S, 0.01 * S, 6, 14, Math.PI), lid, 0, 1.6 * S, 0, g); hnd.rotation.x = 0;
  tube(V(R * 0.9, 0.55 * S, 0.2 * S), V(R * 1.5, 0.55 * S, 0.2 * S), 0.028 * S, 0.028 * S, pipe, g, 10); tube(V(R * 1.5, 0.55 * S, 0.2 * S), V(R * 1.5, 0.0, 0.2 * S), 0.028 * S, 0.028 * S, pipe, g, 10); tube(V(-R * 0.9, 1.1 * S, -0.1 * S), V(-R * 1.3, 1.1 * S, -0.1 * S), 0.022 * S, 0.022 * S, pipe, g, 10); tube(V(-R * 1.3, 1.1 * S, -0.1 * S), V(-R * 1.3, 1.7 * S, -0.1 * S), 0.022 * S, 0.022 * S, pipe, g, 10);
  const vl = cyl(0.03 * S, 0.03 * S, 0.1 * S, P('#c8962e', 'brass', 0.3, 0.8), R * 1.5, 0.3 * S, 0.2 * S, g, 10); vl.rotation.z = Math.PI / 2; add(new THREE.SphereGeometry(0.035 * S, 10, 8), P('#c8302c', 'plasticred', 0.4), R * 1.5, 0.37 * S, 0.2 * S, g, false);
  // moulded label, side ladder to the lid, level float pipe, moss at the base, dirt ring
  const lb = add(new THREE.PlaneGeometry(0.5 * S, 0.2 * S), new THREE.MeshStandardMaterial({map: label('SAI WATER 1000 L', 320, 120, '#2c62b4', '#ffffff', 'bold 36px sans-serif'), roughness: 0.5}), 0, 0.85 * S, R + 0.006 * S, g, false);
  for (const x of [-0.12, 0.12]) bx(0.025 * S, 1.45 * S, 0.025 * S, P('#8c9298', 'steel', 0.4, 0.5), x * S + 0.0, 0.75 * S + 0.3 * S, 0.0, g, false).position.set(x * S + R * 0.0, (0.3 + 0.6) * S, -R - 0.05 * S);
  for (let i = 0; i < 8; i++) bx(0.26 * S, 0.02 * S, 0.02 * S, P('#8c9298', 'steel', 0.4, 0.5), 0, (0.45 + i * 0.17) * S, -R - 0.05 * S, g, false);
  const dirt = new THREE.Mesh(new THREE.RingGeometry(R * 0.98, R * 1.12, 28), new THREE.MeshBasicMaterial({color: '#3a4a28', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide})); dirt.material.userData.noWet = true; dirt.rotation.x = -Math.PI / 2; dirt.position.y = 0.305 * S; g.add(dirt);
  return g;
}
