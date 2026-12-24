# TILTVALE — the whole valley is a seesaw

[![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun rank](https://make.fun/badge/best-open-world-game-20261224-0000/Rahullpc/best-open-world-game-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun reward](https://make.fun/badge/best-open-world-game-20261224-0000/Rahullpc/best-open-world-game-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

**Haul counterweights to tilt the world, reverse its rivers and roll its gates open.**

Tiltvale is one small, dense valley balanced on the Fulcrum Stone. Seat
1-tonne counterweight stones on the 12 anchors and the whole valley leans
between −8° and +8° — and everything obeys the slope: the 3 rivers reverse
direction, loose crates and boulders roll downhill, the 8 round roll-gates
open only past their angle, market prices flip between districts, barges
sail only with the current, and walking uphill into the raised side is
genuinely slower. To go anywhere interesting, you first have to re-balance
the world.

## The valley, counted

- **6 districts** — Fulcrum Market, Westbank Orchards, Eastbank Kilns,
  North Steps, South Docks, The Rim — each with its own trade, prices that
  shift with the tilt, and a reason to lean the valley its way.
- **36 named errands** on the dispatch board (giver, destination, tilt
  requirement, pay), including the 6-part story chain *The Great
  Rebalance*. Follow the dashed route on the minimap; arrive at the wrong
  angle and the errand will not complete.
- **18 labelled landmarks**, from the Fulcrum Stone and Bell Steps to the
  Great Roll-Gate and the Rim cairns.
- **9 vehicles** — handcart, bicycle, counterweight tram on its rail across
  the fulcrum, river barge, kiln wagon, mule cart, rim racer, dock crane
  lift, bell-steps lift — each with its own speed, capacity and terrain.
- **12 tilt puzzles** (flood the terraces, float the barge out, raise the
  lift, open the Rim Gate…) and **8 roll-gates** with visible thresholds.
- **48 named townsfolk** walking daily routes between districts, with
  dialogue about living on a seesaw; a 4-person crew whose abilities are
  named on the map ledger.
- Minimap with live route, full map (M) with legend, day cycle with dusk
  and night palettes, procedural WebAudio (bell, stone thunk, fanfare),
  localStorage saves, pause and help overlays.

## Play

Open `game/index.html` in desktop Chrome — static files, no network, no
build step. **WASD/arrows** walk, **click** to set a destination, **F**
pick up / seat a counterweight stone, **E** ride a vehicle, **Q** take an
errand, **T** talk, **M** map, **H** help, **P** pause.

## Handing in

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output`
(`MAKEFUN_OUTPUT_DIR` outside the grader) and writes `dossier.json` via
`buildDossier` from `vendor/makefun-game.ts`, the kit library unchanged.

Source layout: `game/js/data.js` (every named system, counted),
`game/js/tilt.js` (the tilt engine), `game/js/world.js` (simulation,
errands, saves), `game/js/render.js` (Warm Editorial valley + maps),
`game/js/audio.js` (synthesized sound), `game/js/main.js` (input, HUD,
loop), `game/css/style.css`.

MIT licensed — see `LICENSE`.
