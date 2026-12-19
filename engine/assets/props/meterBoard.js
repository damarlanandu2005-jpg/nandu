// Floor meter board: a steel box fixed to the wall with 6 electricity meters (one per flat), MCBs, a main switch, PVC conduit and cables. Faces +z, wall behind (-z). Origin at the wall surface, centre of the board.
// meterBoard({flats:['401',..'406'], seed, door:0..1}). Board is 1.0 wide x 0.95 high x 0.14 deep, conduit runs up to the ceiling (height option, default 3.0 - centre y) and a cable bundle drops out of the bottom.
// userData.setOpen(u) swings the front cover (default shut shows the meters through a window), setNight(u) makes the LCDs glow.
import {THREE, P, glow, glass, label, add, group, canvasTex, rr} from '../_kit.js';
import {bx, cyl, tube, rbx} from '../../common.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
export default function meterBoard({flats = ['401', '402', '403', '404', '405', '406'], seed = 1, height = 1.7, door = 0} = {}) {
  const g = group(), W = 1.0, H = 0.95, D = 0.14, steel = rep(P('#8a929a', 'steel', 0.5, 0.4), 2), steel2 = rep(P('#a4acb4', 'steel', 0.4, 0.5), 2), black = P('#16161a', 'glossblack', 0.4), white = P('#eeece6', 'plasticwhite', 0.4), grey = P('#9a9890', 'concrete', 0.85);
  // backing plank and the steel box
  bx(W + 0.12, H + 0.12, 0.03, rep(P('#8a5a32', 'wood', 0.75), 1), 0, 0, 0.015, g);
  rbx(W, H, D - 0.03, steel, 0, 0, 0.03 + (D - 0.03) / 2, g, 0.012);
  // inner panel visible through the open cover; meters
  const panel = rep(P('#c8c6bc', 'plasticwhite', 0.7), 1); bx(W - 0.06, H - 0.06, 0.01, panel, 0, 0, D - 0.005, g, false);
  const lcdMats = [];
  for (let i = 0; i < 6; i++) { const cx = -0.31 + (i % 3) * 0.31, cy = 0.2 - Math.floor(i / 3) * 0.43, kwh = String(Math.floor(1200 + rr(seed, i) * 8000)).padStart(5, '0');
    rbx(0.25, 0.3, 0.05, P('#e8e8e0', 'plasticwhite', 0.4), cx, cy + 0.05, D + 0.02, g, 0.012);
    const lcd = new THREE.MeshStandardMaterial({map: label(kwh, 192, 64, '#0a1810', '#7aff9a', 'bold 46px monospace'), emissive: '#2a7a44', emissiveIntensity: 0.25, roughness: 0.4}); lcd.userData.noWet = true; lcdMats.push(lcd); add(new THREE.PlaneGeometry(0.16, 0.055), lcd, cx, cy + 0.12, D + 0.047, g, false);
    if (i % 2) { const disc = cyl(0.045, 0.045, 0.004, P('#b8bcc4', 'steel', 0.3, 0.8), cx, cy + 0.04, D + 0.046, g, 20); disc.rotation.x = Math.PI / 2; bx(0.012, 0.045, 0.002, P('#c8302c', 'plasticred', 0.5), cx + 0.02, cy + 0.04, D + 0.049, g, false); }
    cyl(0.01, 0.01, 0.006, glow('#ff8a1a', 1.2), cx - 0.08, cy - 0.005, D + 0.048, g, 8).rotation.x = Math.PI / 2; cyl(0.008, 0.008, 0.006, glow('#3aff6a', 0.9), cx - 0.055, cy - 0.005, D + 0.048, g, 8).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) cyl(0.007, 0.007, 0.012, P('#c8962e', 'brass', 0.3, 0.8), cx + s * 0.1, cy - 0.085, D + 0.045, g, 8).rotation.x = Math.PI / 2;
    // meter seal wire + MCB below the meter
    tube(V(cx + 0.095, cy - 0.075, D + 0.05), V(cx + 0.095, cy - 0.075 - 0.02, D + 0.07), 0.0015, 0.0015, P('#b8bcc4', 'steel', 0.3, 0.8), g, 4);
    rbx(0.05, 0.085, 0.045, black, cx - 0.03, cy - 0.19, D + 0.02, g, 0.008); rbx(0.025, 0.04, 0.02, white, cx - 0.03, cy - 0.17, D + 0.05, g, 0.005); rbx(0.05, 0.085, 0.045, black, cx + 0.03, cy - 0.19, D + 0.02, g, 0.008); rbx(0.025, 0.04, 0.02, white, cx + 0.03, cy - 0.17, D + 0.05, g, 0.005);
    add(new THREE.PlaneGeometry(0.17, 0.045), new THREE.MeshStandardMaterial({map: label('FLAT ' + flats[i % flats.length], 160, 40, '#f4ecd0', '#1a1a1a', 'bold 26px sans-serif', (c, w, h) => { c.strokeStyle = '#1a1a1a'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); }), roughness: 0.7}), cx, cy - 0.095, D + 0.047, g, false); }
  // glass window cover (hinged on the left), handle, padlock hasp
  const cw = W - 0.05, hinge = group(W / 2 - 0.01, 0, D + 0.075, g), cover = group(0, 0, 0, hinge); g.userData.cover = hinge;
  const frameM = rep(P('#8a929a', 'steel', 0.5, 0.4), 2);
  bx(0.04, H - 0.04, 0.02, frameM, -0.02, 0, 0, cover); bx(0.04, H - 0.04, 0.02, frameM, -cw + 0.02, 0, 0, cover); bx(cw, 0.04, 0.02, frameM, -cw / 2, H / 2 - 0.04, 0, cover); bx(cw, 0.04, 0.02, frameM, -cw / 2, -H / 2 + 0.04, 0, cover);
  add(new THREE.PlaneGeometry(cw - 0.06, H - 0.12), glass(0.16, '#ffffff'), -cw / 2, 0, 0.004, cover, false);
  rbx(0.03, 0.1, 0.03, black, -cw + 0.06, 0, 0.03, cover, 0.008); bx(0.05, 0.03, 0.01, P('#c8c4b8', 'steel', 0.3, 0.8), -cw + 0.04, -0.2, 0.014, cover, false); cyl(0.018, 0.018, 0.045, P('#c8962e', 'brass', 0.3, 0.8), -cw + 0.04, -0.235, 0.02, cover, 10);
  const setOpen = (u) => { hinge.rotation.y = -u * 1.9; }; g.userData.setOpen = setOpen; setOpen(door);
  // title plate and warning
  rbx(0.46, 0.07, 0.012, P('#1e3a6a', 'bluepaint', 0.5), -0.2, H / 2 + 0.1, 0.0, g, 0.006); add(new THREE.PlaneGeometry(0.42, 0.055), new THREE.MeshStandardMaterial({map: label('FLOOR METER BOARD', 320, 48, '#1e3a6a', '#f6f0d8', 'bold 30px sans-serif'), roughness: 0.6}), -0.2, H / 2 + 0.1, 0.008, g, false);
  add(new THREE.PlaneGeometry(0.13, 0.13), new THREE.MeshStandardMaterial({map: canvasTex(96, 96, (c, w, h) => { c.fillStyle = '#f2c12a'; c.beginPath(); c.moveTo(w / 2, 6); c.lineTo(w - 6, h - 10); c.lineTo(6, h - 10); c.closePath(); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#111'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.fillText('!', w / 2, h - 22); }), transparent: true, roughness: 0.6}), W / 2 + 0.2, -0.2, 0.004, g, false);
  // main isolator (side box) and conduit/cables
  rbx(0.16, 0.22, 0.1, P('#a4acb4', 'steel', 0.4, 0.5), -W / 2 - 0.2, 0.1, 0.05, g, 0.012); rbx(0.05, 0.1, 0.03, P('#c8302c', 'plasticred', 0.4), -W / 2 - 0.2, 0.1, 0.115, g, 0.008);
  const pvc = P('#b8b6ac', 'pipewhite', 0.45); tube(V(-0.3, H / 2 + 0.06, 0.04), V(-0.3, height, 0.04), 0.017, 0.017, pvc, g, 10); tube(V(0.3, H / 2 + 0.06, 0.04), V(0.3, height, 0.04), 0.017, 0.017, pvc, g, 10);
  for (const y of [H / 2 + 0.4, H / 2 + 0.9, H / 2 + 1.4]) if (y < height - 0.1) for (const x of [-0.3, 0.3]) { cyl(0.024, 0.024, 0.02, pvc, x, y, 0.04, g, 10); bx(0.035, 0.02, 0.03, P('#8c9298', 'steel', 0.4, 0.5), x, y, 0.02, g, false); }
  tube(V(-W / 2 - 0.2, 0.22, 0.04), V(-W / 2 - 0.2, height, 0.04), 0.017, 0.017, pvc, g, 10);
  for (let i = 0; i < 6; i++) { const x = -0.32 + i * 0.12, cols = ['#c8302c', '#e8c82a', '#2c62b4', '#16161a', '#c8302c', '#e8c82a']; const cv = new THREE.CatmullRomCurve3([V(x, -H / 2, 0.06), V(x + (i % 2 ? 0.02 : -0.01), -H / 2 - 0.12, 0.08), V(x + 0.04 * (i - 2.5) * 0.6, -H / 2 - 0.32 - rr(i, seed) * 0.12, 0.09 + (i % 3) * 0.015)]); add(new THREE.TubeGeometry(cv, 14, 0.0075, 5), P(cols[i], 'rubber', 0.6), 0, 0, 0, g, false); }
  g.userData.setNight = (u) => { for (const m of lcdMats) m.emissiveIntensity = 0.25 + 0.9 * u; }; g.userData.size = [W, H]; return g;
}
