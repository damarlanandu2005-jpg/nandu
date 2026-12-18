// South Indian temple compound wall: red and white vertical stripes (the "kavi" stripes), a cream cap, a row of small stepped merlons, a stone plinth.
// templeWall({length:10, height:2.4, thick:0.5}). Runs along x, centred on the origin, front face +z. Join walls end to end.
import {THREE, mat, bx, group, canvasTex, rr} from '../../common.js';
export default function templeWall({length = 10, height = 2.4, thick = 0.5} = {}) {
  const g = group(), H = height, stripe = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f4ecdc'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { c.fillStyle = '#c4452f'; c.fillRect(x + 8, 0, 32, h); c.fillStyle = 'rgba(120,30,20,.22)'; for (let i = 0; i < 18; i++) c.fillRect(x + 8 + rr(i, x) * 30, rr(i, x + 3) * h, 2, 30 + rr(i, x + 5) * 60); c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(x + 8, 0, 3, h); }
    c.fillStyle = 'rgba(90,70,40,.18)'; for (let i = 0; i < 260; i++) c.fillRect(rr(i, 1) * w, rr(i, 2) * h, 2 + rr(i, 3) * 3, 2); }, [length / 3.2, 1]);
  const body = new THREE.MeshStandardMaterial({map: stripe, roughness: 0.85}), plaster = mat('#f1e4c4', 0.8); plaster.userData.pal = 'plaster'; const stone = mat('#b3a48c', 0.9); stone.userData.pal = 'stone'; stone.userData.rep = [length / 3, 0.3]; const red = mat('#c4452f', 0.5); red.userData.pal = 'redpaint';
  bx(length, 0.3, thick + 0.16, stone, 0, 0.15, 0, g); bx(length, H - 0.55, thick, body, 0, 0.3 + (H - 0.55) / 2, 0, g);
  bx(length, 0.12, thick + 0.1, red, 0, H - 0.25, 0, g); bx(length, 0.14, thick + 0.18, plaster, 0, H - 0.12, 0, g);
  for (let x = -length / 2 + 0.4; x < length / 2; x += 0.8) { bx(0.34, 0.1, thick + 0.1, plaster, x, H + 0.05, 0, g); bx(0.24, 0.14, thick, red, x, H + 0.17, 0, g); bx(0.14, 0.12, thick - 0.1, plaster, x, H + 0.3, 0, g); }
  g.userData.top = H + 0.36; return g;
}
