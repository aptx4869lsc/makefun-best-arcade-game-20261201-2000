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

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const input = createInput(window);
const world = createWorld(createRandom(seed));

let last = performance.now();
let accumulator = 0;

function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  accumulator += elapsed;

  const flags = input.take();
  if (flags & ACTION_CONFIRM) {
    if (world.state.screen === SCREEN_TITLE || world.state.screen === SCREEN_OVER) {
      world.startPlay();
    }
  }
  if (flags & ACTION_PAUSE) {
    if (world.state.screen === SCREEN_PLAY) world.state.screen = SCREEN_PAUSED;
    else if (world.state.screen === SCREEN_PAUSED) world.state.screen = SCREEN_PLAY;
  }

  if (world.state.screen === SCREEN_PLAY) {
    accumulator = Math.min(accumulator, STEP * 5);
    while (accumulator >= STEP) {
      const steer = input.usingPointer
        ? { dir: 0, x: input.pointerX - 48 }
        : { dir: input.direction, x: 0 };
      world.step(STEP, steer);
      accumulator -= STEP;
    }
  } else {
    accumulator = 0;
  }

  renderer.draw(world, world.state.screen);
  requestAnimationFrame(frame);
}

if (shot) {
  stageShot(world, renderer, shot, input);
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}
