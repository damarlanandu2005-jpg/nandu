// Moulded plastic armchair (the usual meeting-hall chair) and rows of them.
// plasticChair({colour:'blue'|'red'|'white'|'green'|'maroon'|'black', seed, arms}). Origin on the floor, centre; the sitter faces +z. One merged mesh, seat height 0.45.
// chairRow({n, pitch, colours, seed, arms}) -> group of chairs along x centred on 0 (faces +z, rotate y by PI to face the table). Chairs are slightly out of line, some with a towel or a bag.
import {THREE, P, rshape, group, rr} from '../_kit.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const COL = {blue: ['#2c62b4', 'plasticblue'], red: ['#c8302c', 'plasticred'], white: ['#f2f2ee', 'plasticwhite'], green: ['#3a8a5a', null], maroon: ['#7a2a30', null], black: ['#2a2a30', null]};
const mats = {}; const matFor = (c) => (mats[c] ??= (() => { const [col, pal] = COL[c]; const m = P(col, pal, 0.38); m.userData.rep = [1, 1]; if (!pal) { m.roughness = 0.42; } return m; })());
const tubeG = (a, b, r0, r1, seg = 8) => { const d = b.clone().sub(a), len = d.length(), g = new THREE.CylinderGeometry(r1, r0, len, seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); const m = a.clone().addScaledVector(d, 0.5); g.translate(m.x, m.y, m.z); return g; };
let CH = {};
function chairGeo(arms) {
  if (CH[arms]) return CH[arms]; const L = [];
  const seat = new THREE.ExtrudeGeometry(rshape(0.5, 0.47, 0.11), {depth: 0.03, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 5, curveSegments: 12}); seat.translate(0, 0, -0.015); seat.rotateX(-Math.PI / 2); seat.translate(0, 0.447, 0.0);
  const sp = seat.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i); sp.setY(i, sp.getY(i) - 0.016 * Math.max(0, 1 - ((x / 0.21) ** 2 + ((z + 0.02) / 0.21) ** 2)) * (sp.getY(i) > 0.447 ? 1 : 0.25) + 0.014 * Math.max(0, (z - 0.1) / 0.13)); } L.push(seat);
  const box = (w, h, d, x, y, z) => { const b = new THREE.BoxGeometry(w, h, d); b.translate(x, y, z); return b; };
  L.push(box(0.44, 0.06, 0.03, 0, 0.395, 0.21), box(0.44, 0.06, 0.03, 0, 0.395, -0.2), box(0.03, 0.06, 0.4, -0.225, 0.395, 0.0), box(0.03, 0.06, 0.4, 0.225, 0.395, 0.0));
  for (const sx of [-1, 1]) {
    L.push(tubeG(V(sx * 0.2, 0.43, 0.19), V(sx * 0.23, 0.0, 0.228), 0.04, 0.022, 10));
    L.push(tubeG(V(sx * 0.2, 0.43, -0.17), V(sx * 0.23, 0.0, -0.22), 0.04, 0.022, 10));
    L.push(tubeG(V(sx * 0.215, 0.44, -0.185), V(sx * 0.225, 0.87, -0.3), 0.036, 0.028, 10));
    if (arms) { const pad = new THREE.BoxGeometry(0.07, 0.026, 0.34, 1, 1, 8); const pp = pad.attributes.position; for (let i = 0; i < pp.count; i++) pp.setY(i, pp.getY(i) + 0.014 * Math.sin((pp.getZ(i) + 0.17) / 0.34 * Math.PI)); pad.translate(sx * 0.262, 0.65, -0.02); L.push(pad); L.push(tubeG(V(sx * 0.255, 0.44, 0.12), V(sx * 0.26, 0.64, 0.12), 0.024, 0.02, 8)); L.push(box(0.04, 0.22, 0.05, sx * 0.25, 0.54, -0.18)); } }
  const tilt = -0.26;
  const band = (y, hg, wd, th) => { const z0 = -0.2 - (y - 0.46) * 0.275, r = Math.min(hg, th) * 0.4, nx = 26, prof = [];
    const cs = [[hg / 2 - r, th / 2 - r, 0], [-hg / 2 + r, th / 2 - r, 90], [-hg / 2 + r, -th / 2 + r, 180], [hg / 2 - r, -th / 2 + r, 270]]; for (const [cy, cz, a0] of cs) for (let k = 0; k <= 3; k++) { const a = (a0 + k * 30) * Math.PI / 180; prof.push([cy + Math.cos(a) * r, cz + Math.sin(a) * r]); }
    const pos = [], uv = [], idx = [], n = prof.length; for (let i = 0; i <= nx; i++) { const x = -wd / 2 + wd * i / nx, zc = 0.055 * (x / 0.23) ** 2; for (let j = 0; j < n; j++) { pos.push(x, prof[j][0], prof[j][1] + zc); uv.push(i / nx, j / n); } }
    for (let i = 0; i < nx; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b2 = i * n + (j + 1) % n, c = a + n, d = b2 + n; idx.push(a, b2, c, b2, d, c); }
    const cA = pos.length / 3; pos.push(-wd / 2, 0, 0); uv.push(0, 0); const cB = cA + 1; pos.push(wd / 2, 0, 0.055 * (wd / 2 / 0.23) ** 2); uv.push(1, 1); for (let j = 0; j < n; j++) { idx.push(cA, j, (j + 1) % n); const o = nx * n; idx.push(cB, o + (j + 1) % n, o + j); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); geo.rotateX(tilt); geo.translate(0, y, z0); return geo; };
  L.push(band(0.70, 0.3, 0.39, 0.012), band(0.575, 0.066, 0.4, 0.026), band(0.648, 0.066, 0.41, 0.026), band(0.721, 0.066, 0.42, 0.026), band(0.805, 0.1, 0.45, 0.03));
  const merged = mergeGeometries(L.map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => { g.deleteAttribute('uv1'); return g; }), false); merged.computeVertexNormals(); return (CH[arms] = merged); }
