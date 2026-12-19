// "Venture Biryani, Part 1" (Telugu). Script: script.txt (owner's 23 lines). No voice yet: LINE times are estimates from the
// letters of each line; when the voice comes, put voicetimes.py's 23 [start, end] pairs into VOICE and everything follows.
// Mouths move only in the quoted lines: Balu L11, manager L17 and L19 (quote part), Karthik L21.
import {THREE, mat, group, add, sprite, dotT} from '../../engine/common.js';
import {FACE, face, drawStick, rest, lerp, clamp, INK, TAU, shape, line} from '../../engine/stick.js';
import {actor} from '../../engine/actor.js';
import {paintTex, paintAll} from '../../engine/look.js';
import {makeGrade} from '../../engine/grade.js';
import {makeWorld} from '../../engine/world.js';
import {makeCamera} from '../../engine/camera.js';
import {place, checkPlacement} from '../../engine/place.js';
import bus from '../../engine/assets/vehicles/bus.js';
import auto from '../../engine/assets/vehicles/auto.js';
import car from '../../engine/assets/vehicles/car.js';
import bike from '../../engine/assets/vehicles/bike.js';
import road from '../../engine/assets/props/road.js';
import streetLamp from '../../engine/assets/props/streetLamp.js';
import tree from '../../engine/assets/nature/tree.js';
import palm from '../../engine/assets/nature/palm.js';
import paddy from '../../engine/assets/nature/paddy.js';
import shop from '../../engine/assets/buildings/shop.js';
import hostel from '../../engine/assets/buildings/hostel.js';
import messShed from '../../engine/assets/buildings/messShed.js';
import messTable from '../../engine/assets/props/messTable.js';
import shamiana from '../../engine/assets/props/shamiana.js';
import airCooler from '../../engine/assets/props/airCooler.js';
import plasticChair from '../../engine/assets/props/plasticChair.js';
import roundTable from '../../engine/assets/props/roundTable.js';
import buffet from '../../engine/assets/props/buffet.js';
import stage from '../../engine/assets/props/stage.js';
import hoarding from '../../engine/assets/props/hoarding.js';
import plots from '../../engine/assets/props/plots.js';
import ventureArch from '../../engine/assets/buildings/ventureArch.js';
import * as K from './cast.js';
import SCRIPT from './script.txt';
import fontUrl from '../../engine/node_modules/@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-800-normal.woff2';

/* ---------- line times ---------- */
const TEXT = SCRIPT.trim().split('\n');
const VOICE = null;   // [[start, end] x 23] from voicetimes.py when the voice arrives
const LINE = VOICE ?? (() => { let t = 0.3; return TEXT.map((s) => { const d = Math.max(1.3, s.length / 16); const r = [t, t + d]; t += d + 0.4; return r; }); })();
const S = (i) => LINE[i - 1][0], E = (i) => LINE[i - 1][1], AT = (i, u) => lerp(S(i), E(i), u);   // 1-based line numbers, as in the plan
const TOTAL_S = E(23) + 1.4, W = 1080, H = 1920, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, span = (t, a, b) => sm((t - a) / (b - a));
const VX = 150, HZ = 24;   // venture site centre x, highway z

/* ---------- renderer, world rig ---------- */
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W * SCALE, H * SCALE);
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, W / H, 0.05, 700); camera.layers.enableAll();
const FOCUS = new THREE.Vector3(VX + 2, 0, 0);
// hot Sunday: hook and climax ~2:30 pm, hostel lunch ~12:30, arrival ~1:30 pm. Hour jumps hide inside the soft fades.
const timeline = [{t: 0, hour: 14.4, wind: 0.35, dir: 20}, {t: S(3) - 0.01, hour: 14.4, wind: 0.35, dir: 20}, {t: S(3), hour: 12.4, wind: 0.3, dir: 20}, {t: S(10) - 0.01, hour: 12.6, wind: 0.3, dir: 20},
  {t: S(10), hour: 13.4, wind: 0.4, dir: 20}, {t: S(15), hour: 14.3, wind: 0.4, dir: 20}, {t: TOTAL_S, hour: 14.5, wind: 0.4, dir: 20}];
const world = makeWorld({renderer, scene, camera, timeline, focus: FOCUS, shadow: 30}), grade = makeGrade(renderer, Math.round(W * SCALE), Math.round(H * SCALE));
const where = (t) => (t < S(3) ? 'C' : t < S(8) ? 'A' : t < S(9) ? 'B' : t < S(10) ? 'A' : 'C');

