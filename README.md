# turkey-escape-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/chuanuisjsj/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/chuanuisjsj/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Run — a turkey escape game: a turkey sprints from the farmyard through the barn to the kitchen window, outrunning the farmer who chases it with a pitchfork. Jump fences, hay bales, rolling pumpkins and the hot oven; duck under clotheslines; hide in the hay; dodge falling carving knives; grab corn to slow the farmer down, golden feathers for a free hit, and chili bursts for speed. Three stages that get faster and denser, 3 hearts, a HUD of score, distance, lives and escape progress, a best score saved in the browser, title / pause / caught / escaped screens with restart, keyboard, mouse and touch controls, and synthesized WebAudio sounds. Fully offline static files — no network requests, no CDN, no external libraries, no copied art or audio.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `game/index.html` directly in any browser. No build step, no account.

Controls: Space / ↑ / click / tap to jump, ↓ to duck (duck in the hay to hide), P to pause, M to mute. Reach 2000 m to escape through the kitchen window.

## How it plays

The farmer gains on a steady run, faster when he is close — corn and cleanly passed obstacles push him back, hits and puddle splashes let him close in. Losing all 3 hearts ends the run, and so does letting the farmer catch up. Each stage (Farmyard 0–500 m, Barn 500–1200 m, Kitchen 1200–2000 m) is faster and throws denser obstacles at the turkey, and clearing a stage is worth 100 points.

## Screenshots

Four real renders of the game running are in `screenshots/`: the title screen; a run in the farmyard with the HUD; the caught (game over) screen with restart; and the game on a phone-sized screen with touch buttons. The first file by name is the cover.

Verified with a Playwright self-test (zero console errors, zero failed requests, no external URLs): the game starts from the title screen, the score and distance rise while playing, pause works, an idle run ends in game over, and Space restarts it. A headless balance run with a simple autopilot escapes on all five tested seeds in about 56–58 seconds with 2–3 lives left, so a careful player can win and a careless one is caught.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
