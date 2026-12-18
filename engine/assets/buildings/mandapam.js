// Temple pillared hall (mandapam), open on all sides. mandapam({cols:5, rows:3, w:11, d:6.5, h:3.3, seed:1}). Faces +z (steps at the front).
// Stone plinth with steps, carved square pillars with brackets, a red-white striped cornice, a flat roof with merlons and three small gold kalasams, a lit dark inside.
// userData: top, width, depth, front (z of the top step), floor (y of the hall floor).
import {THREE, mat, add, group, bx, cyl, canvasTex, rr} from '../../common.js';
import kalasam from '../props/kalasam.js';
const pal = (m, p) => { m.userData.pal = p; return m; };
export default function mandapam({cols = 5, rows = 3, w = 11, d = 6.5, h = 3.3, seed = 1} = {}) {
  const g = group(), stone = pal(mat('#b3a48c', 0.9), 'stone'), plaster = pal(mat('#f1e4c4', 0.8), 'plaster'), red = pal(mat('#c4452f', 0.7), 'redpaint'), wood = pal(mat('#8a5c34', 0.8), 'wood'), gold = pal(mat('#e2a92c', 0.3, 0.7), 'gold'); gold.userData.gloss = true;
  const floorM = pal(mat('#cfc2a8', 0.85), 'stone'); floorM.userData.rep = [w / 2, d / 2];
  bx(w + 1.0, 0.4, d + 1.0, stone, 0, 0.2, 0, g); bx(w + 0.4, 0.3, d + 0.4, stone, 0, 0.55, 0, g); for (let i = 0; i < 3; i++) bx(2.6 - i * 0.3, 0.2, 0.45, stone, 0, 0.1 + i * 0.2, d / 2 + 0.7 + (2 - i) * 0.4, g);   // plinth and front steps
  bx(w, 0.06, d, floorM, 0, 0.73, 0, g, false); const F = 0.7;
  const px = (i) => -w / 2 + 0.55 + i * (w - 1.1) / (cols - 1), pz = (j) => -d / 2 + 0.55 + j * (d - 1.1) / (rows - 1);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = px(i), z = pz(j), p = group(x, F, z, g);
    bx(0.62, 0.3, 0.62, stone, 0, 0.15, 0, p); bx(0.4, h - 1.05, 0.4, stone, 0, 0.3 + (h - 1.05) / 2, 0, p); bx(0.48, 0.09, 0.48, red, 0, 0.65, 0, p, false); bx(0.48, 0.09, 0.48, red, 0, h - 1.0, 0, p, false);
    bx(0.62, 0.2, 0.62, stone, 0, h - 0.75, 0, p); for (const s of [-1, 1]) { const b = bx(0.14, 0.34, 0.5, wood, s * 0.3, h - 0.72, 0, p); b.rotation.z = s * 0.35; } }
  // beams, cornice, roof
  const y = F + h - 0.62; bx(w + 0.2, 0.34, d + 0.2, plaster, 0, y + 0.17, 0, g); bx(w + 0.5, 0.26, d + 0.5, red, 0, y + 0.47, 0, g); bx(w + 0.7, 0.1, d + 0.7, plaster, 0, y + 0.65, 0, g);
  bx(w + 0.4, 0.18, d + 0.4, stone, 0, y + 0.78, 0, g); const top = y + 0.87;
  const nm = 22; for (let i = 0; i < nm; i++) { const x = -w / 2 - 0.1 + i * (w + 0.2) / (nm - 1); for (const z of [-d / 2 - 0.15, d / 2 + 0.15]) bx(0.22, 0.22, 0.2, plaster, x, top + 0.11, z, g, false); }
  for (const x of [-w * 0.3, 0, w * 0.3]) { const k = kalasam({size: 0.5, seeds: 0}); k.position.set(x, top, 0); g.add(k); }
  const roofLid = bx(w * 0.62, 0.35, d * 0.6, plaster, 0, top + 0.17, 0, g); bx(w * 0.5, 0.25, d * 0.45, red, 0, top + 0.5, 0, g, false);
  // lit dark inside: a back wall panel and a warm lamp
  bx(w - 0.8, h - 0.8, 0.1, mat('#7a4a30', 0.9), 0, F + (h - 0.8) / 2 + 0.05, -d / 2 + 0.2, g, false);
  const lamp = new THREE.PointLight('#ffc27a', 3, 12, 1.5); lamp.position.set(0, F + h - 0.9, 0); g.add(lamp);
  g.userData.top = top + 0.8; g.userData.width = w; g.userData.depth = d; g.userData.front = d / 2 + 1.1; g.userData.floor = 0.76;
  return g;
}
