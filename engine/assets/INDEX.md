# Asset index

One line per asset family (not per variant). Check here before building anything. Presets are looks that passed their rounds.
Only assets that finished their rounds are listed. Sheet: `node assetsheet.mjs name(option=value+option=value)@view`.

## vehicles
- vehicles/bike.js - bike({paint, size}) - Indian commuter motorcycle, nose +x. setRoll(dist), state('stand'|'ride'), seat, grips. Passed: red, size 1.
- vehicles/steamLoco.js - steamLoco({size}) - Indian steam engine only, nose +x, length ~8. setRoll(dist) moves wheels, rods, pistons; update(t) chimney smoke. Passed: default. No valve gear, no rails.

## nature
- nature/tree.js - tree({kind:'neem'|'banyan', height, seed, lean}) - kind neem: round canopy. kind banyan: wide canopy with aerial roots (weak: roots look like straight poles). Passed: neem height=3 (small), neem height=7 (big), banyan height=9 (2 rounds).
