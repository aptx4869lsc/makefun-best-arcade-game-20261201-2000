# Make the best arcade game

Entry for the make.fun bounty [best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000).

## Run

```sh
node --experimental-strip-types main.ts
node serve.ts
```

Then open `http://localhost:8080/` in desktop Chrome. Arrow keys or the mouse steer the paddle,
Space launches and restarts, P pauses.

## Screenshots

`shots.json` lists the scenes behind `screenshots/`: open `game/index.html?shot=start&seed=1`
for the title, `?shot=play&seed=1` for a mid-game frame and `?shot=end&seed=1` for the game
over panel. The same seed always stages the same frame.
