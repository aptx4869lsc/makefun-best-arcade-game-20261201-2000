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

  if (shot === 'play' || shot === 'end') {
    const steps = shot === 'play' ? 240 : 900;
    for (let i = 0; i < steps; i += 1) {
      const target = nearestBall(world);
      const steer = target ? Math.sign(target.x - (world.paddle.x + PLAYER.width / 2)) : 0;
      const events = world.step(steer, null, FIELD.width);
      if (events & 1) {
        if (world.lives <= 0) {
          renderer.draw(world, SCREEN_OVER);
          return true;
        }
        world.loseLife();
      }
      if (events & 2) {
        renderer.draw(world, SCREEN_OVER);
        return true;
      }
    }
    renderer.draw(world, SCREEN_PLAY);
    return true;
  }

  return false;
}

function nearestBall(world) {
  let best = null;
  let bestY = -Infinity;
  for (const ball of world.balls) {
    if (ball.stuck) continue;
    if (ball.y > bestY) {
      bestY = ball.y;
      best = ball;
    }
  }
  return best;
}
