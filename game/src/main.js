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
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shot = params.get('shot') || '';

const renderer = createRenderer(canvas);
const input = createInput(canvas);
const random = createRandom(seed);
let world = createWorld(random);
let screen = SCREEN_TITLE;
let acc = 0;
let last = performance.now();

if (shot) {
  stageShot(world, renderer, shot, input);
} else {
  requestAnimationFrame(loop);
}

function loop(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    acc -= STEP;
    step();
  }
  renderer.draw(world, screen);
  requestAnimationFrame(loop);
}

function step() {
  if (screen === SCREEN_TITLE) {
    if (input.takeAction(ACTION_CONFIRM)) {
      world = createWorld(random);
      screen = SCREEN_PLAY;
    }
    return;
  }
  if (screen === SCREEN_OVER) {
    if (input.takeAction(ACTION_CONFIRM)) {
      world = createWorld(random);
      screen = SCREEN_PLAY;
    }
    return;
  }
  if (input.takeAction(ACTION_PAUSE)) {
    screen = screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
    return;
  }
  if (screen === SCREEN_PAUSED) return;

  const events = world.step(STEP, input);
  if (events & world.EVENT_LOST) {
    screen = SCREEN_OVER;
  } else if (events & world.EVENT_LEVEL) {
    screen = SCREEN_PLAY;
  }
}
