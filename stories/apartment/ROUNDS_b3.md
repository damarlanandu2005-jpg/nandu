# Rounds log, Builder 3 (b3)
Sheets are made with engine/asheet_b3.mjs (a copy of asheet2.mjs with extra flags, see REQUESTS_b3.md). Sheet groups: hall (meetingHall views), props (table, chair, banner, bell, shoes, water), watchman (corner + cctvDesk), cctvfan (cctv, ceilingFan), boardtea (board, teaSet). r0 = first build sheet (not counted as a round).
asset | round | faults seen | what changed | sheet file
--- | --- | --- | --- | ---
meetingHall | 1 | r0: chairs read as wooden ladder-backs and are loud blue/red; red towel slabs on chair backs; magenta curtains; ceiling and tube lights blown white; board time label hidden behind a card | chairs rebuilt chunkier, towels fixed, curtains cream, tube light power 7 to 5, board resized to 1.6 x 1.2 | sheets/hall_r1.png
plasticChair | 1 | r0: thin legs and bars, flat slats, looked like a wooden chair | thick tapered legs, apron, rounded thick seat with dish, 4 wider bands, no stretchers, towel/bag fixed | sheets/props_r1.png
meetingTable | 1 | r0: skirt folds faint, a visible jump in stripes at the seam, nameplate text showed on its back | periodic pleats, deeper folds, vertex shading in the valleys, plain back on the nameplate | sheets/props_r1.png
banner | 1 | r0: sag and folds hardly visible, plain edge | stronger sag/folds, stitched edge line, water-stain streaks | sheets/props_r1.png
bell | 1 | r0: dome and button same dull yellow | brighter brass, chrome plunger button with ring | sheets/props_r1.png
shoePile | 1 | r0: almost all black blobs, flat | coloured uppers, 5 stacked or tipped shoes | sheets/props_r1.png
waterCan | 1 | r0: blank white jar label | printed label (AQUA PURE 20 L) | sheets/props_r1.png
cctvDesk | 1 | r0: static noise covered only a quarter of each screen | noise drawn at full size | sheets/watchman_r1.png
watchmanCorner | 1 | r0: sign text clipped, window panel huge, room bare | sign text fits, small window panel, matka on stand, bucket, extension board, mosquito bat, hanging bag | sheets/watchman_r1.png
cctv | 1 | r0: IR dots stayed lit when off, lens invisible | IR dots follow setOn, lens coloured, aim(pan,tilt) added | sheets/cctvfan_r1.png
ceilingFan | 1 | r0: blades thin sticks, blur disc a flat ellipse | rebuilt: canopy, rod, motor housing, wide pitched blades, ghost blades and swept disc | sheets/cctvfan_r1.png
board | 1 | r0: label hidden by cards, no detail | layout scales with w,h, sticky notes, string to the time, pins, tray with pens and duster, castors | sheets/boardtea_r1.png
teaSet | 1 | r0: grey wedge on tray, big steam blobs | plate lifted, steam smaller, flask bands and label | sheets/boardtea_r1.png
