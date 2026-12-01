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
  if (shot === 'play') {
    world.start();
    for (let i = 0; i < 90; i += 1) {
      autopilot(world);
      world.step(input.held, input.pointerX());
    }
    world.screen = SCREEN_PLAY;
    renderer.draw(world);
    return true;
  }
  if (shot === 'end') {
    world.start();
    for (let i = 0; i < 90; i += 1) {
      autopilot(world);
      world.step(input.held, input.pointerX());
    }
    world.lives = 0;
    world.screen = SCREEN_OVER;
    renderer.draw(world);
    return true;
  }
  return false;
}

function autopilot(world) {
  const ball = world.balls[0];
  if (!ball) return;
  const target = ball.x;
  const center = world.paddle.x + PLAYER.width / 2;
  const diff = target - center;
  if (Math.abs(diff) > 6) {
    input.held.left = diff < 0;
    input.held.right = diff > 0;
  } else {
    input.held.left = false;
    input.held.right = false;
  }
}
