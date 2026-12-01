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
    world.screen = SCREEN_PLAY;
    world.launch();
    for (let i = 0; i < 90; i++) {
      autopilot(world);
      world.step(input, renderer);
    }
    renderer.draw(world);
    return true;
  }
  if (shot === 'end') {
    world.screen = SCREEN_PLAY;
    world.lives = 1;
    for (let i = 0; i < 240; i++) {
      autopilot(world);
      world.step(input, renderer);
      if (world.screen === SCREEN_OVER) break;
    }
    world.screen = SCREEN_OVER;
    renderer.draw(world);
    return true;
  }
  return false;
}

function autopilot(world) {
  let target = world.paddle.x;
  let best = Infinity;
  for (const ball of world.balls) {
    const dx = ball.x - world.paddle.x;
    if (Math.abs(dx) < best) {
      best = Math.abs(dx);
      target = ball.x;
    }
  }
  const diff = target - world.paddle.x;
  world.paddle.x = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, world.paddle.x + Math.sign(diff) * PLAYER.speed * STEP));
}
