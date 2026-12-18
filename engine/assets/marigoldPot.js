// Clay pot heaped with marigolds. marigoldPot({size, colors})
import {THREE, mat, add, group, rr} from '../common.js';
export default function marigoldPot({size = 1, colors = ['#f58a1f', '#ffb21f', '#ffd23a']} = {}) {
  const g = group(), pot = new THREE.LatheGeometry([[0, 0], [0.13, 0], [0.19, 0.06], [0.23, 0.2], [0.25, 0.3], [0.22, 0.33], [0.2, 0.3]].map(([x, y]) => new THREE.Vector2(x, y)), 20);
  add(pot, mat('#b8562f', 0.8), 0, 0, 0, g); add(new THREE.TorusGeometry(0.24, 0.015, 6, 20), mat('#e8dcc0', 0.7), 0, 0.2, 0, g, false).rotation.x = Math.PI / 2;
  const f = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), mat('#ffffff', 0.65), 90), c = new THREE.Color();
  for (let i = 0; i < 90; i++) { const a = rr(i, 1) * Math.PI * 2, e = Math.acos(1 - rr(i, 2) * 0.9), r = 0.24; f.setMatrixAt(i, new THREE.Matrix4().makeTranslation(Math.sin(e) * Math.cos(a) * r, 0.3 + Math.cos(e) * r * 0.9, Math.sin(e) * Math.sin(a) * r)); f.setColorAt(i, c.set(colors[i % colors.length])); }
  f.castShadow = true; g.add(f); g.scale.setScalar(size); return g;
}
