// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward from a
// fresh world for a fixed number of steps, steered by a simple autopilot (track the nearest ball),
// so the frame is what a short game really looks like and the same seed always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { createWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(world, renderer, shot, input) {
  if (shot === 'start') {
    world.screen = SCREEN_TITLE;
    renderer.draw(world);
    return true;
  }
  if (shot === 'play' || shot === 'end') {
    world.startGame();
    world.screen = SCREEN_PLAY;
    const steps = shot === 'end' ? 900 : 240;
    for (let i = 0; i < steps; i += 1) {
      steer(world);
      world.step(STEP, input.state);
      if (world.screen === SCREEN_OVER) break;
    }
    renderer.draw(world);
    return true;
  }
  return false;
}

function steer(world) {
  let target = world.paddle.x + world.paddle.width / 2;
  let best = Infinity;
  for (const ball of world.balls) {
    if (!ball.alive) continue;
    const d = Math.abs(ball.x - (world.paddle.x + world.paddle.width / 2));
    if (d < best) { best = d; target = ball.x; }
  }
  const centre = world.paddle.x + world.paddle.width / 2;
  const diff = target - centre;
  world.paddle.x = Math.max(0, Math.min(FIELD.width - world.paddle.width,
    world.paddle.x + Math.sign(diff) * Math.min(Math.abs(diff), PLAYER.speed * STEP)));
}
