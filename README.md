[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/qingwaUU/tideline-survival-muse/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/qingwaUU/tideline-survival-muse/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

# Tideline — Lighthouse Survival

A top-down 2D survival game on a small island chain. You wash up at low tide
on Cape Vesper, gather wood, berries and three beacon parts, build a bridge
and a shelter, repair the lighthouse, and hold out through the night until
the rescue boat finds your light.

## How to play

Open `game/index.html` in a desktop browser (Chrome or Edge). The game is
fully offline — no network requests, no build step.

- **WASD / arrow keys** to move, or **click the ground** to walk there.
- **E** to interact with whatever is nearby: pick up wood, berries and beacon
  parts, build the bridge at the flag, raise the shelter at camp, repair the
  lighthouse once you carry all three parts.
- **F** to eat a berry and restore hunger. **R** to restart.
- Stay near the campfire at night: it heals you and keeps the night creatures
  away. Watch the tide — at high tide the western shoal floods, and without
  the bridge you cannot reach the wreck.

## Build the make.fun output

Requires Node.js 22.18 or later. From this directory:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`out/` holds the game, four real gameplay screenshots and the `dossier.json`
written by the kit's official library (`vendor/makefun-game.ts`, copied
unchanged from the competition kit). The screenshots are real renders of the
game running in a desktop browser — the night cover, the wreck at low tide,
the rescue boat coming in, and the rescued ending.

## Credits

Original game, art and synthesized sound effects, written for the
best-survival-game-20261130-2200 bounty on make.fun.
