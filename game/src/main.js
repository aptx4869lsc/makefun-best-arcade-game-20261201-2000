// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between four screens: title, play, paused and game over.
//
// ?seed=N fixes the falling pattern. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const input = createInput(window, canvas);

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
const shot = params.get('shot');
const random = createRandom(seed);
const world = createWorld(random);

/** Advances the world by whole fixed steps until the frame's budget is spent. */
function simulate(now) {
  let remaining = Math.min(now / 1000, 0.25);
  while (remaining > 0) {
    const dir = input.direction();
    const pointerX = input.usesPointer() ? input.pointerX() : null;
    const actions = input.takeActions();
    const events = world.step(STEP, dir, pointerX, actions);
    if (events & ACTION_PAUSE) world.togglePause();
    if (world.screen === SCREEN_OVER && (events & ACTION_CONFIRM)) world.start();
    remaining -= STEP;
  }
}

function frame(now) {
  if (shot) {
    if (stageShot(world, renderer, shot, input)) {
      status.textContent = 'ready';
      window.__shotReady = true;
      return;
    }
  }
  simulate(now);
  renderer.draw(world);
  status.textContent = `${world.screen} ${world.score} ${world.lives} ${world.level}`;
  requestAnimationFrame(frame);
}

if (shot) {
  stageShot(world, renderer, shot, input);
} else {
  requestAnimationFrame(frame);
}
