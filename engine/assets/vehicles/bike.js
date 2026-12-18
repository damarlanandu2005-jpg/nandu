// Indian commuter motorcycle (Bullet style). Nose toward +x, wheels touch y=0, length about 1.9.
// bike({paint:'redpaint'|'teal'|'ochre', size}). size scales the whole bike (stickman legs are short, try 0.9 for a rider). userData: setRoll(dist) absolute wheel roll, state('stand'|'ride') kickstand,
// seat (Vector3 where a rider sits), grips [left, right] (Vector3 where hands go).
import {THREE, mat, add, group, rbx, canvasTex} from '../../common.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
function tube(a, b, r, m, p, seg = 8) { const d = b.clone().sub(a), len = d.length(), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
function arc(R, w, a0, len, m, p, x, y) { const geo = new THREE.CylinderGeometry(R, R, w, 24, 1, true, a0, len); geo.rotateX(Math.PI / 2); const o = new THREE.Mesh(geo, m); o.position.set(x, y, 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
function wheel(R, tyre, rimM, steel, p) { const w = group(0, 0, 0, p), r = R - 0.048;
  add(new THREE.TorusGeometry(r, 0.048, 10, 32), tyre, 0, 0, 0, w); add(new THREE.TorusGeometry(r - 0.05, 0.012, 6, 32), rimM, 0, 0, 0, w);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, s = add(new THREE.CylinderGeometry(0.0045, 0.0045, r - 0.1, 4), steel, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, i % 2 ? 0.012 : -0.012, w, false); s.rotation.z = a - Math.PI / 2; }
  const hub = add(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 14), rimM, 0, 0, 0, w); hub.rotation.x = Math.PI / 2;
  const drum = add(new THREE.CylinderGeometry(0.085, 0.085, 0.045, 18), steel, 0, 0, 0.06, w); drum.rotation.x = Math.PI / 2; return w; }
export default function bike({paint = 'redpaint', size = 1} = {}) {
  const g = group(), R = 0.285; g.scale.setScalar(size);
  const body = mat('#c4452f', 0.35, 0.15); body.userData.pal = paint; body.userData.rep = [1, 1];
  const leather = mat('#3b2c24', 0.7, 0); leather.userData.pal = 'leather';
  const tyre = mat('#1b1b1f', 0.92), chrome = mat('#e6e9ee', 0.12, 1), steel = mat('#aeb4bc', 0.3, 0.85), black = mat('#24242a', 0.5, 0.45), engine = mat('#8c9097', 0.38, 0.8), glass = mat('#eef6ff', 0.04, 0, {transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide});
  const rear = wheel(R, tyre, chrome, steel, g), front = wheel(R, tyre, chrome, steel, g); rear.position.set(-0.56, R, 0); front.position.set(0.56, R, 0);
  // frame
  const head = V(0.42, 0.80, 0);
  tube(V(0.40, 0.77, 0), V(-0.36, 0.57, 0), 0.02, black, g); tube(V(0.38, 0.74, 0), V(0.12, 0.27, 0), 0.02, black, g); tube(V(0.12, 0.27, 0), V(-0.15, 0.25, 0), 0.018, black, g); tube(V(-0.10, 0.27, 0), V(-0.34, 0.58, 0), 0.018, black, g);
  for (const z of [-0.1, 0.1]) { tube(V(-0.12, 0.27, z), V(-0.56, R, z), 0.017, black, g); tube(V(-0.34, 0.58, z), V(-0.56, 0.47, z), 0.014, black, g);
    tube(V(-0.52, 0.31, z * 1.25), V(-0.42, 0.60, z * 1.25), 0.012, chrome, g); tube(V(-0.50, 0.34, z * 1.25), V(-0.44, 0.52, z * 1.25), 0.024, black, g, 10); }
  // engine
  rbx(0.34, 0.27, 0.22, engine, 0.0, 0.30, 0, g, 0.04); rbx(0.22, 0.22, 0.2, engine, -0.2, 0.27, 0, g, 0.04); rbx(0.18, 0.2, 0.19, engine, 0.07, 0.47, 0, g, 0.03);
  for (let i = 0; i < 5; i++) rbx(0.22, 0.012, 0.24, engine, 0.07, 0.40 + i * 0.04, 0, g, 0.004);
  const cover = add(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 20), chrome, 0.0, 0.30, 0.12, g); cover.rotation.x = Math.PI / 2;
  // tank, seat, side boxes
  rbx(0.5, 0.2, 0.26, body, 0.14, 0.69, 0, g, 0.09);
  for (const z of [-0.133, 0.133]) { const b = add(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 16), mat('#d9a53a', 0.3, 0.8), 0.15, 0.7, z, g); b.rotation.x = Math.PI / 2; rbx(0.16, 0.2, 0.04, body, -0.22, 0.43, z * 1.06, g, 0.03); }
  rbx(0.52, 0.07, 0.26, leather, -0.26, 0.64, 0, g, 0.03); rbx(0.5, 0.02, 0.24, black, -0.26, 0.595, 0, g, 0.005);
  // mudguards
  arc(R + 0.035, 0.13, Math.PI * 0.62, Math.PI * 0.8, body, g, -0.56, R); arc(R + 0.035, 0.13, Math.PI * 0.4, Math.PI * 0.75, body, g, 0.56, R);
  // fork, bar, grips
  for (const z of [-0.085, 0.085]) { tube(V(0.56, R, z), V(0.44, 0.80, z), 0.016, chrome, g); tube(V(0.5, 0.52, z), V(0.44, 0.78, z), 0.027, black, g, 10); tube(V(0.46, 0.8, z), V(0.52, 0.83, z * 1.1), 0.01, black, g); }
  tube(V(0.43, 0.80, 0), V(0.38, 0.90, 0), 0.026, black, g); tube(V(0.38, 0.9, -0.3), V(0.38, 0.9, 0.3), 0.012, chrome, g);
  for (const z of [-1, 1]) { tube(V(0.38, 0.9, z * 0.22), V(0.38, 0.9, z * 0.31), 0.017, tyre, g); tube(V(0.4, 0.89, z * 0.2), V(0.48, 0.87, z * 0.25), 0.005, chrome, g);
    tube(V(0.36, 0.92, z * 0.27), V(0.33, 1.06, z * 0.31), 0.006, chrome, g); const hs = add(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 16), black, 0.335, 1.08, z * 0.31, g); hs.rotation.z = Math.PI / 2;
    const mg = add(new THREE.CircleGeometry(0.036, 20), mat('#f4f8ff', 0.02, 1, {side: THREE.DoubleSide}), 0.318, 1.08, z * 0.31, g, false); mg.rotation.y = -Math.PI / 2; }
  // headlight: chrome shell, bright reflector, bulb, see-through lens
  const hx = 0.54, shell = add(new THREE.SphereGeometry(0.1, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), chrome, hx, 0.83, 0, g); shell.rotation.z = Math.PI / 2; shell.material = chrome.clone(); shell.material.side = THREE.DoubleSide;
  const refl = add(new THREE.SphereGeometry(0.08, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', 0.08, 1, {side: THREE.DoubleSide}), hx - 0.005, 0.83, 0, g, false); refl.rotation.z = Math.PI / 2;
  add(new THREE.SphereGeometry(0.022, 10, 8), mat('#fff3c4', 0.3, 0, {emissive: '#ffe9a0', emissiveIntensity: 1.2}), hx - 0.03, 0.83, 0, g, false);
  const lens = add(new THREE.CircleGeometry(0.099, 24), glass, hx + 0.003, 0.83, 0, g, false); lens.rotation.y = Math.PI / 2; tube(V(0.47, 0.8, 0.08), V(0.50, 0.77, 0.085), 0.008, black, g); tube(V(0.47, 0.8, -0.08), V(0.50, 0.77, -0.085), 0.008, black, g);
  // speedo
  const sp = group(0.4, 0.96, 0, g); sp.rotation.z = -0.5; const sh = add(new THREE.CylinderGeometry(0.05, 0.05, 0.045, 18), black, 0, 0, 0, sp); sh.rotation.z = Math.PI / 2;
  const dial = canvasTex(128, 128, (c) => { c.fillStyle = '#f2ecd8'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#222'; c.lineWidth = 3; for (let i = 0; i <= 10; i++) { const a = 2.2 + i * 0.47; c.beginPath(); c.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); c.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); c.stroke(); } c.strokeStyle = '#c4281c'; c.lineWidth = 4; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(3.3) * 42, 64 + Math.sin(3.3) * 42); c.stroke(); c.fillStyle = '#222'; c.beginPath(); c.arc(64, 64, 6, 0, 7); c.fill(); }, [1, 1]);
  const face = add(new THREE.CircleGeometry(0.046, 20), new THREE.MeshStandardMaterial({map: dial, roughness: 0.3}), -0.0235, 0, 0, sp, false); face.rotation.y = -Math.PI / 2;
  // exhaust, pegs, plate, tail light, chain guard, kickstand
  tube(V(0.17, 0.42, 0.1), V(0.12, 0.21, 0.17), 0.022, chrome, g); const mf = add(new THREE.CylinderGeometry(0.05, 0.044, 0.62, 16), chrome, -0.2, 0.21, 0.185, g); mf.rotation.z = Math.PI / 2; const cap = add(new THREE.CylinderGeometry(0.036, 0.036, 0.01, 14), black, -0.51, 0.21, 0.185, g); cap.rotation.z = Math.PI / 2;
  for (const z of [-1, 1]) tube(V(-0.04, 0.22, z * 0.12), V(-0.04, 0.22, z * 0.27), 0.011, steel, g);
  rbx(0.014, 0.11, 0.25, mat('#f4f1e6', 0.6), -0.69, 0.42, 0, g, 0.005); rbx(0.05, 0.04, 0.1, mat('#d8202a', 0.3, 0, {emissive: '#c01018', emissiveIntensity: 0.6}), -0.665, 0.53, 0, g, 0.012);
  rbx(0.5, 0.05, 0.018, steel, -0.3, 0.3, 0.115, g, 0.006);
  const stand = group(0, 0, 0, g); tube(V(-0.12, 0.24, 0.11), V(-0.07, 0.015, 0.2), 0.01, black, stand);
  g.userData = {setRoll(dist) { rear.rotation.z = front.rotation.z = -dist / (R * size); }, state(s) { stand.visible = s !== 'ride'; }, seat: V(-0.26, 0.7, 0).multiplyScalar(size), grips: [V(0.38, 0.9, -0.28).multiplyScalar(size), V(0.38, 0.9, 0.28).multiplyScalar(size)]};
  return g;
}
