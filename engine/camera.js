// Smooth camera path through key positions: [[time, [pos], [lookAt], fov], ...]. Returns (t) => {p, l, f}.
import {THREE} from './common.js';
import {clamp, lerp, ease} from './stick.js';

const V = (a) => new THREE.Vector3(...a);
export const cameraPath = (K) => (t) => {
  let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = clamp((t - a[0]) / (b[0] - a[0]));
  const spline = (n) => { const P = (j) => V(K[clamp(j, 0, K.length - 1)][n]); const m0 = P(i + 1).sub(P(i - 1)).multiplyScalar((b[0] - a[0]) / (K[Math.min(i + 1, K.length - 1)][0] - K[Math.max(i - 1, 0)][0])), m1 = P(i + 2).sub(P(i)).multiplyScalar((b[0] - a[0]) / (K[Math.min(i + 2, K.length - 1)][0] - K[i][0]));
    const u2 = u * u, u3 = u2 * u; return P(i).multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(m0, u3 - 2 * u2 + u).addScaledVector(P(i + 1), -2 * u3 + 3 * u2).addScaledVector(m1, u3 - u2); };
  return {p: spline(1), l: spline(2), f: lerp(a[3], b[3], ease(u))};
};
