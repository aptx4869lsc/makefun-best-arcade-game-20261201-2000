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
const input = createInput(window);

const seedParam = new URLSearchParams(location.search).get('seed');
const seed = seedParam ? Number(seedParam) >>> 0 : 1;
const random = createRandom(seed);
const world = createWorld(random);

let screen = SCREEN_TITLE;
let acc = 0;
let last = performance.now();

const shotParam = new URLSearchParams(location.search).get('shot');

if (shotParam && stageShot(world, renderer, shotParam, input)) {
  window.__shotReady = true;
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;

  if (screen === SCREEN_PLAY) {
    acc += dt;
    while (acc >= STEP) {
      stepOnce();
      acc -= STEP;
    }
  }

  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

function stepOnce() {
  const events = world.step(input.state);
  input.clearActions();

  if (events & 4) screen = SCREEN_TITLE;
  if (events & 1) {
    if (world.lives > 0) world.resetBall();
    else screen = SCREEN_OVER;
  }
  if (input.state.actions & ACTION_PAUSE) screen = screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
  if (input.state.actions & ACTION_CONFIRM) {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      world.reset();
      screen = SCREEN_PLAY;
    }
  }
}

requestAnimationFrame(frame);
