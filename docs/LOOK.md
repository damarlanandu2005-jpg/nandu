# The look, light and settings

Read when building characters, light or the world. These are starting points that worked once, not fixed numbers.

## Characters
2D hand-drawn stickmen inside a code-built 3D toon world, 9:16. Big round hand-sketched head (a little wider than
tall, slight wobble, thick line), dot hands, thin black limbs, small legs, bean body, painted costume with light and
shade, big clear expressions, no nose or ears. Ink `#17101a`. No fixed hero: cast and costumes follow the story.
Three things make a picture: a spec (who: `CAST`), a pose (`rest({...})`, elbows and knees are solved for you) and a face
(`FACE.name`). Checks: does a stranger know who this is? Does anything cover the face? Which hand holds what?

## Light: world and characters are lit differently
- **World and assets:** one clear light idea per place (sun, tube light, fire, candle). `HemisphereLight` about 1.25 +
  one warm `DirectionalLight` about 3, shadow map 2048, bias -0.0004, normalBias 0.03. Light fog for depth.
  Shine on metal, glass and paint. Warm light against cool shade.
- **Characters:** drawn each frame on a canvas onto a flat card (2.4 x 2.4 units), unlit material so they stay
  brighter than the world, tinted a little toward the place so they do not look pasted on. Soft blob shadow plus a
  cut-out cast shadow under the feet. The character follows the world's light direction, but always gets more light.
- Night or rain: the character keeps its brightness but takes more of the place's tint. Rain thinner near the face.
- Each place gets its own mood. Watch for a scene turning into one colour.
- Anything held on the card is not really in the world. If it rests on a table, make it a 3D object, or it floats.

## Settings
1080x1920, 24 fps. three.js, headless Chrome through Playwright, esbuild. Renderer: antialias, NeutralToneMapping,
exposure 1.08. Sky painted on a canvas with clouds. Sunny day: sun `#ffe8bc`, fog `#c4ddf2` 0.006.
Telugu signs need a Telugu font in the render (Baloo Tammudu 2); check each letter. A plane faces +z, so a sign seen
from behind is invisible. Shorts screen: bottom fifth, right strip and top are covered by the app.

## Lessons
- Look at every asset alone before placing it. Checking only inside finished scenes misses real faults (a door that
  was a black hole, a wave that looked like a curtain).
- Simple parts stand out next to detailed ones. Detail sells a thing (wheel arches, hub nuts, wipers, grille).
- Soft things (steam, smoke, liquid) need volume and movement. Thin flat lines look like squiggles.
- A place should continue into its surroundings. Check that new geometry really appears (an instance limit once hid foam).
- Stills cannot judge motion or sound. Ask the owner to watch and name the seconds that look wrong.

## Colour approach (every film, every asset)

Never use one plain colour for a surface. Colour is built in four layers, all in `engine/look.js` and `engine/grade.js`.

1. **Palette, not hex codes.** Each material has a name, one base colour and 5-7 close tints (a little lighter, darker, warmer, cooler). Assets never set a colour by hand. They tag the material: `mat.userData.pal = 'stone'`, then `paintAll(root)` paints it. A new material goes into `PALETTE` first.
2. **Painted texture, three scales.** Big soft colour patches, medium strokes, small dabs. Pick the paint mode that fits the material: `dabs` (earth, road, leaves), `strokes` (wood, bark, grass), `blocks` (stone, tiles; every block gets its own tint and a dark gap), `wash` (painted walls and car paint; soft blobs, vertical streaks, darker dirt near the ground). Repeat the texture so the dabs stay small on screen.
3. **Light colours the shadows.** Shadow colour is never set. It comes from a warm ground-bounce hemisphere light, so shadows turn brown-violet. A mood (`MOODS`: morning, noon, dusk, lamp) sets sun, sky, bounce, fog, exposure and character tint together. Characters take the mood tint but are never lit separately. Add a new mood as data, not code.
4. **Final grade on every frame.** Saturation, contrast, soft glow, warm corner light, vignette, faint paper grain. No outlines on the world. Outline stays on characters only.

**Rules**
- Check the asset sheet with the palette on, not in grey.
- Wall bases get a darker band, tops get a lighter edge.
- If a surface still looks flat, add tints and contrast to its palette entry. Do not add a new effect pass.
- Status: the system is a working base. Walls and car paint are still faint, and most assets are not tagged yet. Tag assets as they finish their rounds.
- Gloss is set per palette entry (`gloss: true` gives painted metal a clear coat). Black and red paint must stay deep, never milky or foggy. If a colour looks washed out, check the painter fade first.
- Known faults (not fixed yet): the painter tiles do not wrap seamlessly, so wide ground shows tile seams; unlit smoke sprites do not take the mood tint.

## World rig (sun, moon, weather, wind)
One rig sets all outdoor light (see PIPELINE step 4). Hours map to moods: night, morning, noon, dusk, night. Rain and cloud
grey the light and colour, thicken fog and make wet surfaces darker and shinier. Night has its own sky with stars.
Weak for now: rain is plain white streaks (no splashes on assets), lamps have no shadows, wind moves only trees, palms and smoke,
night is bluish and dim (tune per story), the sun disc is hidden when it rains, no clouds moving.

## Lessons from the sand dam short (sanddam)
- A ripple height that goes below the big ground plane lets the plane show through as dark patches: keep a bed above y 0 by more than the ripple.
- A cut-away of the ground is best as a slice floating in the sky (own backdrop card, own camera), not a hole in the ground plane.
- placecheck reports bank-top things as floating (it assumes ground y 0) and low bushes under trees as overlaps; judge them by looking at frames.
