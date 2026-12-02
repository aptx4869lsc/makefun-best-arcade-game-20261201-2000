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
let last = performance.now();
let accumulator = 0;

function applyInput() {
  const action = input.take();
  if (action & ACTION_PAUSE) {
    if (screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
    else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
  }
  if (action & ACTION_CONFIRM) {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      world.reset();
      screen = SCREEN_PLAY;
    }
  }
  if (screen === SCREEN_PLAY) {
    const pointer = input.pointerX();
    if (pointer != null) {
      const target = pointer - world.player.x - world.player.width / 2;
      world.player.x += Math.max(-world.player.speed * STEP, Math.min(world.player.speed * STEP, target));
    } else {
      world.player.x += input.direction() * world.player.speed * STEP;
    }
    world.player.x = Math.max(0, Math.min(1280 - world.player.width, world.player.x));
  }
}

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  accumulator += dt;
  while (accumulator >= STEP) {
    if (screen === SCREEN_PLAY) {
      const events = world.step();
      if (events & 1) {
        world.loseLife();
        if (world.lives <= 0) screen = SCREEN_OVER;
      }
      if (events & 2) world.score += 10;
      if (events & 4) world.level += 1;
    }
    accumulator -= STEP;
  }
  applyInput();
  renderer.draw(world, screen);
  requestAnimationFrame(frame);
}

if (shot) {
  window.__shotReady = stageShot(world, renderer, shot, input);
} else {
  requestAnimationFrame(frame);
}
