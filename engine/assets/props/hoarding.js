// Roadside hoarding (billboard) on two steel legs, face +z. hoarding({w, h, legs, text, sub}). Uses the stage flex picture (houses, sky, text).
import {THREE, mat, add, group, cyl, bx} from '../../common.js';
import {flexTex} from './stage.js';
const P = (m, p) => { m.userData.pal = p; return m; };
export default function hoarding({w = 6, h = 3, legs = 2.6, text = 'శ్రీ సాయి గ్రీన్ సిటీ', sub = 'ఓపెన్ ప్లాట్లు అమ్మకానికి'} = {}) {
  const g = group(), steel = P(mat('#8a9298', 0.4, 0.7), 'steel');
  for (const x of [-w / 3, w / 3]) { cyl(0.12, 0.14, legs + h, steel, x, (legs + h) / 2, -0.12, g, 10); bx(0.5, 0.25, 0.5, P(mat('#b8b4ac', 0.9), 'concrete'), x, 0.12, -0.12, g); }
  bx(w + 0.2, h + 0.2, 0.12, steel, 0, legs + h / 2, -0.05, g); add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: flexTex(text, sub, 1024, 512), roughness: 0.8}), 0, legs + h / 2, 0.02, g, false);
  for (let k = 0; k < 4; k++) { const l = cyl(0.03, 0.06, 0.4, steel, -w / 2 + w * (k + 0.5) / 4, legs + h + 0.25, 0.3, g, 8); l.rotation.x = -0.8; }
  bx(w, 0.06, 0.6, steel, 0, legs - 0.05, 0.2, g, false);
  return g;
}
