// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward from a
// fresh world for a fixed number of steps, steered by a simple autopilot (track the nearest ball),
// so the frame is what a short game really looks like and the same seed always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { createWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(world, renderer, shot) {
  if (shot === 'start') {
    world.screen = SCREEN_TITLE;
    renderer.draw(world);
    return;
  }

  world.start();
  const seconds = shot === 'play' ? 18 : 600;
  const steps = Math.floor(seconds / STEP);

  for (let i = 0; i < steps; i++) {
    let dir = 0;
    if (world.balls.length > 0) {
      const ball = world.balls[0];
      if (ball.x < world.paddleX - 12) dir = -1;
      else if (ball.x > world.paddleX + 12) dir = 1;
    }
    world.step(dir, STEP);
    if (world.screen === SCREEN_OVER) break;
  }

  if (shot === 'end') world.screen = SCREEN_OVER;
  renderer.draw(world);
}
