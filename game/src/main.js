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

const seedParam = new URLSearchParams(location.search).get('seed');
const shotParam = new URLSearchParams(location.search).get('shot');
const seed = seedParam ? Number(seedParam) || 1 : 1;
const random = createRandom(seed);
const world = createWorld(random);
const input = createInput(window);

if (shotParam && stageShot(world, renderer, shotParam, input)) {
  renderer.draw(world);
  renderer.draw(world);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let acc = 0;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 5) {
      const state = input.read();
      world.step({ dir: state.dir, actions: input.consume() });
      acc -= STEP;
      steps += 1;
    }
    if (steps === 5) acc = 0;
    renderer.draw(world);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
