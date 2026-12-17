// Bus stop test (11 s): a boy waits in a windy meadow, the bus comes, brakes, and he gets on.
// Every frame is a function of time only.
import {THREE, rnd, mat, add, group, cyl, rbx, canvasTex, makeSky, sprite, puffT} from './common.js';
import {CAST, FACE, face, drawStick, rest, TAU, clamp, lerp, span} from './stick.js';
import {actor} from './actor.js';

const FPS = 24, DURATION = 11, W = 1080, H = 1920, STOP = 7.2;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); document.body.append(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(46, W / H, 0.1, 500);
const SKY = makeSky(); scene.background = SKY; scene.fog = new THREE.FogExp2('#c4ddf2', 0.007);
scene.add(new THREE.HemisphereLight('#cfe6ff', '#6a8a3a', 1.3));
const sun = new THREE.DirectionalLight('#ffe8bc', 3); sun.position.set(9, 13, 7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50});
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun);
const world = group(0, 0, 0, scene);
const flat = (w, d, m, x, y, z) => { const o = add(new THREE.PlaneGeometry(w, d), m, x, y, z, world, false); o.rotation.x = -Math.PI / 2; return o; };

/* ground, road (along z), far hills, trees, fence */
flat(300, 300, mat('#4c7c2a', 1), 0, -0.02, -60);
flat(4.4, 220, mat('#55525e', 0.9), 0, 0.004, -80);
for (let i = 0; i < 80; i++) flat(0.12, 1.2, mat('#f3e6b8'), 0, 0.012, 20 - i * 2.5);
for (const s of [-1, 1]) flat(0.45, 220, mat('#b79c6e', 1), s * 2.42, 0.008, -80);
for (let i = 0; i < 14; i++) { const h = add(new THREE.SphereGeometry(1, 32, 16), mat(i % 2 ? '#7fae6a' : '#93bc80', 1), (i - 7) * 13 + rnd() * 6, -1, -75 - rnd() * 18, world, false); h.scale.set(12 + rnd() * 8, 4 + rnd() * 5, 8); }
const bark = mat('#6e4628'), leaves = ['#3f8a2e', '#549c34', '#6cae3c'].map((c) => mat(c, 0.9));
for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, t = group(s * (5.5 + rnd() * 14), 0, -8 - rnd() * 48, world);
  cyl(0.14, 0.22, 1.7, bark, 0, 0.85, 0, t);
  for (let k = 0; k < 9; k++) add(new THREE.IcosahedronGeometry(0.42 + rnd() * 0.35, 2), leaves[k % 3], (rnd() - 0.5) * 1.3, 1.9 + rnd() * 1.1, (rnd() - 0.5) * 1.1, t); }
const wood = mat('#8a5c34');
for (const s of [-1, 1]) for (let z = -40; z < 2; z += 1.4) { rbx(0.1, 0.75, 0.1, wood, s * 8, 0.37, z, world); for (const y of [0.35, 0.62]) rbx(0.05, 0.07, 1.4, wood, s * 8, y, z + 0.7, world); }

