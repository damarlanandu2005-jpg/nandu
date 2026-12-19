// "4th floor, 2 AM" short (Telugu, 62.3 s). One shot group per voice stretch (stories/apartment/voice.json). People are the owner's zip characters (engine/people/mani).
import {THREE, mat, group, add, sprite, dotT} from '../../engine/common.js';
import {clamp, lerp, span} from '../../engine/stick.js';
import {actor} from '../../engine/actor.js';
import {paintTex, paintAll} from '../../engine/look.js';
import {makeGrade} from '../../engine/grade.js';
import {makeWorld} from '../../engine/world.js';
import {makeCamera} from '../../engine/camera.js';
import {place, checkPlacement} from '../../engine/place.js';
import {drawMani, wear, act, mix, rest} from '../../engine/people/mani/index.js';
import apartmentBlock from '../../engine/assets/buildings/apartmentBlock.js';
import compoundGate from '../../engine/assets/buildings/compoundGate.js';
import securityCabin from '../../engine/assets/buildings/securityCabin.js';
import compoundWall from '../../engine/assets/exterior/compoundWall.js';
import neighbourBuilding from '../../engine/assets/exterior/neighbourBuilding.js';
import closedShop from '../../engine/assets/exterior/closedShop.js';
import teaStallClosed from '../../engine/assets/exterior/teaStallClosed.js';
import transformerPole from '../../engine/assets/props/transformerPole.js';
import generator from '../../engine/assets/props/generator.js';
import sumpMotor from '../../engine/assets/props/sumpMotor.js';
import streetLamp from '../../engine/assets/props/streetLamp.js';
import road from '../../engine/assets/props/road.js';
import tree from '../../engine/assets/nature/tree.js';
import palm from '../../engine/assets/nature/palm.js';
import bike from '../../engine/assets/vehicles/bike.js';
import car from '../../engine/assets/vehicles/car.js';
import offering from '../../engine/assets/props/offering.js';
import shadowFigure from '../../engine/assets/props/shadowFigure.js';
import wallClock from '../../engine/assets/props/wallClock.js';
import meetingHall from '../../engine/assets/interior/meetingHall.js';
import watchmanCorner from '../../engine/assets/interior/watchmanCorner.js';
import drummerRoom from '../../engine/assets/interior/drummerRoom.js';
import uncleRoom from '../../engine/assets/interior/uncleRoom.js';
import potPlant from '../../engine/assets/nature/potPlant.js';
import timeline from './weather.json';
import VOICE from './voice.json';
import SCRIPT from './script.json';
import fontUrl from '../../engine/node_modules/@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-800-normal.woff2';
const W = 1080, H = 1920, TOTAL_S = VOICE.duration, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const L = VOICE.lines, T = (i) => L[i][0];           // T(i) = when voice stretch i (0-based) starts
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W * SCALE, H * SCALE);
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(66, W / H, 0.12, 700); camera.layers.enableAll();
const FOCUS = new THREE.Vector3(0, 8, 4);
const world = makeWorld({renderer, scene, camera, timeline, focus: FOCUS, shadow: 40}), grade = makeGrade(renderer, Math.round(W * SCALE), Math.round(H * SCALE));
/* ---------- the compound and the street (outside, origin = middle of the block) ---------- */
const earth = new THREE.Mesh(new THREE.PlaneGeometry(500, 400), new THREE.MeshStandardMaterial({map: paintTex('earth', {repeat: [100, 80]}), roughness: 1})); earth.rotation.x = -Math.PI / 2; earth.position.y = -0.02; earth.receiveShadow = true; scene.add(earth);
const yardM = new THREE.Mesh(new THREE.PlaneGeometry(70, 16), new THREE.MeshStandardMaterial({map: paintTex('concrete', {repeat: [20, 5]}), roughness: 0.95})); yardM.rotation.x = -Math.PI / 2; yardM.position.set(0, 0.005, 15); yardM.receiveShadow = true; scene.add(yardM);
const block = place(scene, apartmentBlock({seed: 3}), {z: 0, name: 'block', ground: true});
place(scene, compoundWall({length: 24, height: 1.9, creeper: 1, seed: 2}), {x: -18, z: 22, name: 'wallL'}); place(scene, compoundWall({length: 24, height: 1.9, creeper: 1, seed: 4}), {x: 18, z: 22, name: 'wallR'});
const gate = place(scene, compoundGate({}), {x: 0, z: 22, name: 'gate'}); place(scene, securityCabin({lit: 1}), {x: 7, z: 20.2, name: 'cabin'});
place(scene, generator({}), {x: -31, z: 3, name: 'generator'}); place(scene, sumpMotor({}), {x: 31, z: 3, name: 'sump'});
place(scene, neighbourBuilding({floors: 4, w: 16, d: 12, seed: 2}), {x: -42, z: 6, name: 'nbL'}); place(scene, neighbourBuilding({style: 'house', floors: 2, w: 14, d: 10, seed: 5}), {x: 40, z: 5, name: 'nbR'});
const roadG = place(scene, road({length: 140, width: 6.5}), {z: 29, name: 'road', ground: true});
place(scene, closedShop({kind: 'provision'}), {x: -14, z: 36, face: Math.PI, name: 'shop1'}); place(scene, closedShop({kind: 'medical', seed: 3}), {x: -4, z: 36, face: Math.PI, name: 'shop2'}); place(scene, teaStallClosed({}), {x: 8, z: 35.5, face: Math.PI, name: 'tea'});
place(scene, transformerPole({}), {x: 16, z: 25.5, name: 'pole'});
[[-12, 25.8, 0], [10, 25.8, 2], [-30, 25.8, 4], [30, 25.8, 6]].forEach(([x, z, p], i) => place(scene, streetLamp({base: 22, phase: p}), {x, z, face: Math.PI, name: 'lamp' + i}));
[[-20, 24, 6.5, 1], [24, 24, 6, 2], [-36, 24, 7, 3]].forEach(([x, z, h, s], i) => place(scene, tree({height: h, seed: s}), {x, z, name: 'neem' + i})); [[-26, 18, 8], [27, 19, 9]].forEach(([x, z, h], i) => place(scene, palm({height: h, lean: i ? -0.4 : 0.4, seed: i + 3}), {x, z, name: 'palm' + i}));
place(scene, bike({paint: 'redpaint', size: 1}), {x: -9, z: 17, face: 1.2, name: 'bikeY1'}); place(scene, bike({paint: 'teal', size: 0.9}), {x: 11, z: 16, face: 2.0, name: 'bikeY2'}); place(scene, car({paint: 'white'}), {x: -3, z: 30.6, on: roadG, name: 'carP'});
/* ---------- the story's props on the 4th floor ---------- */
const C4 = block.userData.corridor4, FY = 12, CZ = 5.35;
const clock = wallClock({hour: 1, minute: 59}); clock.position.set(-1.6, FY + 2.2, CZ + 0.02); scene.add(clock);
const sets = []; (C4.userData.offeringSlots || []).forEach((s) => { const o = offering({kind: 'set'}); const v = s.position ? s.position : new THREE.Vector3(...s); o.position.copy(v).add(C4.position); scene.add(o); sets.push(o); });
const torch = new THREE.SpotLight('#ffd9a0', 0, 14, 0.5, 0.6, 1.4); torch.position.set(-1.3, 12.8, 3.4); torch.target.position.set(-1.3, 11.2, -0.22); scene.add(torch, torch.target);
const shadows = ['hooded', 'tall', 'gang'].map((k) => { const s = shadowFigure({kind: k, height: 2.6, color: '#000000', opacity: 0.95}); s.position.set(-1.3, 10.5, -0.22); s.visible = false; scene.add(s); return s; });
/* ---------- indoor sets, far away from the block; each is shown only while its shots play ---------- */
const OFF = {hall: [200, 0, 0], watch: [260, 0, 0], drum: [300, 0, 0], uncle: [340, 0, 0]};
const hall = meetingHall({}); hall.position.set(...OFF.hall); scene.add(hall); const watch = watchmanCorner({state: 'live'}); watch.position.set(...OFF.watch); scene.add(watch);
const drum = drummerRoom({night: 1}); drum.position.set(...OFF.drum); scene.add(drum); const uncle = uncleRoom({night: 1}); uncle.position.set(...OFF.uncle); scene.add(uncle);
/* ---------- the aunty's back balcony (a real one: slab, rail, lit doorway, bulb) ---------- */
const bal = new THREE.Group(); bal.position.set(-17, FY, -7.15); scene.add(bal);
{ const concrete = new THREE.MeshStandardMaterial({color: '#8d8a82', roughness: 0.95}), steel = new THREE.MeshStandardMaterial({color: '#2a2d33', roughness: 0.6}), warm = new THREE.MeshBasicMaterial({color: '#ffcf86'});
  const bx = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; bal.add(o); return o; };
  bx(3.2, 0.16, 1.5, concrete, 0, -0.08, -0.75); bx(3.2, 0.05, 0.05, steel, 0, 1.0, -1.45); bx(0.05, 1.0, 1.5, steel, -1.58, 0.5, -0.75); bx(0.05, 1.0, 1.5, steel, 1.58, 0.5, -0.75);
  for (let i = 0; i <= 20; i++) bx(0.025, 0.95, 0.025, steel, -1.55 + i * 0.155, 0.5, -1.45);
  bx(1.3, 2.2, 0.04, warm, 0, 1.1, -0.01); bx(0.1, 2.3, 0.08, steel, -0.7, 1.1, -0.04); bx(0.1, 2.3, 0.08, steel, 0.7, 1.1, -0.04); bx(1.5, 0.1, 0.08, steel, 0, 2.25, -0.04);
  const b = new THREE.PointLight('#ffc977', 5, 7, 1.6); b.position.set(0, 2.0, -0.5); bal.add(b);
  bx(0.4, 0.4, 0.3, new THREE.MeshStandardMaterial({color: '#6b4a2b'}), -1.0, 0.2, -0.3); }
