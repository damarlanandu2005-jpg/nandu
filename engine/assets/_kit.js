// Small helpers shared by the apartment assets (not an asset itself).
import {THREE, mat, add, group, canvasTex, rr} from '../common.js';
export const P = (color, pal, rough = 0.7, metal = 0, extra = {}) => { const m = mat(color, rough, metal, extra); if (pal) m.userData.pal = pal; return m; };
export const glow = (color, i = 1) => { const m = new THREE.MeshStandardMaterial({color: '#222', emissive: color, emissiveIntensity: i, roughness: 0.5}); m.userData.noWet = true; return m; };
export const glass = (op = 0.3, tint = '#dfeaf5') => { const m = new THREE.MeshPhysicalMaterial({color: tint, roughness: 0.04, metalness: 0, transparent: true, opacity: op, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false}); m.userData.noWet = true; return m; };
export const label = (text, w, h, bg, fg, font = 'bold 64px sans-serif', extra) => canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); extra?.(c, w, h); c.fillStyle = fg; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 3); });
export const lathe = (pts, m, x, y, z, p, seg = 20) => add(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg), m, x, y, z, p);
export const ext = (shape, depth, m, x, y, z, p, bevel = 0.01) => { const g = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10}); g.translate(0, 0, -depth / 2); return add(g, m, x, y, z, p); };
export const rshape = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
export {THREE, mat, add, group, canvasTex, rr};
