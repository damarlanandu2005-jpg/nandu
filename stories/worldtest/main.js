// World test: library assets plus a lamp. No hand-set light anywhere: the world rig (hour, rain, wind) does it all.
import {THREE} from '../../engine/common.js';
import {CAST, FACE, drawStick, rest} from '../../engine/stick.js';
import {actor} from '../../engine/actor.js';
import {paintTex, paintAll} from '../../engine/look.js';
import {makeGrade} from '../../engine/grade.js';
import {makeWorld} from '../../engine/world.js';
import {makeCamera} from '../../engine/camera.js';
import {place, checkPlacement} from '../../engine/place.js';
import bike from '../../engine/assets/vehicles/bike.js';
import steamLoco from '../../engine/assets/vehicles/steamLoco.js';
import tree from '../../engine/assets/nature/tree.js';
import palm from '../../engine/assets/nature/palm.js';
import rails from '../../engine/assets/props/rails.js';
import streetLamp from '../../engine/assets/props/streetLamp.js';
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); renderer.setSize(W * SCALE, H * SCALE); document.body.append(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, W / H, 0.05, 500); camera.layers.enableAll();
const timeline = [{t: 0, hour: 7, rain: 0, wind: 0.25, dir: 15}, {t: 3, hour: 12, wind: 0.3, dir: 15}, {t: 6, hour: 18, wind: 0.5, dir: 20}, {t: 8, hour: 20.5, rain: 0.2, wind: 0.6, dir: 20}, {t: 11, hour: 22, rain: 1, wind: 0.85, dir: 25}, {t: 12, hour: 22.2, rain: 1, wind: 0.9, dir: 25}];
const world = makeWorld({renderer, scene, camera, timeline, focus: new THREE.Vector3(0, 0, -2)}), grade = makeGrade(renderer, Math.round(W * SCALE), Math.round(H * SCALE));
const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({map: paintTex('earth', {repeat: [40, 40]}), roughness: 1})); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr);
const track = place(scene, rails({length: 40}), {z: -3, name: 'rails', ground: true});
const loco = place(scene, steamLoco(), {x: -1.3, z: -3, on: track, name: 'loco'});
place(scene, tree({height: 7}), {x: -7, z: -9, name: 'bigTree'});
place(scene, tree({height: 2, seed: 4}), {x: 3.8, z: 3.5, name: 'sapling'});
place(scene, tree({height: 2.6, seed: 7}), {x: -1.7, z: 9, name: 'saplingL'});
place(scene, tree({height: 3.4, seed: 9}), {x: 2.1, z: 10.5, name: 'treeR'});
place(scene, palm({height: 6}), {x: 6.5, z: -8, name: 'palm'});
place(scene, bike({paint: 'teal', size: 0.9}), {x: -2.6, z: 3, name: 'bike'});
place(scene, streetLamp(), {x: 1.6, z: 1.2, name: 'lampA'});
place(scene, streetLamp({phase: 2}), {x: -5.5, z: -6, face: Math.PI, name: 'lampB'});
paintAll(scene); world.register(scene);
const man = actor(scene); man.root.position.set(-0.4, 0, 3.2);
const cam = makeCamera(camera, [
  {t: 0, pos: [0, 2.4, 17], look: [0, 2.2, -3], fov: 60},                                                          // wide
  {t: 3, pos: [-0.5, 1.5, 7.5], look: [-0.4, 1.3, 3.2], fov: 42, to: {pos: [-0.4, 1.4, 6.2]}},                    // close on the man, slow push-in
  {t: 6, fly: 0.95, pos: [-9, 2.6, 3], look: [-1.3, 2, -3], fov: 55, to: {pos: [-6, 2.6, 4]}},                                // side look at the engine
  {t: 9, pos: [0, 2.4, 17], look: [0, 2.2, -3], fov: 60, join: 'fade'}], {total: 12});                             // back to wide after a soft fade
window.frame = (t) => { cam.set(t); const m = world.update(t);
  man.root.rotation.y = Math.atan2(camera.position.x + 0.4, camera.position.z - 3.2); man.card?.material.color.copy(m.char); man.draw((c) => drawStick(c, CAST.man, rest({face: FACE.calm})));
  grade.render(scene, camera, m.grade, cam.fade(t)); return renderer.domElement.toDataURL('image/jpeg', 0.93); };
window.placeReport = () => checkPlacement(cam.keys({every: 0.5})); window.camReport = () => cam.check();
window.TOTAL = 288; window.FPS = 24; window.done = true;
