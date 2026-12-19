// Venture plots laid out on the ground: lime-white boundary lines, painted corner stones with numbers, small flags on some corners,
// and a gravel road along x through the middle. plots({cols, rows, pw, pd, road}). Centred on its origin; userData.top 0.
import {THREE, mat, add, group, cyl, bx, rr, canvasTex} from '../../common.js';
const P = (m, p) => { m.userData.pal = p; return m; };
export default function plots({cols = 6, rows = 2, pw = 6, pd = 9, road = 6} = {}) {
  const g = group(), W = cols * pw, D = rows * pd + road, lime = mat('#f6f4ee', 0.9), stone = P(mat('#b8b4ac', 0.9), 'concrete'), red = P(mat('#c4452f', 0.6), 'redpaint');
  const gravel = add(new THREE.PlaneGeometry(W + 4, road - 1), P(mat('#8a8278', 1), 'road'), 0, 0.012, 0, g, false); gravel.rotation.x = -Math.PI / 2; gravel.material.userData.rep = [W / 4, 1];
  for (const s of [-1, 1]) bx(W + 4, 0.08, 0.25, stone, 0, 0.04, s * (road / 2 - 0.4), g);   // kerbs
  const flagCols = ['#e2432f', '#f2c230', '#2f8fe0', '#3aa050'], flags = [];
  for (const s of [-1, 1]) { const z0 = s * road / 2, z1 = s * (road / 2 + rows * pd);
    for (let r = 0; r <= rows; r++) bx(W, 0.015, 0.1, lime, 0, 0.008, z0 + s * r * pd, g, false);
    for (let c = 0; c <= cols; c++) { const x = -W / 2 + c * pw; bx(0.1, 0.015, Math.abs(z1 - z0), lime, x, 0.008, (z0 + z1) / 2, g, false);
      for (let r = 0; r <= rows; r++) { const z = z0 + s * r * pd; bx(0.2, 0.42, 0.2, stone, x, 0.21, z, g); bx(0.21, 0.1, 0.21, red, x, 0.38, z, g, false);
        if ((c + r) % 2 === 0) { const f = group(x, 0.42, z, g); cyl(0.015, 0.015, 0.9, mat('#8a6a44', 0.9), 0, 0.45, 0, f, 5); const fl = add(new THREE.PlaneGeometry(0.34, 0.22), new THREE.MeshStandardMaterial({color: flagCols[(c * 3 + r) % 4], side: THREE.DoubleSide, roughness: 0.9}), 0.17, 0.8, 0, f, false); flags.push(fl); } } }
    // plot number boards
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { const n = (s > 0 ? 0 : cols * rows) + r * cols + c + 1, tx = canvasTex(128, 96, (q) => { q.fillStyle = '#fff'; q.fillRect(0, 0, 128, 96); q.strokeStyle = '#c22a2a'; q.lineWidth = 8; q.strokeRect(4, 4, 120, 88); q.fillStyle = '#123'; q.font = 'bold 60px sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(n), 64, 52); });
      const b = group(-W / 2 + c * pw + pw / 2, 0, z0 + s * (r * pd + 0.9), g); cyl(0.025, 0.025, 0.7, mat('#5a5a60', 0.5, 0.5), 0, 0.35, 0, b, 5); const pl = add(new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshStandardMaterial({map: tx}), 0, 0.75, 0, b, false); pl.rotation.y = s > 0 ? Math.PI : 0; } }
  g.userData = {top: 0, width: W, depth: D, update(t, world) { const s = world ? 0.4 + world.wind.strength : 0.6; flags.forEach((f, k) => { f.rotation.y = Math.sin(t * 5 + k) * 0.5 * s; }); }};
  return g;
}
