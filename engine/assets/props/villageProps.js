// Village things. villageProps({kind:'well'|'haystack'|'cot'|'wall', size, length}).
//  well: stone ring, two wood posts, beam, pulley, rope and bucket. haystack: round dome of straw with a pointed top.
//  cot (charpai): wood frame on four legs with a woven rope top. wall: low mud compound wall `length` long (along x) with a thatch cap.
// Stand on y = 0. Weak: the well has no water inside, the cot weave is a painted grid.
import {THREE, mat, bx, cyl, group, canvasTex} from '../../common.js';
const P = (pal, rep = [1, 1], rough = 0.9, extra = {}) => { const m = mat('#ffffff', rough, 0, extra); m.userData.pal = pal; m.userData.rep = rep; return m; };
const weave = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#c9b070'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a6230'; c.lineWidth = 4; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 16, 0); c.lineTo(i * 16, h); c.moveTo(0, i * 16); c.lineTo(w, i * 16); c.stroke(); } });
export default function villageProps({kind = 'well', size = 1, length = 6} = {}) {
  const g = group();
  if (kind === 'well') { const st = P('stone', [3, 1], 0.9, {side: THREE.DoubleSide}), wood = P('wood', [1, 2]); const ring = cyl(0.8, 0.8, 0.8, st, 0, 0.4, 0, g, 20); ring.material.side = THREE.DoubleSide; ring.castShadow = true; const inner = cyl(0.62, 0.62, 0.78, mat('#1a1612', 1), 0, 0.41, 0, g, 18); inner.material.side = THREE.BackSide; const lip = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.09, 6, 22), st); lip.rotation.x = Math.PI / 2; lip.position.y = 0.82; g.add(lip);
    for (const x of [-0.85, 0.85]) bx(0.12, 2.0, 0.12, wood, x, 1.2, 0, g); bx(1.9, 0.12, 0.14, wood, 0, 2.2, 0, g); const pul = cyl(0.17, 0.17, 0.08, wood, 0, 2.05, 0, g, 12); pul.rotation.x = Math.PI / 2; const rope = cyl(0.012, 0.012, 1.1, mat('#6b5a3a', 1), 0.0, 1.45, 0, g, 4); const bk = cyl(0.14, 0.1, 0.24, P('steelpaint'), 0, 0.84, 0, g, 10); bk.castShadow = true; }
  else if (kind === 'haystack') { const st = P('straw', [2, 2], 0.95, {side: THREE.DoubleSide}), pts = [[0.96, 0.0], [1.0, 0.3], [0.9, 0.7], [0.55, 1.2], [0.18, 1.5], [0.001, 1.7]].map(([r, y]) => new THREE.Vector2(r, y)); const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), st); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  else if (kind === 'cot') { const wood = P('wood', [1, 1]); for (const [x, z] of [[-0.9, -0.5], [0.9, -0.5], [-0.9, 0.5], [0.9, 0.5]]) { const l = bx(0.09, 0.42, 0.09, wood, x, 0.21, z, g); } bx(2.0, 0.07, 0.07, wood, 0, 0.44, -0.5, g); bx(2.0, 0.07, 0.07, wood, 0, 0.44, 0.5, g); bx(0.07, 0.07, 1.07, wood, -0.96, 0.44, 0, g); bx(0.07, 0.07, 1.07, wood, 0.96, 0.44, 0, g);
    const wv = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.93), new THREE.MeshStandardMaterial({map: weave, roughness: 1, side: THREE.DoubleSide})); wv.rotation.x = -Math.PI / 2; wv.position.y = 0.45; wv.receiveShadow = true; wv.userData.noPaint = true; g.add(wv); }
  else { const wl = P('mudwall', [length / 2, 1]), cap = P('thatch', [length / 2, 1], 1, {side: THREE.DoubleSide}); bx(length, 1.1, 0.4, wl, 0, 0.55, 0, g); for (const x of [-length / 2, length / 2]) bx(0.55, 1.35, 0.55, wl, x, 0.67, 0, g); const c = new THREE.Mesh(new THREE.BoxGeometry(length + 0.2, 0.14, 0.7), cap); c.position.y = 1.15; c.castShadow = true; g.add(c); }
  g.scale.setScalar(size); g.userData.top = 0; return g;
}
