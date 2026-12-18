# Asset index

One line per asset family (not per variant). Check here before building anything. Presets are looks that passed their rounds.
Only assets that finished their rounds are listed. Sheet: `node assetsheet.mjs name(option=value+option=value)@view`.

## vehicles
- vehicles/bike.js - bike({paint, size}) - Indian commuter motorcycle, nose +x. setRoll(dist), state('stand'|'ride'), seat, grips. Passed: red size 1, teal size 0.9.
- vehicles/steamLoco.js - steamLoco({size}) - Indian steam engine only, nose +x, length ~8. setRoll(dist) moves wheels, rods, pistons; update(t, world) chimney smoke (drifts with wind, takes light tint). Passed: default. No valve gear, no rails.

- vehicles/car.js - car({paint:'white'|'red'|'teal'|'ochre', size}) - Indian sedan, nose +x, length ~3.9, see-through glass with seats, dashboard and steering wheel inside. setRoll(dist) turns the wheels. Passed: white, red, teal (2 rounds). Weak: boxy, no door lines or mirrors detail.

## nature
- nature/tree.js - tree({kind:'neem'|'banyan', height, seed, lean}) - kind neem: round canopy. kind banyan: wide canopy with aerial roots (weak: roots look like straight poles). Sways with wind (update(t, world)). Passed: neem height=2 (sapling), 3 (small), 7 (big); banyan height=9 (2 rounds).
- nature/paddy.js - paddy({w, d, grow, ripe, density}) - rice field on dark mud. userData.setGrow(0..1) seedling to full; sways with wind. ripe 1 = golden. Passed: grow 0.15/0.3/1, ripe 1 (3 rounds). Weak: looks like grass, no grain heads, no water.
- nature/palm.js - palm({height, lean, seed}) - coconut palm: curved trunk, fronds with leaflets, coconuts. Fronds sway with wind. Passed: height 4, 6, 9 (3 rounds). Weak: crown is spiky and a bit sparse.

## props
- props/rails.js - rails({length, gauge}) - railway track along x with ballast and sleepers. Put a vehicle on it at y = userData.top. Passed: length 8 and 40 (2 rounds). Weak: no points, no curve.
- props/streetLamp.js - streetLamp({height, arm, base, flicker, phase}) - iron lamp, arm to +x, see-through glass with bulb inside. userData.lamp: the world switches it on at dusk, with flicker. Passed: default (2 rounds). Weak: no shadow from its light.
- props/kalasam.js - kalasam({size, cut, seeds}) - gold kalasam (pot and spike). cut:1 opens a wedge on the +x side showing a mound of seeds inside. Passed: closed, cut=1 (3 rounds). Weak: neck rings cross the opening.
- props/templeWall.js - templeWall({length, height, thick}) - red-white striped compound wall with cap and merlons, runs along x, front +z. Passed: default (1 round). Weak: plain, no gate or statues.

- props/road.js - road({length, width}) - tar road along x with stone kerbs, dashed centre line, patches. userData.top 0.06. Passed: length 12/30 (1 round). Weak: no potholes, no pavement.

## buildings
- buildings/gopuram.js - gopuram({tiers, width, depth, baseH, seed}) - South Indian gateway tower, front +z, open gate passage (1.9 high), painted niche tiers, barrel roof, 5 kalasams. userData.kalasams (the 5 groups, to lift or swap), top, height. Passed: tiers 4/6/8 (3 rounds). Weak: tiers are repeated pictures, no big statues.
- buildings/shop.js - shop({kind:'flower'|'puja', width, depth, height, seed}) - open street shop, front +z. flower: striped awning, hanging garlands, flower baskets, rose buckets. puja: tile roof, shelves of coconuts/kumkum/incense/lamps, banana bunches. userData.counterZ (seller stands there), lamp (bulb at dusk). Passed: both kinds (2 rounds). Weak: sign has a picture only, no writing; items are simple shapes.
- buildings/vimana.js - vimana({tiers, size, baseH, seed}) - temple sanctum tower: striped base with door, stepped niche storeys with corner shrines, eight-sided neck, red dome with gold rings, gold kalasam. userData.top/height/kalasam. Passed 1 round (tiers 4 and 3). Weak: dome is plain, no figures on the walls.
- buildings/mandapam.js - mandapam({cols, rows, w, d, h}) - open pillared hall with steps, brackets, striped cornice, merlons, 3 small gold kalasams, lit inside. Passed 2 rounds. Weak: pillars repeat, roof is flat.
- props/flagstaff.js - flagstaff({height}) - gold flagstaff on stone steps with rings and finial. Passed 1 round. Weak: no flag or bells.


## sand river story (stories/sanddam)
- nature/sandRiver.js - sandRiver({length, width, bank, seed}) - dry sand river bed along x with soft ripples (bed about y 0.1), sloping earth banks and flat tops (userData.bankTop). Passed: length 220 width 14 (1 round, looked at in the scene). Weak: straight like a road, no cracks, no water.
- nature/dryScrub.js - dryScrub({kind:'thorn'|'dead'|'tuft', size, seed}) - dry country plants: thorn bush of thin sticks with sparse dry leaves, bare forked tree, straw tuft. Passed: all three (2 rounds). Weak: no real thorns, no sway.
- buildings/hut.js - hut({w, d, h, seed}) - village mud hut with a thatched hip roof, dark door and window, faint smoke (update). Front +z. Passed 1 round. Weak: roof is a plain pyramid.
- props/vessels.js - vessels({kind:'pot'|'basket'|'bucket', size, fill}) - clay pot, cane basket (fill heaps sand), steel bucket. Passed 1 round. Weak: pot has no pattern.
- buildings/sandDam.js - sandDam({mode:'hole'|'dam', w, d, lift}) - cut-away slice of a dry river bed (crust, sand, bedrock) seen from +z. hole: set({dig, marks, water, seep}, t) with a ruler. dam: set({wall, fill, rain, water, sun, filter}, t) stone wall, sand, rain drops, stored water, sun rays. States for the sheet: dug, half, built, wall, rain. Sheet view: @side (front is the +x side). Passed 3 rounds. Weak: rays are plain strips, sand has no visible grains, wall rows slide in.

## Sand dam story, village life (3 rounds each, stopped there)
- `vehicles/bullockCart.js` `bullockCart({load:'none'|'hay'|'pots'|'sand'})`: cart with spoked wheels, two bulls (dark and white), yoke; `userData.walk` speed + `update(t)` swings legs and spins wheels. Weak: bulls are blocky, spokes are plain sticks.
- `props/villageProps.js` `villageProps({kind:'well'|'haystack'|'cot'|'wall', length})`: stone well with frame and bucket (good), golden haystack, rope cot (weave faint), mud wall with thatch cap.
- `nature/crows.js` `crows({n, radius, height})` + `update(t)`: circling black blobs, only good far away.
- `sandDam` now also has sand grains, pebbles and roots on the cut face (3 rounds in total). Weak: the back wall of the pit is plain.
- `sandRiver` got a `amp/period/x0` meander option, NOT used in a film yet and not checked; the sanddam river is still straight.
- Hut, vessels, dryScrub: 3 rounds each. Weak: hut roof plain, dead tree stiff.
