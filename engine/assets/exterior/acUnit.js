// Split-AC outdoor unit on a wall bracket. acUnit({size, on}). Faces +z, wall behind. Origin at the unit's bottom centre against the wall. update(t): fan spins when on.
import {THREE, P, add, group} from '../_kit.js';
import {bx, cyl, tube, rbx} from '../../common.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), rep = (m, a, b = a) => { m.userData.rep = [a, b]; return m; };
export default function acUnit({size = 1, on = 1} = {}) {
  const g = group(), S = size, body = rep(P('#e8e6de', 'plasticwhite', 0.4), 1), grey = P('#9a9ea4', 'steel', 0.4, 0.5), black = P('#16161a', 'glossblack', 0.5), iron = P('#25252c', 'blackpaint', 0.45);
  const u = group(0, 0.12 * S, 0.1 * S, g); rbx(0.85 * S, 0.62 * S, 0.3 * S, body, 0, 0.31 * S, 0, u, 0.02); const grille = add(new THREE.CircleGeometry(0.22 * S, 32), black, 0.08 * S, 0.33 * S, 0.1505 * S, u, false); for (let i = 1; i <= 5; i++) { const r = add(new THREE.TorusGeometry(i * 0.042 * S, 0.003 * S, 4, 28), grey, 0.08 * S, 0.33 * S, 0.153 * S, u, false); }
  for (let i = 0; i < 12; i++) bx(0.004 * S, 0.4 * S, 0.003 * S, grey, 0.08 * S - 0.2 * S + i * 0.0364 * S, 0.33 * S, 0.155 * S, u, false).visible = false;
  const fan = group(0.08 * S, 0.33 * S, 0.14 * S, u); for (let i = 0; i < 3; i++) { const b = bx(0.18 * S, 0.06 * S, 0.004 * S, grey, 0.09 * S, 0, 0, fan, false); const h = group(0, 0, 0, fan); h.remove(b); h.rotation.z = i * 2.094; fan.add(h); h.add(b); b.rotation.x = 0.4; } add(new THREE.SphereGeometry(0.03 * S, 8, 6), black, 0, 0, 0.0, fan, false);
  for (let i = 0; i < 8; i++) bx(0.012 * S, 0.5 * S, 0.003 * S, grey, -0.4 * S + 0.0, 0.3 * S - 0.0, 0.151 * S, u, false).visible = false;
  for (let i = 0; i < 9; i++) bx(0.05 * S, 0.006 * S, 0.003 * S, P('#cfcfc8', 'plasticwhite', 0.4), 0.33 * S, 0.12 * S + i * 0.05 * S, 0.152 * S, u, false);
  rbx(0.2 * S, 0.12 * S, 0.12 * S, grey, -0.34 * S, 0.12 * S, 0.1 * S, u, 0.01);
  for (const x of [-0.3, 0.3]) { tube(V(x * S, 0.12 * S, 0.0), V(x * S, 0.12 * S, 0.1 * S), 0.012 * S, 0.012 * S, iron, g, 6); const br = bx(0.04 * S, 0.04 * S, 0.14 * S, iron, x * S, 0.1 * S, 0.07 * S, g, false); bx(0.04 * S, 0.34 * S, 0.02 * S, iron, x * S, 0.0, 0.005, g, false); }
  const cop = P('#c87a3a', 'brass', 0.4, 0.8), ins = P('#1a1a1e', 'rubber', 0.8); tube(V(-0.38 * S, 0.1 * S, 0.11 * S), V(-0.5 * S, 0.1 * S, 0.0), 0.014 * S, 0.014 * S, ins, g, 8); tube(V(-0.36 * S, 0.14 * S, 0.11 * S), V(-0.5 * S, 0.14 * S, 0.0), 0.007 * S, 0.007 * S, cop, g, 8); tube(V(-0.5 * S, 0.1 * S, 0.0), V(-0.5 * S, 0.8 * S, 0.0), 0.014 * S, 0.014 * S, ins, g, 8);
  // rubber feet, wall plate, drain stub, rust streaks and a water stain below, model plate
  for (const x of [-0.3, 0.3]) bx(0.1 * S, 0.03 * S, 0.12 * S, ins, x * S, 0.105 * S, 0.1 * S, g, false);
  bx(0.16 * S, 0.1 * S, 0.01 * S, new THREE.MeshStandardMaterial({color: '#d8d8d0', roughness: 0.5}), -0.32 * S, 0.5 * S, 0.153 * S, u, false); tube(V(0.32 * S, 0.14 * S, 0.1 * S), V(0.32 * S, 0.02 * S, 0.2 * S), 0.009 * S, 0.009 * S, P('#e6e4da', 'pipewhite', 0.4), g, 6);
  const rs = new THREE.Mesh(new THREE.PlaneGeometry(0.5 * S, 0.5 * S), new THREE.MeshBasicMaterial({color: '#6a5a48', transparent: true, opacity: 0.17, depthWrite: false})); rs.material.userData.noWet = true; rs.position.set(0.1 * S, -0.1 * S, 0.003); g.add(rs);
  for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.PlaneGeometry(0.012 * S, (0.2 + i * 0.12) * S), new THREE.MeshBasicMaterial({color: '#7a4a2a', transparent: true, opacity: 0.16, depthWrite: false})); st.material.userData.noWet = true; st.position.set((-0.3 + i * 0.3) * S, 0.2 * S, 0.153 * S + 0.1 * S); u.add(st); st.position.set((-0.25 + i * 0.28) * S, 0.15 * S, 0.152 * S); }
  g.userData.on = on; g.userData.update = (t) => { if (g.userData.on) fan.rotation.z = -t * 14; }; return g;
}