/* grass: instanced curved blades, bent by rolling gusts and by the air the bus pushes */
const wind = {uTime: {value: 0}, uBus: {value: -99}, uRush: {value: 0}};
const bladeMat = new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide});
bladeMat.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, wind);
  sh.vertexShader = 'uniform float uTime, uBus, uRush;\n' + sh.vertexShader.replace('#include <project_vertex>', `
    vec4 wp = instanceMatrix * vec4(transformed, 1.0);
    vec3 root = instanceMatrix[3].xyz; float tall = length(instanceMatrix[1].xyz), k = position.y;
    float gust = 0.5 + 0.5 * sin(root.x * 0.55 - root.z * 0.3 + uTime * 2.6);
    float wave = sin(root.x * 1.7 + root.z * 1.1 + uTime * 5.3);
    float flutter = sin(uTime * 12.0 + root.x * 9.0 + root.z * 7.0);
    float bend = 0.18 + 0.75 * gust * gust + 0.14 * wave + 0.06 * flutter;
    float rush = uRush * exp(-pow((root.z - uBus) * 0.35, 2.0)) * exp(-pow(max(abs(root.x) - 2.2, 0.0) * 0.7, 2.0));
    vec2 dir = normalize(vec2(-1.0, 0.3) + vec2(sign(root.x) * 2.2, -0.8) * rush);
    float a = min(bend + rush * 0.9, 1.4) * k;
    wp.xz += dir * (1.0 - cos(a)) * tall;
    wp.y -= (k - sin(a) / max(a / max(k, 0.001), 0.001)) * tall;
    vec4 mvPosition = modelViewMatrix * wp; gl_Position = projectionMatrix * mvPosition;`);
};
function blade() {
  const pos = [], col = [], nor = [], idx = [], c0 = new THREE.Color('#1f4410'), c1 = new THREE.Color('#70b02e'), c2 = new THREE.Color('#d4ea6c'), c = new THREE.Color();
  for (let i = 0; i <= 4; i++) { const k = i / 4, w = (1 - k * k) * 0.5 + 0.03; c.copy(c0).lerp(c1, clamp(k * 1.8)); if (k > 0.55) c.lerp(c2, (k - 0.55) * 2);
    for (const s of [-1, 1]) { pos.push(s * w, k, 0.25 * k * k); col.push(c.r, c.g, c.b); nor.push(s * 0.25, 0.9, 0.35); }
    if (i < 4) { const n = i * 2; idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); } }
  const g = new THREE.BufferGeometry(); for (const [n, a] of [['position', pos], ['color', col], ['normal', nor]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(idx); return g;
}
const BOY = [3.05, 0.45];
function meadow(count, x1, z0, z1, hMin, hMax, width) {
  const m = new THREE.InstancedMesh(blade(), bladeMat, count), o = new THREE.Object3D(), tint = new THREE.Color(); m.frustumCulled = false; m.receiveShadow = true;
  for (let i = 0; i < count; i++) {
    const x = (i % 2 ? 1 : -1) * (2.62 + Math.pow(rnd(), 1.2) * (x1 - 2.62)), z = lerp(z0, z1, rnd());
    // short where the boy stands and between him and the camera, so he is never buried
    const u = clamp((x - BOY[0]) / 4), lane = Math.abs(z - (BOY[1] + u * 7.6)) < 1.6 + u && x > 2.6 && x < 8;
    const near = Math.hypot(x - BOY[0], z - BOY[1]) < 0.7;
    const h = near ? 0.1 + rnd() * 0.08 : lerp(hMin, hMax, rnd()) * (lane ? 0.38 : 1);
    o.position.set(x, -0.01, z); o.rotation.set(0, rnd() * TAU, (rnd() - 0.5) * 0.4); o.scale.set(width * (0.7 + rnd() * 0.6), h, h); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, tint.setRGB(0.85 + rnd() * 0.35, 0.95 + rnd() * 0.1, 0.8 + rnd() * 0.25));
  }
  world.add(m);
}
meadow(52000, 11, -8, 13, 0.25, 0.7, 0.036);
meadow(30000, 14, -30, -8, 0.3, 0.65, 0.07);
meadow(14000, 30, -70, -30, 0.4, 0.7, 0.17);
for (let i = 0; i < 260; i++) { const x = (i % 2 ? 1 : -1) * (2.75 + rnd() * 6), z = -16 + rnd() * 26, h = 0.12 + rnd() * 0.3;
  if (Math.hypot(x - BOY[0], z - BOY[1]) < 0.8) continue; add(new THREE.SphereGeometry(0.035, 8, 6), mat(['#ffffff', '#ffd23c', '#f4708c'][i % 3]), x, h, z, world, false); }

/* bus stop sign */
const sign = group(3.0, 0, -0.55, world);
cyl(0.035, 0.035, 2.1, mat('#2b3042', 0.4, 0.6), 0, 1.05, 0, sign);
const plate = canvasTex(256, 256, (c) => { c.fillStyle = '#f6ead0'; c.beginPath(); c.arc(128, 128, 122, 0, TAU); c.fill(); c.lineWidth = 14; c.strokeStyle = '#c8372c'; c.stroke(); c.fillStyle = '#17101a'; c.textAlign = 'center'; c.font = 'bold 62px sans-serif'; c.fillText('BUS', 128, 118); c.fillText('STOP', 128, 182); });
const disc = add(new THREE.CircleGeometry(0.3, 32), new THREE.MeshBasicMaterial({map: plate, side: THREE.DoubleSide, toneMapped: false}), 0, 2.3, 0.02, sign); disc.rotation.y = 0.5;

