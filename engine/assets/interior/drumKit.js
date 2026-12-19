// Drum kit for the night drummer. drumKit({colour:'red'|'blue'|'black', stool}). Kit faces +z (kick drum front toward +z); the throne is behind it at z=-0.85. Origin on the floor, centre.
// userData.update(t): cymbals and drum heads shiver while userData.playing = true (set by the shot). userData.seat = where the drummer sits.
import {THREE, P, label, lathe, add, group, rr} from '../_kit.js';
import {bx, cyl, tube, rbx} from '../../common.js';
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
export default function drumKit({colour = 'red', stool = true} = {}) {
  const g = group(), shell = rep(P({red: '#b8201c', blue: '#1c4aa8', black: '#1a1a20'}[colour], {red: 'plasticred', blue: 'plasticblue', black: 'glossblack'}[colour], 0.22, 0.1), 2), steel = rep(P('#b4bac2', 'steel', 0.2, 0.85), 2), head = P('#f4f2ea', 'plasticwhite', 0.45), black = P('#16161a', 'glossblack', 0.4, 0.3), brass = rep(P('#d8a82e', 'gold', 0.18, 0.9), 2);
  const anim = [];
  const drum = (R, D, parent, x, y, z, rx = 0, ry = 0, rz = 0, lugs = 6, frontHead = head) => { const d = group(x, y, z, parent); d.rotation.set(rx, ry, rz); cyl(R, R, D, shell, 0, 0, 0, d, 36); for (const s of [-1, 1]) { const hp = add(new THREE.TorusGeometry(R + 0.004, 0.008, 6, 36), steel, 0, s * D / 2, 0, d, false); hp.rotation.x = Math.PI / 2; const hd = add(new THREE.CircleGeometry(R - 0.002, 36), s > 0 ? head : head, 0, s * (D / 2 + 0.002), 0, d, false); hd.rotation.x = s > 0 ? -Math.PI / 2 : Math.PI / 2; }
    for (let i = 0; i < lugs; i++) { const a = i / lugs * TAU; bx(0.022, 0.05, 0.016, steel, Math.cos(a) * (R + 0.005), 0, Math.sin(a) * (R + 0.005), d, false).rotation.y = -a; } return d; };
  // kick drum facing +z (axis along z): a drum with axis y, rotated
  const kickR = 0.28, kick = drum(kickR, 0.46, g, 0, kickR + 0.12, 0, Math.PI / 2, 0, 0, 10);
  const logo = add(new THREE.CircleGeometry(0.2, 32), new THREE.MeshStandardMaterial({map: label('', 128, 128, '#f4f2ea', '#b8201c', 'bold 60px sans-serif', (c, w, h) => { c.fillStyle = '#16161a'; c.beginPath(); c.arc(w / 2, h / 2, 52, 0, TAU); c.fill(); c.fillStyle = '#f4f2ea'; c.beginPath(); c.arc(w / 2, h / 2, 40, 0, TAU); c.fill(); c.fillStyle = '#b8201c'; c.font = 'bold 56px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BAM', w / 2, h / 2 + 2); }), roughness: 0.45}), 0, kickR + 0.12, 0.236, g, false);
  for (const s of [-1, 1]) { tube(V(s * 0.22, 0.2, 0.2), V(s * 0.34, 0.0, 0.42), 0.012, 0.012, steel, g, 6); }
  // pedal + beater
  bx(0.1, 0.012, 0.22, steel, 0.0, 0.01, 0.55, g, false); tube(V(0, 0.2, 0.5), V(0, 0.25, 0.33), 0.006, 0.006, steel, g, 5); add(new THREE.SphereGeometry(0.025, 10, 8), black, 0, 0.27, 0.31, g, false);
  // mounted toms
  const t1 = drum(0.15, 0.2, g, -0.18, 0.9, 0.12, 0.35, 0, 0.05, 6), t2 = drum(0.17, 0.22, g, 0.18, 0.9, 0.12, 0.35, 0, -0.05, 6); tube(V(0, 0.56, 0.0), V(0, 0.82, 0.12), 0.014, 0.014, steel, g, 6);
  // snare on a stand
  const snare = drum(0.18, 0.15, g, -0.52, 0.72, 0.28, 0.12, 0, 0, 8); for (let i = 0; i < 3; i++) tube(V(-0.52, 0.62, 0.28), V(-0.52 + Math.cos(i * 2.1 + 0.5) * 0.14, 0.0, 0.28 + Math.sin(i * 2.1 + 0.5) * 0.14), 0.01, 0.01, steel, g, 5); tube(V(-0.52, 0.0, 0.28), V(-0.52, 0.65, 0.28), 0.012, 0.012, steel, g, 6);
  // floor tom on three legs
  const ft = drum(0.2, 0.34, g, 0.62, 0.62, 0.15, 0, 0, 0, 8); ft.rotation.set(0.04, 0, 0); for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5; tube(V(0.62 + Math.cos(a) * 0.17, 0.62, 0.15 + Math.sin(a) * 0.17), V(0.62 + Math.cos(a) * 0.19, 0.0, 0.15 + Math.sin(a) * 0.19), 0.01, 0.01, steel, g, 6); }
  // cymbals: lathe discs with a bell
  const cymbal = (R, x, y, z, tilt, pole) => { const c = group(x, y, z, g); c.rotation.z = tilt; lathe([[0.001, 0.03], [0.03, 0.028], [0.045, 0.012], [0.05, 0.004], [R * 0.6, 0.0], [R, -0.006], [R + 0.005, -0.008], [R, -0.01]], brass, 0, 0, 0, c, 40).material.side = THREE.DoubleSide; tube(V(0, 0.03, 0), V(0, 0.07, 0), 0.006, 0.006, steel, c, 5); anim.push({c, base: tilt, ph: x * 7}); tube(V(x, y - 0.02, z), V(x, 0, z), 0.01, 0.01, steel, g, 6); for (let i = 0; i < 3; i++) { const a = i * 2.1; tube(V(x, 0.35, z), V(x + Math.cos(a) * 0.3, 0.0, z + Math.sin(a) * 0.3), 0.009, 0.009, steel, g, 5); } return c; };
  cymbal(0.18, -0.8, 1.0, 0.18, 0.05); cymbal(0.18, -0.8, 1.02, 0.18, 0.0).position.y = 1.07;      // hi-hat pair
  cymbal(0.22, -0.38, 1.4, -0.1, 0.18); cymbal(0.26, 0.6, 1.32, -0.1, -0.1);
  tube(V(-0.8, 0, 0.18), V(-0.8, 1.0, 0.18), 0.01, 0.01, steel, g, 6); bx(0.1, 0.01, 0.18, steel, -0.8, 0.01, 0.3, g, false);
  if (stool) { const th = group(0, 0, -0.85, g); cyl(0.17, 0.17, 0.08, P('#16161a', 'leather', 0.5), 0, 0.5, 0, th, 22); cyl(0.19, 0.19, 0.025, P('#16161a', 'glossblack', 0.4), 0, 0.46, 0, th, 22); tube(V(0, 0.46, 0), V(0, 0.1, 0), 0.02, 0.02, steel, th, 8); for (let i = 0; i < 3; i++) { const a = i * 2.1; tube(V(0, 0.1, 0), V(Math.cos(a) * 0.26, 0.0, Math.sin(a) * 0.26), 0.012, 0.012, steel, th, 6); } g.userData.seat = V(0, 0.53, -0.85); }
  rbx(1.9, 0.012, 1.6, P('#6a2a2a', 'cloth', 0.95), 0.0, 0.006, -0.1, g, 0.004);       // rug
  g.userData.playing = false; g.userData.update = (t) => { for (const a of anim) a.c.rotation.z = a.base + (g.userData.playing ? Math.sin(t * 26 + a.ph) * 0.05 * Math.abs(Math.sin(t * 3 + a.ph)) : 0); }; return g;
}