/* ---------- the stair well gets a floor at the bottom so it never shows a void ---------- */
{ const fl = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 5.3), new THREE.MeshStandardMaterial({color: '#6f6a62', roughness: 0.95})); fl.position.set(-1.3, -0.15, 2.3); fl.receiveShadow = true; scene.add(fl); }
hall.add((() => { const w = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), new THREE.MeshStandardMaterial({color: '#cfc29a', roughness: 1})); w.position.set(0, 9.9, -3.5); return w; })());
paintAll(scene); world.register(scene);
// thin flat things (mats, rugs, kolam, scuff) get a depth offset by height, so they never flicker against the floor under them
{ scene.updateMatrixWorld(true); const bb = new THREE.Box3(), sz = new THREE.Vector3();
  scene.traverse((o) => { if (!o.isMesh || !o.material || Array.isArray(o.material) || o.userData.noOffset) return; bb.setFromObject(o); bb.getSize(sz);
    if (sz.y < 0.03 && sz.x * sz.z < 120 && sz.x * sz.z > 0.01) { const m = o.material.clone(); m.polygonOffset = true; const k = Math.min(10, 1 + Math.round(Math.max(0, bb.min.y % 3) * 6)); m.polygonOffsetFactor = -k; m.polygonOffsetUnits = -k * 2; o.material = m; } }); }
