// The world rig. One place holds the sun and moon (they move by hour), the sky, weather (rain, ripples, wet look), wind, lamps.
// Assets never set their own light. They only say how they react: userData.update(t, world) and userData.lamp.
// Everything is a pure function of t, so any frame renders alone. Order in frame(t): place camera, world.update(t), grade.render.
import {THREE, rr} from './common.js';
import {MOODS, mixMood, makeSkies} from './look.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D2R = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (u) => u * u * (3 - 2 * u);
const KEYS = [[0, 'night'], [5, 'night'], [6.5, 'morning'], [11, 'noon'], [16, 'noon'], [18, 'dusk'], [19.5, 'night'], [24, 'night']];
function moodAtHour(h) { h = ((h % 24) + 24) % 24; let i = 0; while (i < KEYS.length - 2 && h > KEYS[i + 1][0]) i++;
  const [h0, a] = KEYS[i], [h1, b] = KEYS[i + 1], u = ease(clamp((h - h0) / (h1 - h0))), w = {day: 0, gold: 0, night: 0}; w[MOODS[a].sky] += 1 - u; w[MOODS[b].sky] += u; return {m: mixMood(a, b, u), w}; }
function weather(m, rain, cloud) { const r = clamp(Math.max(rain, cloud * 0.6)); m.grey = 0; if (r <= 0) return m; const G = (c, hex, k) => c.lerp(new THREE.Color(hex), k);
  m.sunI *= 1 - 0.72 * r; G(m.sun, '#aab6c6', 0.6 * r); G(m.hemiSky, '#8a98ac', 0.55 * r); G(m.hemiGround, '#5a5448', 0.3 * r); m.hemiI *= 1 - 0.08 * r; G(m.fog, '#8e9aa6', 0.55 * r); m.fogD += 0.012 * r; m.env *= 1 - 0.25 * r; G(m.char, '#c8d2e0', 0.3 * r);
  m.grade.sat *= 1 - 0.14 * r; m.grade.glow += 0.06 * r; m.grade.vigA += 0.08 * r; m.grey = 0.7 * r; return m; }
function keyDirs(hour) { const u = clamp((hour - 6) / 12), el = (8 + 62 * Math.sin(u * Math.PI)) * D2R, az = Math.PI * (1.05 - u);
  const sun = V3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az) + 0.55).normalize();
  const u2 = clamp((((hour - 18) % 24 + 24) % 24) / 12), el2 = (14 + 46 * Math.sin(u2 * Math.PI)) * D2R, az2 = Math.PI * (0.9 - u2) + 0.4;
  return {sun, moon: V3(Math.cos(el2) * Math.cos(az2), Math.sin(el2), Math.cos(el2) * Math.sin(az2) + 0.55).normalize()}; }
