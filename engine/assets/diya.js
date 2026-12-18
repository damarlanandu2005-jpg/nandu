// Brass oil lamp. diya({size, stand, wicks, light}): stand>0 makes a tall lamp stand with a ring of lamps on top.
import {THREE, mat, add, group, cyl, canvasTex, dotT, sprite} from '../common.js';
const flameT = canvasTex(64, 128, (c) => { const g = c.createRadialGradient(32, 84, 2, 32, 80, 46); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.35, '#ffd060'); g.addColorStop(0.75, '#ff8a1c'); g.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(32, 4); c.bezierCurveTo(52, 50, 58, 78, 32, 122); c.bezierCurveTo(6, 78, 12, 50, 32, 4); c.fill(); });
const bowlGeo = new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.085, 0.02], [0.13, 0.055], [0.15, 0.085], [0.13, 0.095], [0.1, 0.075], [0.05, 0.065], [0, 0.065]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
export default function diya({size = 1, stand = 0, wicks = 1, light = false, state} = {}) {
  if (state === 'stand') stand = 1.1;
  const g = group(), brass = mat('#d9a032', 0.3, 0.85, {emissive: '#5a3500', emissiveIntensity: 0.35}), flames = [];
  const one = (x, y, z, s) => { const d = group(x, y, z, g); d.scale.setScalar(s); add(bowlGeo, brass, 0, 0, 0, d);
    add(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 16), mat('#ffcf6a', 0.4, 0, {emissive: '#ff9a20', emissiveIntensity: 0.9}), 0, 0.071, 0, d, false);
    const f = group(0, 0.1, 0, d); const s1 = sprite(flameT, '#ffffff', f, {fog: false}); s1.scale.set(0.12, 0.22, 1); s1.position.y = 0.09; s1.material.depthWrite = false;
    const gl = sprite(dotT, '#ff9a30', f, {opacity: 0.55, fog: false}); gl.scale.set(0.6, 0.6, 1); gl.position.y = 0.1; gl.material.blending = THREE.AdditiveBlending; flames.push({s1, gl, ph: Math.random() * 6}); };
  if (stand > 0) {
    cyl(0.16, 0.2, 0.06, brass, 0, 0.03, 0, g); cyl(0.05, 0.08, stand * 0.35, brass, 0, 0.06 + stand * 0.175, 0, g); cyl(0.09, 0.04, 0.08, brass, 0, stand * 0.45, 0, g);
    cyl(0.03, 0.05, stand * 0.45, brass, 0, stand * 0.45 + 0.22, 0, g); cyl(0.2, 0.14, 0.07, brass, 0, stand * 0.92, 0, g);
    for (let k = 0; k < Math.max(wicks, 3); k++) { const a = k / Math.max(wicks, 3) * Math.PI * 2; one(Math.cos(a) * 0.17 * size, stand * 0.95, Math.sin(a) * 0.17 * size, 0.55 * size); }
    one(0, stand * 0.97 + 0.02, 0, 0.55 * size);
  } else one(0, 0, 0, size);
  if (light) { const L = new THREE.PointLight('#ff9a40', 2.2 * size, 5, 2); L.position.y = stand ? stand : 0.25; g.add(L); }
  g.userData.update = (t) => flames.forEach((f, i) => { const k = 1 + Math.sin(t * 14 + f.ph) * 0.1 + Math.sin(t * 23 + f.ph * 2) * 0.06; f.s1.scale.set(0.12 * (2 - k), 0.22 * k, 1); f.gl.material.opacity = 0.45 + (k - 1) * 1.2; });
  return g;
}
