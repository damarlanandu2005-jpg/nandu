/* ROAD SIZES - written down first. Every agent uses these numbers, never their own. Metres. +x along the road, z across, y up. */
export const SZ={
  GROUND:0,            // soil, lawn, tree bases, pole bases beside a road without footpath
  ROAD:.10,            // top of EVERY road surface at every joining end
  KERB:.15,            // kerb rises this much above the road
  FOOT:.25,            // top of footpath, median kerb and median fill (= ROAD + KERB)
  LANE:3.5, TILE:12,   // straight pieces are 12 m long: x -6 .. +6. Longer ones are 24 (x -12 .. +12)
  LINE:.12,            // painted line width; dashes 3 m paint + 3 m gap, starting at a tile end + 1.5 m gap, so they continue over joins
  KERB_W:.18, KERB_LEN:.6,   // kerb stones, alternately black and yellow, starting with yellow at x=-6
  MEDIAN:2.4,          // full width of a divider (z -1.2 .. +1.2), kerb stones inside this width
  /* half widths from the centre line */
  TWO :{road:3.5, out:5.0},            // two-lane family: two-lane, cement, broken, curves, bridge, flyover, small junction arms. soil shoulder 3.5 -> 5.0
  MAIN:{in:1.2, road:8.2, out:10.2},   // main road: divider, 7 m each way, footpath 8.2 -> 10.2
  HWY :{in:1.2, road:11.7, shoulder:13.2, out:14.7}, // highway: divider, 3 lanes each way, paved shoulder, earth
  LANE1:{road:2.5, out:3.5},           // lane family: colony lane, mud road. drain/verge 2.5 -> 3.5
  FLY :{road:3.5, out:3.9, top:7.0, under:5.5, span:24}, // flyover: road top 7.0 m, girder underside 5.5 m = TOP OF FLYOVER PILLAR, pillar every 24 m
  METRO:{under:8.5, top:10.0, halfW:4.6, span:24, pier:1.8}, // metro deck underside = TOP OF METRO PILLAR; pillar 1.8 m wide stands in the 2.4 m divider
  BRIDGE_CLEAR:3.0
};
