---
name: stickman-3d-world
description: Build a 9:16 animated film with 2D hand-drawn stickmen inside a code-built 3D world (three.js). Use for new characters, scenes, or films in this style.
---

# Stickman in a 3D world

Follow `docs/PIPELINE.md` step by step. Read `docs/BLUEPRINT.md` (look, checks, settings) and `docs/STICKMAN.md` (characters). They are guides, not rules.

1. Script first: short plain lines, one idea per line.
2. Picture plan: a new meaningful picture every 2-3 s, tied to the words.
3. Characters: add specs, run `node sheet.mjs`, fix what does not read.
4. World: copy `engine/main.js`; build near, middle and far layers, with one clear light idea per place.
5. Check in three rounds: alone, in the world, then moving.
6. Stills with `node render.mjs frames <times> 0.35`, safe areas with `python3 survey.py name t0 t1 step`.
7. Before the full render: main things checked alone, frames compared side by side with a good earlier film,
   visible faults fixed.
8. Full render with `templates/render.yml` (ask the owner before pushing). Add sound after.
