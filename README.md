# nandu

How we make 9:16 films with 2D hand-drawn stickmen inside code-built 3D worlds.

- `docs/BLUEPRINT.md`: the workflow and the reasons for it
- `docs/STICKMAN.md`: making a character
- `skills/stickman-3d-world/SKILL.md`: the skill
- `engine/`: stickman, world helpers, demo scene, render and check tools
- `templates/render.yml`: full render on GitHub Actions

Try it:

    cd engine && npm install
    node render.mjs frames 0.5,1.5,3 0.35
    node sheet.mjs
