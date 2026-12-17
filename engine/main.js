// Demo scene: the smallest complete film. Every frame is a function of time only.
import {THREE, rnd, mat, add, group, cyl, makeSky} from './common.js';
import {CAST, FACE, face, drawStick, rest, clamp, lerp, span} from './stick.js';
import {actor} from './actor.js';
import {WIND, bladeGeo, field, topper} from './grass.js';
import {cameraPath} from './camera.js';
import {drive, speedOf, sway, wheel, slab} from './vehicle.js';
import {puffs, puff} from './fx.js';

const FPS = 24, DURATION = 4, W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); document.body.append(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(45, W / H, 0.05, 500);

// sky and light: one clear light idea per place
const SKY = makeSky(); scene.background = SKY; scene.fog = new THREE.FogExp2('#c4ddf2', 0.006);
scene.add(new THREE.HemisphereLight('#cfe6ff', '#6a8a3a', 1.25));
const sun = new THREE.DirectionalLight('#ffe8bc', 3); sun.position.set(7, 12, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -10, right: 10, top: 10, bottom: -10});
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun);

// world: near, middle and far layers
const world = group(0, 0, 0, scene);
const ground = add(new THREE.PlaneGeometry(200, 200), mat('#5d8f34', 1), 0, 0, 0, world, false); ground.rotation.x = -Math.PI / 2;
const trunk = mat('#6b4526'), leaf = mat('#3f7d2c', 0.9);
for (let i = 0; i < 24; i++) { const x = (rnd() < 0.5 ? -1 : 1) * (2.6 + rnd() * 9), z = -3 - rnd() * 26, t = group(x, 0, z, world);
  cyl(0.12, 0.18, 1.6, trunk, 0, 0.8, 0, t);
  for (let k = 0; k < 5; k++) add(new THREE.IcosahedronGeometry(0.55 + rnd() * 0.35, 1), leaf, (rnd() - 0.5) * 0.9, 1.9 + rnd() * 0.8, (rnd() - 0.5) * 0.7, t); }

const hero = actor(world);

// wind grass with seed heads; keep it clear around the actor
const free = (x, z) => Math.hypot(x, z) > 0.6 && !(x > 1.5 && x < 3.5);
const near = bladeGeo(5, 0.5, 0.28), mid = bladeGeo(3, 0.5, 0.25);
field(world, 14000, near, {x0: -6, x1: 6, z0: -5, z1: 5}, 0.15, 0.4, 0.03, true, free);
field(world, 6000, mid, {x0: -10, x1: 10, z0: -22, z1: -5}, 0.3, 0.6, 0.065, true, free);
const head = new THREE.SphereGeometry(1, 6, 5); head.scale(0.55, 0.05, 0.55); head.translate(0, 0.96, 0);
topper(world, 260, head, mid, '#e8cf86', 0.35, 0.6, {x0: -6, x1: 6, z0: -10, z1: 2}, 0.026, free);

// a stand-in cart to show the vehicle parts: brakes to a stop, wheels turn, body rocks, dust behind
const ARRIVE = 3, cartZ = drive({arrive: ARRIVE, stopZ: -1.5, v: 5, brake: 2}), cartV = speedOf(cartZ);
const cart = group(2.5, 0, 0, world), body = group(0, 0, 0, cart);
slab((s) => { s.moveTo(-0.9, 0.55); s.lineTo(0.9, 0.55); s.lineTo(0.9, 0.95); s.quadraticCurveTo(0.6, 1.3, 0, 1.3); s.lineTo(-0.9, 1.2); s.closePath(); }, 1, mat('#c8372c', 0.35, 0.2), body);
const wheels = [-0.6, 0.6].flatMap((z) => [-0.55, 0.55].map((x) => { const w = wheel({R: 0.46}); w.g.scale.setScalar(0.7); w.g.position.set(x, 0.33, z); cart.add(w.g); return w; }));
const dust = puffs(scene, '#d8c094', 24);
const cam = cameraPath([[0, [0, 1.2, 6.8], [0, 0.8, 0], 46], [2, [-1.2, 1.7, 6], [0.4, 0.8, -0.5], 46], [4, [0.3, 1.5, 5], [0.3, 0.9, 0], 44]]);

window.frame = (t) => {
  const walk = t < 2.4, q = t * 9;
  hero.root.position.set(lerp(-1.3, 0, span(t, 0, 2.4)), 0, 0);
  const pose = walk
    ? rest({yaw: 0.6, lean: 0.08, hip: [0, 0.45 + Math.abs(Math.cos(q)) * 0.03], fA: [Math.sin(q) * 0.18, 0.02 + Math.max(0, Math.cos(q)) * 0.11], fB: [-Math.sin(q) * 0.18, 0.02 + Math.max(0, -Math.cos(q)) * 0.11], kB: 1, face: FACE.neutral})
    : rest({tilt: -0.05, hB: [-0.42 + Math.sin(t * 14) * 0.08, 1.22], face: face('laugh')});
  hero.draw((c) => drawStick(c, CAST.man, pose));
  WIND.uTime.value = t;
  const cz = cartZ(t); cart.position.z = cz; sway(body, t, cartV, ARRIVE);
  WIND.uPush.value.set(2.5, 0, cz); WIND.uForce.value = clamp(cartV(t) / 5);
  for (const w of wheels) w.spin.rotation.x = cz / 0.32;
  dust.forEach((s, k) => { const born = k * 0.13; puff(s, cartV(born) > 1 ? t - born : -1, [2.5 + (k % 2 ? 0.6 : -0.6), 0.15, cartZ(born) - 0.7], [(k % 2 ? 0.6 : -0.6), 0.35, -0.3]); });
  const c = cam(t); camera.position.copy(c.p); camera.lookAt(c.l); camera.fov = c.f; camera.updateProjectionMatrix();
  // check sheets: window.VIEW = [pos..., look..., fov]; window.ONLY = 'grass' | 'cart' | 'actor' shows one thing alone
  if (window.VIEW) { const q = window.VIEW; camera.position.set(q[0], q[1], q[2]); camera.lookAt(q[3], q[4], q[5]); camera.fov = q[6] ?? 45; camera.updateProjectionMatrix(); }
  for (const o of world.children) o.visible = !window.ONLY || window.ONLY === (o === cart ? 'cart' : o === hero.root ? 'actor' : o.isInstancedMesh ? 'grass' : '');
  if (window.ONLY) for (const s of dust) s.visible = false;
  hero.root.rotation.y = Math.atan2(camera.position.x - hero.root.position.x, camera.position.z);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/jpeg', 0.93);
};
window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.done = true;
