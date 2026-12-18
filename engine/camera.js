// Camera tool. Shots are data; the camera is a pure function of time. By default every shot flies to the next one
// (no hard cuts); a cut or a soft fade is used only where a shot says so. The camera is never still (small handheld drift).
//   const cam = makeCamera(camera, [
//     {t: 0,   pos: [0, 2.4, 17], look: [0, 2.2, -3], fov: 60},                                  // wide, holds, drifts
//     {t: 3,   pos: [0, 1.5, 6],  look: [-0.4, 1.2, 3.2], fov: 45, to: {pos: [0, 1.4, 4.8]}},    // close, slow push-in
//     {t: 6,   pos: [...], look: [...], fov: 50, join: 'fade'},                                    // join: 'fly' (default) | 'cut' | 'fade'
//   ], {total: 12});
//   Per frame: cam.set(t) places the camera. cam.fade(t) = 0..1 white for a soft fade. cam.keys() feeds checkPlacement. cam.check() lists too-fast moves.
// t = when the shot starts (the line starts in the voice). Fly time (default 0.45 s) ends exactly at t, so the new shot arrives with its line.
import {THREE} from './common.js';
const V = (a) => new THREE.Vector3(...a), sm = (u) => u * u * (3 - 2 * u), L = (a, b, u) => a + (b - a) * u;
export function makeCamera(camera, shots, {total = 10, fly = 0.45, drift = 0.07, fadeLen = 0.5, move = 2.2} = {}) {
  const S = shots.map((s, i) => ({...s, i, join: i === 0 ? 'cut' : s.join ?? 'fly', fly: s.fly ?? fly, end: shots[i + 1]?.t ?? total}));
  S.forEach((s) => { s.endT = s.join === 'fly' && false ? s.end : s.end; });
  const arrive = (s) => (s.join === 'fly' ? s.fly : 0), until = (s) => (S[s.i + 1] ? S[s.i + 1].t - arrive(S[s.i + 1]) : total);   // where this shot's own motion stops
  function own(s, t) { const T = until(s), u = sm(Math.min(1, Math.max(0, (t - s.t) / Math.max(0.01, Math.min(T - s.t, s.move ?? move))))), to = s.to ?? {};
    const p = s.pos.map((v, k) => L(v, (to.pos ?? s.pos)[k], u)), l = s.look.map((v, k) => L(v, (to.look ?? s.look)[k], u));
    const w = t * 0.7, dx = drift * (Math.sin(w * 1.3 + 1) + 0.5 * Math.sin(w * 2.9)), dy = drift * 0.6 * Math.sin(w * 1.7 + 2), dl = drift * 0.5 * Math.sin(w * 1.1 + 4);
    return {pos: [p[0] + dx, p[1] + dy, p[2]], look: [l[0] + dl, l[1] + dy * 0.5, l[2]], fov: L(s.fov, to.fov ?? s.fov, u)}; }
  function pose(t) { let k = S.length - 1; while (k > 0 && t < S[k].t) k--;
    const s = S[k], n = S[k + 1];
    if (n && n.join === 'fly' && t >= n.t - n.fly) { const a = own(s, n.t - n.fly), b = own(n, n.t), u = sm((t - (n.t - n.fly)) / n.fly), arc = Math.sin(u * Math.PI) * (n.arc ?? 0.35);   // small lift in the middle so it feels like a real move
      return {pos: a.pos.map((v, q) => L(v, b.pos[q], u) + (q === 1 ? arc : 0)), look: a.look.map((v, q) => L(v, b.look[q], u)), fov: L(a.fov, b.fov, u), flying: true}; }
    return own(s, t); }
  const api = {pose, shots: S,
    set(t) { const p = pose(t); camera.position.set(...p.pos); camera.lookAt(...p.look); camera.fov = p.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); return p; },
    // 0..1 white overlay for join:'fade' shots: rises before the shot starts, falls after. The story swaps the world at the peak.
    fade(t) { let m = 0; for (const s of S) if (s.join === 'fade') m = Math.max(m, 1 - Math.min(1, Math.abs(t - s.t) / (fadeLen / 2))); return sm(m); },
    // poses for checkPlacement: start, middle, end of every shot, plus every `every` seconds when asked (to catch flying through a tree)
    keys({every = 0} = {}) { const o = []; for (const s of S) { for (const [nm, tt] of [['start', s.t], ['mid', (s.t + until(s)) / 2], ['end', until(s) - 0.01]]) { const p = own(s, tt); o.push({name: `shot${s.i + 1} ${nm}`, pos: p.pos, look: p.look, fov: p.fov}); } }
      if (every) for (let t = 0; t < total; t += every) { const p = pose(t); o.push({name: `t=${t.toFixed(2)}`, pos: p.pos, look: p.look, fov: p.fov}); } return o; },
    // too fast = sickness, too slow joins = dull. Samples every frame; reports the fastest move and turn, and any jump (a hard cut that was not asked for).
    check({fps = 24, maxSpeed = 40, maxTurn = 150} = {}) { const out = []; let prev = pose(0), mv = 0, tn = 0;
      for (let f = 1; f <= total * fps; f++) { const t = f / fps, p = pose(t), d = Math.hypot(...p.pos.map((v, q) => v - prev.pos[q])) * fps;
        const a = V(prev.look).sub(V(prev.pos)).normalize(), b = V(p.look).sub(V(p.pos)).normalize(), ang = Math.acos(Math.min(1, a.dot(b))) * 180 / Math.PI * fps, cutAt = S.some((s) => s.join !== 'fly' && s.i > 0 && Math.abs(t - s.t) < 1.01 / fps);
        if (!cutAt) { if (d > maxSpeed) out.push(`t=${t.toFixed(2)}: camera moves ${d.toFixed(0)} units/s (max ${maxSpeed})`); if (ang > maxTurn) out.push(`t=${t.toFixed(2)}: camera turns ${ang.toFixed(0)} deg/s (max ${maxTurn})`); }
        mv = Math.max(mv, cutAt ? 0 : d); tn = Math.max(tn, cutAt ? 0 : ang); prev = p; }
      for (const s of S) { const T = until(s), d = T - s.t, to = s.to ?? {}, mv = Math.hypot(...s.pos.map((v, q) => (to.pos ?? s.pos)[q] - v)), fv = Math.abs((to.fov ?? s.fov) - s.fov); if (d > 1.5 && mv < 0.8 && fv < 3) out.push(`shot${s.i + 1} (${s.t}s): ${d.toFixed(1)} s with almost no camera move, add a 'to' (push in, pull back or slide)`); }
      return {faults: out.slice(0, 10), fastestMove: +mv.toFixed(1), fastestTurn: +tn.toFixed(0)}; }};
  return api;
}
