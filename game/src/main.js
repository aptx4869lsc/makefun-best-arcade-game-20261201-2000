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
const world = createWorld(createRandom(1));
const input = createInput(canvas);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

if (shot) {
  stageShot(world, renderer, shot);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let acc = 0;

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;

    while (acc >= STEP) {
      if (world.screen === SCREEN_TITLE && input.takeConfirm()) world.start();
      if (world.screen === SCREEN_OVER && input.takeConfirm()) world.restart();
      if (input.takePause() && (world.screen === SCREEN_PLAY || world.screen === SCREEN_PAUSED)) {
        world.screen = world.screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
      }
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      world.step(dir, STEP);
      acc -= STEP;
    }

    renderer.draw(world);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
