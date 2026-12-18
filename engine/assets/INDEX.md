# Asset index

One line per finished asset: `file` - `function(options)` - what it is. Check here before building anything.
Only assets that finished their rounds are listed.


- bike.js: Indian commuter motorcycle, nose +x. bike({paint, size}). setRoll(dist), state("stand"|"ride"), seat, grips. Painted from round 1 (redpaint/leather palette). 3 rounds on sheet. Not yet tested in a world, moving, or with a rider.
- steamLoco.js: Indian steam engine only (no tender, no carriages), nose +x, length ~8, height 3.7. steamLoco({size}). setRoll(dist) moves wheels, rods and pistons; update(t) chimney smoke (pure function of t); state("r<dist>") for sheet checks. Painted from round 1 (blackpaint, brass, coal, redpaint, leather). 3 rounds on sheet. Not yet tested in a world, on rails, or with smoke tinted by the mood light.
