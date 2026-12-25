# Animals: 7 assets

Use: `const a=LIB.make('AN-001'); LIB.place(a,scene,x,y,z,degrees)`. Size is x by y by z in metres. Look at the picture sheet before you choose.

## Animals (7)
Pictures: pictures/animals.jpg

code | name | size m | controls | detail (triangles) | source
---|---|---|---|---|---
AN-001 | Cow | 2.36 x 1.71 x 0.84 | 7 settings | 82,544 | 08_animals/animals.js:103
AN-002 | Buffalo | 2.4 x 1.61 x 0.91 | 6 settings | 70,968 | 08_animals/animals.js:104
AN-003 | Goat | 1.17 x 1.06 x 0.85 | 7 settings | 117,008 | 08_animals/animals.js:105
AN-004 | Street dog | 0.89 x 0.69 x 0.25 | 6 settings | 54,892 | 08_animals/animals.js:106
AN-005 | Birds on the ground | 2.3 x 0.29 x 1.96 | 5 settings | 460,032 | 08_animals/animals.js:125
AN-006 | Flying birds | 5.96 x 1.57 x 9.24 | 6 settings | 321,464 | 08_animals/animals.js:131
AN-007 | Hen and chicks | 0.9 x 0.44 x 0.85 | 4 settings | 128,448 | 08_animals/animals.js:143

### Settings: Animals
**AN-001 Cow** (Ongole type: hump, long folded dewlap, short thick horns. Front is +x)

- `kind` Kind: white / brown / black and white / grey (normal white)
- `pose` Action: standing / grazing / walking / lying (normal standing)
- `path` Walk path: on the spot / straight / circle (normal on the spot)
- `dist` Path length, m: 2 to 30 (normal 8)
- `bell` Bell and red rope: true / false (normal true)
- `ink` Ink outline like the characters: true / false (normal false)
- `seed` Random number: 1 to 99 (normal 1)

**AN-002 Buffalo** (Water buffalo with swept-back ringed horns)

- `pose` Action: standing / grazing / walking / lying (normal standing)
- `path` Walk path: on the spot / straight / circle (normal on the spot)
- `dist` Path length, m: 2 to 30 (normal 8)
- `bell` Bell and red rope: true / false (normal false)
- `ink` Ink outline like the characters: true / false (normal false)
- `seed` Random number: 1 to 99 (normal 1)

**AN-003 Goat** (Long hanging ears, ringed horns, beard)

- `shade` Shade: brown / black / white (normal brown)
- `pose` Action: standing / grazing / walking / lying (normal standing)
- `path` Walk path: on the spot / straight / circle (normal on the spot)
- `dist` Path length, m: 2 to 30 (normal 8)
- `kid` With a kid: true / false (normal true)
- `ink` Ink outline like the characters: true / false (normal false)
- `seed` Random number: 1 to 99 (normal 1)

**AN-004 Street dog** (Indian street dog: standing ears, curled tail)

- `shade` Shade: tan / white / black / brown patches (normal tan)
- `pose` Action: standing / walking / sitting / lying / sleeping (normal standing)
- `path` Walk path: on the spot / straight / circle (normal on the spot)
- `dist` Path length, m: 2 to 30 (normal 8)
- `ink` Ink outline like the characters: true / false (normal false)
- `seed` Random number: 1 to 99 (normal 1)

**AN-005 Birds on the ground** (They peck, look, blink and walk)

- `kind` Kind: pigeon / crow / sparrow (normal pigeon)
- `count` Birds: 1 to 40 (normal 12)
- `spread` Width, m: 0.4 to 8 (normal 2.4)
- `ink` Ink outline like the characters: true / false (normal false)
- `seed` Random number: 1 to 99 (normal 1)

**AN-006 Flying birds** (They beat, glide and drift. Move the group to fly them past)

- `count` Birds: 1 to 40 (normal 11)
- `height` Height, m: 2 to 40 (normal 8)
- `spread` Width, m: 3 to 40 (normal 10)
- `shade` Shade: grey / white / black (normal white)
- `ink` Ink outline like the characters: true / false (normal false)
- `seed` Random number: 1 to 99 (normal 2)

**AN-007 Hen and chicks** (Hen with comb, wattles and layered feathers; chicks peck and run)

- `chicks` Chicks: 0 to 10 (normal 5)
- `shade` Shade: red / white / black (normal red)
- `ink` Ink outline like the characters: true / false (normal false)
- `seed` Random number: 1 to 99 (normal 1)
