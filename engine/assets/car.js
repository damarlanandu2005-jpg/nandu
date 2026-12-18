// A white family car (MUV) parked along x, nose toward +x. car({color, trim}).
// userData: setDoor(0..1) opens the +z front door, setRoll(distance) turns the wheels (absolute distance driven).
import {THREE, mat, add, group, bx, rbx, cyl} from '../common.js';
const poly = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
const flat = (pts, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.ShapeGeometry(poly(pts)), m); o.position.set(x, y, z); p.add(o); return o; };
const slab = (pts, d, m, p, x = 0, y = 0, z = 0) => { const geo = new THREE.ExtrudeGeometry(poly(pts), {depth: d, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2}); const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
function quad(a, b, hw, off, n, m, p) { const geo = new THREE.BufferGeometry(), v = [];
  for (const [x, y] of [a, b]) for (const z of [-hw, hw]) v.push(x + n[0] * off, y + n[1] * off, z);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex([0, 1, 2, 1, 3, 2, 0, 2, 1, 1, 2, 3]); geo.computeVertexNormals(); const o = new THREE.Mesh(geo, m); p.add(o); return o; }
export default function car({color = '#f3f0e8', trim = '#2f6fb5', size = 1.3} = {}) {
  const outer = group(), g = group(0, 0, 0, outer); outer.scale.setScalar(size);
  const paint = mat(color, 0.28, 0.2), glass = mat('#a9d6ee', 0.1, 0, {emissive: '#2c5f86', emissiveIntensity: 0.55, side: THREE.DoubleSide});
  const chrome = mat('#dfe4ea', 0.25, 0.85), rubber = mat('#26262c', 0.9), dark = mat('#3b3b44', 0.8), trimM = mat(trim, 0.4);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(poly([[-1.8, 0.28], [1.8, 0.28], [1.8, 0.62], [1.45, 0.78], [0.95, 0.86], [0.45, 1.28], [-1.55, 1.3], [-1.75, 1.0], [-1.8, 0.7]]), {depth: 1.38, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 4}), paint);
  body.geometry.translate(0, 0, -0.69); body.castShadow = body.receiveShadow = true; g.add(body);
  quad([0.93, 0.9], [0.47, 1.27], 0.66, 0.08, [0.643, 0.766], glass, g); quad([-1.72, 1.0], [-1.56, 1.28], 0.66, 0.08, [-0.83, 0.55], glass, g);
  for (const s of [1, -1]) {
    const z = 0.757 * s, side = group(0, 0, 0, g); if (s < 0) side.scale.z = -1;
    flat([[-0.06, 0.93], [-0.06, 1.24], [-0.95, 1.24], [-0.95, 0.93]], glass, 0, 0, 0.757, side); flat([[-1.02, 0.93], [-1.02, 1.24], [-1.5, 1.26], [-1.7, 1.0], [-1.7, 0.93]], glass, 0, 0, 0.757, side);
    bx(3.5, 0.05, 0.014, trimM, -0.05, 0.5, 0.758, side, false); bx(3.5, 0.025, 0.012, chrome, -0.05, 0.43, 0.758, side, false);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(0.37, 24), dark); arch.position.set(1.15, 0.31, 0.759); side.add(arch); const a2 = arch.clone(); a2.position.x = -1.15; side.add(a2);
    bx(0.012, 0.72, 0.012, dark, -0.1, 0.8, 0.758, side, false); bx(0.012, 0.6, 0.012, dark, -1.0, 0.78, 0.758, side, false);
    bx(0.16, 0.04, 0.03, chrome, -0.7, 0.82, 0.78, side, false);    // rear door handle
    const hinge = group(0.8, 0, 0.75, side), door = group(0, 0, 0, hinge);
    slab([[0, 0.36], [0, 0.93], [-0.32, 1.26], [-0.78, 1.26], [-0.78, 0.36]], 0.04, paint, door);
    flat([[-0.04, 0.96], [-0.34, 1.22], [-0.74, 1.22], [-0.74, 0.96]], glass, 0, 0, 0.056, door);
    bx(0.16, 0.04, 0.03, chrome, -0.62, 0.8, 0.07, door, false); bx(0.7, 0.05, 0.012, trimM, -0.4, 0.5, 0.054, door, false);
    rbx(0.1, 0.09, 0.2, paint, 0.0, 1.0, 0.16, door, 0.03);     // mirror
    if (s > 0) { const inside = group(0, 0, 0, g); flat([[0.8, 0.36], [0.8, 0.93], [0.48, 1.26], [0.02, 1.26], [0.02, 0.36]], mat('#cdbd9c', 0.9), 0, 0, 0.752, inside);
      rbx(0.5, 0.15, 0.55, mat('#b9a37c', 0.9), 0.38, 0.52, 0.98, inside, 0.05); rbx(0.13, 0.55, 0.55, mat('#b9a37c', 0.9), 0.1, 0.82, 0.98, inside, 0.05); rbx(0.05, 0.4, 0.5, dark, 0.74, 0.7, 0.85, inside, 0.02);
      inside.visible = false; g.userData.setDoor = (a) => { door.rotation.y = a * 1.05; inside.visible = a > 0.02; }; g.userData.state = (st) => g.userData.setDoor(st === 'open' ? 1 : 0); }
  }
  // front and rear
  rbx(0.1, 0.18, 1.44, mat('#cfd3d6', 0.4, 0.3), 1.88, 0.38, 0, g, 0.04); rbx(0.1, 0.18, 1.44, mat('#cfd3d6', 0.4, 0.3), -1.88, 0.38, 0, g, 0.04);
  rbx(0.04, 0.22, 0.62, chrome, 1.87, 0.6, 0, g, 0.02); for (let i = -2; i <= 2; i++) bx(0.02, 0.15, 0.03, dark, 1.9, 0.6, i * 0.11, g, false);
  for (const s of [-1, 1]) { rbx(0.06, 0.14, 0.34, mat('#fff6d0', 0.15, 0, {emissive: '#ffe9a0', emissiveIntensity: 0.9}), 1.85, 0.7, s * 0.55, g, 0.04); rbx(0.06, 0.13, 0.3, mat('#d8362c', 0.3, 0, {emissive: '#d8362c', emissiveIntensity: 0.7}), -1.85, 0.72, s * 0.55, g, 0.04); }
  bx(0.02, 0.13, 0.42, mat('#fdfdf6', 0.6), 1.945, 0.4, 0, g, false); bx(0.02, 0.13, 0.42, mat('#f1c232', 0.6), -1.945, 0.4, 0, g, false);
  for (const z of [-0.5, 0.5]) cyl(0.018, 0.018, 1.9, chrome, -0.5, 1.4, z, g, 8).rotation.z = Math.PI / 2;     // roof rails
  // wheels
  const wheels = [];
  for (const [x, z] of [[1.15, 0.66], [-1.15, 0.66], [1.15, -0.66], [-1.15, -0.66]]) {
    const w = group(x, 0.31, z, g), ax = (geo) => geo.rotateX(Math.PI / 2);
    add(ax(new THREE.CylinderGeometry(0.31, 0.31, 0.22, 28)), rubber, 0, 0, 0, w); add(ax(new THREE.CylinderGeometry(0.21, 0.21, 0.235, 24)), chrome, 0, 0, 0, w); add(ax(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 24)), mat('#4a4d56', 0.6, 0.4), 0, 0, 0, w);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(ax(new THREE.CylinderGeometry(0.022, 0.022, 0.255, 8)), chrome, Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0, w); const sp = bx(0.15, 0.03, 0.245, chrome, Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0, w, false); sp.rotation.z = a; }
    add(ax(new THREE.CylinderGeometry(0.05, 0.05, 0.27, 12)), mat('#c9a03a', 0.3, 0.8), 0, 0, 0, w); wheels.push(w); }
  outer.userData = {...g.userData, setRoll: (d) => wheels.forEach((w) => { w.rotation.z = -d / (0.31 * size); })};
  return outer;
}
