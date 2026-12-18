// Village mud hut with a thatched roof. hut({w, d, h, seed}). Front (door side) +z. Round-ish mud walls (box), hip thatch roof, dark door, small window.
// userData.smoke: an update() makes a faint chimney-less smoke puff from the roof peak. Weak: roof is a pyramid, no rafters, no cow dung patches.
import {THREE, mat, bx, group, cyl, rr, sprite, puffT} from '../../common.js';
export default function hut({w = 3.2, d = 2.8, h = 1.8, seed = 1} = {}) {
  const g = group(), wall = mat('#ffffff', 0.95); wall.userData.pal = 'mudwall'; wall.userData.rep = [w / 2, 1]; const thatch = mat('#ffffff', 1, 0, {side: THREE.DoubleSide}); thatch.userData.pal = 'thatch'; thatch.userData.rep = [2, 2];
  const dark = mat('#2a1c12', 1), plinth = mat('#ffffff', 0.95); plinth.userData.pal = 'earth';
  bx(w + 0.2, 0.18, d + 0.2, plinth, 0, 0.09, 0, g); bx(w, h, d, wall, 0, 0.18 + h / 2, 0, g);
  
  const rh = 1.35, roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) * 0.86, rh, 4, 1, true), thatch); roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.hypot(w, d) * 1.0, 1, d / Math.hypot(w, d) * 1.0); roof.position.y = 0.18 + h + rh / 2 - 0.05; roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
  const door = bx(0.8, 1.25, 0.06, dark, w * 0.15, 0.18 + 0.625, d / 2 + 0.03, g, false), win = bx(0.4, 0.4, 0.06, dark, -w * 0.28, 0.18 + h * 0.62, d / 2 + 0.03, g, false);
  const wood = mat('#ffffff', 0.9); wood.userData.pal = 'wood'; wood.userData.rep = [1, 2];
  bx(w * 0.62, 0.1, 0.9, plinth, w * 0.15, 0.13, d / 2 + 0.5, g);                                  // verandah floor
  for (const sx of [-1, 1]) bx(0.09, h * 0.82, 0.09, wood, w * 0.15 + sx * w * 0.29, 0.18 + h * 0.41, d / 2 + 0.85, g);   // two wood posts
  bx(w * 0.7, 0.09, 0.12, wood, w * 0.15, 0.18 + h * 0.82, d / 2 + 0.85, g);                         // beam
  const veRoof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.74, 0.09, 1.25), thatch); veRoof.position.set(w * 0.15, 0.18 + h * 0.9, d / 2 + 0.55); veRoof.rotation.x = 0.34; veRoof.castShadow = true; g.add(veRoof);
  bx(0.94, 1.32, 0.04, wood, w * 0.15, 0.18 + 0.66, d / 2 + 0.005, g, false);                       // door frame (door sits in front of it)
  bx(0.5, 0.5, 0.04, wood, -w * 0.28, 0.18 + h * 0.62, d / 2 + 0.005, g, false);

  const puffs = Array.from({length: 7}, () => { const s = sprite(puffT, '#e8e4dc', g, {opacity: 0}); s.scale.setScalar(0.5); return s; });
  g.userData.update = (t, world) => { puffs.forEach((s, i) => { const ph = (t * 0.22 + i / 7 + seed * 0.13) % 1, wx = (world?.windVec?.x ?? 1) * (world?.wind?.strength ?? 0.3); s.position.set(w * 0.1 + wx * ph * 2, 0.18 + h + rh + ph * 2.2, 0); s.scale.setScalar(0.4 + ph * 1.4); s.material.opacity = 0.32 * Math.sin(ph * Math.PI); }); };
  g.userData.top = 0; g.userData.height = 0.18 + h + rh; g.userData.door = [w * 0.15, d / 2]; return g;
}
