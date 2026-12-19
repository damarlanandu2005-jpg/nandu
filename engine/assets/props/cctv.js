// CCTV camera. cctv({kind:'bullet'|'dome', tilt, on}). Wall camera: origin at the wall (wall behind, -z), camera looks out along +z and a little down.
// Dome: origin at the ceiling, hangs below. userData.setOn(bool): the red light goes on or off; update(t) blinks the light while on.
import {THREE, P, glow, glass, add, group} from '../_kit.js';
import {bx, cyl, tube, dotT, sprite} from '../../common.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export default function cctv({kind = 'bullet', tilt = 0.28, on = true} = {}) {
  const g = group(), white = P('#eeece6', 'plasticwhite', 0.35), grey = P('#8c9298', 'steel', 0.35, 0.5), black = P('#16161a', 'glossblack', 0.3, 0.3), ledM = glow('#ff2a1a', on ? 2.2 : 0.02);
  const led = ledM, irM = glow('#ff3a2a', on ? 1.0 : 0.02); let ledPos, aimGroup;
  const lens = new THREE.MeshPhysicalMaterial({color: '#16245a', emissive: '#0a1030', emissiveIntensity: 0.6, roughness: 0.03, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.02}); lens.userData.noWet = true;
  if (kind === 'bullet') {
    const plate = cyl(0.085, 0.09, 0.025, white, 0, 0, 0.0125, g, 24); plate.rotation.x = Math.PI / 2;
    const arm = cyl(0.016, 0.016, 0.13, grey, 0, 0.0, 0.085, g, 10); arm.rotation.x = Math.PI / 2; add(new THREE.SphereGeometry(0.03, 14, 10), grey, 0, 0, 0.16, g);
    const body = group(0, 0, 0.16, g); body.rotation.x = tilt; aimGroup = body;
    const hs = cyl(0.045, 0.045, 0.26, white, 0, 0, 0.06, body, 24); hs.rotation.x = Math.PI / 2;
    const ring = cyl(0.047, 0.047, 0.015, black, 0, 0, 0.19, body, 24); ring.rotation.x = Math.PI / 2;
    const hood = bx(0.105, 0.012, 0.31, white, 0, 0.052, 0.085, body); hood.scale.set(1, 1, 1); bx(0.108, 0.04, 0.012, white, 0, 0.037, 0.24, body);
    const face = cyl(0.04, 0.04, 0.008, black, 0, 0, 0.195, body, 24); face.rotation.x = Math.PI / 2;
    const lensO = cyl(0.026, 0.026, 0.006, lens, 0, 0, 0.2, body, 20); lensO.rotation.x = Math.PI / 2;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; add(new THREE.SphereGeometry(0.004, 6, 5), irM, Math.cos(a) * 0.034, Math.sin(a) * 0.034, 0.2, body, false); }
    add(new THREE.SphereGeometry(0.008, 8, 6), ledM, 0.043, 0.0, 0.03, body, false); ledPos = V(0.047, 0, 0.03); led.userData.body = body;
    const cab = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -0.02, 0.02), V(0.0, -0.09, 0.03), V(0.02, -0.15, 0.015), V(0.02, -0.2, 0.0)]), 12, 0.006, 6), black); cab.castShadow = true; g.add(cab);
    const gl = sprite(dotT, '#ff3020', body, {opacity: on ? 0.7 : 0, fog: false}); gl.material.blending = THREE.AdditiveBlending; gl.position.copy(ledPos); gl.scale.setScalar(0.07); g.userData.glow = gl;
  } else {
    const base = cyl(0.1, 0.105, 0.03, white, 0, -0.015, 0, g, 28);
    const dome = add(new THREE.SphereGeometry(0.085, 26, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glass(0.32, '#5a6c80'), 0, -0.03, 0, g, false);
    const ringM = cyl(0.088, 0.088, 0.016, white, 0, -0.038, 0, g, 28);
    const cam = group(0, -0.065, 0, g); cam.rotation.x = 0.0; aimGroup = cam; add(new THREE.SphereGeometry(0.035, 14, 10), black, 0, 0, 0, cam); const ls = cyl(0.021, 0.021, 0.03, lens, 0, -0.014, 0.03, cam, 16); ls.rotation.x = Math.PI / 2 - 0.5; const lr = cyl(0.026, 0.026, 0.008, P('#c8ccd2', 'steel', 0.25, 0.8), 0, -0.027, 0.046, cam, 16); lr.rotation.x = Math.PI / 2 - 0.5; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; add(new THREE.SphereGeometry(0.003, 6, 5), irM, Math.cos(a) * 0.027, -0.022 + Math.sin(a) * 0.015, 0.05 + Math.sin(a) * 0.0, cam, false); }
    add(new THREE.SphereGeometry(0.007, 8, 6), ledM, 0.0, -0.036, 0.094, g, false); ledPos = V(0.0, -0.036, 0.1);
    const gl = sprite(dotT, '#ff3020', g, {opacity: on ? 0.7 : 0, fog: false}); gl.material.blending = THREE.AdditiveBlending; gl.position.copy(ledPos); gl.scale.setScalar(0.07); g.userData.glow = gl;
  }
  let state = on;
  g.userData.setOn = (v) => { state = !!v; ledM.emissiveIntensity = state ? 2.2 : 0.02; irM.emissiveIntensity = state ? 1.0 : 0.02; g.userData.glow.material.opacity = state ? 0.9 : 0; };
  g.userData.update = (t) => { if (!state) return; const k = (t * 0.8) % 1 < 0.5 ? 1 : 0.25; ledM.emissiveIntensity = 2.2 * k; g.userData.glow.material.opacity = 0.9 * k; };
  g.userData.isOn = () => state; g.userData.aim = (pan = 0, t = tilt) => { if (!aimGroup) return; aimGroup.rotation.y = pan; aimGroup.rotation.x = kind === 'bullet' ? t : 0.0 - pan * 0; }; return g;
}
