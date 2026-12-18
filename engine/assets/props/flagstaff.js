// Temple flagstaff (dwajasthambam): stone base steps, tall gold-sheathed pole with rings and a small finial. flagstaff({height:8}). userData.top.
import {THREE, mat, add, group, bx, cyl} from '../../common.js';
export default function flagstaff({height = 8} = {}) {
  const g = group(), stone = mat('#b3a48c', 0.9); stone.userData.pal = 'stone'; const gold = mat('#e2a92c', 0.3, 0.7); gold.userData.pal = 'gold'; gold.userData.gloss = true; const red = mat('#c4452f', 0.7); red.userData.pal = 'redpaint';
  bx(2.0, 0.25, 2.0, stone, 0, 0.125, 0, g); bx(1.5, 0.25, 1.5, stone, 0, 0.375, 0, g); bx(1.0, 0.25, 1.0, red, 0, 0.625, 0, g); cyl(0.34, 0.4, 0.5, gold, 0, 1.0, 0, g, 12);
  cyl(0.12, 0.15, height - 1.2, gold, 0, 1.25 + (height - 1.2) / 2, 0, g, 12);
  for (const f of [0.32, 0.62, 0.9]) { const r = add(new THREE.TorusGeometry(0.17, 0.035, 6, 14), gold, 0, 1.25 + (height - 1.2) * f, 0, g, false); r.rotation.x = Math.PI / 2; }
  add(new THREE.SphereGeometry(0.2, 12, 8), gold, 0, height + 0.05, 0, g, false); cyl(0.0, 0.1, 0.4, gold, 0, height + 0.3, 0, g, 8);
  g.userData.top = height + 0.5; return g;
}
