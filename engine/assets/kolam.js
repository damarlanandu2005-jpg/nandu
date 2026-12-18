// Rice-flour kolam drawn on the ground (flat decal). kolam({size, rows})
import {THREE, mat, canvasTex} from '../common.js';
export default function kolam({size = 1.8, rows = 4} = {}) {
  const tex = canvasTex(512, 512, (c) => { c.strokeStyle = '#fffaf0'; c.fillStyle = '#fffaf0'; c.lineWidth = 9; c.lineCap = 'round'; const sp = 56, cx = 256, cy = 256;
    const pts = []; for (let r = -rows + 1; r <= rows - 1; r++) { const n = rows - Math.abs(r); for (let k = 0; k < n; k++) pts.push([cx + (k - (n - 1) / 2) * 2 * sp * 0.5, cy + r * sp * 0.5]); }
    pts.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.beginPath(); c.arc(x, y, sp * 0.42, 0, 7); c.stroke(); });
    c.lineWidth = 10; c.beginPath(); for (let a = 0; a <= 6.3; a += 0.05) { const r = sp * rows * 0.62 * (1 + 0.12 * Math.cos(a * 8)); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); c.stroke();
    c.strokeStyle = '#d8362c'; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, sp * rows * 0.78, 0, 7); c.stroke(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false, opacity: 0.92, polygonOffset: true, polygonOffsetFactor: -2})); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.receiveShadow = false; return m;
}
