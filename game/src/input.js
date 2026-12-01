// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

/** @typedef {{ direction: number, takeActions: () => number }} Input */

/**
 * @param {HTMLCanvasElement} canvas
 * @returns {Input}
 */
export function createInput(canvas) {
  const state = { direction: 0, actions: 0 };

  function press(code, down) {
    if (LEFT.has(code)) state.direction = down ? -1 : (RIGHT.has(code) ? 1 : state.direction);
    else if (RIGHT.has(code)) state.direction = down ? 1 : (LEFT.has(code) ? -1 : state.direction);
    if (down) {
      if (CONFIRM.has(code)) state.actions |= ACTION_CONFIRM;
      if (PAUSE.has(code)) state.actions |= ACTION_PAUSE;
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    press(e.code, true);
    if (LEFT.has(e.code) || RIGHT.has(e.code) || CONFIRM.has(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => press(e.code, false));

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * FIELD_W;
    const target = Math.max(0, Math.min(FIELD_W - PLAYER_W, x - PLAYER_W / 2));
    state.pointerTarget = target;
  });

  return {
    get direction() { return state.direction; },
    takeActions() { const a = state.actions; state.actions = 0; return a; },
  };
}

import { FIELD as FIELD_W } from './config.js';
import { PLAYER as PLAYER_W } from './config.js';
