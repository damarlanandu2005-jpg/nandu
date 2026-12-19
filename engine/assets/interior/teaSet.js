// Tea things. teaSet({kind:'tray'|'flask'|'glasses'|'plate'}). tray: steel tray with four tumblers and davaras, a biscuit plate and a flask. Origin on the table top.
// flask: steel flask with a lid. glasses: one steel tumbler+davara with tea. plate: biscuit/mixture plate. update(t): tiny steam wisps.
import {THREE, P, label, add, group, rr, lathe} from '../_kit.js';
import {bx, cyl, tube, dotT, sprite} from '../../common.js';
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
const steelM = () => rep(P('#b4bac2', 'steel', 0.18, 0.85), 1, 2);
export function tumbler(tea = true) { const g = group(), st = steelM(); lathe([[0.001, 0], [0.032, 0], [0.034, 0.02], [0.04, 0.06], [0.044, 0.1], [0.046, 0.102], [0.043, 0.1], [0.04, 0.06], [0.03, 0.01]], st, 0, 0, 0, g, 24);
  const dav = lathe([[0.001, 0], [0.04, 0], [0.07, 0.018], [0.075, 0.03], [0.07, 0.034], [0.062, 0.02], [0.05, 0.01]], st, 0, -0.0, 0, g, 24).position.y = 0; g.position.y = 0.0;
  if (tea) { const t = add(new THREE.CircleGeometry(0.041, 18), P('#b8793a', 'ochre', 0.3), 0, 0.088, 0, g, false); t.rotation.x = -Math.PI / 2; t.userData.tea = 1; } return g; }
export default function teaSet({kind = 'tray'} = {}) {
  const g = group(), st = steelM(), steam = [];
  const wisp = (parent, x, y, z) => { for (let i = 0; i < 3; i++) { const s = sprite(dotT, '#f4f4f4', parent, {opacity: 0.0}); s.position.set(x, y, z); s.scale.setScalar(0.03); steam.push({s, i, x, y, z}); } };
  if (kind === 'tray' || kind === 'glasses') { if (kind === 'tray') { const tray = cyl(0.26, 0.25, 0.025, P('#c4cad2', null, 0.22, 0.85), 0, 0.0125, 0, g, 32); const rim = add(new THREE.TorusGeometry(0.258, 0.008, 6, 36), st, 0, 0.025, 0, g, false); rim.rotation.x = Math.PI / 2;
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.6, t = tumbler(true); t.position.set(Math.cos(a) * 0.155, 0.025, Math.sin(a) * 0.155); g.add(t); wisp(g, t.position.x, 0.14, t.position.z); }
      const pl = teaSet({kind: 'plate'}); pl.position.set(0.0, 0.029, 0.0); pl.scale.setScalar(0.46); g.add(pl); }
    else { const t = tumbler(true); g.add(t); wisp(g, 0, 0.14, 0); } }
  else if (kind === 'flask') { const body = rep(P('#c8302c', 'plasticred', 0.35), 1), m = P('#b4bac2', 'steel', 0.2, 0.8); lathe([[0.001, 0], [0.07, 0], [0.095, 0.03], [0.1, 0.16], [0.095, 0.3], [0.08, 0.34], [0.05, 0.36]], body, 0, 0, 0, g, 28); cyl(0.052, 0.058, 0.05, m, 0, 0.385, 0, g, 18); cyl(0.036, 0.04, 0.02, body, 0, 0.42, 0, g, 18);
    const hd = add(new THREE.TorusGeometry(0.09, 0.012, 6, 14, Math.PI), P('#16161a', 'rubber', 0.6), -0.0, 0.2, -0.0, g); hd.rotation.set(0, Math.PI / 2, 0); hd.position.set(0.095, 0.2, 0); hd.scale.set(1, 1.2, 1); bx(0.04, 0.03, 0.03, m, 0.0, 0.06, 0.1, g, false); for (const y of [0.045, 0.285]) { const bd = add(new THREE.TorusGeometry(0.097, 0.007, 6, 28), m, 0, y, 0, g, false); bd.rotation.x = Math.PI / 2; bd.scale.set(1.0 + (y > 0.2 ? -0.03 : 0.0), 1.0 + (y > 0.2 ? -0.03 : 0.0), 1); } cyl(0.101, 0.101, 0.045, P('#f2efe6', 'plasticwhite', 0.4), 0, 0.17, 0, g, 28).scale.set(0.99, 1, 0.99); add(new THREE.TorusGeometry(0.022, 0.004, 6, 12), m, 0, 0.434, 0, g, false).rotation.x = Math.PI / 2; }
  else { const pm = P('#f2efe6', 'plasticwhite', 0.25), bis = P('#c8914a', 'ochre', 0.8); cyl(0.17, 0.14, 0.03, pm, 0, 0.015, 0, g, 28); const rim = add(new THREE.TorusGeometry(0.168, 0.006, 6, 30), P('#c8302c', 'plasticred', 0.3), 0, 0.03, 0, g, false); rim.rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const a = i * 2.2, r = 0.02 + (i % 3) * 0.04 + (i > 8 ? 0.0 : 0.0), b = cyl(0.03, 0.03, 0.012, bis, Math.cos(a) * (0.03 + (i % 4) * 0.03), 0.04 + Math.floor(i / 6) * 0.012, Math.sin(a) * (0.03 + (i % 4) * 0.03), g, 14); b.rotation.y = i; add(new THREE.TorusGeometry(0.018, 0.003, 4, 10), P('#a8702a', 'ochre', 0.8), b.position.x, b.position.y + 0.007, b.position.z, g, false).rotation.x = Math.PI / 2; } }
  g.userData.update = (t) => { for (const w of steam) { const u = (t * 0.45 + w.i / 3) % 1; w.s.position.set(w.x + Math.sin(u * 7 + w.i) * 0.012, w.y + u * 0.14, w.z); w.s.material.opacity = 0.2 * Math.sin(u * Math.PI); w.s.scale.setScalar(0.025 + u * 0.045); } };
  return g;
}
