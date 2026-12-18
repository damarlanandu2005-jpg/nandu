# How we build a video

A guide, not a rulebook. Understand what each step is for, use judgment, and say so when you do something different.
Read `CLAUDE.md` first, then this file. Read `LOOK.md` when you build characters, light or the world.
Look at `references/` for how our characters and light should look. Do not read other files unless you need them.

**Start:** the owner gives a script and a voice recording. Do not write or choose scripts.

## 1. Read the script and plan
Write a short plan before any code:
- **Shot list:** one row per picture: time, line, what we see, camera, light, who does what.
  New picture at least every 2-3 s, tied to the words. Mouths move only when a character is quoted.
- **Characters:** who is needed, their costume, and the actions and expressions they need.
- **Asset list:** every thing the shots need (house, sofa, lamp, tv, wall, fan, vehicle, tree), with duplicates
  removed. Note for each how many times it appears and where, so it is built once and reused.
- **Richness:** for each shot, what small things make the place feel alive.
Keep faces and key words clear of the phone's bottom, right and top strips.

## 2. Characters
Build each costume in `engine/stick.js` (`CAST`), following `references/character-look.jpg`.
Characters are lit differently from the world: they stay brighter and only take a little of the place's tint
(see `references/light-example.jpg` and `LOOK.md`). Check on a sheet (`node sheet.mjs`).

## 3. Assets, one at a time, at most 3 rounds each
For each asset in the list (vehicles too):
1. **Round 1:** build it fully: shape, colour, shine, light. Put it on a sheet next to a stickman, so height and
   placement can be judged. Look at the sheet and list the errors.
2. **Round 2:** fix those errors, look again.
3. **Round 3:** fix what is left, look again. **Stop.** If it is still weak, simplify it, or note the weakness and move on.
   Never loop further; this protects usage.

**Check list, every round (look at each line):** paint (every material has a palette name, no plain colours); dark colours stay deep, no milky haze; shine (painted metal glossy, cloth and stone matte); glass (see-through, the inside exists, mirrors reflect the sky); light and shadow (casts and receives, no dark patches); fit (stands on the ground, nothing floats or pokes out, size next to the stickman); moving parts work (doors, wheels, hands, smoke).
Sheet: `node assetsheet.mjs bike@3q,bike@side,bike@front,bike@back,bike@top` (one plain light, stickman beside it; `name:state@view`, for example `steamLoco:r1.1@side` checks the rods). Big assets (car, engine) may be split into parts, each with its own rounds. Colour method: see "Colour approach" in `LOOK.md`.

Save time and usage: put several assets on one sheet, use small pictures (scale 0.3), look once per round.
Every asset is a function with options (colour, size, flip), so it can be reused:
`teaStall({colour, size, flip})`. Save it in `engine/assets/<category>/` and add one line to `engine/assets/INDEX.md`.
Only assets that finished their rounds go in. Check the index before building anything: reuse beats rebuilding.

### Library and reuse (every scene)
Folders by category: `engine/assets/vehicles/`, `nature/`, `buildings/`, `props/` (add one when needed). One file per family. Variants are options or presets of the same file: a small and a big tree are `tree({height:3})` and `tree({height:7})`, not two files. A new file only for a truly different shape. Things used by one story only stay in that story's folder.
For each scene, list the assets it needs and check `INDEX.md`:
1. **Exact match:** use it. Look once on the sheet in the scene's light. No round used.
2. **Same family, new options** (a bigger tree): look once. If good, add it as a preset in the index.
3. **The family lacks something** (a new tree type): add an option inside the same function, defaults unchanged, then 3 rounds for the new part.
4. **Nothing close:** new family, 3 rounds.
**Guard:** before changing a shared function, keep its sheet (`cp asheet.png old.png`). After the change run `node assetsheet.mjs <same items> old.png`. Every old look must print 0 changed pixels. If not, undo the change or give the new look its own option. The index stays one line per family.

