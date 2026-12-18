// Water vessels and baskets. vessel({kind:'pot'|'basket'|'bucket', size, fill}).
//  pot: red clay water pot (round belly, neck, rim). basket: wide cane tokri, `fill` 0..1 heaps sand on top. bucket: steel bucket.
// Stands on y = 0. Weak: pot has no pattern, basket weave is just painted strokes.
import {THREE, mat, group, cyl} from '../../common.js';
export default function vessel({kind = 'pot', size = 1, fill = 0} = {}) {
  const g = group(), P = (pal, rep = [1, 1], extra = {}) => { const m = mat('#ffffff', 0.85, 0, extra); m.userData.pal = pal; m.userData.rep = rep; return m; };
  if (kind === 'pot') { const clay = P('redpaint'); const pts = [[0.001, 0], [0.16, 0.01], [0.3, 0.14], [0.36, 0.3], [0.3, 0.46], [0.16, 0.56], [0.13, 0.66], [0.19, 0.7], [0.19, 0.74], [0.14, 0.72]].map(([r, y]) => new THREE.Vector2(r, y)); const pot = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), clay); pot.castShadow = true; pot.receiveShadow = true; g.add(pot); }
  else if (kind === 'basket') { const wood = P('wood', [2, 1], {side: THREE.DoubleSide}); const b = cyl(0.55, 0.38, 0.32, wood, 0, 0.16, 0, g, 16); b.material.side = THREE.DoubleSide; const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 6, 20), wood); rim.rotation.x = Math.PI / 2; rim.position.y = 0.32; g.add(rim); const rim2 = rim.clone(); rim2.scale.setScalar(0.69); rim2.position.y = 0.01; g.add(rim2); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 5, 16, Math.PI), wood); hd.position.y = 0.32; g.add(hd);
    if (fill > 0) { const m = P('sand', [1, 1]); const hp = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 8, 0, 6.283, 0, 1.2), m); hp.scale.y = 0.55 * fill + 0.05; hp.position.y = 0.3; hp.castShadow = true; g.add(hp); } }
  else { const st = P('steelpaint'); const b = cyl(0.3, 0.22, 0.4, st, 0, 0.2, 0, g, 16); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 20), st); rim.rotation.x = Math.PI / 2; rim.position.y = 0.4; g.add(rim); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.015, 5, 16, Math.PI), st); hd.position.y = 0.4; hd.rotation.y = Math.PI / 2; g.add(hd); b.castShadow = true; }
  g.scale.setScalar(size); g.userData.top = 0; return g;
}
