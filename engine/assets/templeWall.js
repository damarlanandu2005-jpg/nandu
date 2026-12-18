// Compound wall painted in red and white stripes (typical of South Indian temples). templeWall({length, height})
import {THREE, mat, add, group, bx, canvasTex, rr} from '../common.js';
export default function templeWall({length = 10, height = 1.7} = {}) {
  const g = group(), stripe = canvasTex(128, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fbf4e6' : '#c63b2c'; c.fillRect(i * w / 8, 0, w / 8, h); } for (let i = 0; i < 160; i++) { c.fillStyle = 'rgba(60,40,20,.07)'; c.fillRect(rr(i, 1) * w, rr(i, 2) * h, 2 + rr(i, 3) * 6, 1 + rr(i, 4) * 3); } }, [Math.max(1, length / 1.6), 1]);
  const side = new THREE.Mesh(new THREE.BoxGeometry(length, height, 0.5), [mat('#e8dcc0'), mat('#e8dcc0'), mat('#e8dcc0'), mat('#e8dcc0'), mat('#ffffff', 0.85, 0, {map: stripe}), mat('#ffffff', 0.85, 0, {map: stripe})]); side.position.y = height / 2 + 0.12; side.castShadow = side.receiveShadow = true; g.add(side);
  bx(length + 0.1, 0.12, 0.62, mat('#b3a998', 0.9), 0, 0.06, 0, g); bx(length + 0.12, 0.14, 0.62, mat('#d8c9a8', 0.8), 0, height + 0.19, 0, g);
  const n = Math.floor(length / 1.1), cones = new THREE.InstancedMesh(new THREE.ConeGeometry(0.15, 0.3, 4), mat('#e8dcc0', 0.8), n); for (let i = 0; i < n; i++) { const m = new THREE.Matrix4().makeRotationY(Math.PI / 4); m.setPosition(-length / 2 + 0.55 + i * 1.1, height + 0.41, 0); cones.setMatrixAt(i, m); } cones.castShadow = true; g.add(cones);
  return g;
}
