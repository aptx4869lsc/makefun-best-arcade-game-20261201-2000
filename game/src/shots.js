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
    world.reset(world.seed);
    world.screen = SCREEN_PLAY;
    const steps = shot === 'play' ? 240 : 900;
    for (let i = 0; i < steps; i++) {
      const target = nearestBall(world);
      const direction = target === null ? 0 : Math.sign(target.x - world.paddle.x);
      world.step(STEP, direction, null);
      if (world.screen === SCREEN_OVER) break;
    }
    renderer.draw(world);
    return true;
  }
  return false;
}

function nearestBall(world) {
  let best = null;
  let bestDistance = Infinity;
  for (const ball of world.balls) {
    if (!ball.alive) continue;
    const distance = Math.abs(ball.x - world.paddle.x);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = ball;
    }
  }
  return best;
}
