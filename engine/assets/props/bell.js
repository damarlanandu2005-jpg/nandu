// Brass bell. bell({kind:'desk'|'hand', size}). desk: round call bell with a plunger button (president's table). hand: school hand bell with wooden handle. Origin on the surface it stands on, centre.
// userData.ring(): the next update(t) plays a short ring (plunger pressed, dome shivers); userData.press(u 0..1) presses the plunger by hand.
import {THREE, P, add, group, lathe, canvasTex} from '../_kit.js';
import {bx, cyl} from '../../common.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
export default function bell({kind = 'desk', size = 1} = {}) {
  const g = group(), root = group(0, 0, 0, g), brass = rep(P('#d8aa48', 'brass', 0.22, 0.8), 2), dark = rep(P('#8a6420', 'brass', 0.4, 0.6), 1), chrome = P('#c8ccd2', 'steel', 0.2, 0.9), wood = rep(P('#6a3e22', 'brownpaint', 0.5), 1), rub = P('#1c1c20', 'rubber', 0.9);
  let plunger = null, dome = null;
  if (kind === 'desk') {
    lathe([[0.001, 0.0], [0.047, 0.0], [0.049, 0.004], [0.049, 0.009], [0.044, 0.013], [0.036, 0.014], [0.001, 0.014]], dark, 0, 0.004, 0, root, 28);
    for (const a of [0.5, 2.6, 4.7]) cyl(0.008, 0.008, 0.004, rub, Math.cos(a) * 0.036, 0.002, Math.sin(a) * 0.036, root, 8);
    const pts = [[0.041, 0.0]]; for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI / 2; pts.push([0.041 * Math.cos(a) + 0.0015 * (1 - i / 18), 0.0 + 0.036 * Math.sin(a) ** 0.9]); } pts[pts.length - 1][0] = 0.004;
    dome = lathe(pts, brass, 0, 0.017, 0, root, 32); const lb = add(new THREE.PlaneGeometry(0.03, 0.008), new THREE.MeshStandardMaterial({map: canvasTex(128, 32, (c, w, h) => { c.fillStyle = '#16120a'; c.font = 'bold 22px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RING', w / 2, h / 2); }), transparent: true, roughness: 0.4}), 0, 0.0145, 0.0, root, false); lb.rotation.x = -Math.PI / 2; lb.position.set(0, 0.0141 + 0.0, 0.042); lb.rotation.x = -Math.PI / 2 + 1.2;
    plunger = group(0, 0.056, 0, root); cyl(0.0035, 0.0035, 0.014, dark, 0, -0.004, 0, plunger, 8); cyl(0.0135, 0.0145, 0.008, chrome, 0, 0.005, 0, plunger, 20); add(new THREE.SphereGeometry(0.0135, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), chrome, 0, 0.009, 0, plunger, false); add(new THREE.TorusGeometry(0.0135, 0.0018, 6, 20), dark, 0, 0.001, 0, plunger, false).rotation.x = Math.PI / 2;
    add(new THREE.TorusGeometry(0.036, 0.0025, 6, 28), dark, 0, 0.023, 0, root, false).rotation.x = Math.PI / 2; // groove
  } else {
    const pts = [[0.012, 0.0], [0.05, 0.0], [0.058, 0.004], [0.052, 0.014], [0.04, 0.045], [0.03, 0.075], [0.022, 0.1], [0.016, 0.11], [0.012, 0.115], [0.011, 0.11], [0.015, 0.1], [0.02, 0.078], [0.028, 0.045], [0.038, 0.016], [0.045, 0.004]];
    lathe(pts, brass, 0, 0.0, 0, root, 28); root.position.y = 0.0; root.rotation.x = 0; root.position.y = 0.0;
    cyl(0.017, 0.015, 0.1, wood, 0, 0.165, 0, root, 14); add(new THREE.SphereGeometry(0.019, 12, 8), wood, 0, 0.222, 0, root); cyl(0.02, 0.02, 0.012, dark, 0, 0.113, 0, root, 14);
    add(new THREE.SphereGeometry(0.012, 10, 8), dark, 0, 0.02, 0, root, false);
  }
  g.scale.setScalar(size);
  let t0 = null, want = false;
  g.userData.press = (u) => { if (plunger) plunger.position.y = 0.056 - 0.008 * u; };
  g.userData.ring = () => { want = true; };
  g.userData.update = (t) => { if (want) { t0 = t; want = false; } if (t0 === null) return; const d = t - t0;
    if (kind === 'desk') { g.userData.press(d < 0.12 ? 1 : 0); dome.rotation.z = d < 1.2 ? Math.sin(d * 70) * 0.012 * Math.exp(-d * 4) : 0; dome.rotation.x = d < 1.2 ? Math.cos(d * 63) * 0.01 * Math.exp(-d * 4) : 0; }
    else { root.rotation.z = d < 1.5 ? Math.sin(d * 22) * 0.35 * Math.exp(-d * 2.2) : 0; } if (d > 1.6) t0 = null; };
  g.userData.top = kind === 'desk' ? 0.066 : 0.23; return g;
}