/* ---------- everything is built after the Telugu font is in (banners and signs need it) ---------- */
let P = {}, cam, ACT = [];
function build() {
  const ground = (w, d, x, z, pal, rep, y = -0.01) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({map: paintTex(pal, {repeat: rep}), roughness: 1})); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
  ground(500, 300, 60, 0, 'earth', [100, 60]); ground(110, 60, VX, -6, 'redearth', [30, 16], -0.005);

  /* ===== A. hostel street ===== */
  P.hostel = place(scene, hostel({}), {x: 0, z: 0, name: 'hostel'});
  P.mess = place(scene, messShed({}), {x: -13, z: -1, name: 'messShed'});
  P.table = place(scene, messTable({length: 3.2, plates: 4}), {x: -13, z: -0.3, y: 0.15, name: 'messTable', overlapOK: ['messShed']});
  P.table2 = place(scene, messTable({length: 3.2, plates: 4}), {x: -13, z: 1.3, y: 0.15, name: 'messTable2', overlapOK: ['messShed']});
  P.roadA = place(scene, road({length: 90, width: 7}), {x: 0, z: 9.5, name: 'roadA', ground: true});
  P.bus = bus({stripe: 'red', door: 1, banner: 'board'}); place(scene, P.bus, {x: 6, z: 8, face: Math.PI, on: P.roadA, name: 'bus', overlapOK: ['roadA']});
  P.shopF = place(scene, shop({kind: 'flower', seed: 2}), {x: -7, z: 16.5, face: Math.PI, name: 'flowerShop'});
  P.shopP = place(scene, shop({kind: 'puja', seed: 3}), {x: 5, z: 16.5, face: Math.PI, name: 'pujaShop'});
  ground(60, 2.4, 0, 14.0, 'concrete', [20, 1], 0.004); ground(60, 1.4, 0, 5.4, 'concrete', [20, 1], 0.004);
  P.autoA = place(scene, auto({paint: 'yellow'}), {x: 0, z: 11.0, on: P.roadA, face: Math.PI, name: 'autoA'});
  P.carA = place(scene, car({paint: 'red'}), {x: 0, z: 12.0, on: P.roadA, name: 'carA'});
  P.autoP = place(scene, auto({paint: 'green'}), {x: -9.5, z: 14.0, face: 0.2, name: 'autoParked'});
  P.carP = place(scene, car({paint: 'teal'}), {x: 16, z: 13.6, face: Math.PI, name: 'carParked'});
  P.bikeA = place(scene, bike({paint: 'redpaint'}), {x: -3.4, z: 5.4, face: 0.25, name: 'bikeA'});
  P.bikeB = place(scene, bike({paint: 'teal', size: 0.9}), {x: -5.1, z: 5.3, face: -0.2, name: 'bikeB'});
  [[-10.8, 5.3, 0, 0], [11.2, 5.3, Math.PI, 2], [-12, 13.0, 0, 3], [12, 13.0, Math.PI, 1]].forEach(([x, z, f, ph], i) => place(scene, streetLamp({base: 18, phase: ph}), {x, z, face: f, name: 'lampA' + i}));
  [[-8.5, 4.0, 5, 3], [8, 3.6, 6, 5], [-19, 4, 7, 7], [15, 2, 6.5, 9], [-15, 18.5, 6, 12], [14, 19, 7, 14], [-24, -6, 8, 15], [22, -7, 7, 16]].forEach(([x, z, h, s], i) => place(scene, tree({height: h, seed: s}), {x, z, name: 'treeA' + i}));
  [[-6, -11, 9], [7, -12, 8], [-20, -12, 10], [25, 5, 9]].forEach(([x, z, h], i) => place(scene, palm({height: h, seed: i + 3, lean: i % 2 ? 0.3 : -0.3}), {x, z, name: 'palmA' + i}));

  /* ===== B. highway (dream shot) and the road past the venture ===== */
  P.hw = place(scene, road({length: 240, width: 8}), {x: VX - 50, z: HZ, name: 'highway', ground: true});
  for (let i = 0; i < 9; i++) { const x = VX - 112 + i * 9; place(scene, palm({height: 7 + (i % 3), seed: 30 + i, lean: i % 2 ? 0.3 : -0.3}), {x, z: HZ - 6.5, name: 'palmHwS' + i}); if (i > 2) place(scene, palm({height: 6 + (i % 4), seed: 50 + i}), {x: x + 4, z: HZ + 10, name: 'palmHwN' + i}); }
  place(scene, paddy({w: 70, d: 9, grow: 1, density: 14, seed: 3}), {x: VX - 75, z: HZ + 12.5, name: 'paddyN', ground: true}); place(scene, paddy({w: 60, d: 8, grow: 0.8, density: 14, seed: 6}), {x: VX - 80, z: HZ - 11, name: 'paddyS', ground: true});
  P.autoH = place(scene, auto({paint: 'yellow'}), {x: VX - 60, z: HZ + 2, on: P.hw, face: Math.PI, name: 'autoHw'});
  P.carH = place(scene, car({paint: 'white'}), {x: VX - 40, z: HZ + 2, on: P.hw, face: Math.PI, name: 'carHw'});
  P.carH2 = place(scene, car({paint: 'ochre'}), {x: VX, z: HZ - 1.8, on: P.hw, name: 'carHw2'});

  /* ===== C. venture site ===== */
  P.arch = place(scene, ventureArch({}), {x: VX, z: 15.5, name: 'arch'});
  P.stage = place(scene, stage({}), {x: VX - 1, z: -3, name: 'stage'});
  P.tent = place(scene, shamiana({w: 8, d: 6, kind: 'vip', sides: 1}), {x: VX + 9, z: -2.5, name: 'tent', ground: true});
  P.cool1 = place(scene, airCooler({}), {x: VX + 5.8, z: -4.8, name: 'cooler1'}); P.cool2 = place(scene, airCooler({}), {x: VX + 12.2, z: -4.8, name: 'cooler2'});
  P.cool3 = place(scene, airCooler({colour: 'blue'}), {x: VX + 4.6, z: 0.4, face: -0.6, name: 'cooler3'});
  P.buffet = place(scene, buffet({length: 3.2}), {x: VX + 9, z: -4.5, name: 'buffet'});
  P.t1 = place(scene, roundTable({plates: 4, bottles: 2, seed: 1}), {x: VX + 7, z: -1.0, face: Math.PI / 4, name: 'table1'});
  P.t2 = place(scene, roundTable({plates: 3, bottles: 2, skirt: 'yellow', seed: 2}), {x: VX + 11, z: -1.0, name: 'table2'});
  P.t3 = place(scene, roundTable({plates: 3, bottles: 1, seed: 3}), {x: VX + 9.2, z: -2.7, name: 'table3'});
  [[VX + 6.2, -0.2, 0.5], [VX + 7.9, -0.3, -0.5], [VX + 11.8, -0.3, -0.4], [VX + 10.2, -0.3, 0.4], [VX + 8.4, -2.0, 0.7]].forEach(([x, z, f], i) => place(scene, plasticChair({colour: 'red'}), {x, z, face: Math.PI + f, name: 'vipChair' + i}));
  // the plain chairs in the hot sun, facing the stage, and the crowd that sits in them
  P.seats = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const x = VX + [-7.1, -5.4, -3.7, 1.6, 3.3][c] + (r % 2) * 0.3, z = 3 + r * 1.6; place(scene, plasticChair({colour: (r + c) % 3 ? 'white' : 'blue'}), {x, z: z - 0.15, face: Math.PI, name: `sunChair${r}${c}`}); P.seats.push([x, z]); }
  for (let k = 0; k < 6; k++) place(scene, plasticChair({colour: 'white'}), {x: VX - 9 + (k % 3) * 0.7, z: 9.5 + Math.floor(k / 3) * 0.6, face: Math.PI - 0.3, name: 'emptyChair' + k});
  P.busV = null;
  P.plots = place(scene, plots({cols: 6, rows: 1, pw: 6, pd: 8, road: 5}), {x: VX, z: -20, name: 'plots', ground: true});
  P.hoard1 = place(scene, hoarding({}), {x: VX - 13, z: -8.5, face: 0.25, name: 'hoarding1'}); P.hoard2 = place(scene, hoarding({w: 5, h: 2.6, sub: 'ఈఎంఐ సౌకర్యం'}), {x: VX + 21, z: -8.5, face: -0.35, name: 'hoarding2'});
  [[VX - 19, 3, 6, 21], [VX + 19, 4, 7, 22], [VX - 21, -14, 7.5, 23], [VX + 23, -15, 6.5, 24], [VX + 10, 13.5, 5, 25], [VX - 7, 12.5, 4.5, 26], [VX + 16, 9, 3, 27]].forEach(([x, z, h, s], i) => place(scene, tree({height: h, seed: s}), {x, z, name: 'treeC' + i}));
  [[VX - 12, 19], [VX + 12, 19.5], [VX - 26, 18.5], [VX + 27, 19]].forEach(([x, z], i) => place(scene, palm({height: 7 + i, seed: 60 + i}), {x, z, name: 'palmC' + i}));
  P.bikeC = place(scene, bike({paint: 'redpaint', size: 0.95}), {x: VX - 4, z: 11.5, face: 0.4, name: 'bikeC'}); P.carC = place(scene, car({paint: 'white'}), {x: VX + 13.5, z: 12, face: 2.7, name: 'carC'});
  P.flash = sprite(dotT, '#ffffff', scene, {opacity: 0, fog: false}); P.flash.material.blending = THREE.AdditiveBlending;
  paintAll(scene); world.register(scene);

  /* ---------- people ---------- */
  const A = (ppu = 300) => { const a = actor(scene, ppu); ACT.push(a); return a; };
  P.kar = A(440); P.bal = A(440); P.agent = A(360); P.mgr = A(400); P.cam = A(320); P.cook = A(320); P.boy = A(260); P.boy2 = A(260); P.wait1 = A(280); P.wait2 = A(280);
  P.crowd = Array.from({length: 30}, () => A(190)); P.vip = Array.from({length: 3}, () => A(220));
  P.sell = [A(220), A(220)]; P.buy = [A(220), A(220)]; P.walk = [A(220), A(220), A(220)]; P.kid = A(200);

  /* ---------- camera: one or two shots per line; t = when the line (or part) starts ---------- */
  const T1 = (i, u) => +AT(i, u).toFixed(2);
  cam = makeCamera(camera, [
    // hook at the venture site
    {t: 0, pos: [VX - 1, 9, 13.5], look: [VX - 0.9, 1.2, 0.4], fov: 60, to: {pos: [VX - 1.0, 2.3, 5.6], look: [VX - 1.1, 1.05, 0.3], fov: 54}, move: 4.0},
    {t: T1(1, 0.56), fly: 0.6, pos: [VX - 0.6, 1.3, 2.6], look: [VX - 1.5, 1.15, 0.4], fov: 42, to: {pos: [VX - 1.4, 1.28, 1.9]}, move: 2.4},
    {t: S(2), join: 'cut', pos: [VX + 2.6, 1.9, -0.4], look: [VX - 1.5, 1.1, 6.0], fov: 60, to: {pos: [VX + 0.4, 1.9, -0.6], look: [VX - 3, 1.1, 6.0]}, move: 3.0},
    {t: T1(2, 0.5), join: 'cut', pos: [VX + 0.2, 1.35, 2.1], look: [VX - 0.2, 1.15, 0.4], fov: 38, to: {pos: [VX + 0.05, 1.33, 1.7], fov: 34}, move: 2.4},
    // back in time: the hostel street from above
    {t: S(3), join: 'fade', pos: [-9, 15, 30], look: [-3, 1.5, 2], fov: 55, to: {pos: [-10, 9, 21], look: [-6, 1.2, 1]}, move: 2.2},
    // mess shed: watery dal
    {t: S(4), join: 'cut', pos: [-13.35, 1.28, -0.95], look: [-13.4, 0.92, 0.5], fov: 44, to: {pos: [-13.3, 1.35, -1.35], fov: 46}, move: 1.6},
    {t: T1(4, 0.5), fly: 0.6, pos: [-12.95, 1.8, -2.4], look: [-13.0, 0.95, 0.9], fov: 46, to: {pos: [-13.4, 1.65, -1.6]}, move: 2.0},
    // out of the gate: the bus
    {t: S(5), join: 'cut', pos: [-5, 6.8, 21], look: [0.6, 1.2, 5.5], fov: 56, to: {pos: [-3.5, 4.6, 16.5], look: [0.8, 1.2, 5.6], fov: 54}, move: 2.4},
    {t: S(6), fly: 0.9, pos: [3.6, 1.65, 13.0], look: [3.8, 1.4, 8.5], fov: 68, to: {pos: [8.6, 1.65, 13.0], look: [8.6, 1.4, 8.5]}, move: 3.6},
    {t: S(7), join: 'cut', pos: [-3.5, 1.35, 5.1], look: [0.4, 1.1, 5.8], fov: 46, to: {pos: [-2.7, 1.35, 5.15]}, move: 1.8},
    // the dream: the bus on the highway (tracked; bus follows the same easing)
    {t: S(8), join: 'cut', pos: [VX - 92, 2.4, HZ + 6.5], look: [VX - 98, 1.4, HZ - 1.8], fov: 58, to: {pos: [VX - 50, 2.4, HZ + 6.5], look: [VX - 56, 1.4, HZ - 1.8]}, move: 99},
    // boarding: brochures at the door
    {t: S(9), join: 'cut', pos: [0.1, 1.55, 2.9], look: [1.6, 1.2, 6.6], fov: 56, to: {pos: [0.6, 1.5, 3.7]}, move: 2.0},
    // venture site: the sun crowd and the AC tent
    {t: S(10), join: 'fade', pos: [VX - 4, 5.5, 13.0], look: [VX + 1, 0.9, 2], fov: 62, to: {pos: [VX + 3, 3.8, 12.5], look: [VX + 5, 0.9, 1]}, move: 4.5},
    {t: S(11), fly: 0.8, pos: [VX + 7.5, 1.42, 4.8], look: [VX + 7.85, 1.15, 1.4], fov: 44, to: {pos: [VX + 7.3, 1.4, 3.6], fov: 42}, move: 3.0},
    {t: S(12), fly: 0.6, pos: [VX + 6.3, 1.7, 4.6], look: [VX + 7.2, 1.1, 0.2], fov: 50, to: {pos: [VX + 6.5, 1.6, 2.6], look: [VX + 7.0, 1.05, -1.4]}, move: 2.6},
    {t: S(13), fly: 0.6, pos: [VX + 7.0, 1.25, -0.25], look: [VX + 7.0, 0.82, -1.3], fov: 48, to: {pos: [VX + 7.1, 1.38, 0.9], look: [VX + 7.0, 0.95, -1.5], fov: 44}, move: 2.4},
    {t: T1(13, 0.55), fly: 0.6, pos: [VX + 5.2, 1.6, 1.6], look: [VX + 7.0, 1.0, -1.4], fov: 46, to: {pos: [VX + 5.8, 1.5, 1.0]}, move: 2.0},
    // full bellies, return bus only at five
    {t: S(14), join: 'cut', pos: [VX + 10.5, 1.8, 1.9], look: [VX - 4, 1.2, 0.9], fov: 56, to: {pos: [VX + 9.0, 1.75, 2.0]}, move: 3.0},
    // the manager runs in with garlands
    {t: S(15), fly: 0.8, pos: [VX + 3.4, 1.65, 2.6], look: [VX - 3, 1.1, 0.4], fov: 56, to: {pos: [VX + 2.4, 1.6, 2.0]}, move: 3.0},
    {t: S(16), fly: 1.0, pos: [VX - 1.1, 2.3, 4.4], look: [VX - 1.2, 1.1, 0.4], fov: 54, to: {pos: [VX - 1.5, 2.1, 3.6]}, move: 2.0},
    {t: S(17), fly: 0.6, pos: [VX - 1.3, 2.0, 3.9], look: [VX - 1.3, 1.15, 0.4], fov: 52, to: {pos: [VX - 1.0, 1.9, 3.1]}, move: 2.0},
    {t: T1(17, 0.5), fly: 0.9, pos: [VX - 0.8, 3.4, 10.2], look: [VX - 0.9, 0.9, 0.4], fov: 50, to: {pos: [VX - 0.8, 3.0, 9.0]}, move: 2.4},
    // thirty people stare
    {t: S(18), join: 'cut', pos: [VX - 1.6, 2.5, -1.4], look: [VX - 5.0, 0.9, 5.5], fov: 62, to: {pos: [VX - 0.4, 2.4, -1.2], look: [VX + 2.2, 0.9, 5.5]}, move: 2.2},
    // the QR phone
    {t: S(19), join: 'cut', pos: [VX - 1.8, 1.35, 2.9], look: [VX - 2.05, 1.15, 0.5], fov: 46, to: {pos: [VX - 1.85, 1.32, 2.4], fov: 42}, move: 3.0},
    // Karthik's legs
    {t: S(20), join: 'cut', pos: [VX - 1.15, 0.45, 1.8], look: [VX - 1.2, 0.42, 0.4], fov: 46, to: {pos: [VX - 1.15, 1.15, 2.0], look: [VX - 1.2, 1.05, 0.4]}, move: 2.0},
    // the whisper
    {t: S(21), fly: 0.6, pos: [VX - 0.65, 1.38, 3.5], look: [VX - 0.72, 1.12, 0.4], fov: 44, to: {pos: [VX - 0.3, 1.36, 2.6], fov: 42}, move: 5.0},
    // pull back: trapped in the middle
    {t: S(22), fly: 0.6, pos: [VX - 0.7, 1.6, 3.2], look: [VX - 0.7, 1.0, 0.4], fov: 50, to: {pos: [VX - 0.7, 14, 13.5], look: [VX - 0.7, 0.6, 0.0], fov: 58}, move: 5.5},
  ], {total: TOTAL_S});
}

