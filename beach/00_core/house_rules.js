/* HOUSE RULES - written first. Every agent uses these numbers and names. Metres, y up, road in front along x, FRONT OF EVERY BUILDING FACES +z. */
export const HR={
  /* levels */
  FLOOR:3.0, FLOOR_OLD:3.6, FLOOR_HUT:2.4,   // finished floor to finished floor (old city/colonial 3.6, hut and village eave 2.4)
  PLINTH:.45, PLINTH_LOW:.30, PLINTH_OLD:.75, // ground floor above plot ground (3, 2, 5 risers of .15)
  SLAB:.12, BEAM:.35, SILL:.9, LINTEL:2.1,    // all doors and windows end at LINTEL above the floor (vents above it)
  PARAPET:1.0, RAIL:1.05, COMPOUND:1.5, BELOW:-.35, // compound walls, plinths, steps and gate posts always run down to BELOW so they never float
  /* walls */
  WALL:.23, WALL_IN:.115, REVEAL:.14,         // doors/windows sit REVEAL behind the wall face
  EDGE:.03,                                   // rounded edge of slabs, sills, frames
  /* openings, w x h */
  DOOR_MAIN:[1.1,2.1], DOOR:[.9,2.1], DOOR_BATH:[.75,2.1], DOOR_DOUBLE:[1.5,2.1], DOOR_BALCONY:[1.8,2.1],
  WIN_S:[.9,1.2], WIN:[1.2,1.2], WIN_L:[1.8,1.2], WIN_TALL:[.9,1.65], VENT:[.6,.45], // VENT bottom at 1.65
  SHUTTER:[2.7,2.4], GATE:[3.0,1.8], GATE_SMALL:[1.0,1.8], GATE_BIG:[5.0,2.1],
  /* snap */
  GRID:.3,                 // plan sizes are multiples of .3
  BAY:3.0,                 // one room bay
  BALCONY:1.2, CORRIDOR:1.5, SHADE:.45, CHAJJA:.6,
  RISER:.15, TREAD:.27, STAIR_W:1.05, // 20 risers = one 3.0 m floor (2 flights of 10), 24 = 3.6 m
  /* plots: width along the road x depth. widths add up to the 12 m road tile */
  PLOT:{tiny:[6,9],row:[6,12],small:[9,12],medium:[12,18],large:[18,24],walkup:[24,24],tower:[36,36]},
  SETBACK:{front:1.8,side:.9,back:.9},
  /* fit to the roads: plot front line sits exactly on the road's outer line (SZ.LANE1.out 3.5, SZ.TWO.out 5.0, SZ.MAIN.out 10.2).
     Beside a lane or two-lane road place the building at y 0; beside a main road at y .25 (SZ.FOOT). Building group: centre of the PLOT at x0 z0, plot ground y 0, front line at z = +plot depth/2 */
  FLAT_CAR:[2.5,5.0], PARK_H:2.7,             // car bay, clear height of stilt parking
};
/* STYLES. Part functions take style and choose their own matching variant */
export const STYLES=['modern','traditional','colonial','islamic','village'];
export const STYLE={
  modern     :{floor:3.0,wall:'plaster',window:'sliding',grill:'bars',door:'flush',rail:'steel',parapet:'plain',shade:'box',column:'square',arch:null,roof:'flat',gate:'modern',compound:'plain'},
  traditional:{floor:3.0,wall:'plaster',window:'casement',grill:'flower',door:'panel',rail:'pipe',parapet:'jali',shade:'slab',column:'square',arch:null,roof:'flat',gate:'sheet',compound:'capped'},
  colonial   :{floor:3.6,wall:'plaster',window:'louvre',grill:'none',door:'double',rail:'baluster',parapet:'baluster',shade:'moulded',column:'round',arch:'round',roof:'tile',gate:'wrought',compound:'pillared'},
  islamic    :{floor:3.6,wall:'plaster',window:'arched',grill:'jali',door:'carved',rail:'carved',parapet:'arcade',shade:'bracket',column:'fluted',arch:'pointed',roof:'flat',gate:'wrought',compound:'capped'},
  village    :{floor:2.7,wall:'mud',window:'small',grill:'bars',door:'plank',rail:'wood',parapet:'plain',shade:'none',column:'wood',arch:null,roof:'tile',gate:'wood',compound:'mud'}};
/* PALETTES: saturated toy colours like the sample video. wall, second wall colour, trim (frames, bands), accent (sills, shades), door, metal */
export const PALETTE={
  blue   :{wall:'#7f8df0',wall2:'#5f6fd8',trim:'#f4f1e8',accent:'#e0542e',door:'#8a4a24',metal:'#2c3350'},
  pink   :{wall:'#f07a92',wall2:'#d95a78',trim:'#fff3ea',accent:'#7a3fa0',door:'#6b3a22',metal:'#3a2c40'},
  yellow :{wall:'#f3cf58',wall2:'#e2a93a',trim:'#fffaf0',accent:'#c8452c',door:'#7b4322',metal:'#4a3428'},
  orange :{wall:'#ef8f4a',wall2:'#d9702e',trim:'#fff0dc',accent:'#2f8f8a',door:'#5e3420',metal:'#30373c'},
  lilac  :{wall:'#b98be4',wall2:'#9a68cc',trim:'#f8f2ff',accent:'#e0542e',door:'#7a4526',metal:'#3b3050'},
  mint   :{wall:'#86d3b4',wall2:'#57b294',trim:'#fbfff6',accent:'#e2643a',door:'#7a4526',metal:'#27463f'},
  cream  :{wall:'#f5e3bd',wall2:'#d9a566',trim:'#fffaf0',accent:'#a8442c',door:'#6b3a22',metal:'#3a3230'},
  white  :{wall:'#efebe2',wall2:'#8d8a92',trim:'#ffffff',accent:'#d8762f',door:'#8a5430',metal:'#2b2d33'},
  grey   :{wall:'#c9ccd2',wall2:'#6f7480',trim:'#f7f7f4',accent:'#e0a02e',door:'#7a4a2c',metal:'#24272e'},
  green  :{wall:'#8fc46a',wall2:'#5e9c46',trim:'#fdfbe8',accent:'#c8452c',door:'#6b3a22',metal:'#2c3d28'},
  lime   :{wall:'#e9ecdf',wall2:'#4f9ec4',trim:'#ffffff',accent:'#2f7fd6',door:'#2f6fa8',metal:'#38424a'}, // limewash with blue, village
  mud    :{wall:'#c98d5c',wall2:'#8f4f33',trim:'#fff3df',accent:'#b5432c',door:'#5e3a22',metal:'#3a2c24'}};
/* NAMES: every moving part is named  "<Type> F<floor> <number>" , floor 0 = ground, number counted by the kit. Types: Door, Window, Shutter, Gate, Lift */
