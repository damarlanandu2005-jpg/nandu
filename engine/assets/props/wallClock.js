// Wall clock, face +z, origin at the wall. wallClock({rim:'black'|'wood'|'white', hour:1, minute:59, second:0, run:false, size, lume:1}). Stands still on its time unless run:true (then update(t) ticks from the start time).
// userData.setTime(h, m, s) sets the hands (1:59 -> setTime(1,59,0), 2:00 -> setTime(2,0,0)); setRun(bool); setNight(u) makes the face and hands glow faintly (lume) so it reads in a dark corridor.
import {THREE, P, glass, label, add, group, canvasTex} from '../_kit.js';
import {bx, cyl} from '../../common.js';
const TAU = Math.PI * 2;
export default function wallClock({rim = 'black', hour = 12, minute = 0, second = 0, run = false, size = 1, lume = 1} = {}) {
  const g = group(), R = 0.23 * size, rimM = rim === 'wood' ? P('#7a4a2a', 'wood', 0.45) : rim === 'white' ? P('#f0ede4', 'plasticwhite', 0.35) : P('#18181c', 'glossblack', 0.3, 0.3), black = P('#16161a', 'glossblack', 0.5);
  const face = canvasTex(512, 512, (c) => { const grd = c.createRadialGradient(256, 256, 20, 256, 256, 256); grd.addColorStop(0, '#fbf8ee'); grd.addColorStop(1, '#e9e2cf'); c.fillStyle = grd; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0, r1 = big ? 214 : 226, r2 = 240; c.strokeStyle = '#1c1a1a'; c.lineWidth = big ? 7 : 2.5; c.beginPath(); c.moveTo(256 + Math.sin(a) * r1, 256 - Math.cos(a) * r1); c.lineTo(256 + Math.sin(a) * r2, 256 - Math.cos(a) * r2); c.stroke(); }
    c.fillStyle = '#1c1a1a'; c.font = 'bold 46px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let h = 1; h <= 12; h++) { const a = h / 12 * TAU; c.fillText(String(h), 256 + Math.sin(a) * 172, 258 - Math.cos(a) * 172); }
    c.font = 'italic 24px serif'; c.fillText('QUARTZ', 256, 330); c.font = '16px sans-serif'; c.fillText('Made in India', 256, 358); });
  const ring = add(new THREE.TorusGeometry(R, 0.022 * size, 12, 40), rimM, 0, 0, 0.03, g); const back = cyl(R, R, 0.04, black, 0, 0, 0.02, g, 40); back.rotation.x = Math.PI / 2;
  const fc = add(new THREE.CircleGeometry(R, 48), new THREE.MeshStandardMaterial({map: face, roughness: 0.7}), 0, 0, 0.041, g, false);
  const gl = add(new THREE.CircleGeometry(R + 0.005, 40), glass(0.1, '#ffffff'), 0, 0, 0.065, g, false); const gleam = add(new THREE.PlaneGeometry(R * 0.5, R * 1.5), new THREE.MeshBasicMaterial({map: canvasTex(32, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), transparent: true, opacity: 0.22, depthWrite: false}), -R * 0.38, R * 0.2, 0.068, g, false); gleam.rotation.z = 0.7;
  const lumeM = new THREE.MeshStandardMaterial({color: '#cfe8c0', emissive: '#9affb0', emissiveIntensity: 0.0, roughness: 0.6}); lumeM.userData.noWet = true;
  const handM = new THREE.MeshStandardMaterial({color: '#141418', roughness: 0.45, metalness: 0.3, side: THREE.DoubleSide});
  const hand = (len, w, z, leaf) => { const p = group(0, 0, z, g), sh = new THREE.Shape(); sh.moveTo(-w * 0.35, -len * 0.16); sh.lineTo(w * 0.35, -len * 0.16); sh.lineTo(w * 0.5, 0); if (leaf) { sh.lineTo(w * 0.5, len * 0.3); sh.lineTo(w * 0.85, len * 0.55); sh.lineTo(w * 0.35, len * 0.8); } else sh.lineTo(w * 0.4, len * 0.72); sh.lineTo(0, len); if (leaf) { sh.lineTo(-w * 0.35, len * 0.8); sh.lineTo(-w * 0.85, len * 0.55); sh.lineTo(-w * 0.5, len * 0.3); } else sh.lineTo(-w * 0.4, len * 0.72); sh.lineTo(-w * 0.5, 0); sh.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), handM); m.castShadow = false; p.add(m); const st = new THREE.Mesh(new THREE.PlaneGeometry(w * (leaf ? 0.8 : 0.4), len * (leaf ? 0.34 : 0.52)), lumeM); st.position.set(0, len * (leaf ? 0.56 : 0.45), 0.0008); p.add(st); return p; };
  const hH = hand(R * 0.56, 0.022 * size, 0.047, true), mH = hand(R * 0.8, 0.016 * size, 0.052, false), sH = group(0, 0, 0.057, g); bx(0.0035 * size, R * 0.9, 0.003, P('#c8162c', 'plasticred', 0.4), 0, R * 0.9 / 2 - R * 0.14, 0, sH, false); add(new THREE.SphereGeometry(0.008 * size, 8, 6), P('#c8162c', 'plasticred', 0.4), 0, R * 0.2, 0, sH, false);
  add(new THREE.SphereGeometry(0.012 * size, 10, 8), P('#c8162c', 'plasticred', 0.4), 0, 0, 0.06, g, false);
  // lume: faint glow in the dark (hands and a backlit face), driven by setNight(u)
  const faceM = fc.material; faceM.emissiveMap = face; faceM.emissive = new THREE.Color('#b8c8ff'); faceM.emissiveIntensity = 0;
  g.userData.setNight = (u) => { lumeM.emissiveIntensity = lume * (0.1 + 1.4 * u); faceM.emissiveIntensity = lume * 0.05 + 0.18 * u * lume; };
  // hook nail, small screw and the battery lump behind
  add(new THREE.SphereGeometry(0.01 * size, 8, 6), P('#c8c4b8', 'steel', 0.3, 0.8), 0, R * 1.0, 0.02, g, false);
  const set = (h, m, s) => { const sec = s, min = m + s / 60, hr = (h % 12) + min / 60; sH.rotation.z = -sec / 60 * TAU; mH.rotation.z = -min / 60 * TAU; hH.rotation.z = -hr / 12 * TAU; };
  g.userData.setTime = (h, m, s = 0) => set(h, m, s); g.userData.setNight(0); g.userData.setRun = (b) => { run = !!b; }; set(hour, minute, second);
  g.userData.update = (t) => { if (!run) return; const tot = hour * 3600 + minute * 60 + Math.floor(second + t); const s = tot % 60, m = Math.floor(tot / 60) % 60, h = Math.floor(tot / 3600) % 12; set(h, m, s); };
  return g;
}
