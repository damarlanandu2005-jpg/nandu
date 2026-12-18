// "Sand under the river" short (Telugu, about 72 s). Voice not given yet: every time below is PROVISIONAL (see PLAN.md). Narrator only: mouths stay closed.
// To retime when the voice arrives: change SHOTS[].t, CAPS, weather.json, and the numbers marked T: in frame(). Nothing else depends on time.
import {THREE, mat, group, add, sprite, dotT, canvasTex, rr} from '../../engine/common.js';
import {FACE, drawStick, rest, lerp, clamp} from '../../engine/stick.js';
import {actor} from '../../engine/actor.js';
import {paintTex, paintAll} from '../../engine/look.js';
import {makeGrade} from '../../engine/grade.js';
import {makeWorld} from '../../engine/world.js';
import {makeCamera} from '../../engine/camera.js';
import {place, checkPlacement} from '../../engine/place.js';
import sandRiver from '../../engine/assets/nature/sandRiver.js';
import dryScrub from '../../engine/assets/nature/dryScrub.js';
import tree from '../../engine/assets/nature/tree.js';
import palm from '../../engine/assets/nature/palm.js';
import hut from '../../engine/assets/buildings/hut.js';
import vessels from '../../engine/assets/props/vessels.js';
import bullockCart from '../../engine/assets/vehicles/bullockCart.js';
import villageProps from '../../engine/assets/props/villageProps.js';
import crows from '../../engine/assets/nature/crows.js';
import sandDam from '../../engine/assets/buildings/sandDam.js';
import timeline from './weather.json';
import fontUrl from '../../engine/node_modules/@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-800-normal.woff2';
const W = 1080, H = 1920, TOTAL_S = 72, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, rn = (i, k) => rr(i, k);
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W * SCALE, H * SCALE);
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, W / H, 0.05, 700); camera.layers.enableAll();
const FOCUS = new THREE.Vector3(1, 0, -6);
const world = makeWorld({renderer, scene, camera, timeline, focus: FOCUS, shadow: 34}), grade = makeGrade(renderer, Math.round(W * SCALE), Math.round(H * SCALE));
const BT = 1.5, BED = 0.1, DX = 1.2, DZ = -6;                                              // bank top height; the dig site
/* ---------- ground, river (runs along z), banks, far hills ---------- */
const earth = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({map: paintTex('earth', {repeat: [140, 140]}), roughness: 1})); earth.rotation.x = -Math.PI / 2; earth.position.y = -0.01; earth.receiveShadow = true; scene.add(earth);
const river = place(scene, sandRiver({length: 220, width: 14, bank: 1.4}), {x: 0, z: -30, face: Math.PI / 2, name: 'river', ground: true});
[[-120, -150, 30, 14, 5], [90, -160, 36, 16, 6], [-30, -170, 40, 12, 7], [200, -120, 30, 14, 8]].forEach(([x, z, r, h, s], i) => { const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10, 0, 6.283, 0, 1.2), new THREE.MeshStandardMaterial({map: paintTex('earth', {repeat: [4, 2], seed: s}), roughness: 1})); hill.scale.set(2.4, h / r, 1.2); hill.position.set(x, -1, z); hill.receiveShadow = true; scene.add(hill); });
/* ---------- bank life: trees, palms, huts, scrub, dead trees, straw tufts ---------- */
const taken = [], bank = (o, x, z, extra = {}) => { place(scene, o, {x, z, y: BT, ...extra}); if (!/^bush/.test(extra.name ?? '')) { const b = new THREE.Box3().setFromObject(o); taken.push([x, z, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2]); } return o; };
const free = (x, z, r = 0.6) => !taken.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r);
[[-13.5, -1.5, 5.5, 1], [-15.5, -14, 6.5, 2], [-12.5, -27, 5, 3], [-17, 7, 6, 4], [13.5, -9, 5.8, 5], [16.5, -21, 6.5, 6], [14.5, 5, 5, 7], [-14, -43, 6, 9], [15, -38, 6.5, 10]].forEach(([x, z, h, s], i) => bank(tree({height: h, seed: s}), x, z, {name: 'neem' + i}));
bank(tree({kind: 'banyan', height: 9, seed: 3}), -22, -36, {name: 'banyan'});
[[-22.5, -3, 8, 1], [-22, -21, 7, 2], [19, -13, 8, 3], [21.5, 2, 7, 4], [20, -29, 9, 5], [-24, 6, 8, 6]].forEach(([x, z, h, s], i) => bank(palm({height: h, seed: s, lean: i % 2 ? -0.35 : 0.4}), x, z, {name: 'palm' + i}));
[[-16, -8.5, Math.PI / 2, 1, 'hutL1'], [-16.5, -20, Math.PI / 2, 2, 'hutL2'], [15.5, -14.5, -Math.PI / 2, 3, 'hutR1'], [16, -27, -Math.PI / 2, 4, 'hutR2'], [-20, 2, Math.PI / 2, 5, 'hutL3']].forEach(([x, z, f, s, n]) => bank(hut({seed: s}), x, z, {face: f, name: n}));
bank(dryScrub({kind: 'dead', size: 2.2, seed: 2}), 11.2, -20, {name: 'dead1'}); bank(dryScrub({kind: 'dead', size: 2.6, seed: 4}), -10.8, -33, {name: 'dead2'}); bank(dryScrub({kind: 'dead', size: 2, seed: 6}), 12, 1, {name: 'dead3'});
for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1, x = sd * (11 + rn(i, 1) * 5), z = 12 - rn(i, 2) * 52; if (!free(x, z)) continue; bank(dryScrub({kind: 'thorn', size: 0.9 + rn(i, 3) * 0.9, seed: i + 1}), x, z, {name: 'bush' + i}); }
for (let i = 0; i < 12; i++) { const sd = i % 2 ? 1 : -1, x = sd * (7.5 + rn(i + 40, 1) * 2.2), z = 6 - rn(i + 40, 2) * 40; if (Math.abs(z + 4) < 6) continue; place(scene, dryScrub({kind: 'thorn', size: 0.7 + rn(i, 7) * 0.5, seed: i + 50}), {x, z, y: (() => { const u = clamp((x * sd - 7) / 3.2); return 0.1 + 1.4 * u * u * (3 - 2 * u); })(), name: 'slopeBush' + i, overlapOK: []}); }
for (let i = 0; i < 30; i++) { const x = (rn(i, 61) - 0.5) * 12, z = 16 - rn(i, 62) * 46; if (Math.abs(x - DX) < 4.2 && Math.abs(z - DZ) < 4.5) continue; place(scene, dryScrub({kind: 'tuft', size: 0.8 + rn(i, 63) * 0.6, seed: i + 9}), {x, z, y: BED + 0.02, name: 'tuft' + i, overlapOK: ['river']}); }
for (let i = 0; i < 16; i++) { const x = (rn(i, 71) - 0.5) * 11, z = 14 - rn(i, 72) * 60; if (Math.abs(x - DX) < 4.2 && Math.abs(z - DZ) < 4.5) continue; const rock = new THREE.Mesh(new THREE.SphereGeometry(0.22 + rn(i, 73) * 0.3, 8, 6), new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.9})); rock.material.userData.pal = 'granite'; rock.material.userData.rep = [1, 1]; rock.scale.set(1.3, 0.55, 1); rock.rotation.y = i; rock.castShadow = rock.receiveShadow = true; place(scene, rock, {x, z, y: BED + 0.02, name: 'rock' + i, overlapOK: ['river']}); }
for (let i = 0; i < 10; i++) { const x = (rn(i, 81) - 0.5) * 9, z = 12 - rn(i, 82) * 60; if (Math.abs(x - DX) < 4.2 && Math.abs(z - DZ) < 4.5) continue; const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, 6.283, 0, 1.57), new THREE.MeshStandardMaterial({map: paintTex('sand', {repeat: [1, 1]}), roughness: 1})); mound.scale.set(1.8 + rn(i, 83) * 2.2, 0.16 + rn(i, 84) * 0.14, 1.4 + rn(i, 85)); mound.rotation.y = rn(i, 86) * 3; mound.receiveShadow = mound.castShadow = true; place(scene, mound, {x, z, y: BED - 0.03, name: 'mound' + i, overlapOK: ['river']}); }
for (let i = 0; i < 6; i++) { const x = (rn(i, 91) - 0.5) * 10, z = 10 - rn(i, 92) * 55; if (Math.abs(x - DX) < 4.2 && Math.abs(z - DZ) < 4.5) continue; const lg = dryScrub({kind: 'dead', size: 0.7, seed: i + 30}); lg.rotation.z = 1.45; lg.rotation.y = i * 1.3; place(scene, lg, {x, z, y: BED + 0.1, name: 'log' + i, overlapOK: ['river']}); }
/* ---------- village life on the banks: well, haystacks, cots, mud walls, parked cart, a cart on the road, crows ---------- */
bank(villageProps({kind: 'well'}), -12.2, -12.5, {name: 'well1'}); bank(villageProps({kind: 'haystack'}), -17.5, -4.5, {name: 'hay1'}); bank(villageProps({kind: 'haystack', seed: 2}), 17.8, -19.5, {name: 'hay2'});
bank(villageProps({kind: 'cot'}), -14.2, -9.8, {face: 0.3, name: 'cot1'}); bank(villageProps({kind: 'cot'}), 13.4, -15.6, {face: -0.2, name: 'cot2'});
bank(villageProps({kind: 'wall', length: 7}), -19, -13.5, {face: Math.PI / 2, name: 'wall1'}); bank(villageProps({kind: 'wall', length: 6}), 18.5, -22, {face: Math.PI / 2, name: 'wall2'});
const cartP = bullockCart({load: 'pots'}); bank(cartP, 13.6, 2.8, {face: 2.4, name: 'cartParked'});
const cartR = bullockCart({load: 'hay'}); cartR.userData.walk = 1; place(scene, cartR, {x: -11.3, z: 14, y: BT, name: 'cartRoad', overlapOK: ['river'], face: Math.PI / 2}); const cartS = bullockCart({load: 'sand'}); cartS.userData.walk = 1; place(scene, cartS, {x: 11.6, z: -40, y: BT, name: 'cartRoad2', overlapOK: ['river'], face: -Math.PI / 2});
const flock = crows({n: 9, radius: 7, height: 9, seed: 3}); flock.position.set(-4, 0, -22); scene.add(flock); const flock2 = crows({n: 6, radius: 5, height: 7, seed: 8}); flock2.position.set(8, 0, 2); scene.add(flock2);
/* ---------- the dig: hole, sand heap, water, hidden dam line, flood ---------- */
const holeM = new THREE.MeshStandardMaterial({color: '#3a2a1c', roughness: 1}), hole = new THREE.Mesh(new THREE.CircleGeometry(1, 28), holeM); hole.rotation.x = -Math.PI / 2; hole.position.set(DX, 0.2, DZ); scene.add(hole);
const holeW = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshStandardMaterial({color: '#4aa4e0', roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.85})); holeW.rotation.x = -Math.PI / 2; holeW.position.set(DX, 0.21, DZ); holeW.userData.noWet = true; scene.add(holeW);
const sandM = new THREE.MeshStandardMaterial({map: paintTex('sand', {repeat: [1, 1]}), roughness: 1}), heap = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, 6.283, 0, 1.57), sandM); heap.castShadow = true; heap.receiveShadow = true; heap.position.set(DX + 1.35, 0.12, DZ - 0.5); scene.add(heap);
const goldLine = new THREE.Mesh(new THREE.PlaneGeometry(14.6, 0.45), new THREE.MeshBasicMaterial({color: '#ffcf60', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false})); goldLine.rotation.x = -Math.PI / 2; goldLine.position.set(0, 0.24, -14.5); scene.add(goldLine);
const streak = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#a07c54'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = rr(i, 1) * w, y = rr(i, 2) * h, l = 60 + rr(i, 5) * 180, g = c.createLinearGradient(x, y, x, y + l); const col = rr(i, 3) > 0.5 ? '210,180,140' : '90,62,38'; g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},.32)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x, y, 4 + rr(i, 4) * 10, l); } });
streak.wrapS = streak.wrapT = THREE.RepeatWrapping; streak.repeat.set(2, 10); streak.anisotropy = 4;
const flood = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 150), new THREE.MeshStandardMaterial({color: '#f2dcb8', emissive: '#6a4a2a', emissiveIntensity: 0.5, map: streak, roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.8, depthWrite: false})); flood.rotation.x = -Math.PI / 2; flood.position.set(0, 0.3, -50); flood.userData.noWet = true; flood.visible = false; scene.add(flood);
const dust = Array.from({length: 14}, () => { const s = sprite(dotT, '#e4d2a6', scene, {opacity: 0}); s.scale.setScalar(0.22); return s; });
/* ---------- cut-aways (floating in the sky, far from the village) ---------- */
const CY = 40, CXH = 200, CXD = 230, hole2 = sandDam({mode: 'hole'}), dam2 = sandDam({mode: 'dam'}); hole2.position.set(CXH, CY, 0); dam2.position.set(CXD, CY, 0); scene.add(hole2, dam2);
const back = new THREE.Mesh(new THREE.PlaneGeometry(120, 40), new THREE.MeshBasicMaterial({map: canvasTex(8, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fc9e6'); g.addColorStop(1, '#e6f0ee'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), fog: false, toneMapped: false})); back.position.set(215, CY - 4, -8); scene.add(back);
paintAll(scene); world.register(scene);
/* ---------- people ---------- */
const FARM = {hair: '#1c1418', top: 'shirt', c1: '#d9c7a0', c2: '#d9c7a0', check: '#a07a3c', hat: 'brim', hatC: '#d8b25a', band: '#8a5a2a'}, ON1 = {hair: '#241a18', top: 'kurta', c1: '#e8e0c8', c2: '#c9452f', tilak: true},
  ON2 = {hat: 'bun', hair: '#2a1c18', top: 'saree', c1: '#2f5fa0', c2: '#f0b030', blouse: '#c4452f', bindi: true}, WM1 = {hat: 'bun', hair: '#2a1c18', top: 'saree', c1: '#7a2a8a', c2: '#f4c542', blouse: '#2f7a4a', bindi: true},
  WM2 = {hat: 'bun', hair: '#2a1c18', top: 'saree', c1: '#c8362c', c2: '#ffcb30', blouse: '#2f7f86', bindi: true}, KID = {hair: '#1c1418', top: 'shirt', c1: '#d9542b', c2: '#ffffff'}, KID2 = {hair: '#241a18', top: 'shirt', c1: '#3a8a5a', c2: '#ffffff'},
  MASON = {hair: '#cfcfd4', top: 'kurta', c1: '#fffaf0', c2: '#e5b13a', tilak: true, stache: '#cfcfd4'}, ENG = {hair: '#1c1418', top: 'shirt', c1: '#f2f2f2', c2: '#ffffff', hat: 'cap', capC: '#f2c230', brimC: '#c89a1e', specs: true},
  WRK = {hair: '#1c1418', top: 'shirt', c1: '#b8542f', c2: '#ffffff'}, WRK2 = {hair: '#241a18', top: 'shirt', c1: '#4a6fa0', c2: '#ffffff'};
const A = (n = 300) => actor(scene, n), farmer = A(), on1 = A(), on2 = A(), wm = [A(), A(), A()], wmSp = [WM1, WM2, ON2], kid = [A(), A()], mason = A(), eng = A(), wk = [A(), A()], goats = [A(), A(), A()], walkerW = A(), walkerM = A();
const ALL = [farmer, on1, on2, ...wm, ...kid, mason, eng, ...wk, walkerW, walkerM]; const potBank = vessels({kind: 'pot', size: 1}), potsAt = [0, 1, 2].map(() => vessels({kind: 'pot', size: 1})), basket = vessels({kind: 'basket', size: 1.2, fill: 0.7}), basket2 = vessels({kind: 'basket', size: 1.2, fill: 0}); scene.add(potBank, basket, basket2, ...potsAt); paintAll(scene); world.register(scene);
const walkQ = (q, yaw, extra = {}) => rest({yaw, lean: yaw ? 0.08 : 0, hip: [0, 0.45 + Math.abs(Math.cos(q)) * 0.03], fA: [0.11 + Math.sin(q) * 0.18 * (yaw ? 1 : 0), 0.02 + Math.max(0, Math.cos(q)) * 0.11], fB: [-0.11 - Math.sin(q) * 0.18 * (yaw ? 1 : 0), 0.02 + Math.max(0, -Math.cos(q)) * 0.11], kB: yaw ? 1 : -1, hA: [0.27 + Math.sin(q) * 0.03, 0.46], hB: [-0.27 - Math.sin(q) * 0.03, 0.46], face: FACE.calm, ...extra});
const face2cam = (a, x, z) => { a.root.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z); };
const stand = (a, sp, x, y, z, pose, s = 1) => { a.root.visible = true; a.root.scale.setScalar(s); a.root.position.set(x, y, z); face2cam(a, x, z); a.draw((c) => drawStick(c, sp, pose)); };
const spade = (ang, len = 1.2, flip = 1) => (c, h) => { const top = [h.B[0] - Math.sin(ang) * 0.1 * flip, h.B[1] + Math.cos(ang) * 0.1], tip = [top[0] + Math.sin(ang) * len * flip, top[1] - Math.cos(ang) * len]; c.save(); c.beginPath(); c.rect(-3, 0, 6, 4); c.clip();
  c.lineCap = 'round'; c.strokeStyle = '#17101a'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(...top); c.lineTo(...tip); c.stroke(); c.strokeStyle = '#9a6a3c'; c.lineWidth = 0.032; c.beginPath(); c.moveTo(...top); c.lineTo(...tip); c.stroke();
  c.save(); c.translate(...tip); c.rotate(Math.atan2(tip[0] - top[0], -(tip[1] - top[1])) * -1 + Math.PI); c.fillStyle = '#b9bec6'; c.strokeStyle = '#17101a'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(-0.11, 0); c.lineTo(0.11, 0); c.lineTo(0.09, 0.3); c.quadraticCurveTo(0, 0.42, -0.09, 0.3); c.closePath(); c.fill(); c.stroke(); c.restore(); c.restore(); };
const headPot = (c, h, hd) => { c.save(); c.translate(hd[0], hd[1] + 0.34); c.fillStyle = '#c4452f'; c.strokeStyle = '#17101a'; c.lineWidth = 0.025; c.beginPath(); c.ellipse(0, 0.12, 0.17, 0.15, 0, 0, 6.3); c.fill(); c.stroke(); c.fillRect(-0.07, 0.24, 0.14, 0.06); c.strokeRect(-0.07, 0.24, 0.14, 0.06); c.restore(); };
const plan = (c, h) => { const x = h.A[0], y = h.A[1]; c.save(); c.translate(x, y + 0.1); c.rotate(-0.15); c.fillStyle = '#e8f1fb'; c.strokeStyle = '#17101a'; c.lineWidth = 0.02; c.fillRect(-0.2, -0.14, 0.4, 0.3); c.strokeRect(-0.2, -0.14, 0.4, 0.3); c.strokeStyle = '#3a78c8'; c.lineWidth = 0.012; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-0.15, -0.08 + i * 0.065); c.lineTo(0.15 - (i % 2) * 0.08, -0.08 + i * 0.065); c.stroke(); } c.restore(); };
const stoneIn = (c, h) => { c.save(); c.translate(h.A[0] - 0.02, h.A[1] + 0.12); c.fillStyle = '#a7a39b'; c.strokeStyle = '#17101a'; c.lineWidth = 0.025; c.beginPath(); c.roundRect(-0.15, -0.09, 0.3, 0.18, 0.03); c.fill(); c.stroke(); c.restore(); };
const goat = (a, x, y, z, q, dir) => { a.root.visible = true; a.root.position.set(x, y, z); face2cam(a, x, z); a.draw((c) => { c.scale(dir, 1); const L = (x0, ph) => { c.strokeStyle = '#17101a'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(x0, 0.3); c.lineTo(x0 + Math.sin(q + ph) * 0.07, 0.02 + Math.max(0, Math.cos(q + ph)) * 0.04); c.stroke(); }; L(-0.24, 0); L(-0.14, 3); L(0.16, 1.5); L(0.26, 4.5);
  c.fillStyle = '#efe6d2'; c.strokeStyle = '#17101a'; c.lineWidth = 0.03; c.beginPath(); c.ellipse(0, 0.42, 0.36, 0.19, 0, 0, 6.3); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0.4, 0.6, 0.12, 0.09, -0.4, 0, 6.3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0.36, 0.67); c.lineTo(0.32, 0.8); c.moveTo(0.43, 0.67); c.lineTo(0.43, 0.8); c.stroke(); c.beginPath(); c.moveTo(-0.35, 0.5); c.lineTo(-0.44, 0.56); c.stroke(); c.fillStyle = '#17101a'; c.beginPath(); c.arc(0.44, 0.62, 0.014, 0, 6.3); c.fill(); }); };
