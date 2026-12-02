// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward from a
// fresh world for a fixed number of steps, steered by a simple autopilot (track the nearest ball),
// so the frame is what a short game really looks like and the same seed always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { createWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Stages one screenshot scene and paints it.
 * @returns {boolean} true when the scene is ready to capture.
 */
export function stageShot(world, renderer, shot, input) {
  if (shot === 'start') {
    world.screen = SCREEN_TITLE;
    renderer.draw(world);
    return true;
  }
  if (shot === 'play' || shot === 'end') {
    world.start();
    world.screen = SCREEN_PLAY;
    for (let i = 0; i < 260; i += 1) {
      const ball = world.balls[0];
      const target = ball ? ball.x : FIELD.width / 2;
      const dir = target > world.paddle.x + 12 ? 1 : target < world.paddle.x - 12 ? -1 : 0;
      world.step(STEP, dir, null, 0);
      if (world.screen === SCREEN_OVER) break;
    }
    if (shot === 'end' && world.screen !== SCREEN_OVER) {
      world.lives = 0;
      world.screen = SCREEN_OVER;
    }
    renderer.draw(world);
    return true;
  }
  return false;
}