/* the bus: front faces +z, door on the +x side near the front */
const bus = group(0.92, 0, 0, world), body = group(0, 0, 0, bus);
const red = mat('#c8372c', 0.35, 0.1), cream = mat('#f6ead0', 0.45), mustard = mat('#e9a72c', 0.35, 0.1), black = mat('#1c1a22', 0.7), chrome = mat('#dfe6ee', 0.18, 0.9);
const glass = new THREE.MeshStandardMaterial({color: '#9fd4ee', roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.3, depthWrite: false});
rbx(2.04, 0.2, 5.3, black, 0, 0.52, 0, body);
rbx(2.1, 0.62, 5.4, mustard, 0, 0.9, 0, body, 0.16);
rbx(2.13, 0.09, 5.43, red, 0, 1.23, 0, body, 0.03);
rbx(1.6, 0.9, 5.2, mat('#5a2e34', 0.9), -0.2, 1.65, -0.02, body);   // dim inside, behind the riders
rbx(2.12, 0.18, 5.4, cream, 0, 2.24, 0, body, 0.08);
rbx(1.9, 0.2, 5.1, red, 0, 2.4, 0, body, 0.1);
for (const z of [-2.62, -1.75, -0.85, 0.05, 0.95, 1.75, 2.62]) for (const x of [-1.02, 1.02]) rbx(0.09, 0.9, 0.1, cream, x, 1.72, z, body, 0.03);
for (const x of [-1.03, 1.03]) add(new THREE.BoxGeometry(0.02, 0.85, 5.2), glass, x, 1.72, 0, body, false);
add(new THREE.BoxGeometry(1.95, 0.85, 0.02), glass, 0, 1.72, 2.68, body, false);
rbx(0.07, 0.9, 0.08, cream, 0, 1.72, 2.69, body);
rbx(2.1, 0.9, 0.12, mustard, 0, 1.72, -2.66, body);
for (let i = 0; i < 7; i++) rbx(0.07, 0.36, 0.05, chrome, -0.33 + i * 0.11, 0.9, 2.72, body, 0.02);
for (const s of [-1, 1]) { const l = add(new THREE.SphereGeometry(0.14, 20, 14), new THREE.MeshStandardMaterial({color: '#fff6d0', emissive: '#ffe9a0', emissiveIntensity: 0.5, roughness: 0.2}), s * 0.7, 0.92, 2.69, body); l.scale.z = 0.5;
  add(new THREE.TorusGeometry(0.15, 0.025, 8, 24), chrome, s * 0.7, 0.92, 2.73, body); rbx(0.06, 0.34, 0.2, black, s * 1.22, 1.75, 2.5, body); rbx(0.22, 0.03, 0.03, chrome, s * 1.11, 1.9, 2.5, body); }
