# City places and landmarks: 32 assets (one new review sample)

Use: `const a=LIB.make('CT-001'); LIB.place(a,scene,x,y,z,degrees)`. Size is x by y by z in metres. Look at the picture sheet before you choose.

## City places (9)
Pictures: pictures/city_places.jpg

code | name | size m | controls | detail (triangles) | source
---|---|---|---|---|---
CT-001 | Glass office tower | 29.96 x 58.95 x 30.03 | open: Gate, Door, Window; 1 rooms inside; 8 settings | 1,911,026 | 05_city/cityfill.js:20
CT-002 | Shopping mall | 41.96 x 17.1 x 35.96 | open: Shutter, Door; 7 rooms inside; 7 settings | 1,669,763 | 05_city/cityfill.js:38
CT-003 | Market stall | 3.44 x 2.72 x 2.34 | 3 settings | 82,080 | 05_city/cityfill.js:64
CT-004 | Vegetable market | 15.88 x 3.35 x 9.03 | 4 settings | 540,211 | 05_city/cityfill.js:65
CT-005 | Petrol bunk | 27.05 x 9.08 x 20.96 | open: Door; 2 rooms inside; 7 settings | 827,714 | 05_city/cityfill.js:70
CT-006 | Bus stop shelter | 6.81 x 3.68 x 2.33 | 3 settings | 6,532 | 05_city/cityfill.js:86
CT-007 | Bus station | 41.96 x 10.11 x 29.96 | open: Shutter, Window; 11 rooms inside; 6 settings | 1,603,904 | 05_city/cityfill.js:92
CT-008 | Railway track | 24.53 x 9 x 10.34 | 5 settings | 874,540 | 05_city/cityfill.js:108
CT-009 | Railway platform | 48.85 x 9 x 13.12 | 4 settings | 524,388 | 05_city/cityfill.js:109

### Settings: City places
**CT-001 Glass office tower** (12 office floors)

- `floors` Floors: 5 to 24 (normal 12)
- `width` Plot width, m: 24 to 45 (normal 30)
- `depth` Plot depth, m: 24 to 42 (normal 30)
- `style` Style: modern / traditional / colonial / islamic / village (normal modern)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal white)
- `seed` Random number: 1 to 99 (normal 1)
- `shape` Shape: box / round / two towers (normal box)
- `glass` Glass: blue / green / bronze / dark (normal blue)

**CT-002 Shopping mall** (3 floors, shops in front)

- `floors` Floors: 2 to 5 (normal 3)
- `width` Plot width, m: 30 to 60 (normal 42)
- `depth` Plot depth, m: 30 to 48 (normal 36)
- `style` Style: modern / traditional / colonial / islamic / village (normal modern)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal white)
- `seed` Random number: 1 to 99 (normal 1)
- `seedless` Big picture boards: true / false (normal true)

**CT-003 Market stall** (One stall. Place many in a row)

- `kind` Sells: vegetables / fruits / flowers / clothes / pots / tea (normal vegetables)
- `cloth` Cloth colour: 1 to 5 (normal 1)
- `seed` Random number: 1 to 99 (normal 1)

**CT-004 Vegetable market** (Market lane with mixed stalls)

- `stalls` Stalls on each side: 2 to 8 (normal 4)
- `rows` Rows: 1 to 3 (normal 1)
- `shed` Shed roof: true / false (normal false)
- `seed` Random number: 1 to 99 (normal 3)

**CT-005 Petrol bunk** (2 pump islands, office and air point)

- `width` Plot width, m: 18 to 36 (normal 27)
- `depth` Plot depth, m: 18 to 30 (normal 21)
- `style` Style: modern / traditional / colonial / islamic / village (normal modern)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal white)
- `seed` Random number: 1 to 99 (normal 1)
- `pumps` Pump islands: 1 to 4 (normal 2)
- `brand` Colours: orange and blue / green and yellow / red and blue (normal orange and blue)

**CT-006 Bus stop shelter** (Stands on the footpath, faces the road)

- `length` Length, m: 3 to 12 (normal 6)
- `kind` Kind: steel and glass / old cement (normal steel and glass)
- `seed` Random number: 1 to 99 (normal 1)

**CT-007 Bus station** (6 bus bays, shops and ticket office)

- `width` Plot width, m: 30 to 60 (normal 42)
- `depth` Plot depth, m: 24 to 42 (normal 30)
- `style` Style: modern / traditional / colonial / islamic / village (normal modern)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal yellow)
- `seed` Random number: 1 to 99 (normal 1)
- `bays` Bus bays: 3 to 10 (normal 6)

**CT-008 Railway track** (Broad gauge 1.676 m. 24 m pieces join end to end; rail top at 0.89 m)

