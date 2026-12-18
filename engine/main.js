// Demo scene: the smallest complete film (4 s). Every frame is a function of time only.
// Copy this to start a story. Build assets in engine/assets/ and place them here.
import {THREE, rnd, mat, add, group, cyl, makeSky} from './common.js';
import {CAST, FACE, face, drawStick, rest, lerp, span} from './stick.js';
import {actor} from './actor.js';

const FPS = 24, DURATION = 4, W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setSize(W * SCALE, H * SCALE); document.body.append(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(45, W / H, 0.05, 500);

// one clear light idea per place: sky + one sun. Characters stay brighter than the world (see docs/LOOK.md).
scene.background = makeSky(); scene.fog = new THREE.FogExp2('#c4ddf2', 0.006);
scene.add(new THREE.HemisphereLight('#cfe6ff', '#6a8a3a', 1.25));
const sun = new THREE.DirectionalLight('#ffe8bc', 3); sun.position.set(7, 12, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -10, right: 10, top: 10, bottom: -10});
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun);

// world in near, middle and far layers
const world = group(0, 0, 0, scene);
const ground = add(new THREE.PlaneGeometry(200, 200), mat('#5d8f34', 1), 0, 0, 0, world, false); ground.rotation.x = -Math.PI / 2;
const trunk = mat('#6b4526'), leaf = mat('#3f7d2c', 0.9);
for (let i = 0; i < 24; i++) { const x = (rnd() < 0.5 ? -1 : 1) * (2.6 + rnd() * 9), z = -3 - rnd() * 26, t = group(x, 0, z, world);
  cyl(0.12, 0.18, 1.6, trunk, 0, 0.8, 0, t);
  for (let k = 0; k < 5; k++) add(new THREE.IcosahedronGeometry(0.55 + rnd() * 0.35, 1), leaf, (rnd() - 0.5) * 0.9, 1.9 + rnd() * 0.8, (rnd() - 0.5) * 0.7, t); }

const hero = actor(world);
window.frame = (t) => {
  const walk = t < 2.4, q = t * 9;
  hero.root.position.set(lerp(-1.3, 0, span(t, 0, 2.4)), 0, 0);
  const pose = walk
    ? rest({yaw: 0.6, lean: 0.08, hip: [0, 0.45 + Math.abs(Math.cos(q)) * 0.03], fA: [Math.sin(q) * 0.18, 0.02 + Math.max(0, Math.cos(q)) * 0.11], fB: [-Math.sin(q) * 0.18, 0.02 + Math.max(0, -Math.cos(q)) * 0.11], kB: 1, face: FACE.neutral})
    : rest({tilt: -0.05, hB: [-0.42 + Math.sin(t * 14) * 0.08, 1.22], face: face('laugh')});
  hero.draw((c) => drawStick(c, CAST.man, pose));
  camera.position.set(0, 1.5, lerp(6.2, 4.6, span(t, 0, DURATION))); camera.lookAt(0, 0.9, 0);
  hero.root.rotation.y = Math.atan2(camera.position.x - hero.root.position.x, camera.position.z);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/jpeg', 0.93);
};
window.TOTAL = Math.round(DURATION * FPS); window.FPS = FPS; window.done = true;
