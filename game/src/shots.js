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
    world.startRun();
    world.screen = SCREEN_PLAY;
    const steps = shot === 'play' ? 150 : 900;
    for (let i = 0; i < steps; i += 1) {
      autopilot(world);
      world.step(STEP, input);
      if (shot === 'play' && i === 149) break;
      if (shot === 'end' && world.screen === SCREEN_OVER) break;
    }
    if (shot === 'end' && world.screen !== SCREEN_OVER) {
      world.lives = 0;
      world.screen = SCREEN_OVER;
    }
    renderer.draw(world);
    return true;
  }
  return false;
}

function autopilot(world) {
  let target = world.paddle.x;
  let best = Infinity;
  for (const ball of world.balls) {
    if (!ball.active) continue;
    const d = Math.abs(ball.x - world.paddle.x);
    if (d < best) { best = d; target = ball.x; }
  }
  const dx = target - world.paddle.x;
  world.paddle.x = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, world.paddle.x + Math.sign(dx) * PLAYER.speed * STEP));
}
