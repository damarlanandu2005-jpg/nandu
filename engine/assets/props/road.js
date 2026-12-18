// Tar road along x, centred on its own origin. road({length, width}). Raised stone kerbs on both sides, dashed centre line, worn patches.
// Top of the tar is userData.top (0.06). A car stands at y = userData.top. The ground beside it is up to the story.
import {THREE, mat, bx, canvasTex, group, add} from '../../common.js';
export default function road({length = 30, width = 4.4, seed = 1} = {}) {
  const g = group(), tar = mat('#5a5a66', 1); tar.userData.pal = 'road'; const kerb = mat('#b3a48c', 0.9); kerb.userData.pal = 'stone';
  bx(length, 0.06, width, tar, 0, 0.03, 0, g, false).receiveShadow = true;
  const line = new THREE.MeshStandardMaterial({color: '#f2ead0', roughness: 0.9}), n = Math.floor(length / 1.6);
  for (let i = 0; i < n; i++) bx(0.8, 0.012, 0.1, line, -length / 2 + 0.8 + i * (length - 1.6) / (n - 1), 0.066, 0, g, false);
  for (const s of [-1, 1]) { bx(length, 0.16, 0.22, kerb, 0, 0.08, s * (width / 2 + 0.11), g); bx(length, 0.012, 0.06, line, 0, 0.066, s * (width / 2 - 0.2), g, false); }
  const patch = new THREE.MeshStandardMaterial({color: '#4a4a56', roughness: 1});
  for (let i = 0; i < Math.floor(length / 5); i++) bx(0.9 + (i % 3) * 0.4, 0.008, 0.5 + (i % 2) * 0.3, patch, -length / 2 + 2 + i * 5 + (i % 2), 0.064, (i % 2 ? 1 : -1) * width * 0.22, g, false);
  g.userData.top = 0.06; g.userData.length = length; g.userData.width = width;
  return g;
}
