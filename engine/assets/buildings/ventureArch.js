// Venture entrance arch, front +z, walk through along z. ventureArch({w, h, text}). Two square pillars with lamps on top, a curved
// banner beam with the venture name, strings of small flags from the pillars to the ground (flutter in update), balloons.
import {THREE, mat, add, group, cyl, bx, rbx, canvasTex} from '../../common.js';
const P = (m, p) => { m.userData.pal = p; return m; };
export default function ventureArch({w = 7, h = 4.2, text = 'శ్రీ సాయి గ్రీన్ సిటీ'} = {}) {
  const g = group(), pil = P(mat('#ecdcb8', 0.8), 'plaster'), red = P(mat('#c4452f', 0.6), 'redpaint'), gold = P(mat('#e2a92c', 0.3, 0.7), 'gold');
  for (const s of [-1, 1]) { const x = s * w / 2; rbx(0.7, h, 0.7, pil, x, h / 2, 0, g, 0.04); bx(0.8, 0.25, 0.8, red, x, 0.12, 0, g); bx(0.82, 0.18, 0.82, red, x, h - 0.1, 0, g); bx(0.4, 0.3, 0.4, gold, x, h + 0.15, 0, g);
    add(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshStandardMaterial({color: '#fff6dc', emissive: '#ffe8b0', emissiveIntensity: 0.3, roughness: 0.3}), x, h + 0.5, 0, g); }
  const tx = canvasTex(1024, 200, (c, W, H) => { c.fillStyle = '#c22a2a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f2c230'; c.fillRect(0, 0, W, 16); c.fillRect(0, H - 16, W, 16); c.font = '800 112px NT, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = '#5a0a08'; c.strokeText(text, W / 2, H / 2 + 6); c.fillStyle = '#ffe9a0'; c.fillText(text, W / 2, H / 2 + 6); });
  const bm = new THREE.MeshStandardMaterial({map: tx, roughness: 0.7}); const beam = add(new THREE.BoxGeometry(w + 0.7, 1.0, 0.3), [red, red, red, red, bm, bm], 0, h - 0.65, 0, g);
  // flag strings from the pillar tops down to pegs, both sides, and across the top
  const flagCols = ['#e2432f', '#f2c230', '#2f8fe0', '#3aa050', '#f07aa0', '#ffffff'], flags = [];
  const string = (a, b, n) => { const pts = []; for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * 0.35; pts.push(p); }
    for (let i = 0; i < n; i++) { const f = add(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.1, 0, 0), new THREE.Vector3(0.1, 0, 0), new THREE.Vector3(0, -0.22, 0)]), new THREE.MeshStandardMaterial({color: flagCols[(i + flags.length) % 6], side: THREE.DoubleSide, roughness: 0.9}), pts[i].x, pts[i].y, pts[i].z, g, false); f.geometry.computeVertexNormals(); f.lookAt(f.position.x, f.position.y, f.position.z + 1); f.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2; flags.push(f); } };
  for (const s of [-1, 1]) { string(new THREE.Vector3(s * w / 2, h + 0.1, 0), new THREE.Vector3(s * (w / 2 + 4), 0.4, 2.5), 14); string(new THREE.Vector3(s * w / 2, h + 0.1, 0), new THREE.Vector3(s * (w / 2 + 4), 0.4, -2.5), 14); }
  // balloons tied to the pillars
  const balloons = []; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const b = add(new THREE.SphereGeometry(0.22, 12, 10), mat(['#e2432f', '#f2c230', '#2f8fe0'][k], 0.3), s * (w / 2 + 0.35 + k * 0.15), h - 1.2 + k * 0.35, 0.45, g, false); b.scale.set(1, 1.2, 1); balloons.push(b); }
  g.userData = {top: h, update(t, world) { const s = world ? 0.4 + world.wind.strength : 0.6; flags.forEach((f, k) => { f.rotation.x = Math.sin(t * 6 + k * 0.7) * 0.35 * s; }); balloons.forEach((b, k) => { b.position.y += Math.sin(t * 2 + k) * 0.002; b.rotation.z = Math.sin(t * 1.6 + k) * 0.15; }); }};
  return g;
}
