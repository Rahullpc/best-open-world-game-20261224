# SEASONFALL VALE

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun rank](https://make.fun/badge/best-open-world-game-20261224-0000/Rahullpc/best-open-world-game-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun reward](https://make.fun/badge/best-open-world-game-20261224-0000/Rahullpc/best-open-world-game-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

**One valley, four seasons at once: carry the season across the river and
winter melts into spring.**

Seasonfall Vale is split into four permanent season quadrants — blossom-green
spring, golden summer, ember-orange autumn and snow-blue winter — meeting at
a lake with a four-season clock tower. You carry one season in your lantern,
and it rewrites the ground around you: spring melts icewalls, summer dries
marshes into causeways, autumn drops leaf bridges, and winter freezes the
lake and rivers solid so you can walk across. Crossing the world means
swapping the season you carry at the valley's shrines.

## The world, counted

- **8 named districts** (2 per season): Petalbrook, Fernwick, Sunmarket,
  Goldmere, Emberfall, Ciderhollow, Frosthaven, Snowbell
- **72 named quests** with giver, destination, season you must carry and pay
- **48 labelled landmarks**, 12 per season
- **16 mounts** — horses, carts, boats, sleds and season balloons, each with
  its own speed, capacity and best terrain
- **24 season puzzles** that open only for the right carried season
- **96 named townsfolk** walking routes, each with dialogue
- **12 season shrines** to change your lantern, minimap with dashed route,
  full map with quest ledger, day cycle, localStorage save, procedural
  WebAudio season chimes, help and pause

## How to play

Open `game/index.html` in a desktop browser — no build step, no network.

| Key | Action |
| --- | --- |
| WASD / arrows / click | move / walk to point |
| F | adopt the season at a shrine |
| Q | accept the offered quest |
| E | ride / leave a mount |
| T | talk to the nearest townsfolk |
| M | full map & ledger |
| H / P / 0 | help / pause / mute |

First quest: carry winter across the frozen lake to Frosthaven.

## Handing in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `MAKEFUN_OUTPUT_DIR` (default `/output`) and writes
`dossier.json` via the vendored make.fun library in `vendor/`.

Source layout: `game/js/data.js` (seasons, districts, quests, mounts,
puzzles, townsfolk), `seasons.js` (the lantern), `world.js` (state,
scenery, collision, save), `render.js` (pseudo-3D rendering, HUD, maps),
`quests.js`, `npc.js`, `audio.js`, `main.js` (loop and input).

MIT licensed — see `LICENSE`.
