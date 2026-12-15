# lantern-market-spot-the-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zairzuab/lantern-market-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zairzuab/lantern-market-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Lantern Market is an original spot-the-difference game in the browser.
Three hand-drawn procedural scenes — a dusk lantern market, a harbor at
dawn, and a quiet tea garden — each appear twice: the original on the
left, an altered copy on the right. Twenty-eight differences hide across
the scenes: a moon that turned around, a cat that wandered off, a koi
that swam away. Click either picture to ring a find on both panels,
chain finds for combo points, spend one of three hints per scene when
you are stuck, and mind the clock — every misclick costs ten seconds.
Canvas 2D, synthesized pentatonic chimes, no libraries, no network.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

## Controls

- Mouse: click a difference in either picture
- `H`: hint (three per scene, −50 points)
- `R`: restart · `M`: sound on/off · `Space`: continue

## Layout

- `game/` — the playable game as static files (`game/index.html`)
- `game/src/scenes.js` — the three procedural scenes and their differences
- `game/src/game.js` — state, scoring, timer, hints
- `game/src/render.js` — signboard HUD, panels, rings, overlays
- `game/src/audio.js` — synthesized sound
- `main.ts` — hand-in program that builds the judge dossier
- `screenshots/` — real renders of the game's own staged states