/* ---------- poses ---------- */
const walkQ = (q, yaw, f = FACE.calm) => rest({yaw, lean: yaw ? 0.08 : 0, hip: [0, 0.45 + Math.abs(Math.cos(q)) * 0.03], fA: [0.11 + Math.sin(q) * 0.18 * (yaw ? 1 : 0), 0.02 + Math.max(0, Math.cos(q)) * 0.11], fB: [-0.11 - Math.sin(q) * 0.18 * (yaw ? 1 : 0), 0.02 + Math.max(0, -Math.cos(q)) * 0.11], kB: yaw ? 1 : -1, hA: [0.27 + Math.sin(q) * 0.03, 0.46], hB: [-0.27 - Math.sin(q) * 0.03, 0.46], face: f});
const idle = (t, k, o = {}) => rest({tilt: 0.04 * Math.sin(t * 1.7 + k), hip: [0, 0.45 + 0.008 * Math.sin(t * 2.3 + k)], ...o});
const clapP = (t, k, f = FACE.laugh) => { const c = Math.abs(Math.sin(t * 9 + k)); return rest({tilt: 0.03 * Math.sin(t * 2 + k), hA: [0.04 + 0.12 * c, 0.74], hB: [-0.04 - 0.12 * c, 0.74], eA: 1, eB: -1, face: f}); };
// talk: mouth opens on syllables (a fake rhythm until the voice exists)
const talk = (t, k = 0) => clamp(0.35 + 0.45 * Math.abs(Math.sin(t * 13 + k)) * (0.6 + 0.4 * Math.sin(t * 3.1 + k)) - (Math.sin(t * 1.9 + k) > 0.85 ? 0.6 : 0));
const inQ = (t, i, a = 0, b = 1) => t >= AT(i, a) && t < AT(i, b);
const bulb = (c, hd, t, t0) => { const u = sm((t - t0) / 0.25), [x, y] = hd; if (u <= 0) return; c.save(); c.translate(x, y + 0.62); c.scale(u, u);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; line(c, '#ffd23c', 0.03, () => { c.moveTo(Math.cos(a) * 0.2, Math.sin(a) * 0.2 + 0.02); c.lineTo(Math.cos(a) * 0.29, Math.sin(a) * 0.29 + 0.02); }); }
  shape(c, '#fff3a0', () => c.arc(0, 0.04, 0.13, 0, TAU), 0.024); shape(c, '#b0b4bc', () => c.rect(-0.06, -0.16, 0.12, 0.09), 0.018); c.restore(); };
