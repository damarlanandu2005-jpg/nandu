# Metro: 2 assets

Use: `const a=LIB.make('MT-001'); LIB.place(a,scene,x,y,z,degrees)`. Size is x by y by z in metres. Look at the picture sheet before you choose.

## Metro (2)
Pictures: pictures/metro.jpg

code | name | size m | controls | detail (triangles) | source
---|---|---|---|---|---
MT-001 | Metro train | 69.76 x 4.96 x 3.06 | 5 settings | 371,064 | 06_metro/metrotrain.js:93
MT-002 | Metro station | 75.3 x 20.02 x 27.95 | 6 settings | 1,521,434 | 06_metro/metrostation.js:72

### Settings: Metro
**MT-001 Metro train** (3 joined coaches, 66 m. Doors slide outside like the real one)

- `coaches` Coaches: 2 to 6 (normal 3)
- `line` Line colour: blue / red / green / purple (normal blue)
- `doors` Doors open, %: 0 to 100 (normal 0)
- `side` Doors on side: both / left / right (normal both)
- `track` Show rails under it: true / false (normal true)

**MT-002 Metro station** (Your deck and pillars, 72 m, two platforms, escalators, lifts, ticket gates)

- `length` Length, m: 48 to 144 (normal 72)
- `name` Name: అమీర్‌పేట్|AMEERPET / చార్మినార్|CHARMINAR / హైటెక్ సిటీ|HITEC CITY / సికింద్రాబాద్|SECUNDERABAD (normal అమీర్‌పేట్|AMEERPET)
- `line` Line colour: blue / red / green / purple (normal blue)
- `train` Trains: none / one / two (normal one)
- `doors` Train doors open, %: 0 to 100 (normal 0)
- `stairs` Street stairs, escalator and lift: true / false (normal true)
