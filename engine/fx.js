// Soft puffs for dust, smoke and steam. Make the pool once, then place them from time only.
import {puffT, sprite} from './common.js';
import {clamp} from './stick.js';

export const puffs = (parent, color, n) => [...Array(n)].map(() => sprite(puffT, color, parent));
// one puff: born at [x, y, z], drifting with velocity vel, for `life` seconds
export function puff(s, age, [x, y, z], vel = [0, 0.4, 0], {life = 1.2, size = 0.3, grow = 1, opacity = 0.55} = {}) {
  s.visible = age > 0 && age < life; if (!s.visible) return;
  s.position.set(x + vel[0] * age, y + vel[1] * age, z + vel[2] * age);
  s.scale.setScalar(size + age * grow); s.material.opacity = opacity * clamp(age * 8) * clamp(1 - age / life);
}