rbx(2.2, 0.16, 0.18, chrome, 0, 0.55, 2.74, body); rbx(2.2, 0.16, 0.18, chrome, 0, 0.55, -2.74, body);
const board = canvasTex(512, 96, (c) => { c.fillStyle = '#17101a'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#ffd23c'; c.font = 'bold 60px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7  MEADOW', 256, 52); });
add(new THREE.PlaneGeometry(1.3, 0.24), new THREE.MeshBasicMaterial({map: board, toneMapped: false}), 0, 2.24, 2.712, body, false);
for (const x of [-0.8, 0.8]) for (let z = -2.2; z <= 1.2; z += 1.7) cyl(0.02, 0.02, 0.22, chrome, x, 2.56, z, body);
for (const x of [-0.8, 0.8]) rbx(0.04, 0.04, 3.6, chrome, x, 2.67, -0.5, body);
[['#2f6a9a', -0.4, -1.6], ['#8a4a2a', 0.35, -0.9], ['#3f7a4a', -0.25, -0.05], ['#a8325a', 0.4, 0.55]].forEach(([c, x, z], i) => rbx(0.6, 0.28 + (i % 2) * 0.12, 0.55, mat(c, 0.7), x, 2.66, z, body, 0.07));
// door: dark opening with steps, and a leaf that slides back
rbx(0.04, 1.62, 0.78, black, 1.05, 1.33, 1.35, body, 0.01);
rbx(0.3, 0.06, 0.72, chrome, 1.1, 0.5, 1.35, body);
const door = group(1.085, 0, 1.35, body);
rbx(0.04, 1.62, 0.76, mustard, 0, 1.33, 0, door, 0.02); rbx(0.02, 0.7, 0.56, mat('#a8dcf0', 0.1, 0.4), 0.025, 1.7, 0, door);
const wheels = [];
for (const x of [-0.98, 0.98]) for (const z of [-1.75, 1.95 - 0.02]) {
  const zz = z > 0 ? 2.15 : z; const wh = group(x, 0.46, zz, bus); wheels.push(wh);
  const tyre = cyl(0.46, 0.46, 0.3, black, 0, 0, 0, wh, 28); tyre.rotation.z = Math.PI / 2;
  const hub = cyl(0.22, 0.22, 0.33, chrome, 0, 0, 0, wh, 20); hub.rotation.z = Math.PI / 2;
  for (let k = 0; k < 6; k++) rbx(0.35, 0.05, 0.05, red, 0, Math.sin(k / 6 * TAU) * 0.13, Math.cos(k / 6 * TAU) * 0.13, wh, 0.02);
  const arch = add(new THREE.TorusGeometry(0.55, 0.07, 8, 24, Math.PI), red, Math.sign(x) * 1.06, 0.46, zz, body); arch.rotation.y = Math.PI / 2;
}

/* people: a new costume for the boy, riders and a driver */
CAST.boy = {hat: 'cap', capC: '#2f8a6a', brimC: '#175240', hair: '#2a1a14', top: 'shirt', c1: '#e8662c', c2: '#fff4d0', check: 'rgba(255,255,255,.3)'};
const boy = actor(world, 480); boy.root.scale.setScalar(1.12);
const rider = (spec, x, z, s = 0.95) => { const a = actor(body, 240); a.root.position.set(x, 0.98, z); a.root.scale.setScalar(s); a.root.rotation.y = Math.PI / 2 * Math.sign(x); a.blob.visible = false; a.card.castShadow = false; return {a, spec}; };
const riders = [rider(CAST.woman, 0.82, -0.4), rider(CAST.man, 0.82, -2.15), rider({...CAST.man, c1: '#8a5ab8', stache: '#2a1c18'}, 0.82, 0.5)];
const driver = actor(body, 260); driver.root.position.set(0.45, 0.92, 2.45); driver.blob.visible = false; driver.card.castShadow = false;

/* motion: the bus drives at 9 units a second and brakes evenly to a stop */
const ZSTOP = -1.0, V = 9, BRAKE = 3.2;
const busZ = (t) => { if (t >= STOP) return ZSTOP; const u = STOP - t; return u < BRAKE ? ZSTOP - V * u * u / (2 * BRAKE) : ZSTOP - V * BRAKE / 2 - V * (u - BRAKE); };
const dust = [...Array(46)].map(() => sprite(puffT, '#d9c59a', scene));

function suitcase(c, x, y) { c.save(); c.translate(x, y); c.strokeStyle = '#17101a'; c.lineWidth = 0.028; c.fillStyle = '#8a3a8a'; c.beginPath(); c.roundRect(-0.18, -0.24, 0.36, 0.26, 0.045); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 0.02, 0.065, 0, Math.PI); c.stroke(); c.fillStyle = '#ffd23c'; c.fillRect(-0.1, -0.23, 0.04, 0.24); c.fillRect(0.06, -0.23, 0.04, 0.24); c.restore(); }

function actBoy(t) {
  let pose, held = false, x = BOY[0], z = BOY[1], y = 0;
  const gust = Math.sin(t * 2.6);
  if (t < 3.4) pose = rest({tilt: 0.06 * Math.sin(t * 1.3), lean: 0.03 * gust, hA: t > 1.6 && t < 2.9 ? [0.22, 1.12] : [0.27, 0.46], eA: -1, yaw: t > 2.9 ? -0.6 : 0.1, face: FACE.flat});
  else if (t < 5.6) { const hop = Math.max(0, Math.sin((t - 3.55) * 7.5)) * (t > 3.55 ? 0.13 : 0); y = hop;
    pose = rest({yaw: -0.6, hB: [-0.42 + Math.sin(t * 14) * 0.1, 1.28], hA: t > 4.2 ? [0.42 - Math.sin(t * 14) * 0.08, 1.22] : [0.3, 0.55], face: face('laugh')}); }
  else if (t < 7.6) pose = rest({yaw: -0.5, lean: 0.17 * span(t, 5.6, 6), tilt: 0.1, hA: [0.2, 1.02], hB: [-0.2, 0.98], eA: -1, eB: 1, face: face('shock')});
  else if (t < 8.5) { pose = rest({hip: [0, 0.46 - 0.1 * Math.sin(span(t, 7.8, 8.5) * Math.PI)], lean: -0.2 * Math.sin(span(t, 7.8, 8.5) * Math.PI), yaw: -0.3, hA: [0.34, lerp(0.46, 0.2, Math.sin(span(t, 7.8, 8.5) * Math.PI))], face: FACE.proud}); held = t > 8.15; }
  else { held = true; const go = span(t, 8.5, 10.1), up = span(t, 10.1, 10.8), q = go * 12;
    x = lerp(BOY[0], 2.42, go) - up * 0.2; z = lerp(BOY[1], 0.42, go); y = up * 0.34;
    pose = go < 1 ? rest({yaw: -0.75, lean: 0.08, hip: [0, 0.45 + Math.abs(Math.cos(q)) * 0.035], fA: [Math.sin(q) * 0.19, 0.02 + Math.max(0, Math.cos(q)) * 0.12], fB: [-Math.sin(q) * 0.19, 0.02 + Math.max(0, -Math.cos(q)) * 0.12], kA: -1, kB: -1, hA: [0.34, 0.45], face: FACE.proud})
      : rest({yaw: lerp(-0.75, 0.2, up), hA: [0.34, 0.45], hB: [-0.4, 1.15], fB: [-0.11, 0.02 + 0.1 * Math.sin(up * Math.PI)], face: face('laugh')}); }
  boy.root.position.set(x, y, z); boy.blob.position.y = 0.02 - y / 1.12;
  boy.root.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z);
  boy.draw((c) => { drawStick(c, CAST.boy, pose); if (held) suitcase(c, pose.hA[0], pose.hA[1] - 0.04); else suitcase(c, 0.55, 0.25); });
}

