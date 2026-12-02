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

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const input = createInput(window);
const random = createRandom(seed);
const world = createWorld(random);

let screen = SCREEN_TITLE;
let accumulator = 0;
let last = performance.now();

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;

  if (shot) {
    if (stageShot(world, renderer, shot, input)) {
      window.__shotReady = true;
      return;
    }
    requestAnimationFrame(frame);
    return;
  }

  const action = input.take();
  if (action & ACTION_CONFIRM) {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      world.reset();
      screen = SCREEN_PLAY;
    }
  }
  if (action & ACTION_PAUSE && screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
  else if (action & ACTION_PAUSE && screen === SCREEN_PAUSED) screen = SCREEN_PLAY;

  if (screen === SCREEN_PLAY) {
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      world.step(input.direction);
      if (world.screen === SCREEN_OVER) screen = SCREEN_OVER;
    }
  }

  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