export default function plasticChair({colour = 'blue', seed = 1, arms = 1} = {}) {
  const g = group(), m = new THREE.Mesh(chairGeo(arms ? 1 : 0), matFor(colour)); m.castShadow = m.receiveShadow = true; g.add(m); g.userData.height = 0.86; g.userData.seat = 0.45; return g; }
export function chairRow({n = 12, pitch = 0.58, colours = ['blue', 'blue', 'blue', 'red', 'blue', 'white', 'blue', 'blue', 'green', 'blue', 'red', 'blue', 'blue', 'white'], seed = 1, arms = 1, stuff = 1} = {}) {
  const g = group(); const cloth = [P('#e8dcc0', 'cloth_white', 0.95), P('#b8c8b8', 'cloth_white', 0.95), P('#d8b8a0', 'cloth_white', 0.95)], bag = P('#3a3a44', 'leather', 0.8);
  for (let i = 0; i < n; i++) { const c = plasticChair({colour: colours[Math.floor(rr(seed * 13 + i, 2) * colours.length)], arms}); c.position.set((i - (n - 1) / 2) * pitch + (rr(i, seed) - 0.5) * 0.05, 0, (rr(i, seed + 5) - 0.5) * 0.07); c.rotation.y = (rr(i, seed + 9) - 0.5) * 0.12; g.add(c);
    if (stuff && rr(i, seed + 21) > 0.86) { const cm = cloth[i % 3]; const t = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.012), cm); t.position.set(0, 0.74, -0.325); t.rotation.x = -0.26; t.castShadow = true; c.add(t); const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.06), cm); t2.position.set(0, 0.89, -0.335); t2.rotation.x = -0.26; c.add(t2); }
    else if (stuff && rr(i, seed + 31) > 0.9) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.1), bag); b.position.set(0, 0.57, 0.0); b.castShadow = true; c.add(b); } }
  g.userData.width = n * pitch; return g; }
