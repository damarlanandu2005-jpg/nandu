// Indian steam locomotive, engine only (no tender, no carriages). Nose toward +x, wheels touch y=0, length about 8, height 3.7.
// steamLoco({size}). userData: setRoll(dist) absolute distance driven (wheels, coupling rod, main rods, pistons move),
// update(t) chimney smoke (pure function of t), chimney (Vector3 top), cab (Vector3 floor centre).
import {THREE, mat, add, group, bx, rbx, puffT, rr, localWind} from '../../common.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
function tube(a, b, r, m, p, seg = 8) { const d = b.clone().sub(a), len = d.length(), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
function xcyl(r1, r2, len, m, x, y, z, p, seg = 24) { const o = add(new THREE.CylinderGeometry(r1, r2, len, seg), m, x, y, z, p); o.rotation.z = -Math.PI / 2; return o; }
function wheel(R, nSp, weightAt, m, p) { const w = group(0, 0, 0, p), hubR = R * 0.2, rimIn = R - 0.1;
  add(new THREE.TorusGeometry(R - 0.05, 0.05, 8, 40), m.steel, 0, 0, 0, w);
  for (let i = 0; i < nSp; i++) { const a = i / nSp * Math.PI * 2, s = add(new THREE.BoxGeometry(0.04 + 0.05 * R, rimIn - hubR, 0.05), m.body, Math.cos(a) * (rimIn + hubR) / 2, Math.sin(a) * (rimIn + hubR) / 2, 0, w, false); s.rotation.z = a - Math.PI / 2; }
  const hub = add(new THREE.CylinderGeometry(hubR, hubR, 0.14, 16), m.steel, 0, 0, 0, w); hub.rotation.x = Math.PI / 2;
  if (weightAt !== null) { const geo = new THREE.CylinderGeometry(rimIn, rimIn, 0.07, 18, 1, false, weightAt + Math.PI / 2 - 0.95, 1.9); geo.rotateX(Math.PI / 2); const o = new THREE.Mesh(geo, m.body); o.castShadow = o.receiveShadow = true; w.add(o); }
  return w; }
function rod(len, h, th, bosses, m, p) { const r = group(0, 0, 0, p); add(new THREE.BoxGeometry(len, h, th), m, 0, 0, 0, r, false); for (const f of bosses) { const b = add(new THREE.CylinderGeometry(h * 0.85, h * 0.85, th * 1.6, 14), m, f * len, 0, 0, r, false); b.rotation.x = Math.PI / 2; } return r; }
export default function steamLoco({size = 1} = {}) {
  const g = group(); g.scale.setScalar(size);
  const P = (c, pal, r = 0.4, mt = 0.3, rep = [1, 1]) => { const m = mat(c, r, mt); m.userData.pal = pal; m.userData.rep = rep; return m; };
  const body = P('#25252c', 'blackpaint', 0.5, 0.1), red = P('#c4452f', 'redpaint', 0.4, 0.1), brass = P('#c8962e', 'brass', 0.3, 0.6), coal = P('#1d1d22', 'coal', 0.9, 0, [2, 2]), leather = P('#3b2c24', 'leather', 0.7, 0);
  const steel = mat('#aeb4bc', 0.3, 0.9), chrome = mat('#e6e9ee', 0.12, 1), dark = mat('#17171c', 0.6, 0.4), glass = mat('#eef6ff', 0.04, 0, {transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide});
  const m = {body, steel};
  // frame, footplate, running boards, beams
  bx(8.0, 0.35, 1.0, dark, 1.0, 1.1, 0, g); bx(2.1, 0.08, 1.9, body, -2.0, 1.46, 0, g);
  for (const s of [-1, 1]) { bx(5.8, 0.06, 0.3, body, 1.9, 1.47, s * 0.8, g); bx(5.8, 0.03, 0.02, mat('#d9a53a', 0.4, 0.3), 1.9, 1.45, s * 0.955, g); }
  bx(0.15, 0.4, 2.0, red, 5.05, 1.15, 0, g); bx(0.15, 0.4, 2.0, red, -3.07, 1.15, 0, g);
  for (const x of [5.2, -3.22]) for (const s of [-0.7, 0.7]) { const dir = x > 0 ? 1 : -1; xcyl(0.07, 0.07, 0.3, steel, x + dir * 0.0, 1.15, s, g, 12); xcyl(0.17, 0.17, 0.04, steel, x + dir * 0.16, 1.15, s, g, 16); }
  for (const z of [-0.8, -0.4, 0, 0.4, 0.8]) tube(V(5.1, 1.0, z), V(5.8, 0.2, z), 0.025, steel, g); tube(V(5.55, 0.5, -0.82), V(5.55, 0.5, 0.82), 0.02, steel, g); tube(V(5.1, 0.95, -0.82), V(5.1, 0.95, 0.82), 0.02, steel, g);
  // boiler, smokebox, front door, bands, rails
  xcyl(0.62, 0.62, 4.9, body, 1.45, 2.15, 0, g, 36); xcyl(0.68, 0.68, 1.0, body, 4.4, 2.15, 0, g, 36);
  for (const x of [0.5, 2.0, 3.5]) { const b = add(new THREE.TorusGeometry(0.63, 0.025, 6, 36), brass, x, 2.15, 0, g, false); b.rotation.y = Math.PI / 2; }
  xcyl(0.66, 0.66, 0.07, body, 4.93, 2.15, 0, g, 36); xcyl(0.16, 0.16, 0.1, steel, 4.99, 2.15, 0, g, 16); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; xcyl(0.03, 0.03, 0.06, steel, 4.97, 2.15 + Math.cos(a) * 0.58, Math.sin(a) * 0.58, g, 8); }
  tube(V(5.04, 2.15, -0.3), V(5.04, 2.15, 0.3), 0.02, steel, g); tube(V(5.04, 1.85, 0), V(5.04, 2.45, 0), 0.02, steel, g);
  for (const s of [-1, 1]) { tube(V(-0.6, 2.45, s * 0.72), V(3.8, 2.45, s * 0.72), 0.014, steel, g); for (const x of [0.2, 1.3, 2.4, 3.4]) tube(V(x, 1.5, s * 0.72), V(x, 2.45, s * 0.72), 0.012, steel, g); }
  // chimney, domes, safety valves
  add(new THREE.CylinderGeometry(0.2, 0.12, 0.85, 20), body, 4.3, 3.225, 0, g); add(new THREE.CylinderGeometry(0.22, 0.2, 0.06, 20), brass, 4.3, 3.66, 0, g);
  add(new THREE.CylinderGeometry(0.28, 0.3, 0.3, 20), brass, 1.3, 2.92, 0, g); add(new THREE.SphereGeometry(0.28, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), brass, 1.3, 3.07, 0, g);
  add(new THREE.CylinderGeometry(0.17, 0.19, 0.22, 18), body, 2.4, 2.88, 0, g); add(new THREE.SphereGeometry(0.17, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), body, 2.4, 2.99, 0, g);
  add(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 14), brass, 0.0, 2.9, 0, g); add(new THREE.SphereGeometry(0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass, 0.0, 3.03, 0, g);
  // headlamp: housing, bright reflector, bulb, see-through lens
  xcyl(0.22, 0.22, 0.28, body, 4.75, 3.0, 0, g, 24); const refl = add(new THREE.SphereGeometry(0.19, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', 0.08, 1, {side: THREE.DoubleSide}), 4.88, 3.0, 0, g, false); refl.rotation.z = Math.PI / 2;
  add(new THREE.SphereGeometry(0.035, 10, 8), mat('#fff3c4', 0.3, 0, {emissive: '#ffe9a0', emissiveIntensity: 1.2}), 4.8, 3.0, 0, g, false); const lens = add(new THREE.CircleGeometry(0.2, 24), glass, 4.895, 3.0, 0, g, false); lens.rotation.y = Math.PI / 2;
  // cab: walls with real window openings, glass, roof, backhead with glowing fire door, seats, coal
  for (const s of [-1, 1]) { const z = s * 0.95; bx(2.0, 0.75, 0.06, body, -2.0, 1.875, z, g); bx(2.0, 0.45, 0.06, body, -2.0, 3.225, z, g); bx(0.5, 0.75, 0.06, body, -1.25, 2.625, z, g); bx(0.5, 0.75, 0.06, body, -2.75, 2.625, z, g);
    add(new THREE.BoxGeometry(1.0, 0.75, 0.02), glass, -2.0, 2.625, z, g, false); bx(0.7, 0.28, 0.02, brass, -2.0, 1.9, s * 0.985, g);
    bx(0.06, 1.95, 0.33, body, -1.0, 2.475, s * 0.785, g); rbx(0.7, 0.08, 0.3, leather, -1.75, 1.95, s * 0.75, g, 0.02); bx(0.6, 0.45, 0.28, dark, -1.75, 1.72, s * 0.75, g); }
  bx(0.06, 0.68, 1.9, body, -1.0, 3.11, 0, g); rbx(2.4, 0.1, 2.15, body, -1.95, 3.5, 0, g, 0.04); bx(0.06, 0.6, 1.9, body, -3.0, 1.8, 0, g);
  const cap = add(new THREE.CircleGeometry(0.62, 32), body, -1.0, 2.15, 0, g, false); cap.rotation.y = -Math.PI / 2; cap.material = body.clone(); cap.material.side = THREE.DoubleSide;
  add(new THREE.BoxGeometry(0.03, 0.34, 0.3), mat('#ff8a2a', 0.5, 0, {emissive: '#ff6a10', emissiveIntensity: 1.6}), -1.03, 1.9, 0, g, false); bx(0.04, 0.42, 0.38, dark, -1.015, 1.9, 0, g);
  for (const z of [-0.3, 0.3]) { xcyl(0.09, 0.09, 0.03, dark, -1.03, 2.7, z, g, 18); const f = add(new THREE.CircleGeometry(0.075, 18), mat('#f4f1e6', 0.4), -1.048, 2.7, z, g, false); f.rotation.y = -Math.PI / 2; tube(V(-1.03, 2.6, z), V(-1.03, 2.2, z * 0.4), 0.012, brass, g); }
  rbx(0.9, 0.5, 1.7, body, -2.55, 1.75, 0, g, 0.03); const heap = add(new THREE.SphereGeometry(0.8, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), coal, -2.55, 2.0, 0, g); heap.scale.set(0.55, 0.45, 1.05);
  // wheels, axles, cylinders, rods
  const XS = [-0.2, 1.2, 2.6], wheels = [], ponies = [], sides = [], rp = 0.28, L = 1.2, XC = 4.2;
  for (const s of [-1, 1]) { const phi = s > 0 ? 0 : Math.PI / 2; for (const x of XS) { const w = wheel(0.7, 12, phi + Math.PI, m, g); w.position.set(x, 0.7, s * 0.7); wheels.push(w); } const pw = wheel(0.3, 8, null, m, g); pw.position.set(4.5, 0.3, s * 0.7); ponies.push(pw);
    xcyl(0.19, 0.19, 0.65, steel, 4.52, 0.95, s * 0.86, g); xcyl(0.12, 0.12, 0.6, steel, 4.5, 1.2, s * 0.86, g); xcyl(0.21, 0.21, 0.04, chrome, 4.2, 0.95, s * 0.86, g); xcyl(0.21, 0.21, 0.04, chrome, 4.85, 0.95, s * 0.86, g); bx(0.5, 0.25, 0.4, dark, 4.5, 0.95, s * 0.6, g);
    bx(0.8, 0.02, 0.07, steel, 3.8, 0.86, s * 0.86, g, false); bx(0.8, 0.02, 0.07, steel, 3.8, 1.04, s * 0.86, g, false);
    sides.push({z: s, phi, cr: rod(2.8, 0.09, 0.04, [-0.5, 0, 0.5], steel, g), main: rod(L, 0.1, 0.04, [-0.5, 0.5], steel, g), xh: bx(0.16, 0.12, 0.08, chrome, 0, 0, 0, g, false), pr: add(new THREE.BoxGeometry(1, 0.05, 0.05), chrome, 0, 0, 0, g, false)}); }
  for (const s of [-1, 1]) for (const x of XS) { const geo = new THREE.CylinderGeometry(0.79, 0.79, 0.13, 24, 1, true, Math.PI / 2, Math.PI); geo.rotateX(Math.PI / 2); const o = new THREE.Mesh(geo, body.clone()); o.material.side = THREE.DoubleSide; o.position.set(x, 0.7, s * 0.78); o.castShadow = o.receiveShadow = true; g.add(o); }
  for (const x of XS) tube(V(x, 0.7, -0.75), V(x, 0.7, 0.75), 0.05, steel, g); tube(V(4.5, 0.3, -0.75), V(4.5, 0.3, 0.75), 0.03, steel, g);
  function setRoll(d) { const th = -d / 0.7; wheels.forEach((w) => (w.rotation.z = th)); ponies.forEach((w) => (w.rotation.z = -d / 0.3));
    for (const s of sides) { const a = th + s.phi, px = rp * Math.cos(a), py = rp * Math.sin(a); s.cr.position.set(1.2 + px, 0.7 + py, s.z * 0.8);
      const Px = 2.6 + px, Py = 0.7 + py, dy = 0.95 - Py, xc = Px + Math.sqrt(L * L - dy * dy); s.main.position.set((Px + xc) / 2, (Py + 0.95) / 2, s.z * 0.87); s.main.rotation.z = Math.atan2(dy, xc - Px);
      s.xh.position.set(xc, 0.95, s.z * 0.87); s.pr.position.set((xc + XC) / 2, 0.95, s.z * 0.87); s.pr.scale.x = Math.max(0.01, XC - xc); } }
  setRoll(0);
  // chimney smoke: sprites, each a pure function of time
  const N = 16, LIFE = 3.2, puffs = [], sm = group(0, 0, 0, g);
  for (let i = 0; i < N; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: puffT, transparent: true, depthWrite: false})); sm.add(s); puffs.push(s); }
  function update(t, world) { const wl = world ? localWind(g, world) : null, lc = world ? world.light : null; puffs.forEach((s, i) => { const q = t - i * LIFE / N, age = ((q % LIFE) + LIFE) % LIFE, u = age / LIFE, rn = rr(i + Math.floor(q / LIFE) * 16, 5);
    s.position.set(4.3 - 0.5 * age - 0.06 * age * age + (rn - 0.5) * 0.2 * u, 3.7 + 1.25 * age - 0.1 * age * age, (rn - 0.5) * 0.5 * u); if (wl) s.position.addScaledVector(wl, (0.25 + 0.9 * world.wind.strength) * age * age * 0.5 / size); s.scale.setScalar(0.5 + 2.4 * u * (0.8 + 0.4 * rn));
    s.material.opacity = Math.pow(1 - u, 1.3) * 0.9 * Math.min(1, age * 5); const c = 0.16 + 0.7 * Math.pow(u, 0.8); s.material.color.setRGB(c, c, c + 0.02); if (lc) s.material.color.multiply(lc.color).multiplyScalar(lc.level); }); }
  update(0);
  g.userData = {setRoll, update, state(s) { if (s && s[0] === 'r') setRoll(parseFloat(s.slice(1))); }, chimney: V(4.3, 3.7, 0).multiplyScalar(size), cab: V(-2.0, 1.5, 0).multiplyScalar(size)};
  return g;
}
