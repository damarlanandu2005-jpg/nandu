# How we build a video, step by step

**Every new chat reads this first.** It says what to do, in order, and what "done" means for each step.
Why we make these choices is in `BLUEPRINT.md`. How to draw a character is in `STICKMAN.md`.
Anything marked **(owner to confirm)** is a guess. The owner will correct it, then remove the mark.

## 0. Before you start
1. Read `CLAUDE.md` (the owner's wishes), this file, then `BLUEPRINT.md`.
2. Work in the cloud session. Do not use the owner's computer.
3. Say in one sentence what you are about to do. Then do it. Ask only if a wrong guess would be costly to redo.
4. Keep a task list. The last task is always "check the work".
5. Never commit videos, sounds, voice recordings or third-party files. The repo is public.

## 1. The story and the script
**Input:** an idea from the owner, or a request to offer ideas.
**Do:**
1. If asked for ideas, offer about 10 short ones with the hook line for each. The owner picks.
2. Write the script in short plain lines, one idea per line, numbered. Line N is one picture.
3. The first line is the hook. It must make a stranger stay for the next line.
4. True stories: check each fact on the web first and note the source.
5. The title and thumbnail text never reveal the twist.
6. Telugu and English are written line for line, so line N means the same in both.
7. Mark which lines are spoken by a character (quoted). Only those lines get moving mouths.

**Done when:** the owner has read the script and said yes. Do not build before that.

## 2. The voice and the timing
**Input:** the owner's mp3 (the owner records the voice).
**Do:**
1. Find the start and end time of every word, and put all times in one script file.
2. Every picture change is placed on the word it belongs to.
3. If there is no voice yet, build with guessed times and re-time when it arrives.
4. Never put the recording in git.

**Done when:** every line has a start and end time. **(owner to confirm: how the aligner is run; it is not in this repo yet.)**

## 3. The picture plan
**Do:** write a table before any code. One row per picture:

| Time | Line | What we see | Place | Camera | Light | Who does what |
|---|---|---|---|---|---|---|

Rules:
- A new meaningful picture at least every 2-3 seconds, tied to the words.
- Pick place detail (plain, lived-in, packed), camera (calm, travelling, fast) and light (sun, lamp, fire, rain, night)
  from the story, and say why in one line.
- Characters and costumes come from the story. There is no fixed hero.
- Plan where faces and key words sit, so the phone screen's bottom, right and top strips never cover them.

**Done when:** the owner has seen the plan, or the plan is short and clearly follows the script.

## 4. Build the parts, each one alone first
Build in this order, and look at each result before going on. Build what the story is about first, with the most care.

1. **Characters.** Add a costume to `CAST` in `engine/stick.js`. Run `node sheet.mjs` and look at `sheet.png`.
   Ask: does a stranger know who this is? Does anything cover the face? Which hand holds what?
2. **Important objects and vehicles.** Show each one alone from several angles
   (`window.ONLY` and `window.VIEW`). Does it read as what it is? Do doors, wheels and lids work?
3. **The world.** Near, middle and far layers, so there is real depth. One clear light idea per place.
   The place must continue into its surroundings, not sit like a model on a table.
4. **Effects.** Rain, smoke, dust, water. Check they do not pull the eye away from the character.

**Done when:** every main thing has passed the "alone" check, and you have looked at the pictures yourself.

## 5. Assemble the film
1. Copy `engine/main.js` to start. Everything is a pure function of time: `frame(t)` draws the picture for time `t`.
   No state carried between frames, so any frame can be rendered alone.
2. Place the pictures from the plan on the voice times.
3. Camera always gently moving. Between places, travel fast instead of a hard cut. A soft white fade only for time jumps.
4. People are never still. Give everyone something small to do.
5. Mouths move only when a character is being quoted.

## 6. Check, in three rounds
1. **Alone** (step 4).
2. **In the world**, beside a stickman, near and far. Size, light, shadow, depth, anything blocking or cut off.
3. **Moving**, consecutive frames. Jumps, clipping, things going the wrong way.

Then:
- Render stills: `cd engine && npm install && node render.mjs frames 1.5,3,5 0.35` (pictures appear in `test/`).
- Make a 1-per-second contact sheet and check the phone safe areas: `python3 survey.py name t0 t1 step`.
- **Compare side by side with a good earlier film** at the same moments: size on a phone, brightness, detail,
  empty screen. If the new one looks worse, fix it before going on.
- Fix every fault you can see. Do not list faults and send anyway.
- For very important films, get a fresh pair of eyes (ask the owner before starting extra agents).

**Done when:** you can say exactly which rounds were done, and what is still weak.

## 7. Render the full video
1. Ask the owner before pushing.
2. Push the story branch to GitHub. `templates/render.yml` renders in 20 parts and joins them.
3. The video is a download on the Actions run. It is never committed.
4. Download it and check real frames from the finished file, not only your test stills: length, size 1080x1920, 24 fps.

## 8. Sound
Done after the picture, on the same times. Sound effects are made by code. No whoosh on cuts.
The owner's voice is mixed in locally and never stored in git. **(owner to confirm: music, loudness, who mixes.)**

## 9. Deliver
1. Send the mp4 to the owner with one line of context.
2. Say plainly: what was checked, what was not checked, what is still weak.
3. Do not touch videos already uploaded.
4. **(owner to confirm: title, description, thumbnail and upload steps.)**

## 10. After the film
Add what was learned to `BLUEPRINT.md` in a line or two. Remove advice that stopped being true.
When a character part, prop or effect is good and likely to be used again, give it its own file in `engine/`,
but only after it has passed the checks and beaten the older version. **Do not copy old files in as a shortcut.**

## Stop and ask when
- A big new choice: a new look, a new paid service, a sign-up.
- A decision that cannot be undone.
- Two parts of the request disagree.

## Honest reporting
Plain, simple words, with concrete examples. Say what you did, what you checked, what you did not check, and what is
still weak. Never say something looks good if you did not look at it.
