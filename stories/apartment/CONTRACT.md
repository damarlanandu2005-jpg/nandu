# Shared coordinates (all builders follow)
Building: x -24..24 (48 m), z -7.15 (back) .. +7.15 (front, road side, +z). Ground stilt floor y 0..3. Floor N slab top at y = 3*N (N=1..5). Terrace at y = 18.
Flats: left x -24,-17,-10,-3 (401,402,403); right x 3,10,17,24 (404,405,406). Each flat 7 m wide, depth z -7.15..5.35.
Corridor (open, along the front): z 5.35..7.15, 1.8 m wide, whole 48 m, parapet 1.1 m at z 7.15 with grill on top, ceiling at slab underside (+3.0).
Core x -3..3: stairs shaft x -3.0..0.4 (dog-leg, 10 steps per flight, mid-landing, grill window on each landing), lift x 0.65..3.0 opening onto the corridor, duct/meter room behind.
Module origins:
- corridor({floor,lit,seed}) -> origin x=0, y=0 at corridor floor level, z=0 at the flat wall line (front of flats), corridor runs +z to 1.8. Builder 1 places it at (0, 3*floor, 5.35).
- staircase({from,to}) -> origin x=0,z=0 at the core front wall line, y=0 at the 'from' floor. Placed at (0,3*from,5.35). Climbs into -z.
- lift({floor}) -> same origin convention, lift door in the core front wall at x 0.65..3.0.
- flat doors are placed by corridor(); windows (windowUnit) by the block on the road facade and by corridor() beside each door.
Builder 1 owns apartmentBlock.js and must import corridor/staircase/lift from Builder 2's files and carve/align the core, doors and windows to them. Until Builder 2 delivers, use their current files.
