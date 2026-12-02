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
    world.reset();
    renderer.draw(world, SCREEN_TITLE);
    return true;
  }
  if (shot === 'play') {
    world.reset();
    for (let i = 0; i < 240; i++) {
      const ball = world.balls[0];
      input.direction = Math.sign(ball.x - (world.player.x + PLAYER.width / 2));
      world.step(input.direction);
    }
    renderer.draw(world, SCREEN_PLAY);
    return true;
  }
  if (shot === 'end') {
    world.reset();
    world.lives = 1;
    for (let i = 0; i < 900; i++) {
      const ball = world.balls[0];
      input.direction = Math.sign(ball.x - (world.player.x + PLAYER.width / 2));
      world.step(input.direction);
      if (world.screen === SCREEN_OVER) break;
    }
    renderer.draw(world, SCREEN_OVER);
    return true;
  }
  return false;
}
