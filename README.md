# Make the best arcade game

Entry for the make.fun bounty [best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000).

## Run

```sh
node --experimental-strip-types main.ts
node serve.ts
```

Then open `http://localhost:8080/` in desktop Chrome. Arrow keys or the mouse steer the paddle,
Space launches and restarts, P pauses. Screenshots live in `screenshots/` and are staged with
`?shot=start|play|end&seed=1`.