const shakeLines = (c, t) => { for (const s of [-1, 1]) for (let k = 0; k < 2; k++) line(c, INK, 0.014, () => { const x = s * (0.26 + k * 0.06), y = 0.25 + Math.sin(t * 30 + k) * 0.01; c.moveTo(x, y - 0.06); c.quadraticCurveTo(x + s * 0.03, y, x, y + 0.06); }); };

/* ---------- captions and graphics on top ---------- */
const WORDS = []; TEXT.forEach((text, i) => { const [t0, t1] = LINE[i], w = text.split(' '), wt = w.map((x) => x.length + 2), tot = wt.reduce((p, q) => p + q, 0); let a = t0; w.forEach((x, j) => { const b = a + (t1 - t0) * wt[j] / tot; WORDS.push([a, j === w.length - 1 ? b + 0.12 : b, x]); a = b; }); });
const out = document.createElement('canvas'); out.width = W * SCALE; out.height = H * SCALE; const cx = out.getContext('2d'); let fontOK = false;
const rrect = (x, y, w, h, r) => { cx.beginPath(); cx.roundRect(x, y, w, h, r); };
function caption(t) { const c = WORDS.find((q) => t >= q[0] && t < q[1]); if (!c) return; const u = sm((t - c[0]) / 0.1); cx.save(); cx.translate(W / 2, H * 0.85); cx.scale(0.8 + 0.2 * u, 0.8 + 0.2 * u); cx.globalAlpha = Math.min(1, u * 1.5);
  let fs = 118; cx.font = `800 ${fs}px NT`; while (cx.measureText(c[2]).width > W * 0.9 && fs > 60) { fs -= 6; cx.font = `800 ${fs}px NT`; }
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.lineWidth = 22; cx.strokeStyle = '#120a06'; cx.strokeText(c[2], 0, 0); cx.fillStyle = '#fffdf4'; cx.fillText(c[2], 0, 0); cx.restore(); }
function pop(t, a, b, fn) { if (t < a || t > b) return; const u = sm((t - a) / 0.25), d = sm((b - t) / 0.2); cx.save(); cx.globalAlpha = Math.min(u, d); fn(0.8 + 0.2 * u + Math.sin((t - a) * 9) * 0.03 * (1 - u)); cx.restore(); }
const bigText = (s, y, size, fill, k) => { cx.save(); cx.translate(W / 2, y); cx.scale(k, k); cx.font = `800 ${size}px NT, sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.lineWidth = size * 0.16; cx.strokeStyle = '#2a1204'; cx.strokeText(s, 0, 0); cx.fillStyle = fill; cx.fillText(s, 0, 0); cx.restore(); };
function phoneCard(k, lines, qr, px = W * 0.5, py = 640) { cx.save(); cx.translate(px, py); cx.scale(k, k); cx.rotate(-0.05); rrect(-210, -330, 420, 660, 50); cx.fillStyle = '#16161e'; cx.fill(); rrect(-185, -290, 370, 580, 20); cx.fillStyle = '#f4f8ff'; cx.fill();
  cx.fillStyle = '#2a7ae2'; cx.fillRect(-185, -290, 370, 70);
  if (qr) { cx.fillStyle = '#fff'; cx.fillRect(-140, -190, 280, 280); for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) { const f = (i < 7 && j < 7) || (i > 13 && j < 7) || (i < 7 && j > 13), on = f ? (Math.max(Math.abs(i % 14 - 3), Math.abs(j % 14 - 3)) !== 2) : ((i * 7 + j * 13 + i * j * 3) % 7) < 3; if (on) { cx.fillStyle = '#111'; cx.fillRect(-126 + i * 12, -176 + j * 12, 12, 12); } } }
  lines.forEach(([s, y, size, col]) => { cx.font = `800 ${size}px NT, sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = col; cx.fillText(s, 0, y); }); cx.restore(); }
