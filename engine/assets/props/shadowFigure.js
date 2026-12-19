// A soft dark silhouette thrown on a wall (the cliffhanger shadow). Not a real shadow: a plane with a blurred figure that you slide, grow and fade.
// shadowFigure({kind:'climber'|'hooded'|'tall'|'gang', height:2.6, color:'#080c1e', opacity:0.85, skew, flip}). Origin on the wall surface (wall behind -z), at the figure's feet; the figure fills x +-height*0.3, y 0..height.
// userData.setPose(phase) picks a walk-cycle frame (phase 0..1 loops), setAlpha(a), setU(u, path) slides it along path={from:[x,y], to:[x,y], s0, s1, fadeIn, fadeOut} (default: up and right, growing),
// update(t): if auto is on (userData.auto = {speed, path}) it walks along the path and wavers like a torch-lit shadow. userData.flicker(t) wobbles the edge only.
import {THREE, canvasTex, add, group, rr} from '../_kit.js';
const NF = 8, FW = 230, FH = 300;
// draw one pose into canvas c (an atlas cell). phase 0..1.
function drawFigure(c, ox, kind, phase, k = 0) {
  const cx = ox + FW / 2, base = FH - 14, S = kind === 'tall' ? 1.06 : 1, hgt = (FH - 40) * S, a = phase * Math.PI * 2;
  const P = (x, y) => [cx + x * hgt / 100, base - y * hgt / 100];
  c.save(); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineJoin = 'round';
  const limb = (x0, y0, x1, y1, x2, y2, w) => { c.lineWidth = w * hgt / 100; const [a0, b0] = P(x0, y0), [a1, b1] = P(x1, y1), [a2, b2] = P(x2, y2); c.beginPath(); c.moveTo(a0, b0); c.lineTo(a1, b1); c.lineTo(a2, b2); c.stroke(); };
  const bob = Math.abs(Math.sin(a)) * 1.2, sw = Math.sin(a);
  if (kind === 'hooded') {
    // cloaked figure: pointed hood, long robe that sways, no visible limbs, a hand holding a stick/lamp
    const sway = Math.sin(a) * 1.2; c.beginPath(); let [x, y] = P(sway * 0.4, 100); c.moveTo(x, y); [x, y] = P(7 + sway * 0.3, 88); c.quadraticCurveTo(x, y, ...P(8, 80)); c.lineTo(...P(13, 62)); c.lineTo(...P(22 + sway, 3)); c.lineTo(...P(-22 + sway, 3)); c.lineTo(...P(-13, 62)); c.lineTo(...P(-8, 80)); [x, y] = P(-7 - sway * 0.3, 88); c.quadraticCurveTo(x, y, ...P(sway * 0.4, 100)); c.fill();
    limb(12, 66, 22, 62, 30, 78, 3.2); c.lineWidth = 1.6 * hgt / 100; c.beginPath(); c.moveTo(...P(30, 78)); c.lineTo(...P(32, 40)); c.stroke(); c.restore(); return; }
  // body (rounded trapezoid), neck, head with a cap; arms swing, legs stride with knees up (climbing)
  const hx = 3 + (kind === 'climber' ? 3 : 0), top = 100 - bob * 0.5;
  limb(-3, 55, -3 - 9 * sw, 52, -3 - 7 * sw - 4, 40 + (kind === 'climber' ? 4 * Math.abs(sw) : 0), 6);                 // back arm
  limb(-1, 50, -9 * sw - 2, 28 + 14 * Math.max(0, sw), -16 * sw - 4, 5 + 20 * Math.max(0, sw), 10.5);                 // back leg
  limb(1, 50, 9 * sw + 2, 28 + 14 * Math.max(0, -sw), 16 * sw + 4, 5 + 20 * Math.max(0, -sw), 10.5);                 // front leg
  c.beginPath(); c.moveTo(...P(-9, 54 - bob * 0.4)); c.quadraticCurveTo(...P(-12, 70), ...P(-8, 83 - bob)); c.lineTo(...P(8, 83 - bob)); c.quadraticCurveTo(...P(12, 70), ...P(9, 54 - bob * 0.4)); c.closePath(); c.fill();   // torso
  c.beginPath(); c.arc(...P(hx * 0.5, 91 - bob), 8.6 * hgt / 100, 0, 7); c.fill();                                          // head
  c.beginPath(); c.moveTo(...P(hx * 0.5 - 8, 93 - bob)); c.quadraticCurveTo(...P(hx * 0.5, 104 - bob), ...P(hx * 0.5 + 8, 93 - bob)); c.lineTo(...P(hx * 0.5 + 12, 92 - bob)); c.lineTo(...P(hx * 0.5 - 8, 91 - bob)); c.fill();   // cap
  limb(4, 78 - bob, 9 + 7 * sw, 62, 12 + 9 * sw, 52 + 6 * Math.abs(sw), 6);                                                // front arm
  if (kind === 'climber' || kind === 'gang') { c.lineWidth = 2.3 * hgt / 100; c.beginPath(); c.moveTo(...P(12 + 9 * sw - 4, 44)); c.lineTo(...P(24 + 9 * sw, 100 + k * 2)); c.stroke(); }  // a stick in the hand
  if (kind === 'tall') { c.lineWidth = 3 * hgt / 100; c.beginPath(); c.moveTo(...P(-6, 80)); c.lineTo(...P(-26, 98 + 6 * Math.sin(a))); c.moveTo(...P(6, 80)); c.lineTo(...P(26, 98 - 6 * Math.sin(a))); c.stroke(); }
  c.restore();
}
export default function shadowFigure({kind = 'climber', height = 2.6, color = '#080c1e', opacity = 0.85, blur = 5, flip = 0, skew = 0.0, seed = 1, pose = 0} = {}) {
  const g = group(), W = FW * NF, tex = canvasTex(W, FH, (c) => { c.clearRect(0, 0, W, FH); for (let f = 0; f < NF; f++) { const cell = document.createElement('canvas'); cell.width = FW; cell.height = FH; const cc = cell.getContext('2d');
    const draw = (ox, kd, ph, kk) => drawFigure(cc, ox, kd, ph, kk); cc.clearRect(0, 0, FW, FH);
    if (kind === 'gang') { cc.save(); cc.translate(-FW * 0.0, 0); drawFigure(cc, 0, 'climber', f / NF, 0); cc.restore(); }
    else drawFigure(cc, 0, kind, f / NF, 0);
    c.save(); c.filter = `blur(${blur}px)`; c.drawImage(cell, f * FW, 0); c.filter = `blur(${blur * 0.3}px)`; c.globalAlpha = 0.55; c.drawImage(cell, f * FW, 0); c.restore(); } });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.repeat.set(1 / NF, 1); tex.offset.x = 0; tex.needsUpdate = true;
  const mat = new THREE.MeshBasicMaterial({map: tex, color, transparent: true, opacity, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, side: THREE.DoubleSide}); mat.userData.noWet = true;
  const Wd = height * FW / FH * 1.0, make = (dx, s, ph) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(Wd * s, height * s), mat.clone()); m.material.map = tex.clone(); m.material.map.needsUpdate = true; m.material.map.repeat.set(1 / NF, 1); m.position.set(dx, height * s * (0.5 - 14 / FH), 0.004); m.userData.phase = ph; m.renderOrder = 5; g.add(m); return m; };
  const figs = kind === 'gang' ? [make(-0.55, 0.92, 0.2), make(0.0, 1.05, 0.0), make(0.62, 0.8, 0.55)] : [make(0, 1, 0)];
  const setPose = (ph) => figs.forEach((m, i) => { const p = (((ph + m.userData.phase) % 1) + 1) % 1, fr = Math.floor(p * NF) % NF; m.material.map.offset.x = (flip ? fr + 1 : fr) / NF; m.material.map.repeat.x = (flip ? -1 : 1) / NF; });
  const setAlpha = (a) => figs.forEach((m) => { m.material.opacity = opacity * a; });
  const defPath = {from: [-0.9, 0.0], to: [0.9, 1.3], s0: 0.8, s1: 1.25, fadeIn: 0.12, fadeOut: 0.15};
  const setU = (u, path = g.userData.path || defPath) => { const p = {...defPath, ...path}, k = Math.min(1, Math.max(0, u)); g.position.set(p.from[0] + (p.to[0] - p.from[0]) * k, p.from[1] + (p.to[1] - p.from[1]) * k, g.position.z); g.scale.setScalar(p.s0 + (p.s1 - p.s0) * k); setPose(k * 6); setAlpha(Math.min(1, k / p.fadeIn) * Math.min(1, (1 - k) / p.fadeOut + 0.0)); g.userData.u = k; };
  g.userData.setPose = setPose; g.userData.setAlpha = setAlpha; g.userData.setU = setU; g.userData.auto = null; g.userData.path = null; g.userData.figs = figs;
  g.userData.update = (t) => { const au = g.userData.auto; if (au) { const sp = au.speed ?? 0.1, u = ((t - (au.t0 ?? 0)) * sp); setU(au.loop ? u % 1 : Math.min(1, u), au.path); } const w = 1 + 0.01 * Math.sin(t * 9 + seed) + 0.006 * Math.sin(t * 23); figs.forEach((m, i) => { m.scale.x = w; m.rotation.z = skew + 0.006 * Math.sin(t * 7 + i); }); };
  g.userData.height = height; setPose(pose); return g;
}
