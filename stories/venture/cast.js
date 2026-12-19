// Venture Biryani: costumes and the things people hold (drawn on their cards, y up, hand = h.A / h.B).
import {INK, TAU, shape, line} from '../../engine/stick.js';
const dot = (c, x, y, r, f = INK) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
const oval = (c, x, y, rx, ry, f, rot = 0, lw = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = f; c.fill(); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); } };

export const KARTHIK = {hair: '#1c1418', top: 'shirt', c1: '#8cc0e8', c2: '#f4f8ff', check: 'rgba(40,80,150,.45)', specs: true};
export const BALU = {hair: '#22161a', top: 'shirt', c1: '#ef8a1e', c2: '#fff2d8', stache: '#22161a', shades: true};
export const AGENT = {hair: '#1c1418', top: 'shirt', c1: '#f4f2ea', c2: '#ffffff', tag: '#2a5ab8'};
export const MANAGER = {hair: '#151015', top: 'tie', c1: '#c9dcef', c2: '#ffffff', tieC: '#b8202c', stache: '#151015', tag: '#b8202c'};
export const CAMMAN = {hair: '#1c1418', top: 'tshirt', c1: '#3a3a44', c2: '#e8e8e8', hat: 'cap', capC: '#c8362c', brimC: '#7a1a1a'};
export const WAITER = {hair: '#1c1418', top: 'apron', c1: '#f6f2e8', c2: '#b8202c', hat: 'chef'};
export const COOK = {hair: '#3a3036', top: 'apron', c1: '#d9c7a0', c2: '#f4efe4', stache: '#3a3036'};
// the crowd: families who came on the same bus
export const CROWD = [
  {hat: 'bun', hair: '#2a1c18', top: 'saree', c1: '#7a2a8a', c2: '#f4c542', blouse: '#2f7a4a', bindi: true},
  {hair: '#1c1418', top: 'shirt', c1: '#3a6fb0', c2: '#ffffff'},
  {hair: '#cfcfd4', top: 'kurta', c1: '#fffaf0', c2: '#e5b13a', tilak: true, specs: true},
  {hat: 'bun', hair: '#2a1c18', top: 'saree', c1: '#c8362c', c2: '#ffcb30', blouse: '#2f7f86', bindi: true},
  {hair: '#241a18', top: 'kurta', c1: '#7aa0c8', c2: '#f1e7cf'},
  {hair: '#1c1418', top: 'shirt', c1: '#5a8a3a', c2: '#f4f0e0', check: 'rgba(30,60,20,.4)'},
  {hat: 'bun', hair: '#2a1c18', top: 'saree', c1: '#2f5fa0', c2: '#f0b030', blouse: '#c4452f', bindi: true},
  {hair: '#d8d8dc', top: 'shirt', c1: '#e8e0c8', c2: '#ffffff', stache: '#d8d8dc'},
  {hair: '#1c1418', top: 'tshirt', c1: '#d8443a', c2: '#ffe0a0'},
  {hat: 'bun', hair: '#2a1c18', top: 'saree', c1: '#e8761c', c2: '#ffe6a0', blouse: '#7a2a8a', bindi: true},
  {hair: '#241a18', top: 'shirt', c1: '#9a6ab8', c2: '#ffffff', stache: '#241a18'},
  {hair: '#1c1418', top: 'dress', c1: '#f07aa0', c2: '#fff4d8'},
];

/* ---------- things in hands ---------- */
export function brochure(c, h, open = 0) { const [x, y] = h; c.save(); c.translate(x, y + 0.06); c.rotate(-0.15);
  shape(c, '#fbf6ea', () => c.rect(-0.07 - open * 0.07, -0.08, 0.14 + open * 0.07, 0.2), 0.012);
  shape(c, '#3aa050', () => c.rect(-0.055, 0.0, 0.11, 0.07), 0.006); shape(c, '#e8761c', () => c.rect(-0.055, -0.06, 0.11, 0.045), 0.006); dot(c, 0.03, 0.05, 0.015, '#ffd23c'); c.restore(); }
export function fanWith(c, h, t, k = 0) { const [x, y] = h; c.save(); c.translate(x, y + 0.05); c.rotate(0.5 * Math.sin(t * 13 + k)); shape(c, '#fbf6ea', () => c.rect(-0.06, 0, 0.12, 0.17), 0.012); shape(c, '#e8761c', () => c.rect(-0.05, 0.08, 0.1, 0.06), 0.006); c.restore(); }
export function plate(c, h, heap = 1, legs = 1) { const [x, y] = h; c.save(); c.translate(x, y + 0.03);
  oval(c, 0, 0, 0.17, 0.05, '#d6dbe2', 0, 0.014); oval(c, 0, 0.006, 0.12, 0.03, '#eef1f5');
  if (heap > 0) { shape(c, '#f2a238', () => { c.moveTo(-0.12 * heap, 0.0); c.quadraticCurveTo(0, 0.17 * heap, 0.12 * heap, 0.0); c.closePath(); }, 0.01);
    for (let i = 0; i < 9; i++) dot(c, -0.08 * heap + i * 0.02 * heap, 0.02 + ((i * 37) % 7) * 0.01 * heap, 0.009, i % 3 ? '#fff4d0' : '#d0601c');
    for (let k = 0; k < legs; k++) { c.save(); c.translate(0.02 + k * 0.05, 0.07 * heap); c.rotate(0.6 - k); shape(c, '#8a3a16', () => c.ellipse(0, 0, 0.045, 0.028, 0, 0, TAU), 0.01); line(c, '#f6ecd8', 0.016, () => { c.moveTo(0.04, 0); c.lineTo(0.08, 0.01); }); c.restore(); } }
  c.restore(); }
