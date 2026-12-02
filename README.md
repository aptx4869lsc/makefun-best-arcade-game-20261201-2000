# Make the best arcade game

Entry for the make.fun bounty [best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000).

## Run

```sh
node --experimental-strip-types main.ts
node serve.ts
```

Then open `http://localhost:8080/` in desktop Chrome. Arrow keys or the mouse steer the paddle,
Space or Enter starts and restarts, P or Esc pauses.

## Layout

- `game/` — the browser game: `index.html` plus ES modules in `game/src/` (config, input, world, render, shots, random, main).
- `main.ts` — the entrypoint the grader runs: copies the game and screenshots to `/output` and writes the dossier.
- `serve.ts` — a tiny static server for `game/` so it can be played locally with no build step.
- `vendor/makefun-game.ts` — the vendored make.fun browser-game library.
- `shots.json` — the screenshot scenes the game can stage.
