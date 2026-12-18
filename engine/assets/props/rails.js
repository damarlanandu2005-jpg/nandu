// Railway track along x, centred on the origin. rails({length:30, gauge:1.4}). Put a vehicle on it at y = userData.top.
import {THREE, mat, bx, group} from '../../common.js';
export default function rails({length = 30, gauge = 1.4} = {}) {
  const g = group(), steel = mat('#8a8f98', 0.35, 0.85), wood = mat('#6a4a30', 0.9); wood.userData.pal = 'wood';
  const stone = mat('#6a6a72', 1); stone.userData.pal = 'road'; stone.userData.rep = [length / 4, 1];
  bx(length, 0.1, gauge + 1.4, stone, 0, 0.05, 0, g);
  for (let x = -length / 2 + 0.3; x < length / 2; x += 0.65) bx(0.2, 0.1, gauge + 0.9, wood, x, 0.15, 0, g);
  for (const s of [-1, 1]) { bx(length, 0.03, 0.14, steel, 0, 0.215, s * gauge / 2, g); bx(length, 0.1, 0.04, steel, 0, 0.28, s * gauge / 2, g); bx(length, 0.04, 0.09, steel, 0, 0.35, s * gauge / 2, g); }
  g.userData = {top: 0.37}; return g;
}