/* ---------- camera (T: times are provisional) ---------- */
const CAMD = [200, CY - 4.4], DD = [230, CY - 4.4];
const SHOTS = [
  {t: 0,    pos: [-3, 5.8, 21],       look: [0.5, 1.0, -8],     fov: 64, to: {pos: [-1.6, 2.7, 9.5], look: [0.4, 0.9, -5], fov: 56}, move: 4.3},                                                             // 1 wide dry river
  {t: 4.5,  fly: 0.8, pos: [3.4, 1.2, -0.4], look: [0.8, 0.8, DZ], fov: 46, to: {pos: [2.7, 1.2, -1.6]}, move: 3.5},                                                                  // 2 farmer digs
  {t: 8.6,  fly: 0.8, pos: [-3.2, 2.5, -0.6], look: [-10.9, 2.5, -5.4], fov: 50, to: {pos: [-4.4, 2.5, -1.4]}, move: 3.4},                                                           // 3 onlookers doubt
  {t: 12.6, join: 'fade', pos: [CAMD[0], CAMD[1], 13.5], look: [CAMD[0], CAMD[1], 0], fov: 58, to: {pos: [CAMD[0], CAMD[1] + 0.4, 12.2]}, move: 4.6},                                   // 4 cut-away: four feet
  {t: 17.6, fly: 0.7, pos: [CAMD[0] + 0.3, CY - 3.1, 7.2], look: [CAMD[0], CY - 3.4, 0], fov: 42, to: {pos: [CAMD[0] + 0.2, CY - 3.1, 6.2], fov: 38}, move: 3.4},                    // 5 water wells up
  {t: 21.6, join: 'fade', pos: [9, 7, 22], look: [0, 0.5, -14], fov: 66, to: {pos: [-1, 9.5, 26], look: [0, 0.5, -16]}, move: 4.2},                                                      // 6 whole river, hidden dam line
  {t: 26.1, join: 'fade', pos: [5, 2.4, 12], look: [0, 1.2, -9], fov: 60, to: {pos: [3.4, 1.9, 8.5]}, move: 4},                                                                      // 7 rain, river runs
  {t: 30.7, join: 'fade', pos: [DD[0], DD[1], 14.5], look: [DD[0], DD[1], 0], fov: 60, to: {pos: [DD[0] - 0.5, DD[1] + 0.2, 13.2]}, move: 5.5},                                       // 8 dig to rock, build wall
  {t: 36.6, fly: 0.6, pos: [DD[0] - 0.8, CY - 3.2, 11.5], look: [DD[0] - 0.8, CY - 3.5, 0], fov: 56, to: {pos: [DD[0] - 1.2, CY - 3.1, 10.2]}, move: 4},                            // 9 sand poured back
  {t: 41.1, fly: 0.6, pos: [DD[0] - 0.7, CY - 3.6, 10.2], look: [DD[0] - 0.7, CY - 4.1, 0], fov: 56, to: {pos: [DD[0] - 0.4, CY - 3.9, 9.4]}, move: 5.5},                            // 10 rain sinks, stops at the wall
  {t: 47.1, join: 'fade', pos: [0, 1.5, 13], look: [0, 0.6, -12], fov: 62, to: {pos: [0, 1.7, 10]}, move: 4},                                                                        // 11 it looks like a dry river again
  {t: 51.6, join: 'fade', pos: [DD[0], CY - 2.8, 13], look: [DD[0], CY - 3.2, 0], fov: 58, to: {pos: [DD[0] + 0.3, CY - 3.4, 11.4]}, move: 9},                                       // 12 water hides, sun bounces, sand filters
  {t: 61.3, join: 'fade', pos: [1.9, 1.5, -1.2], look: [DX + 0.1, 1.25, DZ], fov: 44, to: {pos: [1.5, 1.5, -2.2]}, move: 4},                                                               // 13 modern engineers
  {t: 66.6, fly: 1.2, pos: [-4, 3.2, 13], look: [0, 0.8, -9], fov: 64, to: {pos: [-3, 7.5, 25], look: [0, 0.5, -14], fov: 66}, move: 5},                                              // 14 final wide
];
const cam = makeCamera(camera, SHOTS, {total: TOTAL_S});
/* ---------- captions: one word at a time (T: ranges per stretch of the voice; provisional) ---------- */
const CAPS = [[0, 4.3, 'ఎడారిలా ఎండిపోయిన వాగులో... చుక్క నీరు కూడా కనిపించని ఇసుక తిన్నెల మధ్య,'], [4.5, 8.4, 'ఒక రైతు తట్టా పార పట్టుకుని ఇసుకను తవ్వుతున్నాడు.'], [8.6, 12.4, 'పైకి ఎండ మండిపోతుంటే, అక్కడ నీళ్లు ఎక్కడి నుంచి వస్తాయని చూసేవాళ్లకు అనిపించవచ్చు.'],
  [12.6, 17.4, 'కానీ కేవలం నాలుగు అడుగుల ఇసుక తీయగానే...'], [17.6, 21.4, 'కింద స్వచ్ఛమైన, చల్లని నీరు ఊటలా పైకి రావడం మొదలైంది.'], [21.6, 26, 'రాయలసీమ, అనంతపురం లాంటి కరువు ప్రాంతాల్లో పూర్వీకులు వాడిన \'భూగర్భ ఇసుక ఆనకట్టల\' రహస్యం ఇది.'],
  [26.1, 30.5, 'వర్షం పడినప్పుడు వాగుల్లో ప్రవహించే నీరు ఆవిరైపోకుండా ఉండాలంటే, దాన్ని ఎండ తగలకుండా దాచాలి.'], [30.7, 36.5, 'అందుకే అప్పటి వాళ్లు వాగు అడుగున ఉండే బండరాయి వరకు తవ్వి, అడ్డంగా మట్టి లేదా రాతి గోడ కట్టి,'], [36.6, 41, 'దాని నిండా మళ్లీ ఇసుకను నింపేవాళ్లు.'],
  [41.1, 46.9, 'వర్షపు నీరు ఆ ఇసుక రేణువుల మధ్యలోకి ఇంకిపోయి, కింద ఉన్న రాతి గోడ వల్ల ముందుకు వెళ్లలేక అక్కడే నిలిచిపోతుంది.'], [47.1, 51.4, 'పైకి చూస్తే అది ఒక మామూలు ఎండిపోయిన ఇసుక వాగులాగే కనిపిస్తుంది.'], [51.6, 55.4, 'కానీ ఆ ఇసుక పొర కింద వేల లీటర్ల నీరు సూర్యరశ్మి తగలకుండా భద్రంగా దాగి ఉంటుంది.'],
  [55.6, 61.1, 'ఇసుక వడపోత వల్ల ఆ నీరు ఎంతో స్వచ్ఛంగా ఉండటమే కాకుండా, ఎండ వేడికి ఆవిరైపోయే ప్రమాదం కూడా చాలా తక్కువ.'], [61.3, 66.4, 'నేడు ఆధునిక ఇంజనీరింగ్‌లో \'సబ్-సర్ఫేస్ శాండ్ డ్యామ్స్\' అని పిలుస్తున్న ఈ పద్ధతిని, మన వాళ్లు ఏ యంత్రాలూ లేని కాలంలోనే రూపొందించారు.'],
  [66.6, 71.9, 'కంటికి కనిపించే చెరువులే కాదు... కంటికి కనిపించని ఇసుక కింద కూడా జలాశయాలను నిర్మించిన ఇంజనీరింగ్ తెలివి అది.']];