- `length` Length, m: 24 to 96 (normal 24)
- `lines` Tracks: 1 to 3 (normal 1)
- `wires` Electric wires: true / false (normal true)
- `grass` Grass beside: true / false (normal true)
- `seed` Random number: 1 to 99 (normal 1)

**CT-009 Railway platform** (Platform with roof, 24 m pieces)

- `length` Length, m: 24 to 96 (normal 48)
- `name` Name: కాచిగూడ|KACHEGUDA / సికింద్రాబాద్|SECUNDERABAD / వరంగల్|WARANGAL (normal కాచిగూడ|KACHEGUDA)
- `train` Train: none / Express AC coach / Local train / Electric engine (normal Express AC coach)
- `seed` Random number: 1 to 99 (normal 1)

## Public buildings (8)
Pictures: pictures/public_buildings.jpg

code | name | size m | controls | detail (triangles) | source
---|---|---|---|---|---
PB-001 | School | 36.32 x 9.91 x 30.03 | open: Gate, Door, Window; 10 rooms inside; 7 settings | 1,378,004 | 05_city/public.js:20
PB-002 | Hospital | 32.96 x 17.77 x 30.03 | open: Gate, Window, Door; 64 rooms inside; 6 settings | 3,011,298 | 05_city/public.js:28
PB-003 | Police station | 25.47 x 12.82 x 22.53 | open: Gate, Window, Door; 24 rooms inside; 6 settings | 1,861,336 | 05_city/public.js:36
PB-004 | Temple | 29.97 x 18.9 x 41.96 | 7 settings | 755,106 | 05_city/public.js:85
PB-005 | Mosque | 29.91 x 19.97 x 30.28 | open: Gate, Window; 1 rooms inside; 7 settings | 390,321 | 05_city/public.js:96
PB-006 | Church | 17.96 x 20.08 x 30.03 | open: Gate, Door, Window; 1 rooms inside; 6 settings | 969,197 | 05_city/public.js:106
PB-007 | Cinema hall | 29.96 x 14.33 x 35.96 | open: Door; 1 rooms inside; 5 settings | 767,988 | 05_city/public.js:117
PB-008 | Function hall | 29.96 x 11.27 x 37.12 | open: Gate, Window, Door; 4 rooms inside; 7 settings | 2,849,261 | 05_city/public.js:126

### Settings: Public buildings
**PB-001 School** (2 floors of classrooms with desks)

- `floors` Floors: 1 to 4 (normal 2)
- `width` Plot width, m: 27 to 48 (normal 36)
- `depth` Plot depth, m: 24 to 42 (normal 30)
- `style` Style: modern / traditional / colonial / islamic / village (normal traditional)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal yellow)
- `seed` Random number: 1 to 99 (normal 1)
- `ground` Playground: true / false (normal true)

**PB-002 Hospital** (4 floors with wards and emergency porch)

- `floors` Floors: 2 to 8 (normal 4)
- `width` Plot width, m: 27 to 45 (normal 33)
- `depth` Plot depth, m: 27 to 42 (normal 30)
- `style` Style: modern / traditional / colonial / islamic / village (normal modern)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal white)
- `seed` Random number: 1 to 99 (normal 1)

**PB-003 Police station** (Police station)

- `floors` Floors: 1 to 3 (normal 2)
- `width` Plot width, m: 18 to 33 (normal 24)
- `depth` Plot depth, m: 18 to 30 (normal 22.5)
- `style` Style: modern / traditional / colonial / islamic / village (normal modern)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal white)
- `seed` Random number: 1 to 99 (normal 1)

**PB-004 Temple** (Gate tower, pillared hall, flag post and shrine)

- `width` Plot width, m: 21 to 42 (normal 27)
- `depth` Plot depth, m: 30 to 60 (normal 42)
- `style` Style: modern / traditional / colonial / islamic / village (normal traditional)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal cream)
- `seed` Random number: 1 to 99 (normal 1)
- `tiers` Tower storeys: 3 to 7 (normal 5)
- `paint` Paint set: 1 to 4 (normal 1)

**PB-005 Mosque** (5 arches, three domes, two towers)

- `width` Plot width, m: 21 to 39 (normal 27)
- `depth` Plot depth, m: 24 to 42 (normal 30)
- `style` Style: modern / traditional / colonial / islamic / village (normal islamic)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal white)
- `seed` Random number: 1 to 99 (normal 1)
- `arches` Arches in front: 3 / 5 / 7 (normal 5)
- `tower` Tower height, m: 12 to 30 (normal 19)

**PB-006 Church** (Bell tower, tiled roof, benches inside)

- `width` Plot width, m: 15 to 27 (normal 18)
- `depth` Plot depth, m: 24 to 42 (normal 30)
- `style` Style: modern / traditional / colonial / islamic / village (normal colonial)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal white)
- `seed` Random number: 1 to 99 (normal 1)
- `tower` Tower height, m: 12 to 28 (normal 18)

