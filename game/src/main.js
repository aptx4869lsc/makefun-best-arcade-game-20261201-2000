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
const query = new URLSearchParams(window.location.search);
const seed = Number.parseInt(query.get('seed') || '1', 10);
const random = createRandom(seed);
const world = createWorld(random);
const input = createInput(window);

let last = performance.now();
let accumulator = 0;

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

window.addEventListener('resize', resize);
resize();

function frame(now) {
  const actions = input.takeActions();
  if (actions & ACTION_PAUSE) world.togglePause();
  if (actions & ACTION_CONFIRM) world.confirm();

  if (query.has('shot')) {
    if (stageShot(world, renderer, query.get('shot'), input)) {
      window.__shotReady = true;
      return;
    }
  }

  accumulator += Math.min((now - last) / 1000, 0.25);
  last = now;
  while (accumulator >= STEP) {
    world.step(input, renderer);
    accumulator -= STEP;
  }
  renderer.draw(world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
