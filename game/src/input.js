// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  const state = { dir: 0, actions: 0 };
  const keys = new Set();

  function onKeyDown(event) {
    if (event.repeat) return;
    if (CONFIRM.has(event.code)) state.actions |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) state.actions |= ACTION_PAUSE;
    if (LEFT.has(event.code)) state.dir = -1;
    else if (RIGHT.has(event.code)) state.dir = 1;
    keys.add(event.code);
  }

  function onKeyUp(event) {
    keys.delete(event.code);
    if (LEFT.has(event.code) || RIGHT.has(event.code)) {
      state.dir = keys.has('ArrowLeft') || keys.has('KeyA') ? -1
        : keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0;
    }
  }

  function onPointer(event) {
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * FIELD_W;
    state.pointerX = Math.max(0, Math.min(FIELD_W, x));
  }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('pointermove', onPointer);
  target.addEventListener('pointerdown', onPointer);

  return {
    get dir() { return state.dir; },
    get pointerX() { return state.pointerX; },
    takeActions() { const a = state.actions; state.actions = 0; return a; },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
      target.removeEventListener('pointermove', onPointer);
      target.removeEventListener('pointerdown', onPointer);
    },
  };
}

const FIELD_W = 1280;
