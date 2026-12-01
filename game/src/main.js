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

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');

const world = createWorld(createRandom(seed));

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

window.addEventListener('resize', resize);
resize();

function frame(now) {
  const actions = input.takeActions();
  if (actions & ACTION_PAUSE) world.screen = world.screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
  if (actions & ACTION_CONFIRM) {
    if (world.screen === SCREEN_TITLE || world.screen === SCREEN_OVER) {
      world.reset();
      world.screen = SCREEN_PLAY;
    }
  }

  if (world.screen === SCREEN_PLAY) {
    world.step(STEP, input);
  }

  renderer.draw(world);
  requestAnimationFrame(frame);
}

if (shot) {
  stageShot(world, renderer, shot);
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}

import { FIELD } from './config.js';
