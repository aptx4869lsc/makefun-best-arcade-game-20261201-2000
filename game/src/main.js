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
const shotParam = new URLSearchParams(location.search).get('shot');
const seed = seedParam ? Number(seedParam) >>> 0 : (Date.now() & 0x7fffffff) || 1;
const random = createRandom(seed);
let world = createWorld(random);
let screen = SCREEN_TITLE;
let last = performance.now();
let accumulator = 0;

function toTitle() {
  world = createWorld(random);
  screen = SCREEN_TITLE;
}

function startPlay() {
  if (screen !== SCREEN_PLAY) {
    world = createWorld(random);
    screen = SCREEN_PLAY;
  }
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  const actions = input.take();

  if (shotParam && world && stageShot(world, renderer, shotParam, input)) {
    window.__shotReady = true;
    return;
  }

  if (screen === SCREEN_TITLE) {
    if (actions & ACTION_CONFIRM) startPlay();
  } else if (screen === SCREEN_PLAY) {
    if (actions & ACTION_PAUSE) {
      screen = SCREEN_PAUSED;
    } else {
      accumulator += dt;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const events = world.step(input.steer(), input.pointerX(), renderer.width);
        if (events & 1) {
          if (world.lives <= 0) {
            screen = SCREEN_OVER;
          } else {
            world.loseLife();
          }
        }
        if (events & 2) screen = SCREEN_OVER;
      }
    }
  } else if (screen === SCREEN_PAUSED) {
    if (actions & ACTION_PAUSE) screen = SCREEN_PLAY;
  } else if (screen === SCREEN_OVER) {
    if (actions & ACTION_CONFIRM) toTitle();
  }

  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
