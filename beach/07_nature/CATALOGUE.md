# Nature: 20 assets

Use: `const a=LIB.make('NT-001'); LIB.place(a,scene,x,y,z,degrees)`. Size is x by y by z in metres. Look at the picture sheet before you choose.

## Nature (20)
Pictures: pictures/nature.jpg

code | name | size m | controls | detail (triangles) | source
---|---|---|---|---|---
NT-001 | Pine tree | 3.38 x 7.99 x 3.66 | 3 settings | 443 | 07_nature/nature.js:139
NT-002 | Balancing rocks | 10.13 x 7.21 x 10.09 | 5 settings | 346,028 | 07_nature/nature.js:34
NT-003 | Single rock | 2.55 x 1.28 x 2.43 | 4 settings | 4,500 | 07_nature/nature.js:40
NT-004 | Rocky hill | 46.55 x 28.22 x 44.22 | 6 settings | 1,697,538 | 07_nature/nature.js:44
NT-005 | Green hill | 60 x 30.41 x 51.6 | 5 settings | 3,963,186 | 07_nature/nature.js:47
NT-006 | Mountain | 160.16 x 68.67 x 160 | 4 settings | 212,480 | 07_nature/nature.js:53
NT-007 | Cliff | 24.01 x 21.15 x 15.95 | 4 settings | 649,756 | 07_nature/nature.js:64
NT-008 | Slope | 25.3 x 15.93 x 21.53 | 4 settings | 381,226 | 07_nature/nature.js:67
NT-009 | Lake | 31 x 12.1 x 22 | 6 settings | 506,900 | 07_nature/nature.js:76
NT-010 | River - straight | 25.91 x 12.25 x 19.77 | 3 settings | 270,896 | 07_nature/nature.js:92
NT-011 | River - bend | 23.19 x 12.27 x 25.11 | 3 settings | 270,896 | 07_nature/nature.js:93
NT-012 | Waterfall | 25.56 x 22.94 x 22.79 | 5 settings | 841,462 | 07_nature/nature.js:97
NT-013 | Jungle tree | 12.08 x 19.65 x 10.93 | 3 settings | 289,184 | 07_nature/nature.js:109
NT-014 | Jungle patch | 22.75 x 16.3 x 17.77 | 4 settings | 1,591,876 | 07_nature/nature.js:110
NT-015 | Bamboo | 4.6 x 8.85 x 5.41 | 4 settings | 99,816 | 07_nature/nature.js:115
NT-016 | Hanging vines | 4.48 x 3.3 x 0.74 | 3 settings | 10,648 | 07_nature/nature.js:116
NT-017 | Ferns and jungle plants | 4.66 x 1.38 x 4.9 | 3 settings | 12,588 | 07_nature/nature.js:117
NT-018 | Farm field | 16.97 x 2.52 x 13.09 | 5 settings | 245,860 | 07_nature/nature.js:119
NT-019 | Beach | 25.71 x 11.88 x 23.99 | 6 settings | 208,538 | 07_nature/nature.js:129
NT-020 | Grass ground | 61.43 x 0.67 x 61.41 | 5 settings | 99,000 | 07_nature/nature.js:135

### Settings: Nature
**NT-001 Pine tree** (For hills and mountains)

- `height` Size: 0.5 to 2.2 (normal 1)
- `snow` Snow: true / false (normal false)
- `seed` Random number: 1 to 99 (normal 1)

**NT-002 Balancing rocks** (Granite stones resting on each other, as around Hyderabad)

- `size` Width, m: 4 to 14 (normal 8)
- `layers` Stones high: 2 to 5 (normal 3)
- `shade` Rock shade: granite / grey / red / mossy / black (normal granite)
- `plants` Grass and bushes: true / false (normal true)
- `seed` Random number: 1 to 99 (normal 3)

**NT-003 Single rock** (One rock block. 8 shapes, place and turn to build anything)

- `size` Size, m: 0.4 to 6 (normal 2)
- `shape` Shape: 1 to 8 (normal 1)
- `shade` Rock shade: granite / grey / red / mossy / black (normal granite)
- `seed` Random number: 1 to 99 (normal 1)

**NT-004 Rocky hill** (Hill of loose granite stones)

- `width` Width, m: 20 to 120 (normal 46)
- `height` Height, m: 5 to 45 (normal 16)
- `rocks` Stones, %: 10 to 100 (normal 70)
- `shade` Rock shade: granite / grey / red / mossy / black (normal granite)
- `trees` Trees and bushes: true / false (normal true)
- `seed` Random number: 1 to 99 (normal 4)

**NT-005 Green hill** (Soft hill: grass, trees, tea garden or coconut)

- `width` Width, m: 20 to 140 (normal 60)
- `height` Height, m: 4 to 50 (normal 18)
- `cover` Cover: grass / trees / tea garden / coconut (normal trees)
- `shade` Rock shade: granite / grey / red / mossy / black (normal grey)
- `seed` Random number: 1 to 99 (normal 2)

