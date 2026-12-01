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

const seed = (() => {
  const params = new URLSearchParams(location.search);
  const raw = params.get('seed');
  const value = raw ? Number.parseInt(raw, 10) : 1;
  return Number.isFinite(value) ? value : 1;
})();

const world = createWorld(createRandom(seed));
const shot = new URLSearchParams(location.search).get('shot');

if (shot && stageShot(world, renderer, shot, input)) {
  window.__shotReady = true;
} else {
  let last = performance.now();
  let accumulator = 0;

  const frame = (now) => {
    const elapsed = Math.min((now - last) / 1000, 0.25);
    last = now;
    accumulator += elapsed;

    while (accumulator >= STEP) {
      stepOnce();
      accumulator -= STEP;
    }

    renderer.draw(world);
    requestAnimationFrame(frame);
  };

  function stepOnce() {
    const actions = input.takeActions();
    if (actions & ACTION_PAUSE && world.screen === SCREEN_PLAY) {
      world.screen = SCREEN_PAUSED;
      return;
    }
    if (actions & ACTION_PAUSE && world.screen === SCREEN_PAUSED) {
      world.screen = SCREEN_PLAY;
      return;
    }
    if (actions & ACTION_CONFIRM) {
      if (world.screen === SCREEN_TITLE || world.screen === SCREEN_OVER) {
        world.reset(seed);
        world.screen = SCREEN_PLAY;
        return;
      }
    }
    if (world.screen === SCREEN_PLAY) {
      world.step(STEP, input.direction(), input.pointerX());
    }
  }

  requestAnimationFrame(frame);
}
