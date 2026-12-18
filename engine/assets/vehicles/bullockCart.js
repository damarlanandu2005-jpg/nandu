// Bullock cart with two bullocks. bullockCart({load:'none'|'hay'|'pots'|'sand', size, seed}). Cart is at the back (-x), bullocks in front (+x): it heads along +x.
// userData.update moves the legs slowly if userData.walk (set a speed) so a cart can roll. Weak: bullocks are blocky, spokes are plain sticks.
import {THREE, mat, bx, cyl, group, rr} from '../../common.js';
export default function bullockCart({load = 'none', size = 1, seed = 1} = {}) {
  const g = group(), P = (pal, rep = [1, 1], rough = 0.9) => { const m = mat('#ffffff', rough); m.userData.pal = pal; m.userData.rep = rep; return m; };
  const wood = P('wood', [2, 1]), dark = P('bark'), leather = P('leather'), pale = P('plaster'), straw = P('straw', [2, 1]), horn = mat('#e8e0cc', 0.5);
  const wheels = [];
  for (const z of [-0.78, 0.78]) { const w = group(-0.2, 0.62, z, g), rim = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 6, 24), wood); rim.castShadow = true; w.add(rim); for (let i = 0; i < 6; i++) { const sp = cyl(0.025, 0.025, 1.14, wood, 0, 0, 0, w, 4); sp.rotation.z = i * Math.PI / 6; } cyl(0.09, 0.09, 0.16, dark, 0, 0, 0, w, 8).rotation.x = Math.PI / 2; wheels.push(w); }
  bx(2.0, 0.1, 1.2, wood, -0.2, 0.9, 0, g); for (const z of [-0.6, 0.6]) bx(2.0, 0.28, 0.06, wood, -0.2, 1.06, z, g); bx(0.06, 0.28, 1.2, wood, -1.2, 1.06, 0, g);
  for (const z of [-0.22, 0.22]) { const pole = bx(3.0, 0.07, 0.07, dark, 1.7, 0.95, z, g); pole.rotation.z = 0.1; }
  if (load === 'hay') { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, 6.283, 0, 1.57), straw); h.scale.set(1.05, 0.7, 0.62); h.position.set(-0.2, 0.95, 0); h.castShadow = true; g.add(h); }
  if (load === 'sand') { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, 6.283, 0, 1.57), P('sand')); h.scale.set(0.95, 0.4, 0.55); h.position.set(-0.2, 0.95, 0); g.add(h); }
  if (load === 'pots') for (let i = 0; i < 6; i++) { const pm = mat('#ffffff', 0.7); pm.userData.pal = 'redpaint'; const pot = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.12, 0.01], [0.22, 0.14], [0.24, 0.26], [0.18, 0.4], [0.09, 0.5], [0.12, 0.56], [0.1, 0.58]].map(([r, y]) => new THREE.Vector2(r, y)), 12), pm); pot.position.set(-0.8 + (i % 3) * 0.6, 0.95, (i > 2 ? 0.24 : -0.24)); pot.castShadow = true; g.add(pot); }
  const legs = [];
  const bull = (z, tone) => { const b = group(2.9, 0, z, g); b.scale.setScalar(1.3); const _b = b; body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), tone); body.scale.set(1.35, 0.78, 0.62); body.position.y = 0.92; body.castShadow = true; b.add(body); const hump = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), tone); hump.position.set(0.5, 1.28, 0); b.add(hump);
    const neck = bx(0.5, 0.3, 0.3, tone, 0.8, 1.05, 0, b); neck.rotation.z = -0.4; const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), tone); head.scale.set(1.5, 0.9, 0.9); head.position.set(1.12, 0.95, 0); head.castShadow = true; b.add(head);
    for (const hz of [-0.14, 0.14]) { const h = cyl(0.015, 0.035, 0.24, horn, 1.1, 1.17, hz, b, 5); h.rotation.x = hz > 0 ? -0.5 : 0.5; h.rotation.z = 0.2; }
    for (const [lx, lz, ph] of [[-0.5, -0.18, 0], [-0.5, 0.18, 3], [0.5, -0.18, 3], [0.5, 0.18, 0]]) { const l = cyl(0.09, 0.06, 0.78, tone, lx, 0.4, lz, b, 6); l.castShadow = true; legs.push([l, ph, lx]); }
    const tail = cyl(0.02, 0.015, 0.7, tone, -0.75, 0.9, 0, b, 4); tail.rotation.z = 0.25; bx(0.07, 0.07, 0.8, dark, 0.78, 1.3, 0, b);   // yoke across the neck
    return b; };
  bull(-0.4, dark); bull(0.4, pale); bx(0.08, 0.08, 1.2, dark, 3.55, 1.65, 0, g);
  g.userData.walk = 0; g.userData.update = (t) => { const k = g.userData.walk; legs.forEach(([l, ph, lx]) => { l.rotation.z = Math.sin(t * 5 + ph) * 0.35 * k; }); wheels.forEach((w) => { w.rotation.z = -t * 1.6 * k; }); };
  g.scale.setScalar(size); g.userData.top = 0; return g;
}
