# Asset index

One line per asset family (not per variant). Check here before building anything. Presets are looks that passed their rounds.
Only assets that finished their rounds are listed. Sheet: `node assetsheet.mjs name(option=value+option=value)@view`.

## vehicles
- vehicles/bike.js - bike({paint, size}) - Indian commuter motorcycle, nose +x. setRoll(dist), state('stand'|'ride'), seat, grips. Passed: red size 1, teal size 0.9.
- vehicles/steamLoco.js - steamLoco({size}) - Indian steam engine only, nose +x, length ~8. setRoll(dist) moves wheels, rods, pistons; update(t, world) chimney smoke (drifts with wind, takes light tint). Passed: default. No valve gear, no rails.

- vehicles/car.js - car({paint:'white'|'red'|'teal'|'ochre', size}) - Indian sedan, nose +x, length ~3.9, see-through glass with seats, dashboard and steering wheel inside. setRoll(dist) turns the wheels. Passed: white, red, teal (2 rounds). Weak: boxy, no door lines or mirrors detail.
- vehicles/bus.js - bus({stripe, door, banner:'board'|[3 texts], size}) - AC tourist bus, nose +x, length 11, see-through tinted glass with seat rows, roof AC, folding door with steps, flex banner on both sides. setRoll(dist), setDoor(0..1). Passed: red, banner board (2 rounds). Weak: boxy front.
- vehicles/auto.js - auto({paint:'yellow'|'green', size}) - auto rickshaw, nose +x, canvas hood, 3 wheels. setRoll(dist). Passed 2 rounds. Weak: front hood lip sticks out a little.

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
- props/plasticChair.js - plasticChair({colour:'white'|'red'|'blue'}) - monobloc chair, faces +z. Passed 1 round.
- props/roundTable.js - roundTable({r, plates, bottles, skirt}) - banquet table, biryani plates, cola bottles. setFood(i,u), setStack(i,n). Passed 1 round.
- props/airCooler.js - airCooler({colour}) - desert cooler, fan spins. Passed 1 round.
- props/buffet.js - buffet({length}) - skirted counter, copper biryani handi with steam, chafing dishes, plates, drinks crate. Passed 1 round.
- props/shamiana.js - shamiana({w, d, h, kind:'vip'|'plain', sides}) - striped event tent, valance, cloth ceiling, carpet, flags. Passed 1 round.
- props/stage.js - stage({w, d, text, sub}) - event stage with flex backdrop, mic stand, speakers; also exports flexTex. Passed 1 round.
- props/hoarding.js - hoarding({w, h, text, sub}) - billboard on two legs. Passed 1 round.
- props/plots.js - plots({cols, rows, pw, pd, road}) - venture plots: lime lines, corner stones, flags, number boards, gravel road. Passed 2 rounds. Weak: number boards tiny.
- props/messTable.js - messTable({length, plates}) - mess table with benches, steel plates, rice, dal (setDal). Passed 2 rounds.

## buildings
- buildings/gopuram.js - gopuram({tiers, width, depth, baseH, seed}) - South Indian gateway tower, front +z, open gate passage (1.9 high), painted niche tiers, barrel roof, 5 kalasams. userData.kalasams (the 5 groups, to lift or swap), top, height. Passed: tiers 4/6/8 (3 rounds). Weak: tiers are repeated pictures, no big statues.
- buildings/shop.js - shop({kind:'flower'|'puja', width, depth, height, seed}) - open street shop, front +z. flower: striped awning, hanging garlands, flower baskets, rose buckets. puja: tile roof, shelves of coconuts/kumkum/incense/lamps, banana bunches. userData.counterZ (seller stands there), lamp (bulb at dusk). Passed: both kinds (2 rounds). Weak: sign has a picture only, no writing; items are simple shapes.
- buildings/vimana.js - vimana({tiers, size, baseH, seed}) - temple sanctum tower: striped base with door, stepped niche storeys with corner shrines, eight-sided neck, red dome with gold rings, gold kalasam. userData.top/height/kalasam. Passed 1 round (tiers 4 and 3). Weak: dome is plain, no figures on the walls.
- buildings/mandapam.js - mandapam({cols, rows, w, d, h}) - open pillared hall with steps, brackets, striped cornice, merlons, 3 small gold kalasams, lit inside. Passed 2 rounds. Weak: pillars repeat, roof is flat.
- props/flagstaff.js - flagstaff({height}) - gold flagstaff on stone steps with rings and finial. Passed 1 round. Weak: no flag or bells.

- buildings/hostel.js - hostel({floors, w, d, text}) - boys' hostel: balconies with drying clothes, grills, tank, sign, compound wall and gate. Passed 1 round.
- buildings/messShed.js - messShed({w, d, h}) - tin-roof mess shed, half walls, tube lights, spinning fans, serving counter. Passed 1 round. Weak: plain.
- buildings/ventureArch.js - ventureArch({w, h, text}) - venture entrance arch with banner, flag strings, balloons. Passed 1 round.
