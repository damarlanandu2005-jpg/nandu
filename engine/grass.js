// Wind grass: thousands of real blades, bent by rolling gusts in the vertex shader.
// Set WIND.uTime every frame. WIND.uPush (position) and WIND.uForce (0..1) let a vehicle blow the grass aside.
import {THREE, rnd, noise} from './common.js';
import {TAU, clamp, lerp} from './stick.js';

export const WIND = {uTime: {value: 0}, uPush: {value: new THREE.Vector3(0, 0, -999)}, uForce: {value: 0}};
const WIND_GLSL = `
  uniform float uTime; uniform vec3 uPush; uniform float uForce;
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  vec2 windAt(vec2 p, float phase){
    vec2 dir = normalize(vec2(-1.0, 0.35));
    float gust = vn(p * 0.23 - dir * uTime * 1.9);                      // big waves rolling over the field
    float wave = vn(p * 0.8 - dir * uTime * 3.6);
    float flutter = sin(uTime * 11.0 + phase * 6.283 + p.x * 3.0) * (0.04 + 0.09 * gust);
    float amt = 0.2 + gust * gust * 1.05 + (wave - 0.5) * 0.35 + flutter;
    vec2 w = dir * amt + vec2(-dir.y, dir.x) * flutter * 0.8;
    vec2 d = p - uPush.xz; float near = uForce * exp(-dot(d * vec2(0.55, 0.28), d * vec2(0.55, 0.28)));   // air pushed by a passing vehicle
    w += normalize(d + vec2(0.001)) * near * 1.1;
    return w;
  }`;
export function windMaterial(opts = {}) {
  const m = new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide, ...opts});
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, WIND);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + WIND_GLSL)
      .replace('#include <project_vertex>', `
        vec4 wp = instanceMatrix * vec4(transformed, 1.0);
        vec3 root = instanceMatrix[3].xyz; float tall = length(instanceMatrix[1].xyz);
        float k = clamp(position.y, 0.0, 1.0);
        vec2 push = windAt(root.xz, h21(root.xz));
        float amt = min(length(push), 1.45); vec2 dn = push / max(length(push), 0.001);
        float ang = amt * k * 1.05;                                        // bend as an arc, so blades keep their length
        wp.xz += dn * (1.0 - cos(ang)) * tall * 0.95;
        wp.y -= (k - sin(ang) / max(amt * 1.05, 0.001)) * tall;
        wp.y = max(wp.y, 0.01 + k * 0.03);
        vec4 mvPosition = modelViewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        float sheen = smoothstep(0.55, 1.25, amt) * k;`)
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition = modelMatrix * wp;');
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying float vSheen;\nvoid main() {').replace('float sheen = smoothstep(0.55, 1.25, amt) * k;', 'vSheen = smoothstep(0.55, 1.25, amt) * k;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vSheen;\nvoid main() {')
      .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * vec3(0.75, 0.8, 0.35) * vSheen * 0.65;\n#include <opaque_fragment>');   // the silver shine of bent grass
  };
  return m;
}
export function bladeGeo(segs, width, curve) {
  const pos = [], col = [], nor = [], idx = [], a = new THREE.Color('#1c3f0e'), b = new THREE.Color('#6fae2c'), c = new THREE.Color('#d6ee6a'), t = new THREE.Color();
  for (let i = 0; i <= segs; i++) { const k = i / segs, w = width * (1 - Math.pow(k, 1.7)) * (0.75 + 0.5 * Math.sin(Math.min(1, k * 2.2) * Math.PI / 2)) + 0.002, z = curve * k * k;
    t.copy(a).lerp(b, clamp(k * 1.7)); if (k > 0.55) t.lerp(c, (k - 0.55) * 2.2);
    for (const s of [-1, 1]) { pos.push(s * w, k, z); col.push(t.r, t.g, t.b); nor.push(s * 0.3, 0.9, 0.3); }
    if (i < segs) { const n = i * 2; idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
export function field(parent, count, geo, {x0, x1, z0, z1}, hMin, hMax, wScale, receive, free = () => true, edgeAt = () => 1, clumpN = 7) {
  const mesh = new THREE.InstancedMesh(geo, windMaterial(), count); mesh.frustumCulled = false; mesh.receiveShadow = receive; mesh.castShadow = false;
  const M = new THREE.Object3D(), col = new THREE.Color(); let n = 0, tries = 0;
  while (n < count && tries++ < count * 4) {
    const cx = lerp(x0, x1, rnd()), cz = lerp(z0, z1, rnd()); const patch = noise(cx * 0.35 + 9, cz * 0.35);
    const hue = noise(cx * 0.22 + 31, cz * 0.22), tall = lerp(hMin, hMax, clamp(patch * 1.5 - 0.2 + (rnd() - 0.5) * 0.4));
    for (let j = 0; j < clumpN && n < count; j++) {
      const x = cx + (rnd() - 0.5) * 0.26, z = cz + (rnd() - 0.5) * 0.26; if (!free(x, z)) continue;
      const edge = edgeAt(x, z);
      M.position.set(x, -0.01, z); M.rotation.set((rnd() - 0.5) * 0.45, rnd() * TAU, (rnd() - 0.5) * 0.45); M.scale.set(wScale * (0.7 + rnd() * 0.7), tall * (0.7 + rnd() * 0.55) * edge, tall * edge); M.updateMatrix(); mesh.setMatrixAt(n, M.matrix);
      col.setHSL(0.0, 0, 1); col.setRGB(lerp(0.72, 1.35, hue) + (rnd() - 0.5) * 0.15, 0.94 + rnd() * 0.14, lerp(1.1, 0.7, hue)); mesh.setColorAt(n, col); n++;
    }
  }
  mesh.count = n; parent.add(mesh); return mesh;
}
// seed heads and wild flowers that nod with the same wind
export function topper(parent, count, geo, stemGeo, color, hMin, hMax, {x0, x1, z0, z1}, size, free = () => true) {
  const stems = new THREE.InstancedMesh(stemGeo, windMaterial(), count), heads = new THREE.InstancedMesh(geo, windMaterial({vertexColors: false, color}), count); stems.frustumCulled = heads.frustumCulled = false;
  const M = new THREE.Object3D(); let n = 0;
  let tries = 0; while (n < count && tries++ < count * 6) { const x = lerp(x0, x1, rnd()), z = lerp(z0, z1, rnd()); if (!free(x, z)) continue; const h = lerp(hMin, hMax, rnd());
    M.position.set(x, 0, z); M.rotation.set(0, rnd() * TAU, 0); M.scale.set(0.014, h, h * 0.3); M.updateMatrix(); stems.setMatrixAt(n, M.matrix);
    M.scale.set(size, h, size); M.updateMatrix(); heads.setMatrixAt(n, M.matrix); n++; }
  stems.count = heads.count = n; parent.add(stems, heads);
}