export function bottle(c, h) { const [x, y] = h; c.save(); c.translate(x, y); shape(c, '#3a1a10', () => c.roundRect(-0.03, -0.02, 0.06, 0.16, 0.02), 0.011); shape(c, '#3a1a10', () => c.rect(-0.013, 0.13, 0.026, 0.06), 0.009); shape(c, '#e2432f', () => c.rect(-0.03, 0.03, 0.06, 0.04), 0); line(c, 'rgba(255,255,255,.6)', 0.008, () => { c.moveTo(-0.015, 0.0); c.lineTo(-0.015, 0.11); }); dot(c, 0.0, 0.2, 0.014, '#d9dde2'); c.restore(); }
export function mic(c, h) { const [x, y] = h; c.save(); c.translate(x, y); c.rotate(0.5); line(c, '#1a1a22', 0.03, () => { c.moveTo(0, -0.04); c.lineTo(0, 0.12); }); oval(c, 0, 0.16, 0.042, 0.05, '#4a4a56', 0, 0.012); for (let k = -1; k <= 1; k++) line(c, 'rgba(255,255,255,.35)', 0.006, () => { c.moveTo(-0.03, 0.16 + k * 0.02); c.lineTo(0.03, 0.16 + k * 0.02); }); c.restore(); }
export function garlandHang(c, h) { const [x, y] = h; for (let i = 0; i < 13; i++) { const a = Math.PI * (0.05 + 0.9 * i / 12), r = 0.14; oval(c, x + Math.cos(a) * r - 0.0, y - Math.sin(a) * r * 1.7, 0.04, 0.036, i % 4 === 3 ? '#fff6e0' : i % 2 ? '#f6c91f' : '#ef7f1a', 0, 0.011); } }
// a plain QR on a phone, held toward the viewer (no app logo)
export function qrPhone(c, h, s = 1) { const [x, y] = h; c.save(); c.translate(x, y + 0.08 * s); c.scale(s, s); shape(c, '#1a1a22', () => c.roundRect(-0.075, -0.13, 0.15, 0.26, 0.025), 0.012); c.fillStyle = '#fff'; c.fillRect(-0.06, -0.08, 0.12, 0.17);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const on = ((i * 7 + j * 13 + i * j) % 5) < 2 || ((i < 3 || i > 5) && (j < 3 || j > 5) && !(i % 6 === 1 && j % 6 === 1)); if (on) { c.fillStyle = '#111'; c.fillRect(-0.054 + i * 0.012, -0.046 + j * 0.0145, 0.012, 0.0145); } }
  c.fillStyle = '#2a7ae2'; c.fillRect(-0.06, -0.08, 0.12, 0.02); c.restore(); }
export function phoneLow(c, h) { const [x, y] = h; c.save(); c.translate(x, y + 0.08); shape(c, '#1a1a22', () => c.roundRect(-0.06, -0.11, 0.12, 0.22, 0.02), 0.012); c.fillStyle = '#e8f0ff'; c.fillRect(-0.048, -0.08, 0.096, 0.16); c.fillStyle = '#e2432f'; c.fillRect(-0.04, -0.01, 0.08, 0.03); c.restore(); }
export function videoCam(c, h, head) { const [x, y] = head; c.save(); c.translate(x + 0.26, y - 0.06);
  shape(c, '#26262e', () => c.roundRect(-0.2, -0.08, 0.36, 0.16, 0.03), 0.014); shape(c, '#3a3a46', () => c.roundRect(0.14, -0.06, 0.12, 0.12, 0.02), 0.012); oval(c, 0.27, 0, 0.03, 0.055, '#6aa0d8', 0, 0.01); dot(c, -0.14, 0.05, 0.016, '#e2432f'); shape(c, '#26262e', () => c.rect(-0.06, 0.08, 0.14, 0.04), 0.01); c.restore(); }
export function umbrella(c, h, col = '#1a1a26') { const [x, y] = h; line(c, '#5a3a1a', 0.016, () => { c.moveTo(x, y); c.lineTo(x, y + 1.0); }); shape(c, col, () => { c.moveTo(x - 0.4, y + 0.92); c.quadraticCurveTo(x, y + 1.3, x + 0.4, y + 0.92); for (let k = 3; k >= -4; k--) c.quadraticCurveTo(x + k * 0.1 + 0.05, y + 0.97, x + k * 0.1 - 0.0, y + 0.92); }, 0.014); }
export function ladle(c, h) { const [x, y] = h; line(c, '#9aa2ac', 0.022, () => { c.moveTo(x, y); c.lineTo(x + 0.2, y - 0.2); }); oval(c, x + 0.24, y - 0.24, 0.07, 0.04, '#b8c0ca', 0, 0.012); }
// sweat drops and heat lines for the people in the sun
export function heat(c, head, t, k = 0) { const [x, y] = head; for (let i = 0; i < 3; i++) { const u = ((t * 0.9 + i / 3 + k) % 1); line(c, `rgba(255,140,40,${0.5 * (1 - u)})`, 0.012, () => { const bx = x - 0.12 + i * 0.12, by = y + 0.36 + u * 0.25; c.moveTo(bx, by); c.quadraticCurveTo(bx + 0.03, by + 0.05, bx, by + 0.1); c.quadraticCurveTo(bx - 0.03, by + 0.15, bx, by + 0.2); }); } }