## 4. Build the world, step by step
Make the world rig first: `makeWorld({renderer, scene, camera, timeline})` from `engine/world.js`. The timeline is keys
`{t, hour, rain, cloud, wind, dir}`. The rig moves sun and moon by hour, sets sky, fog, shadow and colour, makes rain with
ripples and a wet look, gives wind, and switches lamps on at dusk with flicker. **Never set light by hand on an asset.**
Per frame: place camera, `world.update(t)` (returns the mood for `grade.render`). After placing and `paintAll(scene)`,
call `world.register(scene)`. Assets only say how they react: `userData.update(t, world)` (sway with `swayPart`, smoke drift,
`world.light` tint) and `userData.lamp`. No world given = the asset must look exactly as before (old-picture guard).
Example scene: `stories/worldtest/main.js`. Check light, shine, shadow and how things interact, scene by scene (same 3 rounds, max).
Place with `place()` from `engine/place.js` (x, z, `on:` what it stands on, `ground:` for flat bases) and check with
`node engine/placecheck.mjs <story>` (story sets `window.placeReport = () => checkPlacement(cams)`). Give one camera
per key (start, middle, end of each shot). It lists floating or sunk things, overlaps, assets no camera sees, a camera
inside a thing, and a 4x6 map of what fills the view. Fix and recheck: at most 2 rounds. If ground stays plain and the
library has nothing for it, send it to the asset generator. It cannot see one asset hiding another or the hero: look at a frame.
Place assets one by one. Reuse the same asset in other places with small changes. Build the thing the story is about
first, with the most care. Everything is a function of time: `frame(t)` draws time `t`, so any frame renders alone.
People are never still.
**Camera: `engine/camera.js`.** Shots are data: `{t, pos, look, fov, to, join}`; `t` = when the line starts in the voice.
Wide shots show the place and where the people are; close shots show what the line talks about. Default join = the camera
flies to the next shot (0.45 s, ends exactly at `t`), no hard cut. `join: 'cut'` only where a cut is truly needed;
`join: 'fade'` for time jumps (soft white, `cam.fade(t)` goes to `grade.render`). Cutting is a guide, not a rule: fewer cuts feel more alive.
Keep it lively, not slow: every shot over 1.5 s has a clear move (`to`: push in, pull back or slide, done in 2.2 s); `cam.check()` warns about shots with almost no move.
Make the rough plan from the script, then set `t` from the voice. Check: `placecheck.mjs` (story sets `window.camReport = () => cam.check()`)
flags moves above 40 units/s or turns above 150 deg/s (give that join a longer `fly`), and runs the placement check on every shot and every 0.5 s of the path.

## 5. Check the scenes
- Alone (done in step 3), in the world beside a stickman (size, light, shadow, depth, anything cut off),
  and moving (consecutive frames: jumps, clipping, wrong direction).
- Compare side by side with a good earlier film at the same moments. If the new one looks worse, fix it first.
- Fix visible faults before sending. Do not list them and send anyway.
- Render real frames of the story (10+ moments, every shot start and end, the first frame) and look at them before the full render. The placement checker cannot see hiding or the narrow 9:16 view.
Stills: `cd engine && npm install && node render.mjs frames 1.5,3 0.35` (output in `test/`).
Phone safe areas: `python3 survey.py name t0 t1 step`.

## 6. Audio (after the picture is done)
Read the voice and time the film to its words. Funny background music and sound effects come from the owner's three sites. Claude fetches them itself with `engine/audio/fetch_sounds.py`
into `_private/sounds/` (outside git; `CATALOG.json` lists site, title, page, seconds). Listen-free choosing: search by title, check the seconds.
1. **Telugumemesounds** (telugumemesounds.com): `fetch_sounds.py telugu find|top|get`. Works from the workspace (about 480 sounds; categories like meme-god, sunil, venu-madhav). The 18+ category is skipped. Its own copyright page says the clips belong to the actors and film houses: claim risk.
2. **Myinstants** (myinstants.com): `fetch_sounds.py instants find|get`. Works. Many clips come from films or shows: claim risk. Use short clips, few, and tell the owner which ones were used.
3. **Pixabay** (pixabay.com): free for commercial use, but it blocks scripts (bot check), so Claude cannot fetch from it. The owner downloads the chosen music or effects and attaches them (put them in `_private/sounds/pixabay/`). Best choice for background music.
Use a sound in `cues.json` as `"sound": "telugu/fahhhh.mp3"` with optional `"dur": 2.0` to cut a long one. Keep a clip's first second for the joke; one sound per joke.
Where a sound is missing, add a quiet effect made by code.
Tools in `engine/audio/` (need numpy, scipy, ffmpeg):
- `python3 voicetimes.py voice.mp3` lists the spoken lines with start and end times (from silence gaps). Set shot `t` from these.
- `python3 mix.py --voice voice.mp3 --out mix.m4a --cues cues.json --weather weather.json [--sfxdir DIR]` mixes voice, sound cues
  (`code:ding|bell|thud|knock|pop|tick|step|horn|steam` made by code, or a file name in `--sfxdir`), and a very quiet wind/rain/night bed
  from the same weather JSON the picture uses. Voice stays on top, the rest ducks under speech, output about -14 LUFS, whoosh cues are skipped.
Example: `stories/worldtest/` (`weather.json`, `cues.json`). Checked by numbers only; listen to it before delivering.
**The voice is louder than everything else.** No whoosh on cuts. Check each sound's licence. Never commit sounds
or voice recordings to git (the repo is public). If a site cannot be reached from the workspace, ask the owner to attach the file.

