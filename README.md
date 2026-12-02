# Make the best arcade game

Entry for the make.fun bounty [best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000).

## Run

```sh
node --experimental-strip-types main.ts
node serve.ts
```

Then open `http://localhost:8080/` in desktop Chrome. Arrow keys or the mouse steer the paddle,
Space starts and restarts, P or Esc pauses.

## Layout

- `main.ts` — the entrypoint the grader runs; copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json`.
- `game/` — the browser game: `index.html` plus ES modules under `src/` (config, input, world,
  render, shots, random, main). No library, no network request.
- `serve.ts` — a tiny static server for `game/` so the game can be played locally.
- `vendor/makefun-game.ts` — the vendored make.fun browser game library.