**PB-007 Cinema hall** (Single screen hall, invented film names)

- `width` Plot width, m: 24 to 42 (normal 30)
- `depth` Plot depth, m: 30 to 48 (normal 36)
- `style` Style: modern / traditional / colonial / islamic / village (normal modern)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal pink)
- `seed` Random number: 1 to 99 (normal 1)

**PB-008 Function hall** (Hall with columns, wedding decoration)

- `floors` Floors: 1 to 3 (normal 2)
- `width` Plot width, m: 24 to 42 (normal 30)
- `depth` Plot depth, m: 30 to 48 (normal 36)
- `style` Style: modern / traditional / colonial / islamic / village (normal colonial)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal cream)
- `seed` Random number: 1 to 99 (normal 1)
- `wedding` Wedding decoration: true / false (normal true)

## Landmark parts (10)
Pictures: pictures/landmark_parts.jpg

code | name | size m | controls | detail (triangles) | source
---|---|---|---|---|---
LM-001 | Dome | 6.77 x 9.79 x 6.76 | 5 settings | 1,861 | 05_city/public.js:48
LM-002 | Minaret | 3.06 x 20.76 x 3.06 | 5 settings | 3,156 | 05_city/public.js:49
LM-003 | Charminar | 25.15 x 47.57 x 25.15 | 4 settings | 240,928 | 05_city/public.js:51
LM-004 | Gopuram | 12 x 18.32 x 7.82 | 4 settings | 37,630 | 05_city/public.js:84
LM-005 | Fort wall | 12.33 x 9.65 x 5.34 | 5 settings | 142,302 | 05_city/public.js:134
LM-006 | Fort round tower | 10.4 x 11.65 x 10.41 | 5 settings | 10,656 | 05_city/public.js:137
LM-007 | Fort gate | 20 x 13.15 x 6.82 | 4 settings | 22,892 | 05_city/public.js:138
LM-008 | Clock tower | 6.6 x 19.02 x 6.6 | 3 settings | 8,554 | 05_city/public.js:143
LM-009 | Cable bridge | 192.51 x 42.46 x 32 | 5 settings | 2,235,708 | 05_city/public.js:147
LM-010 | Old city gateway | 16 x 25.2 x 16 | 6 settings | 44,012 | 05_city/landmarks.js:7

### Settings: Landmark parts
**LM-001 Dome** (Put it on any roof or tower)

- `radius` Radius, m: 0.8 to 10 (normal 3)
- `kind` Shape: bulb / half (normal bulb)
- `ribs` Ribs (0 = smooth): 0 to 24 (normal 16)
- `shade` Shade: white / gold / green / blue / stone (normal white)
- `seed` Random number: 1 to 99 (normal 1)

**LM-002 Minaret** (Tower with balconies and small dome)

- `height` Height, m: 8 to 50 (normal 20)
- `thick` Thickness, m: 1 to 5 (normal 2.2)
- `balconies` Balconies: 1 to 4 (normal 2)
- `shade` Shade: cream / white / stone / green (normal cream)
- `seed` Random number: 1 to 99 (normal 1)

**LM-003 Charminar** (Side 20 m, arches 11 m wide, towers 48.7 m. Road can pass through)

- `scale` Size, % of the real one: 40 to 100 (normal 100)
- `shade` Shade: lime cream / white / warm stone (normal lime cream)
- `light` Night lights: true / false (normal true)
- `seed` Random number: 1 to 99 (normal 1)

**LM-004 Gopuram** (South Indian temple gate tower, open passage below)

- `width` Width, m: 6 to 20 (normal 11)
- `tiers` Storeys: 3 to 9 (normal 5)
- `paint` Paint set: 1 to 4 (normal 1)
- `seed` Random number: 1 to 99 (normal 1)

**LM-005 Fort wall** (Pieces join end to end)

- `length` Length, m: 6 to 36 (normal 12)
- `height` Height, m: 4 to 14 (normal 7.5)
- `stone` Stone shade: brown granite / grey / red sandstone / cream (normal brown granite)
- `plants` Plants in the cracks: true / false (normal true)
- `seed` Random number: 1 to 99 (normal 1)

**LM-006 Fort round tower** (Corner tower for fort walls)

- `radius` Radius, m: 2.5 to 9 (normal 4.5)
- `height` Height, m: 5 to 18 (normal 9.5)
- `stone` Stone shade: brown granite / grey / red sandstone / cream (normal brown granite)
- `cannon` Cannon on top: true / false (normal true)
- `seed` Random number: 1 to 99 (normal 1)

**LM-007 Fort gate** (Gate between two towers, joins fort walls)

