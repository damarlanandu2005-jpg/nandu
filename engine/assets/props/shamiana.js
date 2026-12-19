// Shamiana (event tent), open front +z. shamiana({w, d, h, kind:'vip'|'plain', sides}). Striped gable roof with a scalloped valance,
// poles, cloth walls on the back and sides (sides 0 = open, 1 = closed), a cloth ceiling inside, flags on the ridge (flutter in update).
// userData.top, w, d, h. Floor carpet in vip.
import {THREE, mat, add, group, cyl, bx, canvasTex} from '../../common.js';
const P = (m, p) => { m.userData.pal = p; return m; };
const stripes = (a, b, n = 10) => canvasTex(512, 128, (c) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * 512 / n, 0, 512 / n + 1, 128); } c.fillStyle = 'rgba(0,0,0,.07)'; for (let i = 0; i < 400; i++) c.fillRect(Math.random() * 512, Math.random() * 128, 3, 3); });
export default function shamiana({w = 8, d = 6, h = 2.8, kind = 'vip', sides = 1} = {}) {
  const g = group(), vip = kind === 'vip', A = vip ? '#c22a2a' : '#2a6ab8', B = vip ? '#f2c230' : '#f6f0e2';
  const roofT = stripes(A, B, 14); roofT.wrapS = THREE.RepeatWrapping; roofT.repeat.set(w / 4, 1);
  const roofM = new THREE.MeshStandardMaterial({map: roofT, roughness: 0.95, side: THREE.DoubleSide}), wallT = stripes(vip ? '#f6e2b0' : '#f6f0e2', vip ? '#e8c070' : '#dde6f0', 16); wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.set(w / 3, 1);
  const wallM = new THREE.MeshStandardMaterial({map: wallT, roughness: 0.95, side: THREE.DoubleSide}), pole = P(mat('#e8e4dc', 0.4, 0.5), 'steel');
  // poles
  const nx = Math.round(w / 2.6), nz = Math.round(d / 2.6);
  for (let i = 0; i <= nx; i++) for (const z of [-d / 2, d / 2]) cyl(0.05, 0.05, h, pole, -w / 2 + i * w / nx, h / 2, z, g, 8);
  for (let j = 1; j < nz; j++) for (const x of [-w / 2, w / 2]) cyl(0.05, 0.05, h, pole, x, h / 2, -d / 2 + j * d / nz, g, 8);
  const rh = 1.3; cyl(0.06, 0.06, h + rh, pole, -w / 2, (h + rh) / 2, 0, g, 8); cyl(0.06, 0.06, h + rh, pole, w / 2, (h + rh) / 2, 0, g, 8);
  // gable roof: two sloped cloth sheets meeting at the ridge (along x), end triangles
  const sl = Math.hypot(d / 2 + 0.25, rh); for (const s of [-1, 1]) { const r = add(new THREE.PlaneGeometry(w + 0.5, sl), roofM, 0, h + rh / 2, s * (d / 4 + 0.06), g); r.rotation.x = -Math.PI / 2 + s * Math.atan2(rh, d / 2 + 0.25) * -1 + (s > 0 ? 0 : 0); r.rotation.x = s > 0 ? -(Math.PI / 2 - Math.atan2(rh, d / 2 + 0.25)) : (Math.PI / 2 - Math.atan2(rh, d / 2 + 0.25)); r.rotation.order = 'YXZ'; if (s < 0) { r.rotation.x = Math.PI / 2 - Math.atan2(rh, d / 2 + 0.25); r.rotation.y = Math.PI; r.rotation.x = -(Math.PI / 2 - Math.atan2(rh, d / 2 + 0.25)); } }
  for (const x of [-1, 1]) { const sh = new THREE.Shape([new THREE.Vector2(-d / 2 - 0.25, 0), new THREE.Vector2(d / 2 + 0.25, 0), new THREE.Vector2(0, rh)]); const tri = add(new THREE.ShapeGeometry(sh), roofM, x * (w / 2 + 0.25), h, 0, g); tri.rotation.y = Math.PI / 2; }
  // scalloped valance all round the eaves
  const valM = new THREE.MeshStandardMaterial({color: vip ? '#f2c230' : '#f6f0e2', roughness: 0.95, side: THREE.DoubleSide}), valM2 = new THREE.MeshStandardMaterial({color: A, roughness: 0.95, side: THREE.DoubleSide});
  const sc = (x, z, ry, i) => { const v = add(new THREE.CircleGeometry(0.22, 12, Math.PI, Math.PI), i % 2 ? valM : valM2, x, h + 0.02, z, g, false); v.rotation.y = ry; };
  for (let i = 0; i < Math.round(w / 0.4); i++) { const x = -w / 2 + 0.2 + i * 0.4; sc(x, d / 2 + 0.26, 0, i); sc(x, -d / 2 - 0.26, Math.PI, i); }
  for (let i = 0; i < Math.round(d / 0.4); i++) { const z = -d / 2 + 0.2 + i * 0.4; sc(w / 2 + 0.26, z, Math.PI / 2, i); sc(-w / 2 - 0.26, z, -Math.PI / 2, i); }
  bx(w + 0.5, 0.18, 0.02, valM2, 0, h + 0.1, d / 2 + 0.26, g, false); bx(w + 0.5, 0.18, 0.02, valM2, 0, h + 0.1, -d / 2 - 0.26, g, false);
  // walls: back always, sides if asked, with pleats (thin dark lines from the texture)
  const back = add(new THREE.PlaneGeometry(w, h), wallM, 0, h / 2, -d / 2, g); 
  if (sides) for (const x of [-1, 1]) { const sw = add(new THREE.PlaneGeometry(d, h), wallM, x * w / 2, h / 2, 0, g); sw.rotation.y = Math.PI / 2; }
  // cloth ceiling (pleated white with a red centre)
  const ceilT = canvasTex(256, 256, (c) => { c.fillStyle = '#fbf3e0'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(150,110,60,.35)'; c.lineWidth = 3; for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(i / 40 * 6.283) * 200, 128 + Math.sin(i / 40 * 6.283) * 200); c.stroke(); } c.fillStyle = vip ? '#c22a2a' : '#2a6ab8'; c.beginPath(); c.arc(128, 128, 22, 0, 7); c.fill(); });
  const ceil = add(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({map: ceilT, roughness: 1, side: THREE.DoubleSide}), 0, h - 0.02, 0, g, false); ceil.rotation.x = Math.PI / 2;
  if (vip) { const carpet = add(new THREE.PlaneGeometry(w - 0.2, d - 0.2), P(mat('#c22a2a', 1), 'clothred'), 0, 0.015, 0, g, false); carpet.rotation.x = -Math.PI / 2; carpet.userData.noBox = true; }
  // flags on the ridge
  const flags = []; for (const x of [-w / 2, w / 2]) { const f = group(x, h + rh + 0.1, 0, g); cyl(0.02, 0.02, 0.6, pole, 0, 0.3, 0, f, 6); const fl = add(new THREE.PlaneGeometry(0.5, 0.32, 6, 1), new THREE.MeshStandardMaterial({color: vip ? '#f2c230' : '#e8761c', side: THREE.DoubleSide, roughness: 0.9}), 0.26, 0.45, 0, f, false); flags.push(fl); }
  g.userData = {top: h, w, d, h, update(t, world) { const s = world ? 0.4 + world.wind.strength : 0.6; flags.forEach((f, k) => { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 0.25; p.setZ(i, Math.sin(t * 8 + x * 9 + k) * 0.06 * s * x * 2); } p.needsUpdate = true; }); }};
  return g;
}
