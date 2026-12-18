// Final pass on every frame: saturation, contrast, soft glow, warm corner light, vignette, faint paper grain. No outlines.
import {THREE, rr} from './common.js';
export function makeGrade(renderer, w, h) {
  const target = new THREE.WebGLRenderTarget(w, h, {samples: 4, type: THREE.HalfFloatType});
  const pc = document.createElement('canvas'); pc.width = pc.height = 256; const c = pc.getContext('2d'); c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const x = rr(i, 1) * 256, y = rr(i, 2) * 256, a = rr(i, 3) * 3.14, l = 4 + rr(i, 4) * 14; c.strokeStyle = rr(i, 5) > 0.5 ? 'rgba(255,255,255,.25)' : 'rgba(90,70,60,.1)'; c.lineWidth = 1 + rr(i, 6) * 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  const paper = new THREE.CanvasTexture(pc); paper.wrapS = paper.wrapT = THREE.RepeatWrapping;
  const U = {tColor: {value: target.texture}, tPaper: {value: paper}, px: {value: new THREE.Vector2(1 / w, 1 / h)}, res: {value: new THREE.Vector2(w, h)}, sat: {value: 1}, fade: {value: 0}, con: {value: 1}, glow: {value: 0}, cornerA: {value: 0}, vigA: {value: 0}, grain: {value: 0}, corner: {value: new THREE.Color()}, vig: {value: new THREE.Color()}};
  const mat = new THREE.ShaderMaterial({uniforms: U, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D tColor, tPaper; uniform vec2 px, res; uniform float sat, con, glow, cornerA, vigA, grain, fade; uniform vec3 corner, vig;
      void main(){
        vec3 s = texture2D(tColor, vUv).rgb, b = vec3(0.);
        for (int i = 0; i < 12; i++) { float a = float(i) * 0.5236; vec2 o = vec2(cos(a), sin(a)) * px * (res.x / 1080. * 14.); b += max(texture2D(tColor, vUv + o).rgb - vec3(.6), 0.) + max(texture2D(tColor, vUv + o * 2.).rgb - vec3(.6), 0.); }
        gl_FragColor = vec4(s + b / 24. * glow * 2., 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 c = gl_FragColor.rgb; float L = dot(c, vec3(.299, .587, .114));
        c = mix(vec3(L), c, sat); c = (c - .5) * con + .5;
        float cl = smoothstep(1., 0., length((vUv - vec2(.12, .92)) * vec2(1., 1.4))); c = mix(c, c + corner * .45, cl * cornerA);
        float vg = smoothstep(.42, .95, length((vUv - .5) * vec2(1., 1.25))); c = mix(c, vig, vg * vigA);
        c *= mix(vec3(1.), texture2D(tPaper, vUv * res / 256.).rgb, grain);
        c = mix(c, vec3(1.), fade); gl_FragColor = vec4(c, 1.);
      }`});
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), s2 = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; s2.add(quad);
  return {render(scene, camera, g, fade = 0) { U.fade.value = fade; for (const k of ['sat', 'con', 'glow', 'cornerA', 'vigA', 'grain']) U[k].value = g[k]; U.corner.value.copy(g.corner); U.vig.value.copy(g.vig);
    renderer.setRenderTarget(target); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(s2, cam); }};
}