function gfx(t) {
  pop(t, AT(1, 0.6), E(1) + 0.1, (k) => phoneCard(k, [['₹50,000', 170, 92, '#c8201c'], ['టోకెన్', 245, 50, '#123']], true));
  pop(t, AT(2, 0.55), E(2) + 0.2, (k) => phoneCard(k * 0.72, [['బ్యాలెన్స్', -120, 56, '#123'], ['₹47', 20, 170, '#c8201c']], false, W * 0.74, 520));
  pop(t, AT(19, 0.3), E(19) + 0.1, (k) => phoneCard(k * 0.8, [['₹50,000', 170, 92, '#c8201c'], ['టోకెన్', 245, 50, '#123']], true, W * 0.7, 560));
  pop(t, S(3) - 0.15, S(3) + 0.9, (k) => { cx.save(); cx.translate(W / 2, 700); cx.scale(k * 1.2, k * 1.2); for (const dx of [-60, 30]) { cx.beginPath(); cx.moveTo(dx + 60, -60); cx.lineTo(dx - 20, 0); cx.lineTo(dx + 60, 60); cx.closePath(); cx.fillStyle = '#fff'; cx.fill(); cx.lineWidth = 10; cx.strokeStyle = '#2a1204'; cx.stroke(); } cx.restore(); });
  // L6: the board text, exactly as in the script
  [['ఫ్రీ ఏసీ బస్!', 0.0, '#ffffff'], ['ఫ్రీ మటన్ బిర్యానీ!', 0.3, '#ffd23c'], ['సండే వెంచర్ విజిట్!', 0.62, '#9fd8ff']].forEach(([s, u, col], i) => pop(t, AT(6, u), E(6) + 0.3, (k) => bigText(s, 430 + i * 150, 104, col, k)));
  // L8: a dream frame (thought cloud edge and dots), biryani pot pops
  if (where(t) === 'B') { const u = sm((t - S(8)) / 0.3) * sm((S(9) - t) / 0.2); cx.save(); cx.globalAlpha = u; const g = cx.createRadialGradient(W / 2, H * 0.45, W * 0.38, W / 2, H * 0.45, W * 0.95); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, x = W / 2 + Math.cos(a) * W * 0.52, y = H * 0.45 + Math.sin(a) * H * 0.43; cx.beginPath(); cx.arc(x, y, 70 + 25 * Math.sin(i * 2.3 + t * 2), 0, TAU); cx.fillStyle = '#fff'; cx.fill(); }
    for (const [x, y, r] of [[200, 1540, 26], [150, 1610, 18], [110, 1665, 12]]) { cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fill(); } cx.restore(); }
  pop(t, AT(8, 0.35), E(8), (k) => { cx.save(); cx.translate(W * 0.74, 470 + Math.sin(t * 4) * 8); cx.scale(k * 1.5, k * 1.5); cx.beginPath(); cx.ellipse(0, 20, 95, 72, 0, 0, TAU); cx.fillStyle = '#8a4418'; cx.fill(); cx.lineWidth = 8; cx.strokeStyle = '#2a1204'; cx.stroke(); cx.beginPath(); cx.ellipse(0, -30, 80, 30, 0, 0, TAU); cx.fillStyle = '#f2a238'; cx.fill(); cx.stroke(); for (let i = 0; i < 3; i++) { cx.beginPath(); cx.moveTo(-30 + i * 30, -70); cx.bezierCurveTo(-45 + i * 30, -100, -15 + i * 30, -120, -30 + i * 30, -150 - 8 * Math.sin(t * 5 + i)); cx.lineWidth = 7; cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.stroke(); } cx.restore(); });
  // L14: return bus at five
  pop(t, AT(14, 0.45), E(14) + 0.2, (k) => { cx.save(); cx.translate(W * 0.5, 560); cx.scale(k, k); cx.beginPath(); cx.arc(0, 0, 150, 0, TAU); cx.fillStyle = '#fff'; cx.fill(); cx.lineWidth = 16; cx.strokeStyle = '#2a1204'; cx.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cx.beginPath(); cx.moveTo(Math.cos(a) * 120, Math.sin(a) * 120); cx.lineTo(Math.cos(a) * 138, Math.sin(a) * 138); cx.lineWidth = 8; cx.stroke(); }
    const hA = (5 / 12) * TAU - Math.PI / 2, mA = -Math.PI / 2; cx.lineCap = 'round'; cx.lineWidth = 16; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(hA) * 75, Math.sin(hA) * 75); cx.stroke(); cx.lineWidth = 10; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(mA) * 110, Math.sin(mA) * 110); cx.stroke(); cx.restore(); bigText('5:00 PM', 790, 96, '#ffd23c', k); });
  pop(t, AT(22, 0.35), E(22) + 0.3, (k) => { cx.save(); cx.translate(W * 0.5, 600 + Math.sin(t * 6) * 10); cx.rotate(0.12 * Math.sin(t * 5)); cx.scale(k, k); cx.font = '800 330px NT, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = 30; cx.lineJoin = 'round'; cx.strokeStyle = '#2a1204'; cx.strokeText('?', 0, 0); cx.fillStyle = '#ffd23c'; cx.fillText('?', 0, 0); cx.restore(); });
  pop(t, S(23), TOTAL_S + 1, (k) => { bigText('పార్ట్ 2', 470, 150, '#ffd23c', k); const press = sm((t - AT(23, 0.75)) / 0.2), done = t > AT(23, 0.78); cx.save(); cx.translate(W / 2 - 40, 680); const s2 = k * (1 - 0.06 * Math.sin(press * Math.PI)); cx.scale(s2, s2); rrect(-300, -80, 600, 160, 80); cx.fillStyle = done ? '#7d7770' : '#e22b2b'; cx.fill(); cx.lineWidth = 10; cx.strokeStyle = '#2a1204'; cx.stroke();
    cx.font = '800 60px NT'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText(done ? 'సబ్‌స్క్రైబ్డ్' : 'సబ్‌స్క్రైబ్', 20, 4);
    cx.save(); cx.translate(380, 0); cx.rotate(done ? Math.sin((t - AT(23, 0.78)) * 18) * 0.35 * Math.max(0, 1 - (t - AT(23, 0.78))) : 0); cx.beginPath(); cx.moveTo(-34, 30); cx.quadraticCurveTo(-34, -40, 0, -46); cx.quadraticCurveTo(34, -40, 34, 30); cx.lineTo(44, 40); cx.lineTo(-44, 40); cx.closePath(); cx.fillStyle = '#ffd23c'; cx.fill(); cx.lineWidth = 8; cx.strokeStyle = '#2a1204'; cx.stroke(); cx.beginPath(); cx.arc(0, 52, 11, 0, 7); cx.fillStyle = '#2a1204'; cx.fill(); cx.restore(); cx.restore(); });
}

/* ---------- one frame ---------- */
const face2cam = (a) => { a.root.rotation.y = Math.atan2(camera.position.x - a.root.position.x, camera.position.z - a.root.position.z); };
function show(a, sp, x, z, pose, y = 0.012) { a.root.visible = true; a.root.position.set(x, y, z); face2cam(a); a.draw((c) => drawStick(c, sp, pose)); }
const path = (pts, u) => { u = clamp(u) * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(u)), f = u - i; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; };
const wrapX = (t, speed, off, len = 80) => ((((t * speed + off) % len) + len) % len) - len / 2;