block.userData.setNight(1);
/* ---------- people: the owner's zip characters, as cards in the world ---------- */
const CARD = 1.62 / 2400, PEOPLE = {};
const person = (key, who, outfit, ppu = 300) => { const a = actor(scene, ppu), sp = wear(who, outfit); a.root.visible = false; PEOPLE[key] = a;
  a.show = (x, y, z, action, t, extra = {}, face) => { a.root.visible = true; a.root.position.set(x, y + 0.012, z); if (face != null) a.root.rotation.y = face; else a.root.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z);
    a.draw((c) => { c.scale(CARD, -CARD); drawMani(c, sp, typeof action === 'string' ? act(action, t, extra) : action, t, {ground: false}); }); }; return a; };
const mani = person('mani', 'mani', 'night'), pres = person('pres', 'rangarao', 'owner'), boy = person('boy', 'vijay', 'hoodie'), uncleP = person('uncle', 'babai', 'white_belt'), aunty = person('aunty', 'pushpa', 'pink_saree');
const res = [person('r1', 'amma', 'cream_saree'), person('r2', 'nanna', 'white_shirt'), person('r3', 'thatha', 'white_shirt'), person('r4', 'chintu', 'school_boy'), person('r5', 'sharma', 'priest'), person('r6', 'lakshmi', 'cream_saree')];
const watchman = person('watchman', 'raju', 'worker');
const CROWD = [['satish'], ['vicky'], ['bujji'], ['doctor'], ['constable'], ['auto'], ['thatha', 'white_shirt'], ['amma', 'cream_saree'], ['lakshmi', 'cream_saree'], ['nanna', 'white_shirt'], ['chintu', 'school_boy'], ['sharma', 'priest'], ['satish'], ['vicky']].map(([w, o], i) => person('c' + i, w, o));
const GH = [person('g1', 'vijay', 'hoodie'), person('g2', 'sharma', 'priest'), person('g3', 'satish')];   // the unknown ones: drawn as pure black cut-outs
const SEATS = [[0, 2], [0, 4], [0, 5], [0, 7], [0, 9], [1, 1], [1, 3], [1, 6], [1, 8], [1, 10], [2, 3], [2, 5], [2, 6], [2, 8]];
const ALL = Object.values(PEOPLE);
/* ---------- camera: continuous, flies between shots (no hard cuts) ---------- */
const hallC = (dx, dy, dz) => [OFF.hall[0] + dx, dy, dz], wc = (dx, dy, dz) => [OFF.watch[0] + dx, dy, dz], dc = (dx, dy, dz) => [OFF.drum[0] + dx, dy, dz], uc = (dx, dy, dz) => [OFF.uncle[0] + dx, dy, dz];
const TA = {B: 3.8, C: 9.2, WATCH: T(1) + 2.4, HALL2: T(2) + 5.0, HALL3: T(2) + 8.2, UNCLE: T(3) + 3.0, FACES: T(8) + 1.7, DOOR: T(9) + 0.6, WALL: T(10) + 1.6};
const cam = makeCamera(camera, [
  {t: 0,        pos: [-36, 6, 44], look: [-6, 9.5, 2], fov: 62, to: {pos: [-27, 9, 34], look: [-6, 11.5, 4], fov: 60}, move: 3.8},                                // 1a the block at night, push in
  {t: TA.B,     fly: 1.0, pos: [21, 13.0, 6.3], look: [14.5, 12.2, 5.5], fov: 84, to: {pos: [-8, 13.0, 6.3], look: [-14.5, 12.1, 5.5]}, move: 5.2},            // 1b FAST dolly along the 4th floor: every door, every set
  {t: TA.C,     fly: 0.7, pos: [-12.6, 13.2, 6.9], look: [-16.0, 12.75, 6.3], fov: 58, to: {pos: [-13.4, 13.0, 6.8], fov: 52}, move: 4.4},                // 1c close: boot, onion, flower
  {t: T(1),     fly: 1.0, pos: [-21.2, 14.0, 6.9], look: [-23.5, 14.5, 5.4], fov: 44, to: {pos: [-21.9, 14.1, 6.6]}, move: 2.4},                             // 2a CCTV close
  {t: TA.WATCH, join: 'cut', pos: wc(0.9, 1.8, 1.0), look: wc(-0.3, 1.2, -1.2), fov: 74, to: {pos: wc(1.2, 1.8, 0.7)}, move: 3},                              // 2b watchman corner (cut, no empty fly)
  {t: T(2),     join: 'cut', pos: hallC(0.3, 2.7, 5.6), look: hallC(0.3, 1.25, -1.7), fov: 84, to: {pos: hallC(0.2, 2.5, 4.7)}, move: 5},                    // 3a meeting hall, wide from the back wall (cutaway)
  {t: TA.HALL2, fly: 1.1, pos: hallC(1.4, 1.75, 2.2), look: hallC(3.2, 1.25, -1.6), fov: 62, to: {pos: hallC(1.9, 1.7, 1.5), fov: 54}, move: 3.2},        // 3b the board with the three suspects
  {t: TA.HALL3, fly: 1.0, pos: hallC(-3.9, 2.2, -2.9), look: hallC(0.8, 1.0, 0.9), fov: 80, to: {pos: hallC(-3.3, 2.1, -2.9)}, move: 2.6}, // 3c every eye, from the table
  {t: T(3),     join: 'cut', pos: dc(0.1, 1.5, 2.2), look: dc(-0.6, 1.1, -1.5), fov: 76, to: {pos: dc(0.6, 1.55, 1.9)}, move: 3},                                // 4a drummer drums
  {t: TA.UNCLE, join: 'cut', pos: uc(0, 1.9, 2.4), look: uc(0, 1.2, -1.2), fov: 72, to: {pos: uc(-0.5, 1.9, 1.9)}, move: 2.2},                                // 4b uncle
  {t: T(4),     join: 'cut', pos: [-17, 13.3, -14.5], look: [-17, 12.9, -7.8], fov: 56, to: {pos: [-17, 13.1, -11.2], fov: 46}, move: 3.4},                    // 5 aunty on her balcony
  {t: T(5),     join: 'cut', pos: [-5.5, 13.5, 6.9], look: [-14, 12.9, 6.2], fov: 78, to: {pos: [-6.5, 13.4, 6.9]}, move: 2.4},                              // 6 lights off, sticks
  {t: T(6),     fly: 0.8, pos: [-6.5, 13.2, 6.9], look: [-13.5, 12.6, 6.2], fov: 66, to: {pos: [-8.5, 13.0, 6.9]}, move: 2},                              // 7 hiding in the dark
  {t: T(7),     fly: 0.8, pos: [-1.6, 14.2, 6.9], look: [-1.6, 14.2, 5.4], fov: 34, to: {pos: [-1.6, 14.2, 6.4]}, move: 2.4},                          // 8 clock 1:59
  {t: T(8),     fly: 0.9, pos: [-0.5, 13.75, 5.0], look: [-0.8, 10.4, 0.95], fov: 62, to: {pos: [-0.6, 13.6, 4.6]}, move: 1.6},                           // 9 down the stairs, footsteps
  {t: TA.FACES, join: 'cut', pos: [-5.2, 12.8, 6.8], look: [-10.6, 12.55, 6.3], fov: 58, to: {pos: [-5.8, 12.75, 6.7], fov: 50}, move: 1.6},                // 9b the faces of those who wait
  {t: TA.DOOR,  join: 'cut', pos: [-12.6, 12.95, 6.8], look: [-6.6, 12.3, 5.9], fov: 56, to: {pos: [-12.3, 12.9, 6.7], fov: 50}, move: 3},                  // 10 the figure comes, kneels at the door
  {t: T(10),    join: 'cut', pos: [-12.6, 12.95, 6.8], look: [-6.0, 12.3, 5.9], fov: 64, to: {pos: [-12.2, 12.9, 6.7], fov: 56}, move: 2.4},                  // 11 the gang
  {t: TA.WALL,  fly: 0.7, pos: [-0.2, 13.3, 4.4], look: [-1.0, 11.9, -0.2], fov: 48, to: {pos: [-0.5, 13.1, 3.8], fov: 40}, move: 2},                      // 11b their shadows on the wall
  {t: T(11),    fly: 0.9, pos: [-14, 15, 40], look: [0, 12, 0], fov: 62, to: {pos: [-8, 12, 30], look: [0, 12.5, 4]}, move: 4.4},                        // 12 pull back, call to action
], {total: TOTAL_S});
/* ---------- captions (one word at a time) ---------- */
const WORDS = []; SCRIPT.forEach((text, i) => { const [t0, t1] = L[i], w = text.split(/\s+/).filter(Boolean), wt = w.map((x) => x.length + 2), tot = wt.reduce((p, q) => p + q, 0); let a = t0; w.forEach((x, k) => { const b = a + (t1 - t0) * wt[k] / tot; WORDS.push([a, k === w.length - 1 ? b + 0.1 : b, x]); a = b; }); });
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; const cx = out.getContext('2d'); let fontOK = false;
function caption(t) { const c = WORDS.find((q) => t >= q[0] && t < q[1]); if (!c) return; const u = ease((t - c[0]) / 0.1); cx.save(); cx.translate(W / 2, H * 0.85); cx.scale(0.85 + 0.15 * u, 0.85 + 0.15 * u); cx.globalAlpha = Math.min(1, u * 1.5); cx.font = '800 96px NT'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.lineWidth = 18; cx.strokeStyle = '#120a06'; cx.strokeText(c[2], 0, 0); cx.fillStyle = '#fffdf4'; cx.fillText(c[2], 0, 0); cx.restore(); }
/* ---------- one frame ---------- */
const at = (t, a, b) => t >= a && t < b;
window.frame = (t) => {
  cam.set(t);
  const inHall = at(t, T(2), T(3)), inWatch = at(t, TA.WATCH, T(2)), inDrum = at(t, T(3), TA.UNCLE), inUncle = at(t, TA.UNCLE, T(4));
  hall.visible = inHall; watch.visible = inWatch; drum.visible = inDrum; uncle.visible = inUncle;
  hall.userData.setCut?.(1);
  drum.traverse((o) => { if ('playing' in o.userData) { o.userData.playing = true; o.userData.update?.(t); } });
  (C4.userData.cameras || []).forEach((c) => c.userData?.setOn?.(t < T(1) + 1.0 || t > T(5)));
  const off = t >= T(5) + 1.1;                                   // the president's lights-off order: the corridor goes dark just after "lights"
  block.userData.stairs.forEach((s) => s.userData.setLit?.(off ? 0 : 1));
  ALL.forEach((a) => { a.root.visible = false; });
  // narrator Mani is scared at the first set; he does not speak (narration), so his mouth stays closed
  if (at(t, TA.C - 0.2, T(1))) mani.show(-16.3, FY, 6.2, 'scared', t);
  if (inWatch) watchman.show(OFF.watch[0] - 0.6, 0, OFF.watch[2] - 0.2, 'sleep', t);
  const talking = at(t, T(2), T(2) + 4.8);   // the president is quoted only while he calls the meeting
  if (inHall) { pres.show(OFF.hall[0] - 0.2, 0.0, -2.35, talking ? 'talk' : 'angry', t, {});
    CROWD.forEach((r, i) => { const [row, k] = SEATS[i], rz = [-0.22, 0.7, 1.62][row]; r.show(OFF.hall[0] + (k - 5.5) * 0.58, 0.0, rz - 0.04, i % 5 === 2 ? 'think' : 'sit', t + i * 0.9, {}); }); }
  if (inDrum) boy.show(OFF.drum[0] - 0.9, 0.46, -1.65, rest({sit: 1, fL: [-210, -78 - Math.max(0, Math.sin(t * 9)) * 60], fR: [210, -78], wR: [360 + Math.sin(t * 17) * 30, -1000 - 420 * Math.abs(Math.sin(t * 8.5))], wL: [-360, -1000 - 420 * Math.abs(Math.sin(t * 8.5 + 1.6))], gL: 'fist', gR: 'fist', face: 'grin', nod: 8 + Math.sin(t * 8.5) * 10, dy: -Math.abs(Math.sin(t * 8.5)) * 14}), t);
  if (inUncle) uncleP.show(OFF.uncle[0] - 0.4, 0, 0.4, 'read', t);
  if (at(t, T(4) - 0.2, T(5))) aunty.show(-17.0, FY, -7.55, 'think', t, {}, 0);
  // the people who wait in the dark, with sticks
  if (at(t, T(5), T(11))) { const watchPOV = at(t, TA.DOOR, TA.WALL), faces = at(t, TA.FACES, TA.DOOR);
    if (watchPOV) { [[-10.6, 7.1], [-10.4, 5.4]].forEach(([x, z], i) => res[i].show(x, FY, z, {...act('scared', t + i), back: 1}, t + i)); }
    else { const X = faces ? [-8.6, -9.5, -10.4, -11.3] : [-9.2, -10.1, -11.0, -11.9]; res.slice(0, 4).forEach((r, i) => r.show(X[i], FY, 6.7 - (i % 2) * 0.75, 'scared', t + i * 0.37)); mani.show(faces ? -7.6 : -8.3, FY, 6.2, 'scared', t); } }
  const m = world.update(t); block.userData.setCorridorLights(off ? 0 : 1, 4); ALL.forEach((a) => a.card.material.color.copy(m.char)); GH.forEach((a) => a.card.material.color.setRGB(0.01, 0.01, 0.02));
  clock.userData.setTime(1, 59, 0);
  // the torch beam the watchers hold on the door of flat three, and the silhouettes that walk through it
  const beam = at(t, TA.DOOR - 0.2, TA.WALL); torch.intensity = beam ? 38 * (0.92 + 0.08 * Math.sin(t * 19)) : at(t, TA.WALL, T(11)) ? 45 : 0;
  if (beam) { torch.position.set(-11.8, 13.0, 6.7); torch.target.position.set(-7.0, 12.2, 5.8); torch.angle = 0.42; } else { torch.position.set(-1.3, 12.8, 3.4); torch.target.position.set(-1.3, 11.2, -0.22); torch.angle = 0.5; }
  const setHidden = sets[2]; if (setHidden) setHidden.visible = t < TA.DOOR || t >= TA.DOOR + 3.1;
  const u1 = clamp((t - (TA.DOOR + 0.2)) / 2.0), kneel = at(t, TA.DOOR + 2.3, TA.DOOR + 3.2), g = clamp((t - T(10)) / 2.4);
  if (at(t, TA.DOOR, T(10))) GH[0].show(lerp(-1.0, -9.0, ease(u1)), FY, 5.7, kneel ? act('bow', t - TA.DOOR - 2.3) : t > TA.DOOR + 3.2 ? act('idle', t) : u1 < 1 ? act('carry', t) : act('idle', t), t);
  if (at(t, T(10), TA.WALL)) { GH[0].show(lerp(-1.0, -9.6, ease(g)), FY, 5.65, 'walk', t); GH[1].show(lerp(0.6, -8.4, ease(g)), FY, 5.55, 'walk', t + 0.4); GH[2].show(lerp(2.2, -7.2, ease(g)), FY, 5.7, 'walk', t + 0.8); GH[2].root.scale.setScalar(1.12); GH[1].root.scale.setScalar(0.95); }
  if (at(t, TA.WALL, T(11))) { shadows.forEach((s, i) => { s.visible = true; s.rotation.y = 0; s.userData.setAlpha?.(0.95); s.userData.setPose?.((t * 1.6 + i * 0.3) % 1); s.position.set(lerp(-2.3, -0.4, clamp((t - TA.WALL) / 2.4)) + i * 0.9, 10.5, -0.22); s.scale.setScalar(1.1 + 0.15 * i); }); }
  grade.render(scene, camera, m.grade, cam.fade(t));
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, out.width, out.height); cx.drawImage(renderer.domElement, 0, 0); cx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  // the round logo and the faint watermark are added at the end by engine/finish.py (never in the 3D picture)
  if (fontOK) caption(t);
  return out.toDataURL('image/jpeg', 0.93);
};
window.placeReport = () => checkPlacement(cam.keys({every: 0.5})); window.camReport = () => cam.check();
window.TOTAL = Math.round(TOTAL_S * 24); window.FPS = 24;
new FontFace('NT', `url(${fontUrl})`, {weight: '800'}).load().then((f) => { document.fonts.add(f); fontOK = true; window.done = true; }).catch((e) => { console.error('font', e); window.done = true; });
