# Asset index

One line per asset family (not per variant). Check here before building anything. Presets are looks that passed their rounds.
Only assets that finished their rounds are listed. Sheet: `node assetsheet.mjs name(option=value+option=value)@view`.

## vehicles
- vehicles/bike.js - bike({paint, size}) - Indian commuter motorcycle, nose +x. setRoll(dist), state('stand'|'ride'), seat, grips. Passed: red size 1, teal size 0.9.
- vehicles/steamLoco.js - steamLoco({size}) - Indian steam engine only, nose +x, length ~8. setRoll(dist) moves wheels, rods, pistons; update(t, world) chimney smoke (drifts with wind, takes light tint). Passed: default. No valve gear, no rails.

## nature
- nature/tree.js - tree({kind:'neem'|'banyan', height, seed, lean}) - kind neem: round canopy. kind banyan: wide canopy with aerial roots (weak: roots look like straight poles). Sways with wind (update(t, world)). Passed: neem height=2 (sapling), 3 (small), 7 (big); banyan height=9 (2 rounds).
- nature/palm.js - palm({height, lean, seed}) - coconut palm: curved trunk, fronds with leaflets, coconuts. Fronds sway with wind. Passed: height 4, 6, 9 (3 rounds). Weak: crown is spiky and a bit sparse.

## props
- props/rails.js - rails({length, gauge}) - railway track along x with ballast and sleepers. Put a vehicle on it at y = userData.top. Passed: length 8 and 40 (2 rounds). Weak: no points, no curve.
- props/streetLamp.js - streetLamp({height, arm, base, flicker, phase}) - iron lamp, arm to +x, see-through glass with bulb inside. userData.lamp: the world switches it on at dusk, with flicker. Passed: default (2 rounds). Weak: no shadow from its light.
