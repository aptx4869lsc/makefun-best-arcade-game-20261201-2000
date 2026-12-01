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
const input = createInput();
input.setCanvas(canvas);
const renderer = createRenderer(canvas);

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shot = params.get('shot');
const world = createWorld(createRandom(seed));

if (shot && stageShot(world, renderer, shot, input)) {
  window.__shotReady = true;
} else {
  requestAnimationFrame(loop);
}

let last = performance.now();
let acc = 0;

function loop(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  acc += dt;
  let steps = 0;
  while (acc >= STEP && steps < 5) {
    stepOnce();
    acc -= STEP;
    steps += 1;
  }
  if (steps === 5) acc = 0;
  renderer.draw(world);
  requestAnimationFrame(loop);
}

function stepOnce() {
  const actions = input.takeActions();
  if (world.screen === SCREEN_TITLE || world.screen === SCREEN_OVER) {
    if (actions & ACTION_CONFIRM) world.startGame();
    return;
  }
  if (actions & ACTION_PAUSE) {
    world.screen = world.screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
    return;
  }
  if (world.screen === SCREEN_PAUSED) return;
  world.step(STEP, input.state);
}
