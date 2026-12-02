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
    renderer.draw(world, SCREEN_TITLE);
    return true;
  }
  if (shot === 'end') {
    world.lives = 0;
    renderer.draw(world, SCREEN_OVER);
    return true;
  }
  world.reset();
  for (let i = 0; i < 240; i += 1) {
    const ball = world.balls[0];
    if (ball) {
      const target = ball.x - world.player.width / 2;
      world.player.x += Math.max(-PLAYER.speed * STEP, Math.min(PLAYER.speed * STEP, target - world.player.x));
      world.player.x = Math.max(0, Math.min(FIELD.width - world.player.width, world.player.x));
    }
    world.step();
  }
  renderer.draw(world, SCREEN_PLAY);
  return true;
}
