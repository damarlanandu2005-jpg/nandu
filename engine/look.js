// The colour system: PALETTE (base + tints per material), paintTex (painted textures), MOODS (light, fog, grade).
// Assets tag a material with userData.pal = 'stone' (and optional userData.rep = [x, y]); paintAll(root) paints them.
import {THREE, rr, makeSky} from './common.js';
const L = (a, b, u) => a + (b - a) * u;
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };

/* ---------- palette: one base and several close tints per material ---------- */
export const PALETTE = {
  earth:    {mode: 'dabs',    base: '#c4a373', tints: ['#d3b484', '#b58f5e', '#c9a06b', '#a98255', '#d8bb8c', '#9f7a56', '#b7a47c']},
  road:     {mode: 'dabs',    base: '#5a5a66', tints: ['#686873', '#4d4d5a', '#62626e', '#54545f', '#707078', '#4a4a58']},
  stone:    {mode: 'blocks',  base: '#b3a48c', tints: ['#c4b69c', '#a2937c', '#bfae92', '#968872', '#cdbf9f', '#a89a8a']},
  granite:  {mode: 'blocks',  base: '#a39a90', tints: ['#b4aba0', '#8f867d', '#a99f96', '#7f7770', '#bbb0a4', '#948a93']},
  plaster:  {mode: 'wash',    base: '#ecdcb8', tints: ['#f4e8c8', '#e2cfa4', '#efe0bf', '#d8c49a', '#f7edd2', '#e6d0b0']},
  redpaint: {gloss: true, mode: 'wash',    base: '#c4452f', tints: ['#d2573a', '#b13a2b', '#cc4c34', '#a93a30', '#d9644a', '#9e3a3a']},
  ochre:    {gloss: true, mode: 'wash',    base: '#d99a38', tints: ['#e6ac4a', '#c98a2e', '#dfa040', '#bd7f2e', '#efbd5a', '#c8873a']},
  teal:     {gloss: true, mode: 'wash',    base: '#2f8480', tints: ['#3d958f', '#27736f', '#36898a', '#246a70', '#4aa39a', '#2a7a80']},
  carpaint: {gloss: true, mode: 'wash',    base: '#f1ece0', tints: ['#fbf6ea', '#e4ddd0', '#f4efe4', '#d9d2c6', '#fffaf0', '#e8e0d8']},
  leather:  {mode: 'wash',    base: '#3b2c24', tints: ['#4a382e', '#2f221c', '#44342a', '#281c18', '#52403a', '#362a30']},
  blackpaint: {gloss: true, mode: 'wash',  base: '#25252c', tints: ['#2e2e36', '#1c1c22', '#2a2a34', '#33303a', '#201e26', '#3a3640']},
  mud:      {mode: 'dabs',   base: '#4a3424', tints: ['#5a4030', '#3c2a1c', '#52382a', '#31241a', '#664a38', '#463020']},
  gold:     {gloss: true, mode: 'wash', base: '#e2a92c', tints: ['#f2c553', '#d4981f', '#ecb83e', '#c28a1c', '#f7d76f', '#d9a02a']},
  brass:    {mode: 'wash',    base: '#c8962e', tints: ['#dba944', '#b0802a', '#d4a038', '#9c7226', '#e6bb55', '#c28a30']},
  coal:     {mode: 'dabs',    base: '#1d1d22', tints: ['#2a2a30', '#141418', '#26262c', '#34343a', '#101014', '#3a3a42']},
  bark:     {mode: 'strokes', base: '#7a5a40', tints: ['#6a4c36', '#8a6a4c', '#5c4030', '#9a7a58', '#704f3a']},
  wood:     {mode: 'strokes', base: '#9a6a3c', tints: ['#8a5c34', '#aa7844', '#7e5230', '#b48650', '#94643a']},
  leavesdark: {mode: 'dabs',  base: '#2e6418', tints: ['#3c741e', '#245414', '#34681c', '#1e4a14', '#447a24', '#2a5c22']},
  leaves:   {mode: 'dabs',    base: '#4e8a24', tints: ['#6aa62c', '#3c741e', '#82b834', '#5a9628', '#4a8a3a', '#97c04a']},
  // ---- apartment set (added for the 4th-floor story) ----
  cement:   {mode: 'dabs',    base: '#a9a69f', tints: ['#b8b5ad', '#99968f', '#aeaba3', '#8f8c86', '#c1beb6', '#a39f9a']},
  tiles:    {mode: 'tiles',   base: '#d9cfb8', tints: ['#e6dcc6', '#cbbfa4', '#dfd4bb', '#bfb297', '#ece3d0', '#d2c6ac']},
  darktiles:{mode: 'tiles',   base: '#8a7f78', tints: ['#9a8f88', '#7a706a', '#90857e', '#6c635e', '#a29790', '#857a74']},
  whitepaint:{mode: 'wash',   base: '#f0ede4', tints: ['#f8f5ec', '#e6e2d6', '#f3f0e7', '#dcd8cc', '#fbf9f1', '#e9e4d8']},
  creampaint:{mode: 'wash',   base: '#efdfae', tints: ['#f6e9c0', '#e6d29a', '#f1e2b4', '#dcc78a', '#f8eecb', '#e8d6a6']},
  bluepaint:{mode: 'wash',    base: '#5d8cb8', tints: ['#6c9cc8', '#4f7ca6', '#6392be', '#46729a', '#7aa8d0', '#5886b0']},
  greenpaint:{mode: 'wash',   base: '#6aa07a', tints: ['#7ab08a', '#5a9068', '#70a680', '#508660', '#88bc98', '#629a72']},
  pinkpaint:{mode: 'wash',    base: '#e0a0a8', tints: ['#eab0b8', '#d29098', '#e4a8b0', '#c88890', '#f0bec4', '#d89aa2']},
  brownpaint:{gloss: true, mode: 'wash', base: '#6a3e22', tints: ['#78482a', '#5a3018', '#704226', '#4e2c16', '#84502e', '#623a22']},
  steel:    {gloss: true, mode: 'wash', base: '#aab0b8', tints: ['#bcc2ca', '#9aa0a8', '#b2b8c0', '#8c9298', '#c8ced6', '#a4aab2']},
  rubber:   {mode: 'dabs',    base: '#232327', tints: ['#2c2c31', '#1a1a1e', '#28282d', '#323238', '#161619', '#2f2f35']},
  jute:     {mode: 'strokes', base: '#b48e52', tints: ['#c4a064', '#a27c42', '#bb9658', '#94703a', '#cfae72']},
  paper:    {mode: 'wash',    base: '#f1e8d2', tints: ['#f8f1de', '#e8ddc2', '#f3ebd6', '#ddd0b2', '#fbf6e8', '#ece2c8']},
  onionskin:{mode: 'wash',    base: '#a8465c', tints: ['#b8566c', '#963a50', '#ae4c62', '#8a3248', '#c4647a', '#9e4258']},
  petalred: {mode: 'wash',    base: '#d01a2c', tints: ['#e02a3a', '#b81024', '#d82234', '#a80c20', '#e83c48', '#c4162a']},
  plasticwhite:{gloss: true, mode: 'wash', base: '#f2f2ee', tints: ['#fbfbf6', '#e4e4de', '#f5f5f0', '#d8d8d2', '#ffffff', '#eaeae4']},
  plasticred:{gloss: true, mode: 'wash', base: '#c8302c', tints: ['#d84038', '#b02420', '#cc3430', '#a01c1c', '#e25048', '#bc2c28']},
  plasticblue:{gloss: true, mode: 'wash', base: '#2c62b4', tints: ['#3c74c8', '#2252a0', '#3068bc', '#1c488e', '#4884d4', '#285aa8']},
  cloth:    {mode: 'wash',    base: '#8a6aa8', tints: ['#9a7ab8', '#7a5a98', '#9070b0', '#6c4e8a', '#a888c4', '#82629e']},
  rubberwhite:{mode: 'dabs',  base: '#e8e4da', tints: ['#f2eee4', '#d8d4ca', '#ece8de', '#cfcbc0', '#f8f4ea']},
  glossblack:{gloss: true, mode: 'wash', base: '#16161a', tints: ['#202026', '#0e0e12', '#1a1a20', '#26262e', '#0a0a0e']},
  bootleather:{gloss: true, mode: 'wash', base: '#5a2f1a', tints: ['#6a3a22', '#4a2412', '#603220', '#3e1e10', '#784630', '#52301c']},
  terracotta:{mode: 'wash',  base: '#b8623a', tints: ['#c8724a', '#a85430', '#be6a42', '#9a4a2a', '#d4825a', '#b25c38']},
  cork:     {mode: 'dabs',    base: '#b88a5a', tints: ['#c89a68', '#a87a4c', '#be9060', '#9a6e44', '#d2a874', '#b08256']},
  concrete: {mode: 'dabs',    base: '#9a9890', tints: ['#a8a69e', '#8a8880', '#a09e96', '#7c7a74', '#b2b0a8', '#94928a']},
  redcyl:   {gloss: true, mode: 'wash', base: '#c42020', tints: ['#d43030', '#a81818', '#cc2828', '#981414', '#e04040', '#b81c1c']},
  pipewhite:{gloss: true, mode: 'wash', base: '#e6e4da', tints: ['#f2f0e6', '#d6d4ca', '#ecebe0', '#c8c6bc', '#f8f6ec']},
  croton:   {mode: 'dabs',    base: '#7a9a28', tints: ['#c8a020', '#c0402a', '#5a8a28', '#d86a22', '#8aa830', '#a8302a']},
  fabricred:{mode: 'wash',    base: '#8a2a2a', tints: ['#9a3434', '#7a2020', '#923030', '#6c1c1c', '#a64040', '#842828']},
  fabricblue:{mode: 'wash',   base: '#3a5a8a', tints: ['#4a6a9a', '#2c4a78', '#42628f', '#24406a', '#5878a8', '#365684']},
  tabby:    {mode: 'dabs',    base: '#8a8478', tints: ['#9a9488', '#6a665c', '#8e887c', '#5a564e', '#a8a296', '#7a766a']},
  furtan:   {mode: 'dabs',    base: '#c09a58', tints: ['#d0aa68', '#a88444', '#c8a260', '#98763a', '#dcb878', '#b48e4e']},
  furdark:  {mode: 'dabs',    base: '#7a5a34', tints: ['#8a6a42', '#684a28', '#826038', '#5a4020', '#947448', '#745630']},
  grass:    {mode: 'strokes', base: '#8aa83c', tints: ['#6aa832', '#a3bb48', '#7a9a30', '#c9a84e', '#8ac23c', '#5a8a2c']},
};