- `height` Height, m: 7 to 16 (normal 10)
- `stone` Stone shade: brown granite / grey / red sandstone / cream (normal brown granite)
- `open` Doors open: true / false (normal true)
- `seed` Random number: 1 to 99 (normal 1)

**LM-008 Clock tower** (For a road circle)

- `height` Height, m: 10 to 30 (normal 18)
- `shade` Shade: cream / red brick / white (normal cream)
- `seed` Random number: 1 to 99 (normal 1)

**LM-009 Cable bridge** (Cable bridge like the lake bridge in Hyderabad, carries your main road)

- `span` Middle span, m: 72 to 240 (normal 96)
- `height` Road height, m: 4 to 14 (normal 7)
- `road` Your main road on top: true / false (normal true)
- `colour` Cable colour: yellow / white / red (normal yellow)
- `seed` Random number: 1 to 99 (normal 1)

**LM-010 Old city gateway** (Gateway over the road)

- `width` Plot width, m: 13.5 to 18 (normal 15)
- `depth` Plot depth, m: 13.5 to 18 (normal 15)
- `style` Style: modern / traditional / colonial / islamic / village (normal islamic)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal cream)
- `seed` Random number: 1 to 99 (normal 1)
- `towers` Tower height, m: 18 to 30 (normal 24)

## Homes of other cities (4)
Pictures: pictures/homes_of_other_cities.jpg

code | name | size m | controls | detail (triangles) | source
---|---|---|---|---|---
OC-001 | Mumbai chawl | 27.27 x 13.54 x 16.46 | open: Shutter, Window, Door; 24 rooms inside; 8 settings | 2,231,899 | 05_city/othercity.js:11
OC-002 | Kerala house | 28.15 x 12.39 x 29.08 | open: Gate, Window, Door; 15 rooms inside; 8 settings | 1,449,323 | 05_city/othercity.js:25
OC-003 | Rajasthan haveli | 23.96 x 17.96 x 24.1 | open: Window, Door; 42 rooms inside; 8 settings | 2,799,022 | 05_city/othercity.js:40
OC-004 | Hill cottage | 18.46 x 14.04 x 19.46 | open: Door; 12 rooms inside; 8 settings | 930,534 | 05_city/othercity.js:50

### Settings: Homes of other cities
**OC-001 Mumbai chawl** (3 floors, 7 rooms on every gallery)

- `floors` Floors: 2 to 5 (normal 3)
- `width` Plot width, m: 18 to 42 (normal 27)
- `depth` Plot depth, m: 13.5 to 24 (normal 16.5)
- `style` Style: modern / traditional / colonial / islamic / village (normal colonial)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal mint)
- `seed` Random number: 1 to 99 (normal 1)
- `shops` Shops below: true / false (normal true)
- `washing` Clothes on the gallery: true / false (normal true)

**OC-002 Kerala house** (Tiled roofs in two layers, verandah with seat)

- `floors` Floors: 1 to 2 (normal 2)
- `width` Plot width, m: 18 to 33 (normal 24)
- `depth` Plot depth, m: 21 to 36 (normal 27)
- `style` Style: modern / traditional / colonial / islamic / village (normal village)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal white)
- `seed` Random number: 1 to 99 (normal 1)
- `court` Open court inside: true / false (normal true)
- `wall` Wall: white plaster / red laterite (normal white plaster)

**OC-003 Rajasthan haveli** (3 floors, stone balconies, roof kiosks)

- `floors` Floors: 2 to 4 (normal 3)
- `width` Plot width, m: 18 to 36 (normal 24)
- `depth` Plot depth, m: 18 to 33 (normal 24)
- `style` Style: modern / traditional / colonial / islamic / village (normal islamic)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal cream)
- `seed` Random number: 1 to 99 (normal 1)
- `stone` Stone: yellow / pink / red (normal yellow)
- `paint` Painted pictures: true / false (normal true)

**OC-004 Hill cottage** (Steep roof, chimney, wooden top floor)

- `floors` Floors: 1 to 2 (normal 2)
- `width` Plot width, m: 13.5 to 24 (normal 18)
- `depth` Plot depth, m: 15 to 27 (normal 19.5)
- `style` Style: modern / traditional / colonial / islamic / village (normal colonial)
- `colour` Colour: blue / pink / yellow / orange / lilac / mint / cream / white / grey / green / lime / mud (normal white)
- `seed` Random number: 1 to 99 (normal 1)
- `roofShade` Roof: red / green / blue (normal red)
- `snow` Snow on the roof: true / false (normal false)

## New review sample

LM-011 | INS Kursura submarine museum | 91.3 m hull, nominal 7.5 m beam | museum, flag, pennants, weathering, seed | 59,824 near / 2,714 far triangles | 05_city/kursura.js

See KURSURA_REVIEW.md. Exterior only; awaiting visual approval.
