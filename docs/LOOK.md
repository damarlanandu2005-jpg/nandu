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