## 7. Logo and watermark
The owner shares the logo (a PNG with a clear background). It is added at the very end by `engine/finish.py`, never drawn
inside the 3D scene: small, top-left.
**Screen layout, measured from the owner's sample (Mani Untold short on a phone). Use these numbers; frame is 1080x1920.**
| Part | Where | Size | Look |
|---|---|---|---|
| Round channel logo | top-left: left edge 3.3% of the width, top 1.9% of the height | 10% of the width (about 108 px) | clear, full strength |
| Channel name text (watermark) | right side, centre 66.5% of the height, right edge 97% of the width | 34% of the width (about 370 px), bold sans | white, 14% strength, so faint it is only just seen; nothing in the middle |
| Caption (one word at a time) | centred, middle of the word at 85% of the height | big bold Telugu, font 118 px, 22 px dark outline | white fill, dark outline, pops in over 0.1 s |
| Title board on top | **none** (the owner removed it) | | |
`engine/finish.py` does the logo and the watermark (defaults are the numbers above); the caption is drawn in the story (`caption()` in `stories/kalasam/main.js`, `H * 0.85`).
Keep the logo file in `_private/` (not committed; the repo is public). A new chat must ask the owner to attach the logo again; make it a round PNG with a clear background first (the owner's file has black corners).

## 8. Render and deliver
Render on GitHub Actions in parts (the owner wants this, not a long local render). Ask before pushing a story branch, then copy `templates/render.yml`
to `.github/workflows/` on a branch named `render-<story>` and push it: it starts by itself (or run it from the Actions tab and pick the story). It renders in 20 parts and joins them into a **silent** `film.mp4` plus `contact.jpg` (1 frame per second).
Poll `https://api.github.com/repos/<owner>/<repo>/actions/runs/<id>` (the `gh` token may be invalid; plain `curl` works) and download the artifact with `curl -L https://api.github.com/repos/<owner>/<repo>/actions/artifacts/<id>/zip -o v.zip`. Never commit the files. Look at the contact sheet first: wrong frames are cheaper to find there than in the video.
Then, in the workspace: `python3 engine/finish.py --video film.mp4 --audio mix.m4a --logo logo.png --out final.mp4`
(it warns if sound and picture differ by more than 0.3 s). Check real frames of `final.mp4` (1080x1920, 24 fps).
Send the mp4 with one line, and say what was checked, what was not, and what is still weak.

## Keeping the repo findable
- `main` holds the guide, the engine and the finished assets. Start every film branch from the latest `main`.
- A film's script and scene code live in `stories/<name>/` (no media). When the film is done, merge it back to `main`.
- After each film, add what was learned to `LOOK.md` in a line or two, and remove advice that stopped being true.
- Keep the repo small: nothing that does not help build a video.

## 9. Hard-won rules (from the first full short, `stories/kalasam/`; read before building)
These are things the owner rejected or that went wrong. Do not repeat them.
- **Scene richness is not optional.** The first cut had a gopuram, a wall and trees on empty ground and the owner said "empty". Every wide shot needs life:
  a road with moving and parked vehicles, shops with sellers **and buyers**, lamps, trees, and people doing visible things (buying, praying, **walking in through the gate**).
  Build the **whole** place, not only its front: behind a gateway there must be the inner buildings (sanctum tower, hall, flagstaff, shrines, walls).
  Put far things far (a farm field is 40 m away; the camera flies there fast). The shot list must name, per shot, what fills the ground and the background.
- **9:16 is narrow.** At 18 m from the camera and fov 62 only about 6 m either side of the middle is in the picture. Things at the sides (shops, roads) must be
  near the middle axis (x within about 8) or the shot needs fov 70+. The placement map does not show this: **always look at real frames** (10+ moments, every shot start) before the full render.
- **The placement checker cannot see hiding.** A lamp post or tree between the camera and the hero passed the checker and ruined a close-up. Keep the line camera to hero clear.
- **Camera:** `fly` starts `fly` seconds before the shot's `t`, so the camera leaves the old shot early and can miss its action. A 40+ unit flight needs 2 s or `join:'fade'`. Move the sun/shadow focus with the action when the action is far away
  (`FOCUS` vector passed to `makeWorld`, plus `world.sun.target.position.copy(FOCUS)` each frame).
- **Cutout people have no back view.** Show people entering with a side walk on a diagonal path to the door, then hide them at the door. Buyers stand at the counter facing the camera, goods passing hands.
- **Captions come one word at a time**, big, in the middle-lower area, timed over each voice stretch by word length (`WORDS` in `stories/kalasam/main.js`). **No title board or banner** on top.
- **Sound effects are ducked under the voice.** A meme sound placed while the voice speaks is buried. Put memes in the **gaps** between voice stretches (`voicetimes.py`), gain about -3 to -8, and still say you could not listen.
- **Logo:** see step 7. No centre watermark.
- **Long jobs die when the session ends.** Local renders can be stopped mid-way: render in parts (`node render.mjs <part> <of>`) and resume with `RESUME=1` (skips finished frames). Prefer GitHub Actions for the final render.
- **Report honestly:** what was checked (names the stills and numbers), what was not (sound not heard, script mapping assumed, claims not verified) and what is weak.