const camPos = new THREE.Vector3(), look = new THREE.Vector3();
window.frame = (t) => {
  // camera: down the road at first, then round to the door
  const a = span(t, 2.8, 7.4), b = span(t, 8.2, 11);
  camPos.set(lerp(lerp(5.6, 9.3, a), 8.3, b), lerp(lerp(1.75, 2.6, a), 2.2, b), lerp(lerp(7.6, 10.4, a), 8.4, b) - 0.5 * span(t, 0, 2.8));
  look.set(lerp(lerp(2.0, 1.4, a), 1.65, b), lerp(lerp(1.15, 1.2, a), 1.1, b), lerp(lerp(-2, -0.6, a), 0.2, b));
  camera.position.copy(camPos); camera.lookAt(look);
  wind.uTime.value = t;
  const bz = busZ(t), speed = (busZ(t + 0.03) - busZ(t - 0.03)) / 0.06;
  bus.position.z = bz; wind.uBus.value = bz + 1.5; wind.uRush.value = clamp(speed / V) + 0.5 * Math.exp(-Math.pow((t - STOP) * 2.5, 2));
  // nose dips while braking, then rocks back
  body.rotation.x = t < STOP ? 0.028 * clamp((t - STOP + BRAKE) / 0.5) * clamp(speed / 3) + 0.01 * clamp(1 - speed / 3) : 0.028 * Math.exp(-(t - STOP) * 3.5) * Math.cos((t - STOP) * 11) * 0.4;
  body.position.y = 0.012 * Math.sin(t * 34) * (0.25 + clamp(speed / V));
  for (const w of wheels) w.rotation.x = bz / 0.46;
  door.position.z = 1.35 - 0.74 * span(t, 7.7, 8.4); door.position.x = 1.085 + 0.05 * span(t, 7.7, 7.9);
  actBoy(t);
  riders.forEach(({a, spec}, i) => a.draw((c) => drawStick(c, spec, rest({tilt: 0.07 * Math.sin(t * 2.3 + i), hA: i === 0 && t > 8 ? [0.4 + 0.08 * Math.sin(t * 11), 1.15] : [0.22, 0.55], face: t > 9.5 ? face('laugh') : i === 1 ? FACE.calm : FACE.neutral}))));
  driver.draw((c) => drawStick(c, {hat: 'cap', capC: '#243a6a', brimC: '#17101a', hair: '#2e1d18', top: 'shirt', c1: '#e8e4da', c2: '#243a6a', stache: '#2e1d18'}, rest({tilt: 0.03 * Math.sin(t * 3), hA: [0.2, 0.6], hB: [-0.2, 0.6], eA: -1, eB: 1, face: t > 9 ? face('laugh') : FACE.calm})));
  dust.forEach((s, i) => { const born = 5.2 + i * 0.05, age = t - born, side = i % 2 ? 1 : -1, v = busZ(born + 0.03) - busZ(born - 0.03);
    s.visible = age > 0 && age < 1.5 && born < STOP + 0.1; if (!s.visible) return;
    s.position.set(0.92 + side * (1.05 + age * 0.6 + (i % 5) * 0.06), 0.25 + age * (0.35 + (i % 3) * 0.12), busZ(born) + (i % 4 < 2 ? 2.1 : -1.75) - age * 0.4);
    s.scale.setScalar(0.35 + age * 1.1); s.material.opacity = 0.55 * clamp(v * 3) * clamp(age * 6) * clamp(1 - age / 1.5); });
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/jpeg', 0.93);
};
window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.done = true;
