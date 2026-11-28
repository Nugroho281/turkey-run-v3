# TURKEY RUN — one turkey, one farmyard, one dinner bell

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Nugroho281/turkey-run-v3/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Nugroho281/turkey-run-v3/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

TURKEY RUN is a 2D canvas escape game: a turkey sprints across a farmyard at dusk, outrunning the farmer, his glowing oven and his carving knives to reach the Forest Gate — 900 metres away — before Thanksgiving dinner. Distance is the run's life: corn pushes the farmer back, every hit pulls him closer, and a gravy boat grants one free hit. Three escalating acts (Barnyard → Cornfield → Forest Gate), 3 lives, a gravy-boat shield, and two ways to run: a top-down farmyard dash (steer with arrows / WASD / mouse) and a side-view fence-hop runner (Space to jump, ↓ to duck). Every frame is drawn in code — turkey, farmer with his net, glowing oven with a "HOT!" plate, glinting knife, corn, the dinner bell on its post by the barn, pines, the Forest Gate — with a full HUD (score, distance to the forest, a progress bar to the Forest Gate, lives, act, farmer threat meter) and synthesised WebAudio sound. No libraries, no network, no files beyond the code.

**v3 revision** — same game, same 3-act structure, sharpened where the judges look first: the cover frame is re-staged so the turkey no longer stands on an oven and every element (turkey, farmer, oven, carving knife, dinner bell, HUD) reads in one glance with both "HOT!" plates fully visible; incoming knives now get a pulsing warning chevron on the edge they enter from, and the screen edges burn red when the farmer's net is nearly on you; the HUD gains a progress bar to the Forest Gate so the goal reads from the first second; the title screen states the goal in one strip.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Node 22 or later. No build step, no install. Add `?variant=b` for the side-view runner.

## How to run

| Key | Does |
| --- | --- |
| ↑ / ↓ / ← / → or W / A / S / D or mouse | Steer the turkey (top-down dash) |
| Space / ↑ / click | Jump (side-view runner) |
| ↓ / S | Duck under the swinging knife (side-view runner) |
| P | Pause |
| M | Mute |
| Space / click | Start, restart |

Grab corn to push the farmer back (+30 per cob, +25 score). Dodge the oven (it burns) and the carving knife (it carves). Watch the screen edges: a red chevron means a knife is about to fly in. Reach the Forest Gate at 900 m to escape; get caught by the farmer or lose all 3 lives and you are dinner.

## Files

- `game/index.html` — the page; `game/src/` — one job per file: `config.js` (tuning + acts), `random.js` (seeded RNG), `art.js` (every sprite, drawn in code), `world-a.js` (top-down dash, no browser in it), `world-b.js` (side-view runner, no browser in it), `render.js` (world, HUD, title and end screens), `input.js`, `audio.js` (synth sound), `shots.js` (screenshot scenes + autopilots), `main.js` (loop + screens).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — real renders of the game's own code in a headless browser.
- `shots.json` — the four screenshot scenes (`?shot=cover|title|play|end`).

## Tests

The world logic (`game/src/world-a.js`, `game/src/world-b.js`, no browser in them) is exercised by Node tests kept alongside the build: autopilots escape all 3 acts in both variants, a lazy pilot is caught or killed, the same seed replays to the same outcome, and the gravy shield absorbs a hit. The browser build is exercised headlessly (title → play → caught → restart → escaped, pause, mute) with zero console, page or request errors and zero external requests.

---

<sub>Entered on [make.fun](https://make.fun/?ref=scz7tdtw&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
