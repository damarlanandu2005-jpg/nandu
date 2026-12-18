// Dry sand river bed that runs along x, with soft ripples and a sloping earth bank on both sides (banks rise to `bank` high, then a flat top).
// sandRiver({length, width, bank, seed, amp, period, x0}). amp > 0 makes the river bend (centre line z = amp*sin((x-x0)*2pi/period); userData.centre(x) gives it). Bed at y about 0.1 (userData.top = 0.1, ripples +-0.08). Bank tops are at userData.bankTop. Banks begin at |z| = width/2.
// Sand bed is painted 'sand', banks 'earth'. Weak: no cracks, no real water, ripples are plain sine waves.
import {THREE, mat, group, rr} from '../../common.js';
export default function sandRiver({length = 80, width = 14, bank = 1.4, seed = 1, flatW = 40, amp = 0, period = 70, x0 = 0} = {}) {
  const C = (x) => amp * Math.sin((x - x0) * 2 * Math.PI / period);              // the river bends: centre line z = C(x)
  const g = group(), slope = 3.2, R = (x, z) => 0.05 * Math.sin(x * 1.7 + z * 0.9 + seed) + 0.035 * Math.sin(x * 3.1 - z * 2.3) + 0.02 * Math.sin(x * 6.3 + z * 5.1);
  const hf = (zMin, zMax, zs, f, pal, rep) => { const nx = Math.round(length / 0.5), nz = zs, geo = new THREE.PlaneGeometry(length, zMax - zMin, nx, nz); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = zMin + (p.getZ(i) + (zMax - zMin) / 2); p.setZ(i, z + C(x)); p.setY(i, f(x, z)); }
    geo.computeVertexNormals(); const m = mat('#ffffff', 1); m.userData.pal = pal; m.userData.rep = rep; const o = new THREE.Mesh(geo, m); o.receiveShadow = true; o.castShadow = false; g.add(o); return o; };
  hf(-width / 2, width / 2, 24, (x, z) => 0.1 + 0.8 * R(x, z) * (1 - 0.6 * Math.pow(Math.abs(z) / (width / 2), 2)) + 0.03 * Math.max(0, Math.abs(z) / (width / 2) - 0.7) * 6, 'sand', [length / 6, width / 6]);
  for (const sd of [-1, 1]) {
    const a = sd * width / 2, b = sd * (width / 2 + slope), c = sd * (width / 2 + slope + flatW), lo = Math.min(a, b), hi = Math.max(a, b);
    hf(lo, hi, 10, (x, z) => { const u = Math.abs(z - a) / slope, s = u * u * (3 - 2 * u); return 0.1 + bank * s + 0.05 * Math.sin(x * 2.1 + z * 3 + seed); }, 'earth', [length / 6, 1]);
    hf(Math.min(b, c), Math.max(b, c), 6, (x, z) => bank + 0.1 + 0.05 * Math.sin(x * 1.3 + z * 0.7 + seed), 'earth', [length / 6, flatW / 6]);
  }
  g.userData.centre = C; g.userData.top = 0.1; g.userData.bankTop = bank + 0.1; g.userData.width = width; g.userData.bankStart = width / 2 + slope; return g;
}
