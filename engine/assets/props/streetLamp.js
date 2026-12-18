// Street lamp. streetLamp({height:3.6, arm:0.9}). Arm points to +x. Light and flicker come from the world: userData.lamp = {light, bulb, glow, base, flicker, phase}.
// The world sets the light = base x mood.lamp x flicker, so the lamp is dark by day and glows at dusk and night with no hand settings.
import {THREE, mat, add, group, cyl, dotT, sprite} from '../../common.js';
export default function streetLamp({height = 3.6, arm = 0.9, base = 30, flicker = 0.05, phase = 0} = {}) {
  const g = group(), H = height, iron = mat('#1c1d22', 0.4, 0.2); iron.userData.pal = 'blackpaint';
  cyl(0.16, 0.2, 0.25, iron, 0, 0.125, 0, g); cyl(0.07, 0.1, H - 0.2, iron, 0, 0.25 + (H - 0.2) / 2, 0, g); cyl(0.12, 0.08, 0.14, iron, 0, 0.55, 0, g);
  const top = new THREE.Vector3(arm, H - 0.12, 0); cyl(0.04, 0.04, arm, iron, arm / 2, H + 0.05, 0, g).rotation.z = Math.PI / 2;
  cyl(0.03, 0.03, 0.18, iron, arm, H - 0.04, 0, g);
  // shade: cone cap, see-through glass lens with the bulb visible inside, small base plate
  cyl(0.08, 0.3, 0.2, iron, arm, H - 0.1, 0, g);
  const glass = new THREE.MeshPhysicalMaterial({color: '#e8f0ff', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false}); glass.userData.noWet = true;
  add(new THREE.CylinderGeometry(0.26, 0.17, 0.34, 14, 1, true), glass, arm, H - 0.37, 0, g, false);
  cyl(0.17, 0.12, 0.05, iron, arm, H - 0.56, 0, g);
  const bulbM = new THREE.MeshStandardMaterial({color: '#fff2c8', emissive: '#ffcf70', emissiveIntensity: 0.1, roughness: 0.4}); bulbM.userData.noWet = true;
  const bulb = add(new THREE.SphereGeometry(0.1, 14, 10), bulbM, arm, H - 0.38, 0, g, false);
  const light = new THREE.PointLight('#ffc977', 0, 15, 2); light.position.set(arm, H - 0.42, 0); g.add(light);
  const glow = sprite(dotT, '#ffb55a', g, {opacity: 0, fog: false}); glow.material.blending = THREE.AdditiveBlending; glow.position.set(arm, H - 0.38, 0); glow.scale.setScalar(1.7);
  g.userData.lamp = {light, bulb: bulbM, glow, base, flicker, phase};
  g.userData.lampPos = new THREE.Vector3(arm, H - 0.4, 0);
  return g;
}
