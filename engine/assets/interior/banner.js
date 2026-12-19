// Cloth flex banner hung on a wall with cords and nails. banner({text, sub, w, h, seed}). Faces +z, wall behind (-z). Origin: centre of the banner, on the wall.
// Default: red EMERGENCY MEETING banner. Gentle sag and folds, tied at the corners and middle. update(t): the cloth stirs a little in the fan breeze.
import {THREE, P, add, group, canvasTex, rr} from '../_kit.js';
import {bx, cyl, tube} from '../../common.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export default function banner({text = 'EMERGENCY MEETING', sub = 'SAI NILAYAM APARTMENTS RESIDENTS WELFARE ASSOCIATION  \u2022  TODAY 7 PM  \u2022  ALL RESIDENTS MUST ATTEND', w = 7.0, h = 0.9, seed = 1} = {}) {
  const g = group(), TW = 2048, TH = Math.round(TW * h / w * 1.0) , tex = canvasTex(TW, Math.max(256, TH), (c, cw, ch) => {
    const gd = c.createLinearGradient(0, 0, 0, ch); gd.addColorStop(0, '#c4262a'); gd.addColorStop(1, '#a01a20'); c.fillStyle = gd; c.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 40; i++) { const x = rr(i, seed + 1) * cw, gg = c.createLinearGradient(x - 30, 0, x + 30, 0); gg.addColorStop(0, 'rgba(60,0,0,0)'); gg.addColorStop(0.5, 'rgba(60,0,0,' + (0.07 + rr(i, 2) * 0.09) + ')'); gg.addColorStop(1, 'rgba(60,0,0,0)'); c.fillStyle = gg; c.fillRect(x - 30, 0, 60, ch); }
    for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(255,255,255,' + 0.02 * rr(i, 3) + ')'; c.fillRect(rr(i, 4) * cw, rr(i, 5) * ch, 40 * rr(i, 6), 2); }
    c.strokeStyle = '#f2c12a'; c.lineWidth = 10; c.strokeRect(18, 18, cw - 36, ch - 36); c.setLineDash([14, 10]); c.strokeStyle = 'rgba(255,240,200,0.6)'; c.lineWidth = 2; c.strokeRect(8, 8, cw - 16, ch - 16); c.setLineDash([]); for (let i = 0; i < 9; i++) { const x = rr(i, 11) * cw, gg = c.createLinearGradient(x, ch * 0.5, x, ch); gg.addColorStop(0, 'rgba(70,20,10,0)'); gg.addColorStop(1, 'rgba(70,20,10,' + (0.08 + rr(i, 12) * 0.12) + ')'); c.fillStyle = gg; c.fillRect(x, ch * 0.5, 6 + rr(i, 13) * 18, ch * 0.5); } c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(34, 34, cw - 68, ch - 68);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold ' + Math.round(ch * 0.5) + 'px Impact, "Arial Black", sans-serif'; c.fillStyle = '#5a0a0e'; c.fillText(text, cw / 2 + 5, ch * 0.45 + 6); c.fillStyle = '#ffffff'; c.fillText(text, cw / 2, ch * 0.45);
    c.font = 'bold ' + Math.round(ch * 0.115) + 'px sans-serif'; c.fillStyle = '#f9d94a'; c.fillText(sub, cw / 2, ch * 0.82);
    for (const s of [-1, 1]) { c.fillStyle = '#f2c12a'; c.beginPath(); c.moveTo(cw / 2 + s * (cw * 0.5 - 70), ch * 0.5 - 28); c.lineTo(cw / 2 + s * (cw * 0.5 - 70) - s * 40, ch * 0.5 + 24); c.lineTo(cw / 2 + s * (cw * 0.5 - 70) + s * 40, ch * 0.5 + 24); c.closePath(); c.fill(); } });
  const mat = new THREE.MeshStandardMaterial({map: tex, roughness: 0.78, side: THREE.DoubleSide}); const geo = new THREE.PlaneGeometry(w, h, 160, 10), base = geo.attributes.position.array.slice();
  const apply = (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], u = 0.5 - y / h; const tie = Math.max(0, 1 - Math.abs(Math.abs(x) - w / 2 + 0.1) * 1.6); const mid = Math.max(0, 1 - Math.abs(x) * 2.2); const pull = 1 - 0.8 * Math.max(tie, mid * 0.6);
      const w1 = 0.5 + 0.5 * Math.sin(x * 2.3 + seed), w2 = 0.5 + 0.5 * Math.sin(x * 5.9 + 1.3), w3 = 0.5 + 0.5 * Math.sin(x * 14 + 2); p.setZ(i, 0.014 + u * pull * (0.035 * w1 + 0.018 * w2 + 0.008 * w3) + u * u * 0.025 + 0.003 * Math.sin(t * 1.3 + x * 2) * u); p.setY(i, y - u * u * 0.012 * (1 - pull) - 0.006 * (1 - Math.abs(x) / (w / 2)) * u); } p.needsUpdate = true; geo.computeVertexNormals(); };
  apply(0); const cloth = add(geo, mat, 0, 0, 0, g); cloth.castShadow = false;
  const rope = P('#e8e0cc', 'jute', 0.9), nail = P('#8a8e94', 'steel', 0.4, 0.8); rope.userData.rep = [1, 1];
  for (const [x, y] of [[-w / 2 + 0.06, h / 2 - 0.04], [w / 2 - 0.06, h / 2 - 0.04], [0, h / 2 - 0.02], [-w / 4, h / 2 - 0.02], [w / 4, h / 2 - 0.02], [-w / 2 + 0.06, -h / 2 + 0.04], [w / 2 - 0.06, -h / 2 + 0.04]]) {
    cyl(0.011, 0.011, 0.012, P('#c8c8c0', 'steel', 0.3, 0.8), x, y, 0.02, g, 10).rotation.x = Math.PI / 2; const top = y > 0; tube(V(x, y, 0.024), V(x + (x > 0 ? 0.03 : -0.03) * (Math.abs(x) > 1 ? 1 : 0), y + (top ? 0.1 : -0.1), 0.012), 0.004, 0.004, rope, g, 5); cyl(0.013, 0.015, 0.045, nail, x + (x > 0 ? 0.03 : -0.03) * (Math.abs(x) > 1 ? 1 : 0), y + (top ? 0.1 : -0.1), 0.03, g, 6).rotation.x = Math.PI / 2; }
  g.userData.update = (t) => apply(t); g.userData.width = w; g.userData.height = h; return g;
}
