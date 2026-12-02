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
    world.state.screen = SCREEN_TITLE;
    renderer.draw(world, SCREEN_TITLE);
    return true;
  }

  world.startPlay();
  const steps = shot === 'play' ? 240 : 900;
  for (let i = 0; i < steps; i += 1) {
    const ball = world.state.balls[0];
    const steer = { dir: 0, x: 0 };
    if (ball) {
      const target = Math.max(0, Math.min(FIELD.width - PLAYER.width, ball.x - PLAYER.width / 2));
      steer.x = target;
    }
    world.step(STEP, steer);
    if (world.state.screen === SCREEN_OVER) break;
  }

  const screen = world.state.screen === SCREEN_OVER ? SCREEN_OVER : SCREEN_PLAY;
  renderer.draw(world, screen);
  return true;
}
