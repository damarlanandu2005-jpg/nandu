// Ceiling or wall light. tubeLight({kind:'tube'|'bulb'|'bulkhead', length, base, on}). Origin at the ceiling (tube, bulb) or the wall surface (bulkhead, wall behind, -z).
// userData.lamp = {light, bulb, glow, base, flicker, phase}: the world switches it on at dusk, same as streetLamp. on:1 shows it lit (for sheets).
import {THREE, P, glow, glass, add, group} from '../_kit.js';
import {bx, cyl, tube, dotT, sprite} from '../../common.js';
export default function tubeLight({kind = 'tube', length = 1.2, base = 14, flicker = 0.03, phase = 0, on = 0} = {}) {
  const g = group(), white = P('#f0ede4', 'plasticwhite', 0.4), grey = P('#8c9298', 'steel', 0.35, 0.5), black = P('#16161a', 'glossblack', 0.4);
  const bulbM = new THREE.MeshStandardMaterial({color: '#f4f6ff', emissive: '#dfe8ff', emissiveIntensity: on ? 2.6 : 0.08, roughness: 0.4}); bulbM.userData.noWet = true;
  let lp, gs = 1.6;
  if (kind === 'tube') {
    bx(length + 0.06, 0.035, 0.1, white, 0, -0.0175, 0, g); bx(length + 0.06, 0.012, 0.115, grey, 0, -0.006, 0, g);
    const tb = cyl(0.016, 0.016, length, bulbM, 0, -0.052, 0, g, 12); tb.rotation.z = Math.PI / 2; tb.castShadow = false;
    for (const s of [-1, 1]) { const cp = cyl(0.02, 0.02, 0.04, black, s * (length / 2 + 0.01), -0.052, 0, g, 10); cp.rotation.z = Math.PI / 2; bx(0.03, 0.05, 0.06, white, s * (length / 2 + 0.035), -0.03, 0, g); }
    lp = new THREE.Vector3(0, -0.09, 0); gs = length * 0.85;
  } else if (kind === 'bulb') {
    cyl(0.05, 0.05, 0.03, white, 0, -0.015, 0, g, 16); tube(new THREE.Vector3(0, -0.03, 0), new THREE.Vector3(0, -0.3, 0), 0.006, 0.006, black, g, 6); cyl(0.022, 0.022, 0.06, P('#c8a85a', 'brass', 0.4, 0.6), 0, -0.33, 0, g, 12);
    add(new THREE.SphereGeometry(0.052, 18, 14), bulbM, 0, -0.41, 0, g, false); add(new THREE.CylinderGeometry(0.052, 0.02, 0.05, 14), P('#c8c4b8', 'steel', 0.3, 0.6), 0, -0.36, 0, g, false);
    lp = new THREE.Vector3(0, -0.45, 0); gs = 0.6;
  } else {
    const plate = cyl(0.11, 0.115, 0.02, white, 0, 0, 0.01, g, 20); plate.rotation.x = Math.PI / 2;
    const dome = add(new THREE.SphereGeometry(0.1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), glass(0.55, '#f6f6ee'), 0, 0, 0.02, g, false); dome.rotation.x = Math.PI / 2;
    add(new THREE.SphereGeometry(0.04, 12, 10), bulbM, 0, 0, 0.06, g, false);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, t = tube(new THREE.Vector3(Math.cos(a) * 0.105, Math.sin(a) * 0.105, 0.025), new THREE.Vector3(Math.cos(a) * 0.02, Math.sin(a) * 0.02, 0.125), 0.004, 0.004, black, g, 5); }
    lp = new THREE.Vector3(0, 0, 0.16); gs = 0.5;
  }
  const light = new THREE.PointLight('#e6eeff', on ? base : 0, 14, 2); light.position.copy(lp); g.add(light);
  const glw = sprite(dotT, '#dfe8ff', g, {opacity: on ? 0.3 : 0, fog: false}); glw.material.blending = THREE.AdditiveBlending; glw.position.copy(lp); glw.scale.setScalar(gs);
  g.userData.lamp = {light, bulb: bulbM, glow: glw, base, flicker, phase, color: '#e6eeff'}; g.userData.lampPos = lp.clone(); return g;
}
