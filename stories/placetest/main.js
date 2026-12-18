// Placement checker test: this scene is wrong ON PURPOSE. The checker must report every fault below.
import {THREE} from '../../engine/common.js';
import {place, checkPlacement} from '../../engine/place.js';
import tree from '../../engine/assets/nature/tree.js';
import palm from '../../engine/assets/nature/palm.js';
import rails from '../../engine/assets/props/rails.js';
import steamLoco from '../../engine/assets/vehicles/steamLoco.js';
import bike from '../../engine/assets/vehicles/bike.js';
const scene = new THREE.Scene();
const track = place(scene, rails({length: 30}), {z: -3, name: 'rails', ground: true});
place(scene, steamLoco(), {x: -1, y: 0.1, z: -3, on: track, name: 'loco'});           // fault 1: sinks into the rails
place(scene, tree({height: 4}), {x: 6, y: 0.5, z: -8, name: 'treeFloat'});            // fault 2: floats
place(scene, tree({height: 5}), {x: -6, z: -8, name: 'treeA'});
place(scene, tree({height: 5, seed: 2}), {x: -6.5, z: -8.3, name: 'treeB'});          // fault 3: overlaps treeA
place(scene, palm({height: 6}), {x: 0, z: 40, name: 'palmBehind'});                   // fault 4: never in view
place(scene, bike({paint: 'teal'}), {x: -2.6, z: 3, name: 'bike'});                   // fine
const cams = [{name: 'wide', pos: [0, 2.4, 17], look: [0, 2.2, -3], fov: 60}, {name: 'insideTree', pos: [-6, 2, -8], look: [0, 1.5, -3], fov: 60}];  // fault 5: camera inside a tree, plain ground in the front
window.placeReport = () => checkPlacement(cams); window.done = true;
