// Village mud hut with a thatched roof. hut({w, d, h, seed}). Front (door side) +z. Round-ish mud walls (box), hip thatch roof, dark door, small window.
// userData.smoke: an update() makes a faint chimney-less smoke puff from the roof peak. Weak: roof is a pyramid, no rafters, no cow dung patches.
import {THREE, mat, bx, group, cyl, rr, sprite, puffT} from '../../common.js';
export default function hut({w = 3.2, d = 2.8, h = 1.8, seed = 1} = {}) {
  const g = group(), wall = mat('#ffffff', 0.95); wall.userData.pal = 'mudwall'; wall.userData.rep = [w / 2, 1]; const thatch = mat('#ffffff', 1, 0, {side: THREE.DoubleSide}); thatch.userData.pal = 'thatch'; thatch.userData.rep = [2, 2];
  const dark = mat('#2a1c12', 1), plinth = mat('#ffffff', 0.95); plinth.userData.pal = 'earth';
  bx(w + 0.2, 0.18, d + 0.2, plinth, 0, 0.09, 0, g); bx(w, h, d, wall, 0, 0.18 + h / 2, 0, g);
  const door = bx(0.8, 1.25, 0.06, dark, w * 0.15, 0.18 + 0.625, d / 2 + 0.02, g, false), win = bx(0.4, 0.4, 0.06, dark, -w * 0.28, 0.18 + h * 0.62, d / 2 + 0.02, g, false);
  const rh = 1.35, roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) * 0.78, rh, 4, 1, true), thatch); roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.hypot(w, d) * 1.0, 1, d / Math.hypot(w, d) * 1.0); roof.position.y = 0.18 + h + rh / 2 - 0.05; roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.01), dark); rim.visible = false; g.add(rim);
  const puffs = Array.from({length: 7}, () => { const s = sprite(puffT, '#e8e4dc', g, {opacity: 0}); s.scale.setScalar(0.5); return s; });
  g.userData.update = (t, world) => { puffs.forEach((s, i) => { const ph = (t * 0.22 + i / 7 + seed * 0.13) % 1, wx = (world?.windVec?.x ?? 1) * (world?.wind?.strength ?? 0.3); s.position.set(w * 0.1 + wx * ph * 2, 0.18 + h + rh + ph * 2.2, 0); s.scale.setScalar(0.4 + ph * 1.4); s.material.opacity = 0.32 * Math.sin(ph * Math.PI); }); };
  g.userData.top = 0; g.userData.height = 0.18 + h + rh; g.userData.door = [w * 0.15, d / 2]; return g;
}
