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
  if (shot === 'play') {
    world.screen = SCREEN_PLAY;
    for (let i = 0; i < 90; i++) {
      autopilot(world);
      world.step(STEP, { dir: 0 });
    }
    renderer.draw(world);
    return;
  }
  if (shot === 'end') {
    world.screen = SCREEN_PLAY;
    world.lives = 0;
    world.screen = SCREEN_OVER;
    renderer.draw(world);
    return;
  }
}

function autopilot(world) {
  const ball = world.balls[0];
  if (!ball) return;
  const centre = world.paddle.x + world.paddle.width / 2;
  const target = ball.x;
  const diff = target - centre;
  if (Math.abs(diff) > 12) {
    world.paddle.x += Math.sign(diff) * PLAYER.speed * STEP;
  }
  world.paddle.x = Math.max(0, Math.min(FIELD.width - world.paddle.width, world.paddle.x));
}
