# Making a 2D stickman

All drawing is in `engine/stick.js`. Units: about 1 unit tall, origin on the ground between the feet, y up.

## Look
Big round hand-sketched head (a little wider than tall, slight wobble, thick line), dot hands, thin black limbs,
small legs, bean body, painted costume, big clear expressions, no nose or ears. Ink `#17101a`.

## Three things make a picture
1. **Spec** (who): `{hair, hat, top, c1, c2, stache, specs, bindi, tilak}`. `top` picks the clothing
   (shirt, silk, kurta, saree and others; see `body()`).
2. **Pose** (what they do): `rest({hip, lean, tilt, yaw, hA, hB, fA, fB, eA, eB, kA, kB, face})`.
   `hA/hB` hands, `fA/fB` feet; elbows and knees are solved for you, `eA/eB/kA/kB` pick the bend side.
3. **Face** (how they feel): `FACE.name` or `face(name, changes)`; names are in `FACE`.

## Steps for a new character
1. Add a spec to `CAST`.
2. `node sheet.mjs` and look at `sheet.png` (several poses and faces).
3. Check: does a stranger know who this is? Does anything cover the face? Which hand holds what?
4. Put it in the scene with `actor()` and check size, light and shadow near and far.
5. Watch consecutive frames for jumps and clipping.

Props held in the hand are drawn in `pose.under` or `pose.over`. Anything that rests on a table should be a 3D object.
