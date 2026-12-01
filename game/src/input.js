// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

export function createInput(target) {
  const state = { left: false, right: false, actions: 0 };

  function onKeyDown(event) {
    const direction = KEYMAP[event.code];
    if (direction) {
      state[direction] = true;
      event.preventDefault();
      return;
    }
    if (CONFIRM.has(event.code)) {
      state.actions = state.actions | ACTION_CONFIRM;
      event.preventDefault();
      return;
    }
    if (PAUSE.has(event.code)) {
      state.actions = state.actions | ACTION_PAUSE;
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    const direction = KEYMAP[event.code];
    if (direction) state[direction] = false;
  }

  function onPointerMove(event) {
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * FIELD.width;
    if (x < PLAYER.width / 2) state.left = true;
    else if (x > FIELD.width - PLAYER.width / 2) state.right = true;
    else {
      state.left = false;
      state.right = false;
    }
  }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('pointermove', onPointerMove);

  return {
    takeActions() {
      const actions = state.actions;
      state.actions = 0;
      return actions;
    },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
      target.removeEventListener('pointermove', onPointerMove);
    },
  };
}