// cloth colours: one palette entry per cloth colour (washing line, curtains)
for (const [k, c] of Object.entries({red: '#c8302c', blue: '#2c62b4', green: '#3a8a5a', yellow: '#e0b83a', pink: '#e0709c', white: '#efece2', orange: '#e0761c', purple: '#7a4a9a', teal: '#2f8480', brown: '#8a5a38'})) {
  const n = parseInt(c.slice(1), 16), sh = (d) => '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, v + d)).toString(16).padStart(2, '0')).join('');
  PALETTE['cloth_' + k] = {mode: 'wash', base: c, tints: [sh(14), sh(-16), sh(8), sh(-26), sh(22), sh(-8)]}; }
const pick = (p, i, s) => p.tints[Math.floor(rr(i, s) * p.tints.length)];
function blotch(c, S, p, s, n, rad, a) { for (let i = 0; i < n; i++) { const x = rr(i, s + 21) * S, y = rr(i, s + 22) * S, r = S * rad * (0.5 + rr(i, s + 23)), g = c.createRadialGradient(x, y, 0, x, y, r), col = pick(p, i, s + 24); g.addColorStop(0, col); g.addColorStop(1, rgba(col, 0)); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } c.globalAlpha = 1; }
function flecks(c, S, p, s, n, len, a) { c.lineCap = 'round'; for (let i = 0; i < n; i++) { c.globalAlpha = a * (0.5 + rr(i, s + 31) * 0.5); c.strokeStyle = pick(p, i, s + 32); c.lineWidth = 1.5 + rr(i, s + 33) * 3; const x = rr(i, s + 34) * S, y = rr(i, s + 35) * S, ang = rr(i, s + 36) * 6.28, l = len * (0.4 + rr(i, s + 37)); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l); c.stroke(); } c.globalAlpha = 1; }
const DRAW = {
  dabs(c, S, p, s) { c.fillStyle = p.base; c.fillRect(0, 0, S, S); blotch(c, S, p, s, 60, 0.2, 0.55); blotch(c, S, p, s + 50, 160, 0.07, 0.5); flecks(c, S, p, s + 90, S * 3, S * 0.02, 0.55);
    for (let i = 0, n = S * S / 14; i < n; i++) { c.globalAlpha = 0.5 + rr(i, s + 3) * 0.4; c.fillStyle = pick(p, i, s + 1); c.beginPath(); c.arc(rr(i, s + 5) * S, rr(i, s + 7) * S, 0.8 + rr(i, s + 9) * rr(i, s + 11) * S * 0.007, 0, 7); c.fill(); } c.globalAlpha = 1; },
  strokes(c, S, p, s) { c.fillStyle = p.base; c.fillRect(0, 0, S, S); c.lineCap = 'round'; for (let i = 0, n = S * 5; i < n; i++) { c.globalAlpha = 0.4 + rr(i, s + 3) * 0.4; c.strokeStyle = pick(p, i, s + 1); c.lineWidth = 2 + rr(i, s + 4) * 5; const x = rr(i, s + 5) * S, y = rr(i, s + 7) * S, a = 1.3 + (rr(i, s + 9) - 0.5) * 0.7, l = S * (0.03 + rr(i, s + 11) * 0.07); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (rr(i, s + 13) - 0.5) * l * 0.4, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } c.globalAlpha = 1; },
  blocks(c, S, p, s) { c.fillStyle = p.base; c.fillRect(0, 0, S, S); c.fillStyle = 'rgba(30,20,10,.7)'; c.fillRect(0, 0, S, S); const rows = 4, bh = S / rows, g = 3;
    for (let r = 0; r < rows; r++) { const cols = 3, bw = S / cols, off = r % 2 ? bw / 2 : 0; for (let k = -1; k < cols; k++) { const x = k * bw + off, y = r * bh, i = r * 9 + k + 2; c.fillStyle = pick(p, i, s + 1); c.fillRect(x + g, y + g, bw - g * 2, bh - g * 2); c.save(); c.beginPath(); c.rect(x + g, y + g, bw - g * 2, bh - g * 2); c.clip(); blotch(c, S, {tints: p.tints}, i * 3, 6, 0.08, 0.5); c.restore();
      for (let q = 0; q < 140; q++) { c.globalAlpha = 0.25; c.fillStyle = rr(q + i * 7, s + 2) > 0.5 ? '#fff' : '#2a1a10'; c.fillRect(x + g + rr(q + i * 7, s + 4) * (bw - g * 2), y + g + rr(q + i * 7, s + 6) * (bh - g * 2), 2 + rr(q, s) * 4, 2 + rr(q, s + 1) * 3); } c.globalAlpha = 0.28; c.fillStyle = '#fff'; c.fillRect(x + g, y + g, bw - g * 2, 4); c.fillStyle = '#2a1a10'; c.fillRect(x + g, y + bh - g - 5, bw - g * 2, 5); c.globalAlpha = 1; } } },
  tiles(c, S, p, s) { c.fillStyle = 'rgba(40,32,24,1)'; c.fillRect(0, 0, S, S); const n = 4, w = S / n, g = 3; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) { const i = r * 7 + k; c.fillStyle = pick(p, i + ((r + k) % 2) * 3, s + 1); c.fillRect(k * w + g, r * w + g, w - g * 2, w - g * 2);
      c.save(); c.beginPath(); c.rect(k * w + g, r * w + g, w - g * 2, w - g * 2); c.clip(); blotch(c, S, p, i * 5 + s, 4, 0.07, 0.4); const gr = c.createLinearGradient(k * w, r * w, k * w + w, r * w + w); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.14)'); c.fillStyle = gr; c.fillRect(k * w, r * w, w, w);
      for (let q = 0; q < 40; q++) { c.globalAlpha = 0.2; c.fillStyle = rr(q + i * 5, s + 2) > 0.5 ? '#fff' : '#2a1a10'; c.fillRect(k * w + rr(q + i * 5, s + 4) * w, r * w + rr(q + i * 5, s + 6) * w, 2 + rr(q, s) * 3, 2 + rr(q, s + 1) * 2); } c.globalAlpha = 1; c.restore(); } },
  wash(c, S, p, s) { c.fillStyle = p.base; c.fillRect(0, 0, S, S); for (let i = 0; i < 30; i++) { const x = rr(i, s + 1) * S, y = rr(i, s + 2) * S, r = S * (0.1 + rr(i, s + 3) * 0.22), g = c.createRadialGradient(x, y, 0, x, y, r); const col = pick(p, i, s + 4); g.addColorStop(0, col); g.addColorStop(1, rgba(col, 0)); c.globalAlpha = 0.34; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    c.lineCap = 'round'; for (let i = 0; i < 70; i++) { c.globalAlpha = 0.16; c.strokeStyle = pick(p, i, s + 5); c.lineWidth = 2 + rr(i, s + 6) * 8; const x = rr(i, s + 7) * S, y = rr(i, s + 8) * S * 0.7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rr(i, s + 9) - 0.5) * 6, y + S * (0.15 + rr(i, s + 10) * 0.4)); c.stroke(); }
    for (let i = 0; i < 700; i++) { c.globalAlpha = 0.18; c.fillStyle = pick(p, i, s + 11); c.fillRect(rr(i, s + 12) * S, rr(i, s + 13) * S, 2 + rr(i, s + 14) * 4, 2 + rr(i, s + 15) * 4); }
    const d = c.createLinearGradient(0, S * 0.76, 0, S); d.addColorStop(0, 'rgba(70,45,30,0)'); d.addColorStop(1, 'rgba(70,45,30,.3)'); c.globalAlpha = 1; c.fillStyle = d; c.fillRect(0, S * 0.76, S, S * 0.24); },
};
const cache = new Map();
export function paintTex(name, {size = 512, repeat = [1, 1], seed = 1} = {}) {
  const key = name + size + seed; let t = cache.get(key), p = PALETTE[name];
  if (!p) throw new Error('no palette entry ' + name);
  if (!t) { const cv = document.createElement('canvas'); cv.width = cv.height = size; DRAW[p.mode](cv.getContext('2d'), size, p, seed * 17); t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; cache.set(key, t); }
  const u = t.clone(); u.repeat.set(repeat[0], repeat[1]); u.needsUpdate = true; return u;
}
export function paintAll(root) { const conv = new Map(); root.traverse((o) => { if (!o.material) return;
  if (Array.isArray(o.material)) { for (const m of o.material) if (m.userData.pal && !m.userData.painted) { m.map = paintTex(m.userData.pal, {repeat: m.userData.rep ?? [1, 1]}); m.color.set('#ffffff'); m.userData.painted = true; m.needsUpdate = true; } return; }
  const m = o.material; if (!m.userData.pal) return;
  if (!conv.has(m)) { if (!m.userData.painted) { m.map = paintTex(m.userData.pal, {repeat: m.userData.rep ?? [1, 1]}); m.color.set('#ffffff'); m.userData.painted = true; m.needsUpdate = true; }
    let out = m; if (PALETTE[m.userData.pal].gloss && !m.isMeshPhysicalMaterial) { out = new THREE.MeshPhysicalMaterial({map: m.map, color: '#ffffff', roughness: 0.32, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, side: m.side}); out.userData = {...m.userData}; }
    conv.set(m, out); }
  o.material = conv.get(m); }); }

