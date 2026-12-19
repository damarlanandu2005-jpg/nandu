# Style brief (all builders)
Read BUILDING_PLAN.md and plans/*.jpg first. Build to the plan. Do not guess.
- Scale 1 unit = 1 m. Door 2.1 x 1.0, corridor 1.8 wide, floor 3.0 high, step 0.15 high x 0.28 deep. Check scale against the zip character on the sheet.
- Look: painted palettes from engine/look.js (set `mat.userData.pal`). No flat colour on big surfaces. Add wear, stains, variation. Walls: cream, pale yellow, light pink, pale green. Avoid `gloss` palettes on organic or cloth things (they look plastic). Fabrics: `cloth_<colour>`, `fabricred`, `fabricblue`.
- Detail at shot distance (table in BUILDING_PLAN.md). Small things need a close-up on the sheet.
- Night: lights glow (emissive). Windows warm yellow, tubes cool white, moon blue, torch warm. Nothing pure black; shadows keep colour.
- Real construction: meter boxes on walls, doors on hinges in frames, stairs that reach the next floor, nothing floating or clipping.
- People and animals are 2D hand-drawn cards (zip characters). No 3D animals.
- Original art only, no downloaded files. Do not commit or push.
- Assets: `export default function name(opts)` returns a THREE.Group, optional `userData.update(t, world)`; helpers in assets/_kit.js. Never name a file window.js.
Rules for builders
- You own ONLY the asset files named in your brief. Never edit look.js, stick.js, common.js, asheet2.mjs, _kit.js or another builder's files. If you need a new palette entry or tool flag, write it in your report and use a nearby existing palette meanwhile.
- Run sheets with: `cd /home/claude/damarlanandu2005-jpg/nandu/engine && source ~/.nandurc && TAG=<yourtag> node asheet2.mjs "item@view#flags,..."` -> writes asheet2_<yourtag>.png (view with Read). Item syntax `name(opt=v+opt=v):state@3q|side|front|back|top#zoom#wall#up=H#ceil=H#dark#night#open=1#on=1`. Run ONE sheet at a time (2 CPU cores). Sheets of 6 items max.
- 3 rounds per asset, each round fixes written faults, a round that changes nothing does not count. After each round append a row to stories/apartment/ROUNDS_<yourtag>.md: asset | round | faults seen | what changed | sheet file. Copy each round's sheet to stories/apartment/sheets/<asset>_r<N>.png.
- Every round's sheet: 3/4 view, view at the shot's real distance, close-up for small things, night look, zip character for scale.
- Do not pass your own work: report honestly what is weak. The lead checks every sheet.
