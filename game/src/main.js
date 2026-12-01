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
const seed = readSeed();
const random = createRandom(seed);
const world = createWorld(random);
const input = createInput(canvas);

let last = performance.now();
let accumulator = 0;

function readSeed() {
  const params = new URLSearchParams(location.search);
  const raw = params.get('seed');
  const value = raw ? Number.parseInt(raw, 10) : 1;
  return Number.isFinite(value) ? value : 1;
}

function readShot() {
  return new URLSearchParams(location.search).get('shot');
}

function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  const shot = readShot();
  if (shot && stageShot(world, renderer, shot, input)) {
    requestAnimationFrame(frame);
    return;
  }
  accumulator += dt;
  let steps = 0;
  while (accumulator >= STEP && steps < 5) {
    const actions = input.takeActions();
    world.step(STEP, { direction: input.direction, actions });
    accumulator -= STEP;
    steps += 1;
  }
  if (steps === 5) accumulator = 0;
  renderer.draw(world);
  requestAnimationFrame(frame);
}

renderer.draw(world);
requestAnimationFrame(frame);