function people(t) {
  ACT.forEach((a) => { a.root.visible = false; });
  const pl = where(t), V = (x) => VX + x;
  if (pl === 'A') {
    // street life at the hostel: shop sellers and buyers, walkers on the pavement
    const busy = (k) => idle(t, k, {lean: 0.03, hA: [0.27, 0.62 + 0.07 * Math.sin(t * 3 + k)], hB: [-0.27, 0.6 + 0.07 * Math.sin(t * 3.4 + k)], face: FACE.calm});
    const buyP = (k) => idle(t, k, {lean: 0.05, hA: [0.36 + 0.07 * Math.sin(t * 2.2 + k), 0.55 + 0.1 * Math.sin(t * 2.2 + k + 1)], face: FACE.calm});
    show(P.sell[0], K.CROWD[9], -7, 16.3, busy(0), 0.14); show(P.sell[1], K.CROWD[4], 5, 16.3, busy(2), 0.14);
    show(P.buy[0], K.CROWD[6], -6.2, 14.6, buyP(1)); show(P.buy[1], K.CROWD[7], 5.8, 14.6, buyP(3));
    [[0, K.CROWD[0], 1.2, -6], [1, K.CROWD[5], -1.0, 10], [2, K.CROWD[10], 0.9, 25]].forEach(([i, sp, sp2, off]) => { const x = wrapX(t, sp2 * 1.3, off, 50); show(P.walk[i], sp, x, 14.0 + i * 0.3, walkQ(t * 4.6 + i, Math.sign(sp2))); });
  }
  if (pl === 'A' && t < S(5)) {   // L3-L4: the mess
    const kp = [-13.4, 0.95], bp = [-12.55, 0.95], dalU = span(t, AT(4, 0.25), AT(4, 0.7)), sad = t > AT(4, 0.45);
    show(P.kar, K.KARTHIK, ...kp, idle(t, 0, {face: sad ? FACE.sad : FACE.flat, hA: [0.2, 0.55], hB: [-0.2, 0.55], tilt: sad ? -0.08 : 0.02}), 0.15);
    show(P.bal, K.BALU, ...bp, idle(t, 1, {face: sad ? face('angry', {mouth: 'frown'}) : FACE.flat, hA: [0.25, 0.6], hB: [-0.15, 0.7], eB: 1}), 0.15);
    show(P.boy, K.CROWD[1], -14.3, 0.95, idle(t, 2, {face: FACE.flat, hA: [0.2, 0.6 + 0.08 * Math.abs(Math.sin(t * 3))]}), 0.15);
    show(P.boy2, K.CROWD[8], -11.7, 2.4, idle(t, 4, {face: FACE.flat, hA: [0.2, 0.6 + 0.08 * Math.abs(Math.sin(t * 3.3))]}), 0.15);
    const cx0 = lerp(-15.5, -11.7, span(t, S(3), AT(4, 0.2))); const ladling = t > AT(4, 0.2) && t < AT(4, 0.75);
    show(P.cook, K.COOK, cx0, 0.3, ladling ? idle(t, 3, {face: FACE.flat, lean: 0.1, hA: [0.05 + 0.08 * Math.sin(t * 6), 0.62], eA: -1, over: (c, h) => K.ladle(c, h.A)}) : walkQ(t * 4.6, 1, FACE.flat), 0.15);
    P.table.userData.setDal(0.3 + dalU * 1.0);
  } else if (pl === 'A') {      // L5-L9: out of the gate, the bus
    P.table.userData.setDal(1.25);
    const step = t < S(6) ? span(t, S(5), AT(5, 0.7)) : 1, kp = path([[-0.3, 2.2], [-0.4, 4.9], [-0.6, 5.35]], step), bp = path([[0.6, 1.6], [0.5, 4.8], [0.9, 6.2]], step), walking = t < AT(5, 0.7);
    let fk = FACE.shock, fb = FACE.shock;
    if (t >= S(7)) { fk = FACE.laugh; fb = FACE.sneak; }
    if (t >= S(9)) { fk = FACE.laugh; fb = FACE.proud; }
    const ideaK = (c, h, hd) => bulb(c, hd, t, AT(7, 0.15)), ideaB = (c, h, hd) => bulb(c, hd, t, AT(7, 0.3));
    if (t < S(9)) {
      show(P.kar, K.KARTHIK, ...kp, walking ? walkQ(t * 5, 1, FACE.sad) : idle(t, 0, {face: fk, hA: t >= S(7) ? [0.3, 0.85] : [0.25, 0.5], eA: t >= S(7) ? -1 : 1, over: t >= S(7) && t < S(8) ? ideaK : undefined}));
      show(P.bal, K.BALU, ...bp, walking ? walkQ(t * 5 + 1, 1, FACE.flat) : idle(t, 1, {face: fb, hB: t >= S(7) ? [-0.12, 0.62] : [-0.27, 0.46], over: t >= S(7) && t < S(8) ? ideaB : undefined}));
    } else {                     // L9 boarding: agent on the step hands brochures
      const got = t > AT(9, 0.45), give = span(t, AT(9, 0.2), AT(9, 0.5));
      show(P.agent, K.AGENT, 1.75, 6.95, idle(t, 2, {face: FACE.laugh, lean: 0.12, hA: [0.25 + 0.15 * give, 0.55 + 0.1 * give], hB: [-0.25 - 0.15 * give, 0.55], over: (c, h) => { if (!got) { K.brochure(c, h.A, 1); K.brochure(c, h.B, 1); } }}), 0.42);
      show(P.kar, K.KARTHIK, 0.75, 5.55, idle(t, 0, {face: fk, hA: [0.3, 0.62], over: (c, h) => got && K.brochure(c, h.A)}));
      show(P.bal, K.BALU, 2.45, 5.8, idle(t, 1, {face: fb, lean: -0.06, hB: [-0.3, 0.62], over: (c, h) => got && K.brochure(c, h.B)}));
    }
  }
  if (pl !== 'C') return;
  /* ----- venture site ----- */
  const hook = t < S(3), climax = t >= S(15) || hook;
  // the crowd: 20 in the sun chairs, 10 standing; they fan and sweat, clap in the hook and L17, stare in L18-L22
  const clapping = (hook && t < AT(2, 0.55)) || inQ(t, 17, 0.35, 1);
  const staring = t >= S(18) || (hook && t >= AT(2, 0.55));
  P.crowd.forEach((a, i) => { const sp = K.CROWD[i % K.CROWD.length], k = i * 1.37; let x, z;
    if (i < 20) [x, z] = P.seats[i]; else { const j = i - 20; x = j < 5 ? V(-7.6) + (j % 2) * 0.5 : V(4.6) + (j % 2) * 0.4; z = 3.2 + (j % 5) * 1.25; }
    let pose;
    if (clapping) pose = clapP(t, k, i % 3 ? FACE.laugh : FACE.calm);
    else if (staring) pose = idle(t, k, {face: i % 4 ? FACE.shock : face('shock', {px: 1}), hA: i % 5 === 0 ? [0.1, 0.95] : [0.27, 0.46], eA: i % 5 === 0 ? -1 : 1});
    else { const m = i % 4 === 2 && i < 10 ? 3 : i % 4; pose = idle(t, k, {face: face(m === 1 ? 'sad' : 'flat', {sweat: 1}), hA: m === 0 ? [0.28, 0.75] : m === 2 ? [0.15, 0.55] : [0.27, 0.46], eA: m === 0 ? -1 : 1,
      over: (c, h, hd) => { if (m === 0) K.fanWith(c, h.A, t, k); else if (m === 2) K.umbrella(c, h.A, ['#1a1a26', '#c22a2a', '#2a5ab8'][i % 3]); K.heat(c, hd, t, k); }}); }
    show(a, sp, x, z, pose); });
  // VIP guests in the tent, eating
  [[V(11.0), -1.75, 2], [V(9.2), -3.4, 3], [V(11.7), -1.6, 6]].forEach(([x, z, s], i) => show(P.vip[i], K.CROWD[s], x, z, idle(t, i, {face: FACE.laugh, hA: [0.2, 0.62 + 0.1 * Math.abs(Math.sin(t * 4 + i))], over: (c, h) => K.plate(c, [h.A[0], h.A[1] - 0.05], 0.7)})));
  // waiters at the buffet; one brings more plates in L13
  show(P.wait1, K.WAITER, V(8.4), -5.2, idle(t, 5, {face: FACE.calm, hA: [0.3, 0.62 + 0.05 * Math.sin(t * 3)], over: (c, h) => K.ladle(c, h.A)}));
  const wPath = t >= S(13) && t < E(13) ? path([[V(9.6), -3.9], [V(7.9), -1.9], [V(7.9), -1.9], [V(9.6), -3.9]], (t - S(13)) / (E(13) - S(13))) : [V(9.8), -5.2];
  show(P.wait2, K.WAITER, ...wPath, idle(t, 6, {face: FACE.laugh, lean: 0.05, hA: [0.3, 0.7], eA: -1, over: (c, h) => K.plate(c, h.A, 1, 1)}));
  // a kid running between the chairs
  { const u = (t * 0.12) % 1, x = V(-6) + Math.sin(u * TAU) * 5, z = 8.8 + Math.cos(u * TAU) * 0.6; show(P.kid, K.CROWD[11], x, z, walkQ(t * 7, Math.cos(u * TAU) > 0 ? 1 : -1, FACE.laugh)); }
  // the agent: at the tent entrance (L10-L12), then near the buffet
  if (t >= S(10) && t < S(14)) { const bow = inQ(t, 12, 0.0, 0.5) ? Math.abs(Math.sin((t - S(12)) * 6)) : 0, ax = t < S(12) ? V(8.5) : lerp(V(8.5), V(7.9), span(t, S(12), AT(12, 0.6))), az = t < S(12) ? 1.3 : lerp(1.3, -0.4, span(t, S(12), AT(12, 0.6)));
    show(P.agent, K.AGENT, ax, az, idle(t, 2, {face: t >= S(11) ? FACE.laugh : FACE.calm, lean: 0.06 + bow * 0.4, tilt: bow * 0.2, hA: [0.3, 0.5 + 0.15 * bow], hB: [-0.3, 0.5]})); }
  // Karthik and Balu
  let kp, bp, kPose, bPose;
  if (hook || t >= S(15)) {
    kp = [V(-1.2), 0.4]; bp = [V(-0.25), 0.45];
    const g = hook ? 1 : span(t, AT(17, 0.25), AT(17, 0.4)), crown = false;
    const kf = hook ? (t < AT(1, 0.56) ? face('laugh', {sweat: 1}) : FACE.scared) : t < S(16) ? FACE.shock : t < S(18) ? face('laugh', {sweat: 1}) : t < S(20) ? FACE.scared : FACE.scared;
    const bf = hook ? (t < AT(2, 0.5) ? FACE.proud : FACE.scared) : t < S(16) ? FACE.shock : t < S(18) ? FACE.proud : t < S(19) ? face('scared', {sweat: 1}) : FACE.scared;
    const shake = t >= S(20) && t < E(21), q = t * 34;
    kPose = idle(t, 0, {face: inQ(t, 21, 0.22, 0.93) ? face('scared', {talk: talk(t) * 0.6, sweat: 1}) : kf, garland: g, lean: inQ(t, 21, 0.15, 1) ? 0.18 : 0, tilt: inQ(t, 21, 0.15, 1) ? 0.25 : 0,
      fA: shake ? [0.11 + Math.sin(q) * 0.03, 0.02] : [0.11, 0.02], fB: shake ? [-0.11 - Math.sin(q + 1) * 0.03, 0.02] : [-0.11, 0.02], kA: 1, kB: -1, hip: shake ? [Math.sin(q) * 0.01, 0.44] : [0, 0.45],
      hA: inQ(t, 21, 0.15, 1) ? [0.2, 0.95] : [0.25, 0.5], eA: inQ(t, 21, 0.15, 1) ? -1 : 1, over: (c) => shake && shakeLines(c, t)});
    bPose = idle(t, 1, {face: bf, garland: g, lean: -0.05, hA: t >= S(17) && t < S(18) ? [0.3, 0.85] : [0.27, 0.46], eA: t >= S(17) && t < S(18) ? -1 : 1, over: (c, h) => { if (hook && t >= AT(2, 0.5)) K.phoneLow(c, h.B); }, hB: hook && t >= AT(2, 0.5) ? [-0.12, 0.72] : [-0.27, 0.46]});
  } else if (t < S(11)) {        // L10: off the bus, walking to the tent
    const u = span(t, S(10), E(10) - 0.2); kp = path([[V(-13.6), 8.2], [V(-2), 9.4], [V(6.4), 3.6]], u); bp = path([[V(-12.6), 8.4], [V(-1), 9.6], [V(7.3), 3.4]], u);
    const w = u < 1; kPose = w ? walkQ(t * 5, 1, FACE.calm) : idle(t, 0, {face: FACE.calm}); bPose = w ? walkQ(t * 5 + 1, 1, t > AT(10, 0.5) ? FACE.smug : FACE.calm) : idle(t, 1, {face: FACE.smug});
  } else if (t < S(13)) {        // L11 boast at the entrance, L12 led in like kings
    const inU = span(t, AT(12, 0.25), E(12)); kp = [lerp(V(6.9), V(6.6), inU), lerp(2.0, -1.75, inU)]; bp = [lerp(V(7.6), V(7.4), inU), lerp(1.9, -1.75, inU)];
    const boast = inQ(t, 11, 0.0, 0.86), crown = t > AT(12, 0.3);
    kPose = inU > 0 && inU < 1 ? walkQ(t * 5, -1, FACE.laugh) : idle(t, 0, {face: boast ? FACE.scared : FACE.laugh, hA: [0.2, 0.55]});
    bPose = inU > 0 && inU < 1 ? walkQ(t * 5 + 1, -1, FACE.proud) : idle(t, 1, {face: boast ? face('smug', {talk: talk(t, 1)}) : FACE.proud, lean: boast ? -0.12 : 0, hA: boast ? [0.36, 0.78] : [0.27, 0.46], eA: boast ? -1 : 1, hB: boast ? [-0.2, 0.5] : [-0.27, 0.46]});
    if (crown) { P._crown = true; }
  } else if (t < S(14)) {        // L13 eating
    kp = [V(6.6), -1.75]; bp = [V(7.4), -1.75]; const e = (t - S(13)) / (E(13) - S(13));
    kPose = idle(t, 0, {face: FACE.laugh, hA: [0.12, 0.6 + 0.12 * Math.abs(Math.sin(t * 7))], eA: -1, hB: [-0.2, 0.5], over: (c, h) => e > 0.5 && K.bottle(c, h.B)});
    bPose = idle(t, 1, {face: e > 0.6 ? face('laugh', {mouth: 'laugh'}) : FACE.proud, hA: [0.12, 0.62 + 0.12 * Math.abs(Math.sin(t * 8 + 1))], eA: -1});
  } else {                       // L14 walking out, full
    const u = span(t, S(14), E(14)); kp = path([[V(6.6), -1.75], [V(6.4), 1.4], [V(2), 1.0], [V(-1.2), 0.4]], u); bp = path([[V(7.4), -1.75], [V(7.3), 1.3], [V(3), 1.1], [V(-0.25), 0.45]], u);
    const full = (sp) => rest({...walkQ(t * 3.5, -1, FACE.proud), hA: [0.18, 0.3], hB: [-0.18, 0.3]}); kPose = full(); bPose = full();
  }
  const crowned = t > AT(12, 0.3) && t < S(15);
  show(P.kar, crowned ? {...K.KARTHIK, hat: 'crown'} : K.KARTHIK, kp[0], kp[1], kPose); show(P.bal, crowned ? {...K.BALU, hat: 'crown'} : K.BALU, bp[0], bp[1], bPose);
  // the manager and the cameraman (hook and L15-L23)
  if (climax) {
    const run = !hook && t < AT(15, 0.85), mp = hook ? [V(-2.2), 0.5] : path([[V(-9.5), 2.4], [V(-2.2), 0.5]], span(t, AT(15, 0.25), AT(15, 0.85)));
    const quote17 = inQ(t, 17, 0, 0.97), quote19 = inQ(t, 19, 0.42, 0.95), hasMic = hook || t > AT(16, 0.5), phone = (hook && t >= AT(1, 0.56)) || t >= S(19);
    let mPose;
    if (run || (!hook && t < AT(15, 0.25))) mPose = !hook && t < AT(15, 0.25) ? idle(t, 7, {face: FACE.calm}) : rest({...walkQ(t * 9, 1, face('laugh')), lean: 0.2, hA: [0.35, 0.85], eA: -1, over: (c, h) => { K.garlandHang(c, h.A); K.garlandHang(c, [h.A[0] - 0.05, h.A[1] - 0.04]); }});
    else if (!hook && t < S(16)) mPose = idle(t, 7, {face: FACE.laugh, hA: [0.3, 0.7], over: (c, h) => K.garlandHang(c, h.A)});
    else if (!hook && t < S(17)) mPose = idle(t, 7, {face: face('shout'), hA: inQ(t, 16, 0, 0.5) ? [0.3, 1.0 + 0.08 * Math.sin(t * 14)] : [0.22, 0.85], eA: -1, over: (c, h) => hasMic && K.mic(c, h.A)});
    else { const g = t < AT(17, 0.4) && !hook; mPose = idle(t, 7, {face: quote17 || quote19 ? face('shout', {talk: talk(t, 2)}) : FACE.laugh, hA: [0.22, 0.88], eA: -1, hB: phone ? [-0.1, 0.78] : g ? [-0.3, 0.75] : [-0.27, 0.46], over: (c, h) => { K.mic(c, h.A); if (phone) K.qrPhone(c, h.B, 1.2); else if (g) K.garlandHang(c, h.B); }}); }
    show(P.mgr, K.MANAGER, mp[0], mp[1], mPose);
    const cRun = !hook && t < S(17), cp = hook ? [V(1.8), 2.2] : path([[V(6.5), 2.6], [V(1.8), 2.2]], span(t, AT(16, 0.3), E(16)));
    if (hook || t > AT(16, 0.25)) show(P.cam, K.CAMMAN, cp[0], cp[1], cRun && t < E(16) ? rest({...walkQ(t * 8, -1, FACE.calm), hA: [0.25, 0.85], eA: -1, over: (c, h, hd) => K.videoCam(c, h.A, hd)}) : idle(t, 8, {face: FACE.neutral, hA: [0.25, 0.85], eA: -1, over: (c, h, hd) => K.videoCam(c, h.A, hd)}));
  }
}

