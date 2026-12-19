// Things on a corridor wall. wallFixture({kind:'meter'|'extinguisher'|'notice'|'mailbox'|'switch'|'pipe', seed}). Origin at the wall (wall behind, -z), centre of the fixture; faces +z.
// meter: electricity meter board with two digital meters and breakers. extinguisher: red cylinder, hose, bracket, sign. notice: cork board with pinned papers.
// mailbox: row of steel letter boxes. switch: plate with switches and a bell. pipe: white drain pipe with clamps (height option).
import {THREE, P, glow, glass, label, add, group, canvasTex, rr} from '../_kit.js';
import {bx, cyl, tube, rbx} from '../../common.js';
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
export default function wallFixture({kind = 'meter', seed = 1, height = 3.0} = {}) {
  const g = group(), steel = rep(P('#8c9298', 'steel', 0.4, 0.5), 2), black = P('#16161a', 'glossblack', 0.4), white = P('#eeece6', 'plasticwhite', 0.4);
  if (kind === 'meter') {
    const box = rep(P('#9a9890', 'concrete', 0.8), 2); rbx(0.62, 0.78, 0.12, P('#8a929a', 'steel', 0.5, 0.4), 0, 0, 0.06, g, 0.015);
    const door = rbx(0.58, 0.74, 0.02, P('#a4acb4', 'steel', 0.4, 0.5), 0, 0, 0.125, g, 0.01);
    for (let i = 0; i < 2; i++) { const y = 0.2 - i * 0.28; rbx(0.34, 0.2, 0.03, P('#e8e8e0', 'plasticwhite', 0.4), -0.08, y, 0.145, g, 0.01); add(new THREE.PlaneGeometry(0.2, 0.07), new THREE.MeshStandardMaterial({map: label(String(1000 + Math.floor(rr(seed, i) * 8000)).padStart(6, '0'), 192, 64, '#0a1810', '#7aff9a', 'bold 44px monospace'), emissive: '#2a7a44', emissiveMap: null, roughness: 0.4}), -0.08, y + 0.03, 0.162, g, false); cyl(0.012, 0.012, 0.01, glow('#ff8a1a', 1.2), 0.04, y - 0.05, 0.162, g, 8).rotation.x = Math.PI / 2; const gl = add(new THREE.PlaneGeometry(0.34, 0.2), glass(0.12, '#ffffff'), -0.08, y, 0.168, g, false); }
    for (let i = 0; i < 4; i++) { rbx(0.045, 0.09, 0.04, P(i % 2 ? '#2c62b4' : '#16161a', 'plasticblue', 0.4), 0.2, 0.28 - i * 0.12, 0.15, g, 0.008); bx(0.02, 0.025, 0.02, white, 0.2, 0.3 - i * 0.12 - (i % 2 ? 0.0 : 0.0), 0.175, g, false); }
    cyl(0.035, 0.035, 0.5, P('#e6e4da', 'pipewhite', 0.3), -0.1, -0.64, 0.05, g, 12); for (let i = 0; i < 3; i++) { const cv = new THREE.CatmullRomCurve3([V(-0.2 + i * 0.05, -0.38, 0.03), V(-0.2 + i * 0.05 + 0.02, -0.46, 0.06), V(-0.1 + (i - 1) * 0.03, -0.38, 0.07), V(-0.1, -0.4, 0.06)]); add(new THREE.TubeGeometry(cv, 10, 0.008, 5), P(['#c8302c', '#e8c82a', '#16161a'][i], 'rubber', 0.6), 0, 0, 0, g, false); }
    bx(0.5, 0.02, 0.01, P('#f2c12a', 'ochre', 0.5), 0, 0.5, 0.01, g, false); add(new THREE.PlaneGeometry(0.3, 0.08), new THREE.MeshStandardMaterial({map: label('METER 4', 192, 56, '#f2c12a', '#16161a', 'bold 32px sans-serif'), roughness: 0.7}), 0, 0.44, 0.012, g, false);
  } else if (kind === 'extinguisher') {
    const red = P('#c42020', 'redcyl', 0.28, 0.2);
    cyl(0.07, 0.07, 0.42, red, 0, -0.06, 0.1, g, 20); const dm = add(new THREE.SphereGeometry(0.07, 16, 8, 0, TAU, 0, Math.PI / 2), red, 0, 0.15, 0.1, g); cyl(0.022, 0.03, 0.05, steel, 0, 0.2, 0.1, g, 10);
    const lv = bx(0.1, 0.012, 0.016, black, 0.025, 0.25, 0.1, g); lv.rotation.z = 0.15; bx(0.05, 0.012, 0.016, black, 0.0, 0.255, 0.1, g);
    for (const y of [0.04, -0.16]) { const b = add(new THREE.TorusGeometry(0.073, 0.008, 6, 20), black, 0, y, 0.1, g); b.rotation.x = Math.PI / 2; bx(0.02, 0.03, 0.09, black, 0, y, 0.045, g); }
    tube(V(0.02, 0.2, 0.1), V(0.1, 0.12, 0.16), 0.007, 0.007, black, g, 6); tube(V(0.1, 0.12, 0.16), V(0.12, -0.12, 0.13), 0.007, 0.007, black, g, 6); cyl(0.016, 0.012, 0.07, black, 0.12, -0.18, 0.13, g, 8);
    add(new THREE.PlaneGeometry(0.1, 0.16), new THREE.MeshStandardMaterial({map: label('FIRE', 96, 160, '#f2efe4', '#c42020', 'bold 36px sans-serif', (c, w, h) => { c.fillStyle = '#16161a'; for (let i = 0; i < 5; i++) c.fillRect(14, 60 + i * 14, 68, 3); }), roughness: 0.6}), 0, -0.06, 0.171, g, false);
    const sg = add(new THREE.PlaneGeometry(0.28, 0.28), new THREE.MeshStandardMaterial({map: label('FIRE', 128, 128, '#c42020', '#ffffff', 'bold 30px sans-serif', (c, w, h) => { c.fillStyle = '#f2efe4'; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = '#c42020'; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = '#fff'; c.font = 'bold 56px sans-serif'; c.fillText('FIRE', 64, 52); c.font = 'bold 26px sans-serif'; c.fillText('EXIT ->', 64, 98); }), roughness: 0.5}), 0, 0.62, 0.008, g, false);
  } else if (kind === 'notice') {
    rbx(1.0, 0.7, 0.04, P('#7a4a2a', 'wood', 0.5), 0, 0, 0.02, g, 0.01); add(new THREE.PlaneGeometry(0.92, 0.62), (() => { const m = rep(P('#b88a5a', 'cork', 0.9), 1); return m; })(), 0, 0, 0.042, g, false);
    bx(0.92, 0.09, 0.01, P('#1e3a6a', 'bluepaint', 0.5), 0, 0.37, 0.045, g, false); add(new THREE.PlaneGeometry(0.5, 0.07), new THREE.MeshStandardMaterial({map: label('NOTICE BOARD', 320, 48, '#1e3a6a', '#f6f0d8', 'bold 30px sans-serif'), roughness: 0.6}), 0, 0.37, 0.052, g, false);
    const cols = ['#f4ecd8', '#f8e08a', '#bfe0f0', '#f6c0c8', '#ffffff', '#cfe8c0']; for (let i = 0; i < 7; i++) { const w = 0.16 + rr(i, seed) * 0.12, h = 0.2 + rr(i, seed + 1) * 0.12, x = -0.36 + (i % 4) * 0.24 + (rr(i, 3) - 0.5) * 0.04, y = i < 4 ? 0.1 : -0.17, tex = canvasTex(96, 128, (c) => { c.fillStyle = cols[i % 6]; c.fillRect(0, 0, 96, 128); c.fillStyle = '#2a2a30'; c.fillRect(8, 10, 60, 6); for (let k = 0; k < 7; k++) c.fillRect(8, 28 + k * 12, 30 + rr(k + i, 4) * 50, 3); }), p = add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: tex, roughness: 0.8, side: THREE.DoubleSide}), x, y, 0.05 + i * 0.0004, g); p.rotation.z = (rr(i, seed + 2) - 0.5) * 0.12; const pin = add(new THREE.SphereGeometry(0.01, 8, 6), P(i % 2 ? '#c8302c' : '#2c62b4', 'plasticred', 0.4), x, y + h / 2 - 0.02, 0.058, g, false); }
  } else if (kind === 'mailbox') {
    for (let i = 0; i < 4; i++) { const x = -0.45 + i * 0.3; rbx(0.27, 0.34, 0.14, rep(P('#a4acb4', 'steel', 0.4, 0.5), 1), x, 0, 0.07, g, 0.01); bx(0.2, 0.012, 0.02, black, x, 0.08, 0.145, g, false); add(new THREE.PlaneGeometry(0.1, 0.05), new THREE.MeshStandardMaterial({map: label('4' + 'ABCD'[i], 96, 48, '#f2efe4', '#16161a', 'bold 34px sans-serif'), roughness: 0.6}), x, -0.1, 0.148, g, false); cyl(0.01, 0.01, 0.01, P('#c8a85a', 'brass', 0.3, 0.7), x + 0.09, -0.02, 0.15, g, 8).rotation.x = Math.PI / 2; }
  } else if (kind === 'switch') {
    rbx(0.2, 0.32, 0.03, P('#f2efe6', 'plasticwhite', 0.4), 0, 0, 0.015, g, 0.008);
    for (let i = 0; i < 3; i++) { rbx(0.05, 0.075, 0.012, white, -0.045 + (i % 2) * 0.09, 0.1 - Math.floor(i / 2) * 0.1, 0.036, g, 0.006); }
    cyl(0.025, 0.025, 0.014, P('#c8302c', 'plasticred', 0.4), 0.0, -0.1, 0.038, g, 14).rotation.x = Math.PI / 2; rbx(0.07, 0.07, 0.012, white, 0.0, -0.05 - 0.04, 0.036, g, 0.006).visible = false;
    for (let i = 0; i < 2; i++) { const ls = add(new THREE.SphereGeometry(0.007, 8, 6), glow('#3aff6a', 0.8), -0.07 + i * 0.14, -0.12, 0.04, g, false); }
  } else {
    const H = height, pw = P('#e6e4da', 'pipewhite', 0.3); cyl(0.045, 0.045, H, pw, 0, H / 2, 0.06, g, 16); for (const y of [0.4, 1.2, 2.0, 2.8]) { const c = cyl(0.058, 0.058, 0.03, pw, 0, y, 0.06, g, 16); bx(0.05, 0.05, 0.03, P('#8c9298', 'steel', 0.4, 0.5), 0, y, 0.02, g, false); }
    const el = cyl(0.045, 0.045, 0.2, pw, 0.1, 0.1, 0.06, g, 16); el.rotation.z = Math.PI / 2; cyl(0.06, 0.06, 0.04, pw, 0, H - 0.02, 0.06, g, 16);
  }
  return g;
}
