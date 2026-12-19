# Builder 4 room plans (b4). Coordinates: metres, origin = floor centre of the room, y up. Plan top = back wall (-z). Door wall = front (+z).
Walls are single-sided (dollhouse): from outside the near walls vanish. `cut` option (letters f b l r, default per room) hides a wall *with everything mounted on it*, so frames never float.
Every room exposes: userData.setNight(u), setCut('fl'), update(t). Night = room bulbs/tube, LED, TV, screens glow; windows turn blue moon.
Shared helper: engine/assets/interior/_roomkit.js (my own file, not an asset): wall with holes, door on hinges in frame, window with grill/curtain, grime decals, night switch.

## 2. Drummer's room (flat 403, 4.5 x 4 x 3)  - default cut 'f'
| thing | centre (x,z) | size | note |
| drum kit on rug | -0.9, -0.85 | 1.9 x 1.6 rug | kick faces +z, stool at back, rug stitched edge |
| bed, messy sheet | 1.3, -1.0 | 1.5 x 2.0 | head on back wall, deformed sheet hanging over side, pillows, hoodie, phone |
| speaker (tower, RGB ring) | -1.95, 1.0 | 0.5 x 0.45 x 1.1 | against left wall |
| guitar on wall | right wall, z 1.4 | 1.0 tall | hook + hanger |
| study table + laptop + chair | 0.35, 1.6 | 1.2 x 0.6 | laptop glows, mug, books, lamp. (moved +0.65 x so the door at x -1.36..-0.36 stays clear) |
| window | right wall, z 0.5 | 1.0 x 1.1 | curtain, grill, moon at night |
| door | front wall, x -0.86 | 1.0 x 2.1 | on hinges in frame |
| LED strip + posters | back wall top | 4.5 long | strip purple glow; 4 posters below it |
| light | ceiling (-0.07, 0) | | tube + bulb |
Extras: ceiling fan, switchboard, grime decals, cables, clothes pile, shoes, water bottle.

## 3. Uncle's room (flat 405, 4.5 x 4 x 3) - default cut 'f'
| easy chair | -1.2, -0.9 turned to the TV | plantation chair with long arms |
| newspaper stand | -0.35, -1.65 | rack with papers |
| old TV on cabinet | 1.4, -1.55 | CRT, crocheted cover, antenna |
| cot | 1.6, 0.4 | 0.9 x 1.8, charpai weave, folded blanket, pillow |
| radio + spectacles case | on a stool at -1.85, 1.0 | transistor radio, specs case, tumbler |
| wall photo + garland, clock | front wall x -0.4 (plan: bottom wall) | use cut 'b' to view them |
| window | left wall z -0.3 | |  door front x 1.0 |
Extras: wall calendar, hanging towel, sandals, steel tumbler, fan, light, grime.

## 4. Aunty's balcony (flat 402 back, 4 x 1.8, cut 'l') - rear wall is the flat wall (+z)
| plants (croton/money plant/rose) | -1.5, -0.6 | pots on a plant stand |
| tulsi brindavan | -0.7, -0.6 | plinth with niche, diya, kumkum |
| drying clothes | x 0.2..2.0, front edge | line + sarees/towel/kurta/pegs, sway |
| peeping spot + magnifying glass | 0.2, -0.3 (plan said z +0.4, moved to the curtain gap) | stool, cushion, tea glass, magnifier |
| front grill + curtains | z -0.9 | gardenGrill with gap in the curtain |
| door | rear wall x -1.3 | | lit kitchen window | rear wall x 1.35, warm glow, grill |
Backdrop: neighbouring block with lit windows beyond the grill.

## Parts (each its own file + sheet): bed, guitar, speaker, ledStrip, oldTV, cot, newspaperStand, poster, gardenGrill
## Night hunt: torchBeam (cone + ground spot + spotlight, soft shader), nightHunt (sticks, torches, moon-through-grill patch)
## Cards: animalCard (dog sleeping, cat sitting on a parapet) canvas card like actor.js, breathing + tail update.
## furniture.js: sofa (stitched cushions with piping, buttons, wear, throw), + easyChair, studyTable, officeChair.
