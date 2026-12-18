// Placement helper and checker. Place every asset with place(); then checkPlacement(cams) lists faults (max 2 rounds).
//   place(scene, obj, {x, z, y, face, on, name, ground, overlapOK})   on = the asset it stands on (rails, floor). ground = big flat thing, never flagged.
//   checkPlacement(cams)  cams = [{name, pos:[x,y,z], look:[x,y,z], fov}] one per camera key (start, middle, end of every shot).
// It finds: floating or sunk things, overlaps, assets no camera ever sees, a camera inside a thing, and plain empty ground in a view.
import {THREE} from './common.js';
const placed = [], B = (o) => { const b = new THREE.Box3(); o.updateMatrixWorld(true); o.traverse((n) => { if (n.isMesh && !n.isSprite && !n.userData.noBox) b.expandByObject(n, false); }); return b; };
export function place(scene, obj, {x = 0, z = 0, y, face = 0, on, name, ground = false, overlapOK = []} = {}) {
  obj.position.set(x, y ?? (on?.userData.top ?? 0), z); obj.rotation.y = face; scene.add(obj); placed.push({obj, name: name ?? obj.name ?? 'asset' + placed.length, on, ground, overlapOK}); return obj; }
export function checkPlacement(cams, {W = 1080, H = 1920, groundY = 0} = {}) {
  const out = [], items = placed.map((p) => ({...p, box: B(p.obj)})), seen = new Set(), say = (m) => out.push(m);
  for (const it of items) { if (it.ground) continue; const want = it.on ? (it.on.userData.top ?? B(it.on).max.y) : groundY, d = it.box.min.y - want;
    if (Math.abs(d) > 0.06) say(`${it.name}: ${d > 0 ? 'floats' : 'sinks'} ${Math.abs(d).toFixed(2)} ${it.on ? 'relative to what it stands on' : 'relative to the ground'}`); }
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i], b = items[j]; if (a.ground || b.ground || a.on === b.obj || b.on === a.obj || a.overlapOK.includes(b.name) || b.overlapOK.includes(a.name)) continue;
    const ix = Math.min(a.box.max.x, b.box.max.x) - Math.max(a.box.min.x, b.box.min.x), iz = Math.min(a.box.max.z, b.box.max.z) - Math.max(a.box.min.z, b.box.min.z), iy = Math.min(a.box.max.y, b.box.max.y) - Math.max(a.box.min.y, b.box.min.y);
    if (ix > 0 && iz > 0 && iy > 0) { const s = (bx) => (bx.max.x - bx.min.x) * (bx.max.z - bx.min.z), f = ix * iz / Math.min(s(a.box), s(b.box)); if (f > 0.25) say(`${a.name} and ${b.name} overlap (${Math.round(f * 100)}% of the smaller footprint)`); } }
  const grid = [];
  for (const c of cams) { const cam = new THREE.PerspectiveCamera(c.fov ?? 60, W / H, 0.05, 500); cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), cells = Array.from({length: 6}, () => Array(4).fill(0)); let n = 0;
    for (const it of items) { if (it.box.containsPoint(cam.position) && !it.ground) say(`camera '${c.name}' is inside ${it.name}`); if (!fr.intersectsBox(it.box)) continue; seen.add(it.name); if (it.ground) continue; n++;
      const xs = [], ys = []; for (const x of [it.box.min.x, it.box.max.x]) for (const y of [it.box.min.y, it.box.max.y]) for (const z of [it.box.min.z, it.box.max.z]) { const v = new THREE.Vector3(x, y, z).project(cam); if (v.z < 1) { xs.push(v.x); ys.push(v.y); } }
      if (!xs.length) continue; const x0 = Math.max(0, Math.floor((Math.min(...xs) + 1) / 2 * 4)), x1 = Math.min(3, Math.floor((Math.max(...xs) + 1) / 2 * 4)), y0 = Math.max(0, Math.floor((1 - Math.max(...ys)) / 2 * 6)), y1 = Math.min(5, Math.floor((1 - Math.min(...ys)) / 2 * 6));
      for (let r = y0; r <= y1; r++) for (let q = x0; q <= x1; q++) cells[r][q]++; }
    const hor = new THREE.Vector3(cam.position.x + (c.look[0] - c.pos[0]) * 1e3, 0, cam.position.z + (c.look[2] - c.pos[2]) * 1e3).project(cam), hr = Math.max(0, Math.min(5, Math.floor((1 - hor.y) / 2 * 6))), low = cells.slice(hr + 1).flat(), empty = low.filter((v) => !v).length;
    grid.push(`${c.name}: ${n} assets in view; ground rows ${low.length ? Math.round(100 * empty / low.length) : 0}% empty\n` + cells.map((r) => '    ' + r.map((v) => (v ? String(Math.min(9, v)) : '.')).join(' ')).join('\n'));
    if (low.length && empty / low.length > 0.5 && (c.fov ?? 60) >= 48) say(`camera '${c.name}': more than half of the ground in view is plain, add assets there (or send something to the asset generator)`); }
  for (const it of items) if (!it.ground && !seen.has(it.name)) say(`${it.name}: no camera ever sees it (move it into view or remove it)`);
  return {faults: out, views: grid};
}