const discTex = (core, glow) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, core); g.addColorStop(0.12, core); g.addColorStop(0.2, glow); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
// timeline: [{t, hour, rain, cloud, wind, dir}] ; hour 0-24, rain/cloud/wind 0-1, dir = wind direction in degrees on the ground (0 = +x, 90 = +z)
export function makeWorld({renderer, scene, camera, timeline, focus = V3(0, 0, -2), shadow = 22}) {
  const skies = makeSkies(renderer), hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, {left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 140}); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.target.position.copy(focus); scene.add(hemi, sun, sun.target); scene.fog = new THREE.FogExp2('#ffffff', 0.01);
  const U = {tDay: {value: skies.day.bg}, tGold: {value: skies.gold.bg}, tNight: {value: skies.night.bg}, w: {value: V3(1, 0, 0)}, grey: {value: 0}, greyCol: {value: new THREE.Color('#8e9aa8')}};
  const dome = new THREE.Mesh(new THREE.SphereGeometry(450, 32, 16), new THREE.ShaderMaterial({uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vDir; uniform sampler2D tDay, tGold, tNight; uniform vec3 w, greyCol; uniform float grey;
      void main(){ vec3 d = normalize(vDir); vec2 uv = vec2(atan(d.z, d.x) / 6.2831853 + .5, asin(clamp(d.y, -1., 1.)) / 3.1415927 + .5);
        vec3 c = texture2D(tDay, uv).rgb * w.x + texture2D(tGold, uv).rgb * w.y + texture2D(tNight, uv).rgb * w.z; c = mix(c, greyCol * (dot(c, vec3(.33)) + .12), grey); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})); dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);
  const sunS = new THREE.Sprite(new THREE.SpriteMaterial({map: discTex('#fffbe8', 'rgba(255,200,120,.45)'), transparent: true, depthTest: false, depthWrite: false, fog: false, blending: THREE.AdditiveBlending})), moonS = new THREE.Sprite(new THREE.SpriteMaterial({map: discTex('#eef2ff', 'rgba(150,170,255,.25)'), transparent: true, depthTest: false, depthWrite: false, fog: false}));
  sunS.scale.setScalar(90); moonS.scale.setScalar(46); sunS.renderOrder = moonS.renderOrder = -9; scene.add(sunS, moonS);
  // rain: camera-facing streaks in a box around the camera, plus ripples on the ground
  const RN = 2600, RH = 16, rpos = new Float32Array(RN * 12), ridx = new Uint32Array(RN * 6); for (let i = 0; i < RN; i++) ridx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
  const rgeo = new THREE.BufferGeometry(); rgeo.setAttribute('position', new THREE.BufferAttribute(rpos, 3)); rgeo.setIndex(new THREE.BufferAttribute(ridx, 1));
  const rainM = new THREE.Mesh(rgeo, new THREE.MeshBasicMaterial({color: '#d5e4f2', transparent: true, opacity: 0.3, depthWrite: false, fog: false, side: THREE.DoubleSide})); rainM.frustumCulled = false; rainM.renderOrder = 6; scene.add(rainM);
  const rc = document.createElement('canvas'); rc.width = rc.height = 128; const rx = rc.getContext('2d'); rx.strokeStyle = '#fff'; rx.lineWidth = 5; rx.shadowColor = '#fff'; rx.shadowBlur = 6; rx.beginPath(); rx.arc(64, 64, 50, 0, 7); rx.stroke(); const ripT = new THREE.CanvasTexture(rc);
  const RP = 48, rips = []; for (let i = 0; i < RP; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: ripT, transparent: true, depthWrite: false, fog: false, opacity: 0})); r.rotation.x = -Math.PI / 2; r.renderOrder = 5; scene.add(r); rips.push(r); }
  const world = {state: null, wind: {strength: 0}, windVec: V3(1, 0, 0), light: {color: new THREE.Color('#fff'), level: 1}, mood: null, sun, hemi, skies}, objs = [], lamps = [], wets = [];
  const fill = (k) => ({hour: 12, rain: 0, cloud: 0, wind: 0, dir: 0, ...k}), at = (t) => { const T = timeline.map(fill); if (t <= T[0].t) return T[0]; if (t >= T[T.length - 1].t) return T[T.length - 1]; let i = 0; while (t > T[i + 1].t) i++; const a = T[i], b = T[i + 1], u = (t - a.t) / (b.t - a.t), o = {};
    for (const k of ['hour', 'rain', 'cloud', 'wind', 'dir']) o[k] = a[k] + (b[k] - a[k]) * u; return o; };
  // lean amount 0..1 along the wind at a place: gusts travel with the wind, small flutter on top
  world.sway = (x, z, t) => { const ph = (x * world.windVec.x + z * world.windVec.z) * 0.45, a = world.wind.strength * (0.55 + 0.45 * Math.sin(t * 0.8 + ph * 0.4)); return a * (0.65 + 0.35 * Math.sin(t * 2.4 + ph)); };
  // register everything placed in the scene: call after placing and painting. Finds update(), lamps and materials that get wet.
  world.register = (root) => { root.traverse((n) => { if (n.userData?.update && !objs.some((o) => o.n === n)) objs.push({n, p: n.getWorldPosition(V3())}); if (n.userData?.lamp && !lamps.includes(n.userData.lamp)) lamps.push(n.userData.lamp);
    for (const m of [].concat(n.material || [])) if (m?.isMeshStandardMaterial && !m.transparent && !m.userData.noWet && !wets.some((w) => w.m === m)) wets.push({m, r0: m.roughness, c0: m.color.clone()}); }); };
  world.update = (t) => {
    scene.updateMatrixWorld(true); const s = at(t); world.state = s; const {m, w} = moodAtHour(s.hour); weather(m, s.rain, s.cloud); world.mood = m;
    const wN = w.night, {sun: sd, moon: md} = keyDirs(s.hour), key = sd.clone().multiplyScalar(1 - wN).addScaledVector(md, wN).normalize();
    sun.position.copy(focus).addScaledVector(key, 60); sun.color.copy(m.sun); sun.intensity = m.sunI; hemi.color.copy(m.hemiSky); hemi.groundColor.copy(m.hemiGround); hemi.intensity = m.hemiI;
    scene.fog.color.copy(m.fog); scene.fog.density = m.fogD; renderer.toneMappingExposure = m.exposure; const mx = Math.max(w.day, w.gold, w.night), ek = w.day === mx ? 'day' : w.gold === mx ? 'gold' : 'night';
    scene.environment = skies[ek].env; scene.environmentIntensity = m.env * (0.6 + 0.4 * mx); U.w.value.set(w.day, w.gold, w.night); U.grey.value = m.grey; dome.position.copy(camera.position);
    const cR = rain01(s.rain), cp = camera.position; sunS.position.copy(cp).addScaledVector(sd, 400); moonS.position.copy(cp).addScaledVector(md, 400); const hide = 1 - clamp(Math.max(s.rain, s.cloud) * 1.3);
    sunS.material.opacity = (1 - wN) * hide * (sd.y > 0.1 ? 1 : 0); moonS.material.opacity = wN * hide;
    world.wind.strength = s.wind; world.windVec.set(Math.cos(s.dir * D2R), 0, Math.sin(s.dir * D2R));
    world.light.color.copy(m.char); world.light.level = clamp(0.25 + 0.75 * (m.sunI / 3.4));
    for (const o of objs) o.n.userData.update(t, world);
    for (const l of lamps) { const ph = l.phase ?? 0, f = 1 + (l.flicker ?? 0.05) * (0.6 * Math.sin(t * 23 + ph) + 0.4 * Math.sin(t * 37.1 + ph * 1.7)); if (l.light) l.light.intensity = l.base * m.lamp * f; if (l.bulb) l.bulb.emissiveIntensity = (0.1 + 2 * m.lamp) * f; if (l.glow) l.glow.material.opacity = 0.55 * m.lamp * f; }
    for (const q of wets) { q.m.roughness = Math.max(0.1, q.r0 * (1 - 0.55 * cR)); q.m.color.copy(q.c0).multiplyScalar(1 - 0.22 * cR); }
    camera.updateMatrixWorld(true); const E = camera.matrixWorld.elements, rv = V3(E[0], E[1], E[2]), fx = -E[8], fz = -E[10], cx = cp.x + fx * 17, cz = cp.z + fz * 17, n = Math.floor(RN * clamp(s.rain));
    rainM.visible = n > 0; rainM.geometry.setDrawRange(0, n * 6); rainM.material.opacity = 0.14 + 0.2 * clamp(s.rain);
    if (n > 0) { const wx = world.windVec.x * s.wind * 0.22, wz = world.windVec.z * s.wind * 0.22, P = rpos;
      for (let i = 0; i < n; i++) { const sp = 12 + rr(i, 4) * 5, y = (((rr(i, 3) * RH - t * sp) % RH) + RH) % RH, bx = cx + (rr(i, 1) - 0.5) * 36, bz = cz + (rr(i, 2) - 0.5) * 24, ax = bx + wx * (RH - y), az = bz + wz * (RH - y);
        const dl = Math.hypot(wx, 1, wz), len = 0.55 * sp / 14, tx = ax - (wx / dl) * len, ty = y + (1 / dl) * len, tz = az - (wz / dl) * len, hw = 0.012, k = i * 12;
        P[k] = ax + rv.x * hw; P[k + 1] = y + rv.y * hw; P[k + 2] = az + rv.z * hw; P[k + 3] = ax - rv.x * hw; P[k + 4] = y - rv.y * hw; P[k + 5] = az - rv.z * hw; P[k + 6] = tx + rv.x * hw; P[k + 7] = ty + rv.y * hw; P[k + 8] = tz + rv.z * hw; P[k + 9] = tx - rv.x * hw; P[k + 10] = ty - rv.y * hw; P[k + 11] = tz - rv.z * hw; }
      rgeo.attributes.position.needsUpdate = true; }
    for (let i = 0; i < RP; i++) { const q = t * 0.85 + rr(i, 1), k = Math.floor(q), p = q - k, j = i + k * RP, r = rips[i]; r.visible = s.rain > 0.05; r.position.set(cx + (rr(j, 2) - 0.5) * 26, 0.03, cz + (rr(j, 3) - 0.5) * 30); r.scale.setScalar(0.12 + (0.5 + 0.7 * rr(j, 4)) * p * 1.6); r.material.opacity = (1 - p) * (1 - p) * 0.55 * clamp(s.rain); }
    return m; };
  const rain01 = (x) => clamp(x);
  return world;
}
