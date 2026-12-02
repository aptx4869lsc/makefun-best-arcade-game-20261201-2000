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

  world.reset();
  const steps = shot === 'play' ? 240 : 900;
  for (let i = 0; i < steps; i++) {
    const ball = world.balls[0];
    if (ball) input.state.pointerX = (ball.x / FIELD.width) * window.innerWidth;
    world.step(input.state);
    input.clearActions();
    if (world.lives <= 0) break;
  }

  const screen = world.lives <= 0 ? SCREEN_OVER : SCREEN_PLAY;
  renderer.draw(world, screen);
  renderer.draw(world, screen);
  return true;
}
