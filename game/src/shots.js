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
    world.screen = SCREEN_PLAY;
    const total = shot === 'play' ? 240 : 900;
    for (let i = 0; i < total; i += 1) {
      const ball = world.balls[0];
      const dir = ball && ball.x < world.player.x ? -1 : 1;
      input.read();
      input.state.dir = dir;
      world.step({ dir, actions: 0 });
      if (world.screen === SCREEN_OVER) break;
    }
    if (shot === 'end') world.screen = SCREEN_OVER;
    renderer.draw(world);
    return true;
  }
  return false;
}
