// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

const KEY_TO_ACTION = new Map();
for (const code of CONFIRM) KEY_TO_ACTION.set(code, ACTION_CONFIRM);
for (const code of PAUSE) KEY_TO_ACTION.set(code, ACTION_PAUSE);

export function createInput(target) {
  const state = {
    direction: 0,
    actions: 0,
    pointerX: null,
  };

  const onKeyDown = (event) => {
    if (LEFT.has(event.code)) state.direction = -1;
    else if (RIGHT.has(event.code)) state.direction = 1;
    const action = KEY_TO_ACTION.get(event.code);
    if (action) {
      state.actions |= action;
      event.preventDefault();
    }
  };

  const onKeyUp = (event) => {
    if (LEFT.has(event.code) || RIGHT.has(event.code)) state.direction = 0;
  };

  const onPointerMove = (event) => {
    const rect = target.getBoundingClientRect();
    state.pointerX = ((event.clientX - rect.left) / rect.width) * FIELD.width;
  };

  const onPointerDown = (event) => {
    state.actions |= ACTION_CONFIRM;
    onPointerMove(event);
  };

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('pointermove', onPointerMove);
  target.addEventListener('pointerdown', onPointerDown);

  return {
    state,
    takeActions() {
      const actions = state.actions;
      state.actions = 0;
      return actions;
    },
    direction() {
      return state.direction;
    },
    pointerX() {
      return state.pointerX;
    },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
      target.removeEventListener('pointermove', onPointerMove);
      target.removeEventListener('pointerdown', onPointerDown);
    },
  };
}

import { FIELD } from './config.js';
