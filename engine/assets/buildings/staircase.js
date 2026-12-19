// Dog-leg apartment staircase in the core. staircase({from:3, to:4, extra:1, lit, camera, moon, seed}).
// Origin (CONTRACT): x=0, z=0 at the core front-wall line, y=0 at the 'from' floor; climbs into -z. Shaft x -3.0..0.4 (walls 0.2 thick, interior -2.8..0.2), 10 risers of 0.15 per flight (0.28 tread),
// flight A (x -2.8..-1.5) goes up from the lobby, mid-landing at the back (z -3.52..-5.6) with a grill window in the back wall, flight B (x -1.1..0.2) returns to the next floor's lobby. Well 0.4 wide between flights.
// The front wall has a 2.0 wide doorway (x -2.3..-0.3, 2.3 high) onto the corridor on every floor. `extra:1` builds one more storey above `to` so the stair continues up.
// userData: path(u 0..1) person position from the 'from' lobby to the 'to' lobby, lamps via setLit(u)/flicker(t0,dur), setNight(u), cctv (landing camera), landing {x,y,z}, windowPos, depth, top, update(t,world).
import {THREE, P, label, add, group, canvasTex, glow, rr} from '../_kit.js';
import {bx, cyl, tube} from '../../common.js';
import tubeLight from '../props/tubeLight.js';
import cctv from '../props/cctv.js';
import wallFixture from '../props/wallFixture.js';
const rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; }, V = (x, y, z) => new THREE.Vector3(x, y, z);
export default function staircase({from = 3, to = 4, extra = 1, lit = 1, camera = true, moon = 1, seed = 1, cut = 0} = {}) {
  const g = group(), RISE = 0.15, RUN = 0.28, N = 10, FH = 3.0, CL = 2.82, X0 = -2.8, X1 = 0.2, ZL = -1.0, ZLAND = ZL - RUN * (N - 1), ZB = -5.6;
  const AX = [-2.8, -1.5], BX = [-1.1, 0.2], storeys = Math.max(1, to - from) + (extra ? 1 : 0), TOP = storeys * FH;
  const tread = rep(P('#a39a90', 'granite', 0.5), 1.2, 1), nose = P('#e2b52c', 'ochre', 0.5), riser = rep(P('#cbb98f', 'plaster', 0.9), 3, 1), wall = rep(P('#efdfae', 'plaster', 0.93), 4, 3), dado = rep(P('#6aa07a', 'greenpaint', 0.6), 6, 1), stripe = P('#f2efe6', 'whitepaint', 0.7);
  const slab = rep(P('#c9c6bb', 'concrete', 0.92), 3, 2), under = rep(P('#e6e2d6', 'whitepaint', 0.95), 3, 2), tiles = rep(P('#d9cfb8', 'tiles', 0.45), 1.3, 1.3), rail = rep(P('#25252c', 'blackpaint', 0.45), 1), wood = P('#6a3e22', 'wood', 0.45), dk = P('#25252c', 'blackpaint', 0.45);
  g.userData.lampList = []; g.userData.windows = [];
  // ---- shell: side walls, back wall with window opening, front wall with doorway, per storey ----
  const WH = TOP + CL;
  bx(0.2, WH, 5.8 + 0.0, wall, -2.9, WH / 2, -2.9, g); if (!cut) bx(0.2, WH, 5.8, wall, 0.3, WH / 2, -2.9, g);   // side walls (x -3..-2.8, 0.2..0.4)
  // front wall pieces beside the doorway and above it, per storey
  for (let s = 0; s <= storeys; s++) { const yy = s * FH, wf = P('#f2efe6', 'whitepaint', 0.8); bx(0.5, CL, 0.2, wall, -2.55, yy + CL / 2, -0.1, g); bx(0.5, CL, 0.2, wall, -0.05, yy + CL / 2, -0.1, g); bx(2.0, CL - 2.3, 0.2, wall, -1.3, yy + 2.3 + (CL - 2.3) / 2, -0.1, g);
    for (const x of [-2.32, -0.28]) bx(0.07, 2.3, 0.26, wf, x, yy + 1.15, -0.1, g, false); bx(2.14, 0.07, 0.26, wf, -1.3, yy + 2.33, -0.1, g, false); }
  // ---- per storey ----
  const lamps = [], windows = [];
  for (let s = 0; s < storeys; s++) {
    const y0 = s * FH, yl = y0 + 1.5, yu = y0 + FH;
    // lobby floor / upper lobby slab (z 0..-1.0)
    bx(3.0, 0.02, 1.0, tiles, -1.3, y0 + 0.01, -0.5, g, false);
    bx(3.0, 0.18, 1.0, slab, -1.3, yu - 0.09, -0.5, g, false); bx(3.0, 0.02, 1.0, tiles, -1.3, yu + 0.01, -0.5, g, false);
    // mid landing slab
    const ls = -3.52 - (-5.6 - (-3.52)) / 2; bx(3.0, 0.15, 2.08, slab, -1.3, yl - 0.075, ls, g); bx(3.0, 0.02, 2.08, tiles, -1.3, yl + 0.01, ls, g, false);
    // flights
    const flight = (xr, z0, dz, ya, inner) => { const xc = (xr[0] + xr[1]) / 2, w = xr[1] - xr[0];
      for (let i = 1; i < N; i++) { const zc = z0 + dz * RUN * (i - 0.5), yt = ya + RISE * i; bx(w, RISE, RUN, riser, xc, yt - RISE / 2, zc, g); bx(w + 0.02, 0.03, RUN + 0.03, tread, xc, yt - 0.013, zc + dz * 0.0, g, false); bx(w, 0.004, 0.045, nose, xc, yt + 0.004, z0 + dz * RUN * (i - 1) + dz * 0.03, g, false); }
      // waist slab under the flight
      const zs0 = z0, zs1 = z0 + dz * RUN * (N - 1), ang = Math.atan2(RISE * (N - 1), RUN * (N - 1)), len = Math.hypot(RUN * (N - 1), RISE * (N - 1)) + 0.1, wsl = bx(w, 0.15, len, under, xc, ya + RISE * (N - 1) / 2 - 0.075 / Math.cos(ang) - 0.02, (zs0 + zs1) / 2, g);
      wsl.rotation.x = dz < 0 ? ang : -ang;
      // rails: inner (well) edge: balusters + sloped handrail; wall side: bracketed handrail
      const hy = 0.92, a = V(inner, ya + hy, z0), b = V(inner, ya + hy + RISE * (N - 1), z0 + dz * RUN * (N - 1));
      tube(a, b, 0.024, 0.024, wood, g, 8); tube(V(inner, ya + 0.12, z0), V(inner, ya + 0.12 + RISE * (N - 1), z0 + dz * RUN * (N - 1)), 0.012, 0.012, rail, g, 5);
      for (let i = 0; i <= N - 1; i++) for (const k of [0, 0.5]) { if (i === N - 1 && k) continue; const u = (i + k) / (N - 1), p = a.clone().lerp(b, u); tube(V(p.x, p.y - hy + 0.12, p.z), V(p.x, p.y - 0.02, p.z), 0.0085, 0.0085, rail, g, 5); }
      const wallX = inner === xr[0] ? xr[1] : xr[0];
      const hx = wallX + (wallX < -2 ? 0.06 : -0.06); tube(V(hx, ya + 0.9, z0), V(hx, ya + 0.9 + RISE * (N - 1), z0 + dz * RUN * (N - 1)), 0.018, 0.018, rail, g, 8);
      for (const u of [0.0, 0.5, 1.0]) { const zz = z0 + dz * RUN * (N - 1) * u, yy = ya + 0.9 + RISE * (N - 1) * u; bx(0.07 * (wallX < -2 ? 1 : 1), 0.015, 0.03, rail, wallX + (wallX < -2 ? 0.03 : -0.03), yy, zz, g, false); bx(0.06, 0.012, 0.012, rail, hx + (wallX < -2 ? -0.015 : 0.015), yy, zz, g, false); }
      // sloped dado (green) with a white stripe, on the wall side
      const sx = wallX < -2 ? -2.8 : 0.2, dir = sx < 0 ? 1 : -1;
      const sh = new THREE.Shape(); const zA = z0, zB = z0 + dz * RUN * (N - 1); sh.moveTo(zA, ya); sh.lineTo(zB, ya + RISE * (N - 1)); sh.lineTo(zB, ya + RISE * (N - 1) + 1.0); sh.lineTo(zA, ya + 1.0); sh.closePath();
      const dg = new THREE.ExtrudeGeometry(sh, {depth: 0.02, bevelEnabled: false}); const dm = new THREE.Mesh(dg, dado); dm.rotation.y = -Math.PI / 2; dm.position.x = sx + dir * 0.0 + (dir > 0 ? 0.02 : 0.0); dm.receiveShadow = true; g.add(dm);
      const sh2 = new THREE.Shape(); sh2.moveTo(zA, ya + 1.0); sh2.lineTo(zB, ya + RISE * (N - 1) + 1.0); sh2.lineTo(zB, ya + RISE * (N - 1) + 1.05); sh2.lineTo(zA, ya + 1.05); sh2.closePath();
      const dm2 = new THREE.Mesh(new THREE.ExtrudeGeometry(sh2, {depth: 0.025, bevelEnabled: false}), stripe); dm2.rotation.y = -Math.PI / 2; dm2.position.x = sx + (dir > 0 ? 0.025 : 0.0); g.add(dm2); };
    flight(AX, ZL, -1, y0, AX[1]); flight(BX, ZLAND, 1, yl, BX[0]);
    // lobby edge rails at the upper lobby (across flight A's drop and the well), newel posts
    bx(0.05, 1.0, 0.05, rail, -1.1, yu + 0.5, ZL, g); bx(0.05, 1.0, 0.05, rail, -2.77, yu + 0.5, ZL, g); tube(V(-2.77, yu + 0.95, ZL), V(-1.1, yu + 0.95, ZL), 0.024, 0.024, wood, g, 8); tube(V(-2.77, yu + 0.12, ZL), V(-1.1, yu + 0.12, ZL), 0.012, 0.012, rail, g, 5);
    for (let k = 0; k <= 12; k++) { const x = -2.74 + k * (1.62 / 12); tube(V(x, yu + 0.12, ZL), V(x, yu + 0.94, ZL), 0.0085, 0.0085, rail, g, 5); }
    // landing rail along the well edge (between the flights, at the landing) closes with the back wall
    // wall base skirting + landing stains
    bx(2.99, 0.12, 0.02, P('#6a5a4a', 'cement', 0.9), -1.3, yl + 0.06, ZB + 0.01, g, false);
    // ---- grill window on the back wall of the landing (real opening) + moon backdrop ----
    const wy = yl + 0.95, ww = 1.1, wh = 1.3;     // sill y, width, height
    windows.push({y: wy, x: -1.3, z: ZB, w: ww, h: wh, yl});
  }
  // back wall: two side pieces plus solid under and over each window
  { const ww = 1.1, wl = -1.3 - ww / 2, wr = -1.3 + ww / 2; bx(wl - X0 + 0.2, WH, 0.2, wall, (X0 - 0.2 + wl) / 2, WH / 2, ZB - 0.1, g); bx(X1 + 0.2 - wr, WH, 0.2, wall, (wr + X1 + 0.2) / 2, WH / 2, ZB - 0.1, g);
    let yPrev = 0; for (const w of windows) { bx(ww, w.y - yPrev, 0.2, wall, -1.3, yPrev + (w.y - yPrev) / 2, ZB - 0.1, g); yPrev = w.y + w.h; } bx(ww, WH - yPrev, 0.2, wall, -1.3, yPrev + (WH - yPrev) / 2, ZB - 0.1, g); }
  // window frames, grill, sky backdrop (night) per landing
  const skyN = canvasTex(128, 160, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16224a'); gr.addColorStop(1, '#3c5290'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + rr(i, 4) * 0.5) + ')'; c.fillRect(rr(i, 1) * w, rr(i, 2) * h * 0.8, 1.3, 1.3); } c.fillStyle = '#f4f0dc'; c.beginPath(); c.arc(w * 0.68, h * 0.28, 11, 0, 6.3); c.fill(); c.fillStyle = 'rgba(190,210,255,.25)'; c.beginPath(); c.arc(w * 0.68, h * 0.28, 26, 0, 6.3); c.fill(); });
  const skyD = canvasTex(64, 80, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#bcd8f4'); gr.addColorStop(1, '#eaf2fa'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const skyM = new THREE.MeshStandardMaterial({map: skyN, emissive: '#ffffff', emissiveMap: skyN, emissiveIntensity: 0.55, roughness: 1}); skyM.userData.noWet = true;
  const frameM = rep(P('#f2efe6', 'plasticwhite', 0.6), 1); let moonSpot = null;
  windows.forEach((w, i) => { const wg = group(w.x, w.y, w.z, g); for (const s of [-1, 1]) bx(0.07, w.h + 0.1, 0.12, frameM, s * (w.w / 2 + 0.02), w.h / 2, -0.04, wg, false); bx(w.w + 0.18, 0.07, 0.12, frameM, 0, w.h + 0.03, -0.04, wg, false); bx(w.w + 0.22, 0.05, 0.2, rep(P('#b3a48c', 'stone', 0.7), 2, 1), 0, -0.02, -0.08, wg);
    for (let k = 0; k <= 10; k++) bx(0.016, w.h, 0.016, dk, -w.w / 2 + 0.05 + k * (w.w - 0.1) / 10, w.h / 2, -0.14, wg, false); for (const y of [0.18, w.h * 0.5, w.h - 0.18]) bx(w.w, 0.03, 0.025, dk, 0, y, -0.14, wg, false);
    add(new THREE.PlaneGeometry(w.w, w.h), skyM, 0, w.h / 2, -0.2, wg, false);
    if (i === 0 && moon) { const sp = new THREE.SpotLight('#8aa4ee', 0, 14, 0.62, 0.5, 1.6); sp.position.set(-0.6, w.y + 2.2, ZB - 1.6); sp.target.position.set(-1.6, w.yl, ZB + 1.8); sp.castShadow = true; sp.shadow.mapSize.set(512, 512); sp.shadow.bias = -0.0006; g.add(sp, sp.target); moonSpot = sp; } });
  // ---- ceiling over everything ----
  if (!cut) { bx(3.0, 0.18, 5.6, slab, -1.3, TOP + CL + 0.09, -2.8, g, false); bx(3.0, 0.02, 5.6, under, -1.3, TOP + CL - 0.01, -2.8, g, false); }
  // ---- wall furniture on each landing: god picture with garland, 'keep clean' sign, switchboard, extinguisher, conduit ----
  const picT = canvasTex(96, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e8a43a'); gr.addColorStop(1, '#c8302c'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#f6e0a0'; c.beginPath(); c.arc(w / 2, 48, 22, 0, 6.3); c.fill(); c.fillStyle = '#3a6ab0'; c.fillRect(w / 2 - 12, 62, 24, 40); c.fillStyle = '#f2c12a'; c.fillRect(w / 2 - 16, 100, 32, 6); });
  const signT = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#f6f0d8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1e3a6a'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#b01818'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText('PLEASE KEEP', w / 2, 52); c.fillText('STAIRS CLEAN', w / 2, 92); c.fillStyle = '#1e3a6a'; c.font = 'bold 22px sans-serif'; c.fillText('NO SPITTING - SAI NILAYAM', w / 2, 128); });
  for (let s = 0; s < storeys; s++) { const y0 = s * FH, yl = y0 + 1.5;
    const pic = group(0.2, yl + 1.65, -3.95, g); pic.rotation.y = -Math.PI / 2; bx(0.34, 0.44, 0.03, P('#6a3e22', 'wood', 0.5), 0, 0, 0.015, pic); add(new THREE.PlaneGeometry(0.28, 0.38), new THREE.MeshStandardMaterial({map: picT, roughness: 0.6}), 0, 0, 0.032, pic, false);
    for (let k = 0; k < 9; k++) { const a = k / 8, fl = add(new THREE.SphereGeometry(0.02, 6, 5), P(k % 2 ? '#e8782a' : '#f2c12a', 'ochre', 0.7), -0.17 + a * 0.34, 0.23 - Math.sin(a * Math.PI) * 0.0 - (0.0), 0.04, pic, false); fl.scale.set(1, 1.2, 0.7); } for (const sd of [-1, 1]) for (let k = 0; k < 7; k++) { const fl = add(new THREE.SphereGeometry(0.021, 6, 5), P(k % 2 ? '#e8782a' : '#f2c12a', 'ochre', 0.7), sd * 0.18, 0.2 - k * 0.055, 0.04, pic, false); fl.scale.set(1, 1.2, 0.7); }
    const sg = add(new THREE.PlaneGeometry(0.4, 0.25), new THREE.MeshStandardMaterial({map: signT, roughness: 0.6}), -2.79, yl + 1.45, -4.6, g, false); sg.rotation.y = Math.PI / 2;
    const sw = wallFixture({kind: 'switch'}); sw.position.set(-2.8, s === 0 ? 1.3 : y0 + 1.3, -0.9); sw.rotation.y = Math.PI / 2; g.add(sw);
    const ex = wallFixture({kind: 'extinguisher'}); ex.position.set(-2.8, yl + 1.1, -3.9); ex.rotation.y = Math.PI / 2; g.add(ex);
    tube(V(0.1, yl + 0.1, -5.5), V(0.1, yl + 3.4, -5.5), 0.016, 0.016, P('#b8b6ac', 'pipewhite', 0.45), g, 8); }
  // ---- bulkhead lamps, numbers, stains, camera ----
  const mkLamp = (x, y, z, ry, ph) => { const tl = tubeLight({kind: 'bulkhead', phase: ph}); tl.position.set(x, y, z); tl.rotation.y = ry; g.add(tl); const l = tl.userData.lamp; delete tl.userData.lamp; l.base = 7; l.light.distance = 9; lamps.push(l); l.light.position.z = 0.35; };
  for (let s = 0; s < storeys; s++) { const y0 = s * FH; mkLamp(-2.8, y0 + 2.35, -0.55, Math.PI / 2, s); mkLamp(0.2, y0 + 1.5 + 2.25, -4.6, -Math.PI / 2, s + 5); }
  mkLamp(-2.8, TOP + 2.3, -0.55, Math.PI / 2, 9);
  const numTex = (t) => canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#efe6c8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b01818'; c.lineWidth = 7; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#b01818'; c.font = 'bold 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, h / 2 + 5); });
  for (let s = 0; s <= storeys; s++) { const n = add(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshStandardMaterial({map: numTex(String(from + s)), roughness: 0.8}), -2.79, s * FH + 1.55, -0.62, g, false); n.rotation.y = Math.PI / 2; n.visible = true; }
  const stainTex = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 14; i++) { const x = 20 + rr(i, 1) * 216, y = 20 + rr(i, 2) * 216, r = 4 + rr(i, 3) * 14; const gr = c.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, i % 3 ? 'rgba(120,40,30,0.55)' : 'rgba(80,60,40,0.4)'); gr.addColorStop(1, 'rgba(120,40,30,0)'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); } for (let i = 0; i < 6; i++) { const x = 20 + rr(i, 8) * 216; const gr = c.createLinearGradient(x, 0, x, 256); gr.addColorStop(0, 'rgba(70,60,40,0.0)'); gr.addColorStop(0.2, 'rgba(70,60,40,0.18)'); gr.addColorStop(1, 'rgba(70,60,40,0)'); c.fillStyle = gr; c.fillRect(x, 0, 5 + rr(i, 9) * 8, 256); } });
  const stM = new THREE.MeshBasicMaterial({map: stainTex, transparent: true, depthWrite: false, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2}); stM.userData.noWet = true;
  for (let s = 0; s < storeys; s++) { const y0 = s * FH; for (const [x, y, z, ry, sz] of [[X1 - 0.005, y0 + 1.5 + 1.2, -4.8, -Math.PI / 2, 1.2], [-2.0, y0 + 1.5 + 1.1, ZB + 0.005, 0, 1.3], [-2.795, y0 + 0.9, -2.2, Math.PI / 2, 1.1]]) { const p = add(new THREE.PlaneGeometry(sz, sz), stM, x, y, z, g, false); p.rotation.y = ry; } }
  if (camera) { const cam = cctv({kind: 'bullet', tilt: 0.35}); cam.position.set(0.18, 1.5 + 2.45, ZB + 0.02); cam.rotation.y = 0.75; g.add(cam); g.userData.cctv = cam; }
  // ---- state, hooks ----
  let litU = lit, night = 0, fl = null; const flick = (t) => { if (!fl) return 1; const k = t - fl.t0; if (k < 0) return 1; if (k > fl.dur) { return fl.off ? 0 : 1; } const q = Math.sin(k * 63) + Math.sin(k * 29 + 1.3) + Math.sin(k * 97); return q > -0.2 && k < fl.dur * 0.9 ? 1 : 0.05; };
  const drive = (t, world) => { const wl = world && world.mood ? Math.max(0.35, world.mood.lamp) : 1, u = litU * flick(t ?? 0) * (world ? wl : 1); for (const l of lamps) { l.light.intensity = l.base * u; l.bulb.emissiveIntensity = 0.1 + 2.4 * u; l.glow.material.opacity = 0.32 * u; } };
  const setNight = (u) => { night = u; skyM.map = u > 0.3 ? skyN : skyD; skyM.emissiveMap = skyM.map; skyM.emissiveIntensity = u > 0.3 ? 0.55 : 0.9; skyM.needsUpdate = true; if (moonSpot) moonSpot.intensity = moon * 260 * u; };
  g.userData.setLit = (u) => { litU = u; drive(0); }; g.userData.flicker = (t0, dur = 1.4, off = true) => { fl = {t0, dur, off}; }; g.userData.setNight = setNight; g.userData.update = (t, world) => { drive(t, world); if (world && world.mood && moonSpot) { const n = world.mood.lamp; if (n !== night) setNight(n > 0.5 ? n : 0); } };
  g.userData.lamps = lamps.map((l) => l); g.userData.moon = moonSpot; g.userData.windowPos = windows.map((w) => V(w.x, w.y + w.h / 2, w.z)); g.userData.landing = {x: -1.3, y: 1.5, z: -4.55};
  g.userData.path = (u) => { const k = Math.min(0.9999, Math.max(0, u)); const pts = [[-2.15, 0, -0.5], [-2.15, 0, ZL], [-2.15, 1.35, ZLAND], [-2.15, 1.5, -4.55], [-0.45, 1.5, -4.55], [-0.45, 1.5, ZLAND], [-0.45, 3.0 - 0.15, ZL], [-0.45, 3.0, -0.5]]; const len = []; let tot = 0; for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][2] - pts[i][2]); len.push(d); tot += d; } let r = k * tot, i = 0; while (i < len.length - 1 && r > len[i]) { r -= len[i]; i++; } const t = r / len[i], a = pts[i], b = pts[i + 1]; return {x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t, yaw: Math.atan2(b[0] - a[0], b[2] - a[2])}; };
  g.userData.depth = 5.8; g.userData.top = TOP; g.userData.storeys = storeys; g.userData.doorway = {x0: -2.3, x1: -0.3, h: 2.3}; setNight(0); drive(0); return g;
}