**NT-006 Mountain** (Large mountain for the back of a scene)

- `width` Width, m: 60 to 400 (normal 160)
- `height` Height, m: 20 to 220 (normal 75)
- `kind` Kind: green / dry / snow (normal green)
- `seed` Random number: 1 to 99 (normal 6)

**NT-007 Cliff** (Cliff wall, 24 m piece: put pieces side by side)

- `height` Height, m: 5 to 24 (normal 11)
- `shade` Rock shade: granite / grey / red / mossy / black (normal red)
- `green` Plants and vines: true / false (normal true)
- `seed` Random number: 1 to 99 (normal 5)

**NT-008 Slope** (Slope piece, 24 m wide. Top joins the cliff top)

- `height` Height, m: 2 to 24 (normal 8)
- `length` Length, m: 8 to 48 (normal 20)
- `cover` Cover: grass / steps with stone walls / tea garden / soil (normal grass)
- `seed` Random number: 1 to 99 (normal 2)

**NT-009 Lake** (Lake with banks, sits on flat ground)

- `width` Width, m: 10 to 80 (normal 28)
- `depth` Depth, m: 10 to 60 (normal 20)
- `ghat` Stone steps: true / false (normal true)
- `lotus` Lotus and reeds: true / false (normal true)
- `shade` Rock shade: granite / grey / red / mossy / black (normal granite)
- `seed` Random number: 1 to 99 (normal 3)

**NT-010 River - straight** (24 m river piece. Ends match the bend)

- `trees` Trees on the bank: true / false (normal true)
- `shade` Rock shade: granite / grey / red / mossy / black (normal grey)
- `seed` Random number: 1 to 99 (normal 2)

**NT-011 River - bend** (Quarter bend, middle line radius 14 m)

- `trees` Trees on the bank: true / false (normal true)
- `shade` Rock shade: granite / grey / red / mossy / black (normal grey)
- `seed` Random number: 1 to 99 (normal 4)

**NT-012 Waterfall** (Waterfall with pool. Joins the cliff on both sides)

- `height` Height, m: 6 to 24 (normal 12)
- `fall` Water width, m: 2 to 8 (normal 4)
- `open` Pool runs into a river: true / false (normal false)
- `shade` Rock shade: granite / grey / red / mossy / black (normal mossy)
- `seed` Random number: 1 to 99 (normal 3)

**NT-013 Jungle tree** (Tall trunk with root walls and vines, crown from your own tree)

- `height` Trunk height, m: 4 to 16 (normal 8)
- `crown` Crown: Peepal tree / Mango tree / Banyan tree / Neem tree (normal Peepal tree)
- `seed` Random number: 1 to 99 (normal 2)

**NT-014 Jungle patch** (Jungle block. Put several together, change the random number)

- `width` Width, m: 12 to 36 (normal 20)
- `depth` Depth, m: 10 to 30 (normal 14)
- `dense` Density, %: 30 to 100 (normal 70)
- `seed` Random number: 1 to 99 (normal 5)

**NT-015 Bamboo** (Bamboo clump)

- `height` Height, m: 4 to 14 (normal 9)
- `stems` Stems: 6 to 50 (normal 24)
- `colour` Colour: green / yellow (normal green)
- `seed` Random number: 1 to 99 (normal 2)

**NT-016 Hanging vines** (Curtain of vines for cliffs, walls and trees)

- `width` Width, m: 1 to 12 (normal 4)
- `drop` Length, m: 1 to 8 (normal 3)
- `seed` Random number: 1 to 99 (normal 2)

**NT-017 Ferns and jungle plants** (Undergrowth to fill gaps)

- `count` Plants: 2 to 24 (normal 9)
- `spread` Width, m: 1.5 to 8 (normal 3.5)
- `seed` Random number: 1 to 99 (normal 4)

**NT-018 Farm field** (Field with mud borders: young paddy)

- `width` Width, m: 8 to 40 (normal 16)
- `depth` Depth, m: 8 to 30 (normal 12)
- `crop` Crop: young paddy / ripe paddy / sugarcane / cotton / marigold (normal young paddy)
- `scare` Scarecrow: true / false (normal true)
- `seed` Random number: 1 to 99 (normal 2)

**NT-019 Beach** (Beach piece with moving water)

- `width` Width, m: 16 to 60 (normal 24)
- `sand` Sand depth, m: 6 to 20 (normal 10)
- `boats` Fishing boats: 0 to 3 (normal 1)
- `trees` Coconut trees: true / false (normal true)
- `umbrella` Umbrella and seats: true / false (normal true)
- `seed` Random number: 1 to 99 (normal 2)

**NT-020 Grass ground** (Flat ground to stand things on)

- `width` Width, m: 10 to 300 (normal 60)
- `depth` Depth, m: 10 to 300 (normal 60)
- `kind` Kind: grass / soil / sand (normal grass)
- `tufts` Grass tufts: true / false (normal true)
- `seed` Random number: 1 to 99 (normal 1)
