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
    window.__shotReady = true;
    return true;
  }

  const steps = shot === 'play' ? 240 : 900;
  for (let i = 0; i < steps; i++) {
    const ball = world.balls[0];
    if (ball) {
      const target = ball.x - PLAYER.width / 2;
      const current = world.player.x;
      input.direction = target > current + 4 ? 1 : target < current - 4 ? -1 : 0;
    }
    const events = world.step(STEP, input);
    if (events & world.EVENT_LOST) {
      renderer.draw(world, SCREEN_OVER);
      window.__shotReady = true;
      return true;
    }
  }
  renderer.draw(world, SCREEN_PLAY);
  window.__shotReady = true;
  return true;
}
