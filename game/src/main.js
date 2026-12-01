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
const renderer = createRenderer(canvas);

const seedParam = new URLSearchParams(location.search).get('seed');
const seed = seedParam ? Number(seedParam) >>> 0 : 20261201;
const random = createRandom(seed);
const world = createWorld(random);
const input = createInput(window, canvas);

const shotParam = new URLSearchParams(location.search).get('shot');

let last = performance.now();
let accumulator = 0;

function frame(now) {
  const delta = Math.min((now - last) / 1000, 0.25);
  last = now;

  if (shotParam) {
    if (stageShot(world, renderer, shotParam, input)) {
      window.__shotReady = true;
      return;
    }
  }

  const actions = input.takeActions();
  if (actions & ACTION_CONFIRM) {
    if (world.screen === SCREEN_TITLE || world.screen === SCREEN_OVER) world.start();
    else if (world.screen === SCREEN_PAUSED) world.resume();
  }
  if (actions & ACTION_PAUSE && world.screen === SCREEN_PLAY) world.pause();
  else if (actions & ACTION_PAUSE && world.screen === SCREEN_PAUSED) world.resume();

  if (world.screen === SCREEN_PLAY) {
    accumulator += delta;
    let steps = 0;
    while (accumulator >= STEP && steps < 5) {
      world.step(input.held, input.pointerX());
      accumulator -= STEP;
      steps += 1;
    }
    if (steps === 5) accumulator = 0;
  } else {
    accumulator = 0;
  }

  renderer.draw(world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