const WORDS = []; CAPS.forEach(([t0, t1, text]) => { const w = text.split(' '), wt = w.map((x) => x.length + 2), tot = wt.reduce((p, q) => p + q, 0); let a = t0; w.forEach((x, i) => { const b = a + (t1 - t0) * wt[i] / tot; WORDS.push([a, i === w.length - 1 ? b + 0.12 : b, x]); a = b; }); });
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; const cx = out.getContext('2d'); let fontOK = false;
function caption(t) { const c = WORDS.find((q) => t >= q[0] && t < q[1]); if (!c) return; const u = ease((t - c[0]) / 0.1); cx.save(); cx.translate(W / 2, H * 0.85); cx.scale(0.8 + 0.2 * u, 0.8 + 0.2 * u); cx.globalAlpha = Math.min(1, u * 1.5); cx.font = '800 118px NT'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  const mw = cx.measureText(c[2]).width; if (mw > 940) { const k = 940 / mw; cx.scale(k, k); } cx.lineWidth = 22; cx.strokeStyle = '#120a06'; cx.strokeText(c[2], 0, 0); cx.fillStyle = '#fffdf4'; cx.fillText(c[2], 0, 0); cx.restore(); }
function pop(t, a, b, fn) { if (t < a || t > b) return; const u = ease((t - a) / 0.25), d = ease((b - t) / 0.2); cx.save(); cx.globalAlpha = Math.min(u, d); fn(0.8 + 0.2 * u + Math.sin((t - a) * 9) * 0.02 * (1 - u)); cx.restore(); }
function gfx(t) { pop(t, 13.4, 17.3, (k) => { cx.translate(W / 2, 330); cx.scale(k, k); cx.font = '800 150px NT'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.lineWidth = 22; cx.strokeStyle = '#2a1204'; cx.strokeText('4 అడుగులు', 0, 0); cx.fillStyle = '#ffd23c'; cx.fillText('4 అడుగులు', 0, 0); }); }
/* ---------- one frame ---------- */
const lane = (a, sp, x0, z0, x1, z1, t0, t1, y, ph, yawSign, s = 1, extra = {}, endPose) => { const u = clamp((t - t0) / (t1 - t0)); if (t < t0 || (u >= 1 && !endPose)) { a.root.visible = false; return; } stand(a, sp, lerp(x0, x1, u), y, lerp(z0, z1, u), u < 1 ? walkQ(t * 4.6 + ph, yawSign, extra) : endPose, s); };
let t = 0;
window.frame = (tt) => {
  t = tt; cam.set(t); ALL.forEach((a) => (a.root.visible = false)); goats.forEach((a) => (a.root.visible = false));
  const sh = t < 21.6 || (t >= 26.1 && t < 30.7) || (t >= 47.1 && t < 51.6) || t >= 61.3 || (t >= 21.6 && t < 26.1);   // (cut-away shots are the others)
  // hole, heap, water in the hole
  const dig = ease((t - 3.4) / 8), r = 0.15 + 0.62 * dig; hole.scale.setScalar(r); hole.visible = t > 3; heap.scale.set(0.12 + 0.6 * dig, 0.05 + 0.34 * dig, 0.12 + 0.55 * dig); heap.visible = t > 3.4;
  const wl = ease((t - 17.6) / 3.5); holeW.visible = wl > 0.01; holeW.scale.setScalar(r * 0.92 * (0.35 + 0.65 * wl)); holeW.material.opacity = 0.85 * wl;
  goldLine.material.opacity = 0.65 * ease((t - 22.2) / 0.6) * (1 - ease((t - 25.8) / 0.4)) * (0.7 + 0.3 * Math.sin(t * 4)); flood.visible = t > 26.2 && t < 31;
  const fo = ease((t - 26.6) / 1.0) * (1 - ease((t - 30.3) / 0.5)); flood.material.opacity = 0.85 * fo; flood.position.y = 0.24 + 0.1 * fo; streak.offset.y = -t * 0.4; flood.visible = fo > 0.01;
  FOCUS.set(1, 0, DZ); world.sun.target.position.copy(FOCUS);
  // sand thrown from the hole to the heap while digging
  const ph = (t - 3.4) * 4.2; dust.forEach((s, i) => { const on = t > 3.6 && t < 12.6, k = ((ph + i * 0.7) / (Math.PI * 2)) % 1, u = clamp(k * 1.6); s.visible = on && u < 1; if (!s.visible) return; s.position.set(DX + 0.1 + 1.1 * u, 0.2 + Math.sin(u * Math.PI) * 0.8, DZ - 0.25 * u); s.material.opacity = 0.9 * (1 - u * 0.5); });
  // cut-aways: states are functions of time only
  hole2.userData.set({dig: ease((t - 12.8) / 3.8), marks: clamp((t - 13.4) / 0.9, 0, 4), water: ease((t - 17.8) / 3.4), seep: ease((t - 17.8) / 1.5)}, t);
  dam2.userData.set({wall: ease((t - 31) / 4.4), fill: ease((t - 36.8) / 3.6), rain: ease((t - 41.2) / 0.8) * (1 - ease((t - 51) / 0.8)) + ease((t - 51.8) / 0.5) * (1 - ease((t - 52.5) / 0.5)) * 0.0, water: ease((t - 41.6) / 5.2) * 0.95, sun: ease((t - 51.8) / 1.0), filter: ease((t - 55.2) / 1.2)}, t);
  // ---------- the farmer, the onlookers and the village ----------
  const potsLoc = [[DX + 1.2, DZ + 1.6], [DX - 1.4, DZ + 2.1], [DX + 2.8, DZ + 0.9]]; potsAt.forEach((p, i) => { p.visible = t > 17.5 && t < 26.1 || t >= 61 ? true : false; p.position.set(potsLoc[i][0], 0, potsLoc[i][1]); }); potBank.visible = false;
  basket.position.set(DX - 1.7, 0, DZ + 0.3); basket.visible = t > 1.5 && t < 21.6 || t > 61; basket.rotation.y = 0.6; basket2.visible = false;
  const q = ph, s = 0.5 + 0.5 * Math.sin(q), tool = t < 3.4 ? spade(0.45, 1.2) : t < 13 ? spade(0.55 + 0.5 * (1 - s), 1.2) : spade(0.2, 1.2);
  if (t < 3.4) lane(farmer, FARM, -5, -3.5, DX - 0.8, DZ, 0, 3.4, 0.012, 0, 1, 1, {under: tool, hA: [0.27, 0.5], hB: [0.1, 0.68]});
  else if (t < 13) stand(farmer, FARM, DX - 0.85, 0.012, DZ, rest({hip: [0, 0.45], lean: 0.1 + 0.16 * (1 - s), tilt: 0.04, hA: [0.38, 0.38 + 0.18 * s], hB: [0.2, 0.66 + 0.1 * s], fA: [0.16, 0.02], fB: [-0.12, 0.02], face: FACE.calm, under: tool}));
  else if (t < 17.6) stand(farmer, FARM, DX - 0.85, 0.012, DZ, rest({hip: [0, 0.45], lean: 0.05, hA: [0.38, 0.4], hB: [0.2, 0.7], face: FACE.calm, under: spade(0.2, 1.2)}));
  else if (t < 26.1) { const cheer = Math.sin(t * 6); stand(farmer, FARM, DX - 0.85, 0.012, DZ, rest({hip: [0, 0.45 + 0.02 * Math.abs(cheer)], lean: -0.04, hA: [0.34, 0.95 + 0.08 * cheer], hB: [-0.3, 0.92 - 0.08 * cheer], face: FACE.laugh})); }
  else if (t < 30.7) stand(farmer, FARM, DX - 0.85, 0.012, DZ, rest({hip: [0, 0.45], lean: 0.03, hA: [0.2, 0.95], hB: [-0.27, 0.46], face: FACE.calm}));
  else if (t >= 47.1 && t < 51.6) stand(farmer, FARM, DX - 0.85, 0.012, DZ, rest({hip: [0, 0.45], tilt: 0.04 * Math.sin(t * 2), hA: [0.3, 0.5], hB: [-0.27, 0.46], face: FACE.calm}));
  else if (t >= 61.3) { const wave = t > 68 ? Math.sin(t * 7) : 0; stand(farmer, FARM, DX + 3.3, 0.012, DZ + 0.4, rest({hip: [0, 0.45], tilt: 0.04 * Math.sin(t * 2), hA: [0.3, t > 68 ? 0.95 + 0.1 * wave : 0.5], hB: [-0.27, 0.46], face: t > 68 ? FACE.laugh : FACE.calm})); }
  // onlookers on the left bank (arms crossed, shaking heads), the woman shrugs
  if (t < 21.6 || t >= 61) { const sk = Math.sin(t * 3.2); stand(on1, ON1, -10.7, BT, -5.7, rest({hip: [0, 0.45], tilt: 0.1 * sk, hA: [0.06, 0.44], hB: [-0.06, 0.46], face: FACE.flat})); const sr = Math.max(0, Math.sin(t * 2.2)); stand(on2, ON2, -11.9, BT, -4.7, rest({hip: [0, 0.45], tilt: -0.05 * sr, hA: [0.34, 0.5 + 0.25 * sr], hB: [-0.34, 0.5 + 0.25 * sr], face: FACE.flat})); if (t >= 61) { on1.root.visible = on2.root.visible = false; } }
  // villagers who come with pots when the water appears (t 17.6 - 26), and stay
  lane(wm[0], WM1, -9.4, -3.4, DX + 0.6, DZ + 1.5, 15, 19.5, 0.012, 0, 1, 1, {over: headPot}, rest({hip: [0, 0.45], hA: [0.3, 0.55], hB: [-0.27, 0.46], face: FACE.laugh})); lane(wm[1], WM2, 7.5, -2.6, DX - 0.9, DZ + 2.1, 16, 20, 0.012, 2, -1, 1, {}, rest({hip: [0, 0.45], hA: [0.3, 0.55], hB: [-0.27, 0.46], face: FACE.laugh}));
  lane(kid[0], KID, 6, -3, DX + 2.6, DZ + 1.2, 16.5, 20, 0.012, 1, -1, 0.62, {}, rest({hip: [0, 0.45], hA: [0.3, 0.9], hB: [-0.3, 0.9], face: FACE.laugh})); lane(kid[1], KID2, -6, -2, DX - 1.5, DZ + 2.6, 17, 20.4, 0.012, 3, 1, 0.58, {}, rest({hip: [0, 0.45], hA: [0.3, 0.9], hB: [-0.3, 0.9], face: FACE.laugh}));
  for (const a of [wm[0], wm[1], kid[0], kid[1]]) if (a.root.visible && t >= 26.1 && t < 66.4) a.root.visible = false;
  lane(wm[0], WM1, -9.4, -3.4, DX + 0.6, DZ + 1.5, 66.4, 69.5, 0.012, 0, 1, 1, {over: headPot}, rest({hip: [0, 0.45], hA: [0.3, 0.55], hB: [-0.27, 0.46], face: FACE.laugh})); lane(wm[1], WM2, 7.5, -2.6, DX - 0.9, DZ + 2.1, 66.4, 69.5, 0.012, 2, -1, 1, {}, rest({hip: [0, 0.45], hA: [0.3, 0.55], hB: [-0.27, 0.46], face: FACE.laugh}));
  lane(kid[0], KID, 6, -3, DX + 2.6, DZ + 1.2, 66.6, 69.6, 0.012, 1, -1, 0.62, {}, rest({hip: [0, 0.45], hA: [0.3, 0.9], hB: [-0.3, 0.9], face: FACE.laugh}));
  // a woman with a pot on her head and a man who walk the bank all the time (life in every wide shot)
  { const u = (t % 34) / 34, z = lerp(12, -34, u); stand(walkerW, WM2, -9.7, BT, z, walkQ(t * 4.4, -1, {over: headPot}), 1); const u2 = ((t + 17) % 40) / 40, z2 = lerp(-36, 12, u2); stand(walkerM, ON1, 9.8, BT, z2, walkQ(t * 4.2, 1), 1); }
  { const u = (t % 52) / 52; cartR.position.set(-11.3, BT, lerp(14, -44, u)); cartR.userData.update(t); const u3 = ((t + 20) % 60) / 60; cartS.position.set(11.6, BT, lerp(-44, 14, u3)); cartS.userData.update(t); flock.userData.update(t); flock2.userData.update(t); }
  goats.forEach((g, i) => { const z = lerp(8, -36, (((t * 0.55 + i * 4) % 44) / 44)) , x = 10.8 + i * 0.7; goat(g, x, BT, z, t * 6 + i, -1); });
  // modern engineers beside the old mason (shot 13 and the last wide)
  if (t >= 61.3) { const point = Math.sin((t - 61.3) * 3); stand(mason, MASON, DX - 0.7, 0.012, DZ - 0.2, rest({hip: [0, 0.45], tilt: 0.05 * Math.sin((t - 61) * 2.5), hA: [0.3, 0.5], hB: [-0.27, 0.46], face: FACE.proud})); stand(eng, ENG, DX + 0.8, 0.012, DZ - 0.1, rest({hip: [0, 0.45], tilt: -0.03, hA: [-0.28, 0.66], hB: [0.1, 0.6 + 0.12 * Math.max(0, point)], face: FACE.calm, over: plan})); }
  // workers on the dam top (tiny, like a model) while the wall goes up and the sand goes back
  const wkOn = t >= 31 && t < 41; if (wkOn) { const lift = Math.sin(t * 4); stand(wk[0], WRK, CXD + 2.7, CY + 0.12, 0.2, rest({hip: [0, 0.45], lean: 0.05, hA: [0.3, 0.7 + 0.08 * lift], hB: [-0.2, 0.55], face: FACE.calm, over: t < 36.6 ? stoneIn : undefined}), 0.9); stand(wk[1], WRK2, CXD + 3.2, CY + 0.12, 0.3, rest({hip: [0, 0.45], lean: 0.05, hA: [0.3, 0.6], hB: [-0.2, 0.7 + 0.08 * lift], face: FACE.calm}), 0.9); }
  const m = world.update(t); ALL.forEach((a) => a.card.material.color.copy(m.char)); goats.forEach((a) => a.card.material.color.copy(m.char));
  grade.render(scene, camera, m.grade, cam.fade(t));
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, out.width, out.height); cx.drawImage(renderer.domElement, 0, 0); cx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  if (fontOK) { gfx(t); caption(t); }
  return out.toDataURL('image/jpeg', 0.93);
};
window.placeReport = () => checkPlacement(cam.keys({every: 0.5})); window.camReport = () => cam.check();
window.TOTAL = Math.round(TOTAL_S * 24); window.FPS = 24;
new FontFace('NT', `url(${fontUrl})`, {weight: '800'}).load().then((f) => { document.fonts.add(f); fontOK = true; window.done = true; }).catch((e) => { console.error('font', e); window.done = true; });