/* ---------- moods: sun, sky light, ground bounce (colours the shadows), fog, grade ---------- */
export const MOODS = {
  morning: {sky: 'day',  sun: '#ffe2b0', sunI: 3.0, hemiSky: '#e6e4f2', hemiGround: '#a8683c', hemiI: 1.1, fog: '#e8d8b4', fogD: 0.0075, env: 0.4, exposure: 1.1, char: '#fff4e0', lamp: 0,
    grade: {sat: 1.1, con: 1.04, glow: 0.16, corner: '#ffd890', cornerA: 0.28, vig: '#b8a0b8', vigA: 0.16, grain: 0.14}},
  noon:    {sky: 'day',  sun: '#fff4dc', sunI: 3.2, hemiSky: '#e0e8f4', hemiGround: '#9a6a3c', hemiI: 1.15, fog: '#d6e4e0', fogD: 0.006, env: 0.4, exposure: 1.1, char: '#ffffff', lamp: 0,
    grade: {sat: 1.08, con: 1.04, glow: 0.12, corner: '#fff0c0', cornerA: 0.15, vig: '#b8aab8', vigA: 0.12, grain: 0.14}},
  dusk:    {sky: 'gold', sun: '#ff9c48', sunI: 3.6, hemiSky: '#b49cdc', hemiGround: '#a8542c', hemiI: 1.0, fog: '#f0945c', fogD: 0.01, env: 0.4, exposure: 1.1, char: '#ffd6ae', lamp: 0.3,
    grade: {sat: 1.14, con: 1.05, glow: 0.2, corner: '#ff9440', cornerA: 0.45, vig: '#a88ab4', vigA: 0.2, grain: 0.14}},
  night:   {sky: 'night', sun: '#9ab4ff', sunI: 1.5, hemiSky: '#3a4c88', hemiGround: '#3a2a40', hemiI: 1.0, fog: '#141c38', fogD: 0.012, env: 0.25, exposure: 1.2, char: '#b8c6f0', lamp: 1,
    grade: {sat: 1.05, con: 1.06, glow: 0.18, corner: '#8aa0ff', cornerA: 0.18, vig: '#0a1030', vigA: 0.3, grain: 0.14}},
  lamp:    {sky: 'day',  sun: '#ffd8a0', sunI: 0.35, hemiSky: '#e8c890', hemiGround: '#7a4a28', hemiI: 0.85, fog: '#c89860', fogD: 0.012, env: 0.2, exposure: 1.3, char: '#ffe2b8', lamp: 1,
    grade: {sat: 1.12, con: 1.06, glow: 0.22, corner: '#ff9440', cornerA: 0.4, vig: '#7a5060', vigA: 0.28, grain: 0.14}},
};
const C = (h) => new THREE.Color(h), cl = (a, b, u) => C(a).lerp(C(b), u);
export function mixMood(a, b = a, u = 0) { const A = MOODS[a], B = MOODS[b], m = {sky: u < 0.5 ? A.sky : B.sky, grade: {}};
  for (const k of ['sun', 'hemiSky', 'hemiGround', 'fog', 'char']) m[k] = cl(A[k], B[k], u); for (const k of ['sunI', 'hemiI', 'fogD', 'env', 'exposure', 'lamp']) m[k] = L(A[k], B[k], u);
  for (const k of ['corner', 'vig']) m.grade[k] = cl(A.grade[k], B.grade[k], u); for (const k of ['sat', 'con', 'glow', 'cornerA', 'vigA', 'grain']) m.grade[k] = L(A.grade[k], B.grade[k], u); return m; }