window.frame = (t) => {
  cam.set(t);
  const pl = where(t);
  // focus the sun's shadow on the place being shot
  if (pl === 'A') FOCUS.set(t < S(5) ? -12 : 1, 0, t < S(5) ? -1 : 6); else if (pl === 'B') FOCUS.set(camera.position.x - 6, 0, HZ); else FOCUS.set(VX + 2, 0, 1);
  world.sun.target.position.copy(FOCUS);
  // the bus: parked at the hostel, dreamed on the highway, parked at the venture
  const b = P.bus;
  if (pl === 'B') { const u = sm((t - S(8)) / (S(9) - S(8))), x = lerp(VX - 98, VX - 56, u); b.position.set(x, P.hw.userData.top ?? 0.06, HZ - 1.8); b.rotation.y = 0; b.userData.setRoll(x); b.userData.setDoor(0); }
  else if (pl === 'A') { b.position.set(6, 0.06, 8); b.rotation.y = Math.PI; b.userData.setRoll(0); b.userData.setDoor(t >= S(9) ? span(t, S(9), AT(9, 0.2)) : 0); }
  else { b.position.set(VX - 10, 0, 10); b.rotation.y = Math.PI; b.userData.setDoor(1); }
  // traffic
  { const xa = wrapX(t, -6, 10, 70); P.autoA.position.x = xa; P.autoA.userData.setRoll(-xa); const xc = wrapX(t, 8, -20, 70); P.carA.position.x = xc; P.carA.userData.setRoll(xc);
    const xh = VX - 30 + wrapX(t, -9, 0, 120); P.autoH.position.x = xh; P.autoH.userData.setRoll(-xh); const xh2 = VX - 30 + wrapX(t, -11, 50, 120); P.carH.position.x = xh2; P.carH.userData.setRoll(-xh2); const xh3 = VX - 30 + wrapX(t, 10, 20, 120); P.carH2.position.x = xh3; P.carH2.userData.setRoll(xh3); }
  // food on table 1: two plates each (heap shrinks, refills once, empty plates stack up)
  const e = clamp((t - S(13)) / (E(13) - S(13)));
  [0, 1, 2, 3].forEach((i) => { const done = t >= E(13); const round = e < 0.5 ? e * 2 : (e - 0.5) * 2; P.t1.userData.setFood(i, t < S(13) ? 1 : done ? 0.05 : 1 - 0.95 * round); P.t1.userData.setStack(i, t < S(13) ? 0 : e > 0.5 || done ? 1 : 0); });
  // camera flashes in L17 and the hook
  const fl = (t < S(3) || inQ(t, 17, 0.3, 1)) ? Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 7.1)) ** 8 : 0; P.flash.material.opacity = fl * 0.9; P.flash.scale.setScalar(0.8 + fl); P.flash.position.set(VX + 2.05, 1.32, 2.45);
  people(t);
  const m = world.update(t); ACT.forEach((a) => a.card.material.color.copy(m.char));
  grade.render(scene, camera, m.grade, cam.fade(t));
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, out.width, out.height); cx.drawImage(renderer.domElement, 0, 0); cx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  if (fontOK) { gfx(t); caption(t); }
  return out.toDataURL('image/jpeg', 0.93);
};
window.TOTAL = Math.round(TOTAL_S * 24); window.FPS = 24; window.LINES = LINE;
new FontFace('NT', `url(${fontUrl})`, {weight: '800'}).load().then((f) => { document.fonts.add(f); fontOK = true; }).catch((e) => console.error('font', e)).finally(() => {
  build(); window.placeReport = () => checkPlacement(cam.keys({every: 0.5})); window.camReport = () => cam.check(); window.done = true; });
