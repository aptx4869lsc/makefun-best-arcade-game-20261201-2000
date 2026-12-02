// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

/**
 * Creates an input state bound to one canvas.
 * @param {HTMLCanvasElement} canvas
 * @returns {{direction: number, takeAction: (mask: number) => boolean, dispose: () => void}}
 */
export function createInput(canvas) {
  let direction = 0;
  let queued = 0;
  const keys = new Set();

  const onKeyDown = (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    if (CONFIRM.has(event.code)) queued |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) queued |= ACTION_PAUSE;
    if (LEFT.has(event.code) || RIGHT.has(event.code)) event.preventDefault();
    refresh();
  };
  const onKeyUp = (event) => {
    keys.delete(event.code);
    refresh();
  };
  const onPointerMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * FIELD.width;
    pointerX = Math.max(0, Math.min(FIELD.width, x));
    usingPointer = true;
  };
  const onPointerDown = () => {
    queued |= ACTION_CONFIRM;
  };

  let pointerX = FIELD.width / 2;
  let usingPointer = false;

  function refresh() {
    direction = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) direction -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) direction += 1;
  }

  canvas.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    get direction() {
      return direction;
    },
    get pointerX() {
      return pointerX;
    },
    get usingPointer() {
      return usingPointer;
    },
    takeAction(mask) {
      const taken = (queued & mask) !== 0;
      queued &= ~mask;
      return taken;
    },
    dispose() {
      canvas.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
    },
  };
}

import { FIELD } from './config.js';