// rig: {renderer, scene, sun, hemi, skies}. Call every frame; returns the mood so the caller can tint people and set lamps.
function nightSky() { const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024; const c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#050818'); g.addColorStop(0.45, '#0f1838'); g.addColorStop(0.5, '#233258'); g.addColorStop(0.52, '#101830'); g.addColorStop(1, '#080c1c'); c.fillStyle = g; c.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 1500; i++) { const x = rr(i, 41) * 2048, y = Math.pow(rr(i, 42), 1.4) * 500, s = 0.6 + rr(i, 43) * rr(i, 44) * 2.2; c.globalAlpha = 0.25 + rr(i, 45) * 0.75; c.fillStyle = rr(i, 46) > 0.8 ? '#ffe6c0' : '#dfe8ff'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); } c.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; return t; }
export function makeSkies(renderer) { const pm = new THREE.PMREMGenerator(renderer), out = {}; for (const [k, g] of [['day', false], ['gold', true]]) { const t = makeSky(g); out[k] = {bg: t, env: pm.fromEquirectangular(t).texture}; } const nt = nightSky(); out.night = {bg: nt, env: pm.fromEquirectangular(nt).texture}; pm.dispose(); return out; }
export function applyMood(rig, a, b, u) { const m = mixMood(a, b, u), {scene, sun, hemi, renderer, skies} = rig;
  sun.color.copy(m.sun); sun.intensity = m.sunI; hemi.color.copy(m.hemiSky); hemi.groundColor.copy(m.hemiGround); hemi.intensity = m.hemiI;
  scene.fog.color.copy(m.fog); scene.fog.density = m.fogD; scene.environmentIntensity = m.env; scene.background = skies[m.sky].bg; scene.environment = skies[m.sky].env; renderer.toneMappingExposure = m.exposure; return m; }
