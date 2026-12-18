// Small Indian hatchback, nose +x, length ~4. car({paint:'white'|'red'|'teal'|'ochre', size}). Real glass (windscreen, side and rear windows) with seats, dashboard and steering wheel
// visible inside. setRoll(dist) turns the wheels. userData.top (roof height), seat {x,y,z} for the driver. Headlights/tail lights are lit by the world only if you add a lamp; they are plain emissive.
import {THREE, mat, add, group, cyl, bx, rbx, tube} from '../../common.js';
const PAINT = {white: ['#f1ece0', 'carpaint'], red: ['#c4452f', 'redpaint'], teal: ['#2f8480', 'teal'], ochre: ['#d99a38', 'ochre']};
export default function car({paint = 'white', size = 1} = {}) {
  const root = group(), g = group(0, 0, 0, root), [col, pn] = PAINT[paint] ?? PAINT.white;
  const body = mat(col, 0.35, 0.2); body.userData.pal = pn; const black = mat('#1c1c22', 0.6); black.userData.pal = 'blackpaint'; const rub = mat('#16161a', 0.95); rub.userData.noPaint = true;
  const glassM = new THREE.MeshPhysicalMaterial({color: '#cfe6f2', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.32, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false}); glassM.userData.noWet = true;
  const chrome = mat('#d9dde2', 0.2, 1); const seatM = mat('#5a4a3c', 0.9); seatM.userData.pal = 'leather'; const inner = mat('#3a3028', 0.95);
  // lower shell: floor, hood, boot, two side panels up to the window line (the cabin between stays open so the inside shows through the glass)
  bx(3.65, 0.12, 1.62, black, 0, 0.38, 0, g);
  rbx(0.95, 0.52, 1.68, body, 1.35, 0.76, 0, g, 0.1); rbx(0.75, 0.62, 1.68, body, -1.42, 0.8, 0, g, 0.1);
  for (const s of [-1, 1]) { rbx(3.65, 0.52, 0.07, body, 0, 0.8, s * 0.8, g, 0.03); bx(3.6, 0.07, 0.07, chrome, 0, 1.07, s * 0.8, g, false); }
  bx(0.9, 0.05, 1.5, inner, 0.05, 0.62, 0, g, false);                                                  // inside floor
  // bumpers, grille, lights, plates
  rbx(0.22, 0.2, 1.74, black, 1.9, 0.46, 0, g, 0.08); rbx(0.22, 0.2, 1.74, black, -1.83, 0.46, 0, g, 0.08);
  bx(0.05, 0.14, 0.7, black, 1.84, 0.74, 0, g, false); bx(0.03, 0.02, 0.7, chrome, 1.86, 0.82, 0, g, false);
  const head = new THREE.MeshStandardMaterial({color: '#fff6dc', emissive: '#fff0b0', emissiveIntensity: 0.5, roughness: 0.2}), tail = new THREE.MeshStandardMaterial({color: '#b01418', emissive: '#e02020', emissiveIntensity: 0.35, roughness: 0.3});
  for (const s of [-1, 1]) { rbx(0.12, 0.17, 0.34, head, 1.83, 0.88, s * 0.58, g, 0.05); rbx(0.1, 0.2, 0.2, tail, -1.8, 0.92, s * 0.68, g, 0.04); bx(0.08, 0.04, 0.12, mat('#e8a020', 0.4), 1.84, 0.76, s * 0.72, g, false); }
  bx(0.03, 0.14, 0.36, mat('#f4f4ee', 0.6), 1.9, 0.5, 0, g, false); bx(0.03, 0.14, 0.36, mat('#f4f4ee', 0.6), -1.95, 0.52, 0, g, false);
  // cabin: roof, pillars, glass
  const roofY = 1.52; rbx(1.8, 0.07, 1.5, body, -0.2, roofY, 0, g, 0.03);
  const P = (x, y) => new THREE.Vector3(x, y, 0);
  const pillar = (a, b, z, r = 0.035) => tube(new THREE.Vector3(a[0], a[1], z), new THREE.Vector3(b[0], b[1], z), r, r, body, g, 6);
  for (const s of [-1, 1]) { pillar([0.68, roofY], [1.05, 1.07], s * 0.76, 0.04); pillar([-1.07, roofY], [-1.3, 1.07], s * 0.76, 0.04); pillar([-0.2, roofY], [-0.2, 1.07], s * 0.8, 0.03); pillar([0.68, roofY], [0.68, 1.07], s * 0.8, 0.025); pillar([-1.07, roofY], [-1.07, 1.07], s * 0.8, 0.025);
    const sh = new THREE.Shape([new THREE.Vector2(-1.28, 1.09), new THREE.Vector2(-1.06, 1.5), new THREE.Vector2(0.67, 1.5), new THREE.Vector2(1.03, 1.09)]);
    add(new THREE.ExtrudeGeometry(sh, {depth: 0.012, bevelEnabled: false}), glassM, 0, 0, s * 0.8 - 0.006, g, false); }
  const ws = (a, b, w, y0) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], 0), len = d.length(), m = add(new THREE.BoxGeometry(len, 0.012, w), glassM, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, g, false); m.rotation.z = Math.atan2(d.y, d.x); return m; };
  ws([0.68, 1.5], [1.05, 1.07], 1.5); ws([-1.07, 1.5], [-1.3, 1.07], 1.5);
  // inside: seats, headrests, dashboard, steering wheel
  for (const s of [-1, 1]) { rbx(0.55, 0.1, 0.5, seatM, 0.18, 0.68, s * 0.38, g, 0.03); const bk = rbx(0.1, 0.55, 0.5, seatM, -0.12, 0.95, s * 0.38, g, 0.03); bk.rotation.z = 0.15; rbx(0.08, 0.14, 0.2, seatM, -0.17, 1.28, s * 0.38, g, 0.03); }
  rbx(0.5, 0.1, 1.35, seatM, -0.85, 0.68, 0, g, 0.03); const rb = rbx(0.1, 0.5, 1.35, seatM, -1.08, 0.95, 0, g, 0.03); rb.rotation.z = 0.15;
  rbx(0.35, 0.24, 1.5, inner, 0.85, 1.0, 0, g, 0.05);
  const wheelS = cyl(0.015, 0.015, 0.3, black, 0.7, 1.05, -0.36, g, 6); wheelS.rotation.z = 0.9; const sw = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 6, 16), black); sw.position.set(0.58, 1.13, -0.36); sw.rotation.y = Math.PI / 2; sw.rotation.x = -0.6; g.add(sw);
  for (const s of [-1, 1]) { const m = rbx(0.1, 0.1, 0.18, body, 0.75, 1.02, s * 0.93, g, 0.03); }
  // wheels with arches
  const wheels = []; const hub = mat('#c0c4ca', 0.3, 0.9);
  for (const [x, z] of [[1.15, 0.78], [1.15, -0.78], [-1.15, 0.78], [-1.15, -0.78]]) {
    const w = group(x, 0.32, z, g), t = cyl(0.32, 0.32, 0.2, rub, 0, 0, 0, w, 20); t.rotation.x = Math.PI / 2; const h = cyl(0.19, 0.19, 0.215, hub, 0, 0, 0, w, 14); h.rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) { const b = bx(0.04, 0.22, 0.22, black, 0, 0, 0, w, false); b.rotation.z = i / 5 * Math.PI; b.position.z = Math.sign(z) * 0.005; } wheels.push(w);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.04, 6, 16, Math.PI), black); arch.position.set(x, 0.32, z * 1.03); g.add(arch); }
  root.scale.setScalar(size);
  root.userData.setRoll = (dist) => wheels.forEach((w) => { w.rotation.z = -dist / 0.32; });
  root.userData.top = (roofY + 0.04) * size; root.userData.length = 3.9 * size; root.userData.seat = {x: 0.2 * size, y: 0.9 * size, z: 0.38 * size};
  return root;
}
