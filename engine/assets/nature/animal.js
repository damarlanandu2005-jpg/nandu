// Street animals for the night shots. animal({kind:'cat'|'dog', pose:'sit'|'sleep'}). Faces +x. Origin on the floor, centre. Cat ~0.4 tall sitting, dog ~0.6.
// Cat eyes glow in the dark (userData.eyes). update(t): breathing, tail sway, head turn. Sleeping animals have closed eyes.
import {THREE, P, glow, add, group, rr} from '../_kit.js';
import {tube} from '../../common.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; }, TAU = Math.PI * 2;
const E = (p, m, rx, ry, rz, x, y, z) => { const o = add(new THREE.SphereGeometry(1, 22, 16), m, x, y, z, p); o.scale.set(rx, ry, rz); return o; };
export default function animal({kind = 'cat', pose = 'sit'} = {}) {
  const g = group(), dog = kind === 'dog', S = dog ? 1.55 : 1, fur = rep(P('#9a9488', dog ? 'furtan' : 'tabby', 0.95), 3), dark = rep(P('#6a5a44', dog ? 'furdark' : 'tabby', 0.95), 3), light = rep(P('#e8e0d0', 'paper', 0.95), 2), pink = P('#e0909a', 'pinkpaint', 0.8), black = P('#16161a', 'glossblack', 0.3);
  const eyeM = glow(dog ? '#3a2a14' : '#c8ff4a', dog ? 0.0 : 1.3), body = group(0, 0, 0, g); let head, tail;
  if (pose === 'sit') {
    const torso = E(body, fur, 0.075 * S, 0.15 * S, 0.075 * S, 0.0, 0.2 * S, 0); torso.rotation.z = -0.22; E(body, fur, 0.12 * S, 0.09 * S, 0.1 * S, -0.045 * S, 0.085 * S, 0);
    for (const z of [-1, 1]) { tube(V(0.045 * S, 0.17 * S, z * 0.04 * S), V(0.075 * S, 0.02 * S, z * 0.04 * S), 0.02 * S, 0.016 * S, fur, body, 8); E(body, light, 0.032 * S, 0.014 * S, 0.02 * S, 0.095 * S, 0.014 * S, z * 0.04 * S); E(body, dark, 0.05 * S, 0.035 * S, 0.02 * S, -0.04 * S, 0.04 * S, z * 0.095 * S); }
    head = group(0.035 * S, 0.37 * S, 0, body); E(head, fur, 0.065 * S, 0.058 * S, 0.062 * S, 0, 0, 0); E(head, dog ? dark : light, dog ? 0.055 * S : 0.032 * S, dog ? 0.035 * S : 0.026 * S, dog ? 0.035 * S : 0.034 * S, 0.058 * S, -0.02 * S, 0); E(head, black, 0.01 * S, 0.008 * S, 0.012 * S, (dog ? 0.108 : 0.088) * S, -0.008 * S, 0);
    for (const z of [-1, 1]) { const ear = dog ? E(head, dark, 0.02 * S, 0.045 * S, 0.03 * S, -0.015 * S, 0.0, z * 0.062 * S) : add(new THREE.ConeGeometry(0.028 * S, 0.06 * S, 4), fur, -0.01 * S, 0.062 * S, z * 0.04 * S, head); if (!dog) ear.rotation.x = z * 0.25; if (dog) ear.rotation.x = z * -0.3; add(new THREE.SphereGeometry(0.012 * S, 8, 6), eyeM, 0.052 * S, 0.016 * S, z * 0.03 * S, head, false); add(new THREE.SphereGeometry(0.006 * S, 6, 5), black, 0.062 * S, 0.016 * S, z * 0.03 * S, head, false);
      if (!dog) for (let k = 0; k < 3; k++) tube(V(0.07 * S, -0.012 * S, z * 0.03 * S), V(0.075 * S + 0.03 * S, (-0.012 + (k - 1) * 0.014) * S, z * 0.09 * S), 0.0008, 0.0004, P('#f2efe6', 'paper', 0.8), head, 3); }
    tail = group(-0.1 * S, 0.03 * S, 0, body); const cv = new THREE.CatmullRomCurve3([V(0, 0, 0), V(-0.1 * S, 0.0, 0.07 * S), V(-0.06 * S, 0.0, 0.17 * S), V(0.08 * S, 0.0, 0.17 * S)]); add(new THREE.TubeGeometry(cv, 16, 0.016 * S, 6), dog ? fur : dark, 0, 0.012 * S, 0, tail); E(tail, dog ? fur : dark, 0.017 * S, 0.017 * S, 0.017 * S, 0.08 * S, 0.012 * S, 0.17 * S);
  } else {
    E(body, fur, 0.2 * S, 0.095 * S, 0.12 * S, 0, 0.09 * S, 0); E(body, dark, 0.14 * S, 0.06 * S, 0.1 * S, -0.02 * S, 0.15 * S, 0.0);
    head = group(0.24 * S, 0.055 * S, 0.05 * S, body); head.rotation.z = -0.2; E(head, fur, 0.085 * S, 0.07 * S, 0.075 * S, 0, 0, 0); for (const z of [-1, 1]) E(body, fur, 0.06 * S, 0.028 * S, 0.03 * S, 0.3 * S, 0.028 * S, z * 0.06 * S); E(head, dog ? dark : light, 0.06 * S, 0.036 * S, 0.04 * S, 0.07 * S, -0.025 * S, 0); E(head, black, 0.012 * S, 0.01 * S, 0.014 * S, 0.125 * S, -0.014 * S, 0);
    for (const z of [-1, 1]) { const ear = dog ? E(head, dark, 0.025 * S, 0.055 * S, 0.034 * S, -0.015 * S, -0.01 * S, z * 0.072 * S) : add(new THREE.ConeGeometry(0.026 * S, 0.055 * S, 4), fur, -0.01 * S, 0.056 * S, z * 0.04 * S, head); if (!dog) ear.rotation.x = z * 0.3; tube(V(0.045 * S, 0.012 * S, z * 0.028 * S), V(0.06 * S, 0.006 * S, z * 0.034 * S), 0.0014, 0.0014, black, head, 4); E(body, light, 0.045 * S, 0.02 * S, 0.025 * S, 0.24 * S, 0.02 * S, z * 0.03 * S + 0.06 * S); }
    tail = group(-0.19 * S, 0.06 * S, 0.0, body); const cv = new THREE.CatmullRomCurve3([V(0, 0, 0), V(-0.05 * S, 0, 0.1 * S), V(0.05 * S, 0.0, 0.2 * S), V(0.15 * S, 0.02 * S, 0.18 * S)]); add(new THREE.TubeGeometry(cv, 16, 0.016 * S, 6), dog ? fur : dark, 0, 0.0, 0, tail); E(tail, dog ? fur : dark, 0.017 * S, 0.017 * S, 0.017 * S, 0.15 * S, 0.02 * S, 0.18 * S); }
  g.userData.eyes = eyeM; g.userData.tail = tail; g.userData.head = head;
  g.userData.update = (t) => { body.scale.y = 1 + Math.sin(t * 2.2) * 0.012; if (pose === 'sit') { tail.rotation.y = Math.sin(t * 1.4) * 0.25; head.rotation.y = Math.sin(t * 0.5) * 0.35; } };
  return g;
}
