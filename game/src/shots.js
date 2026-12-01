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
  if (!shot || shot === 'play' || shot === 'end') {
    world.screen = SCREEN_PLAY;
    for (let i = 0; i < 240; i += 1) {
      const target = nearestBall(world);
      input.direction = target < world.paddle.x + world.paddle.width / 2 ? -1 : 1;
      world.step(STEP, { direction: input.direction, actions: 0 });
    }
    if (shot === 'end') {
      world.lives = 0;
      world.screen = SCREEN_OVER;
    }
    renderer.draw(world);
    return true;
  }
  return false;
}

function nearestBall(world) {
  let best = world.balls[0];
  for (const ball of world.balls) {
    if (Math.abs(ball.x - world.paddle.x) < Math.abs(best.x - world.paddle.x)) best = ball;
  }
  return best ? best.x : FIELD.width / 2;
}
