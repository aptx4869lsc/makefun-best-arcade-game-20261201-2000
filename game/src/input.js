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
 * Creates an input reader bound to one window.
 * @param {Window} win
 */
export function createInput(win) {
  const state = { dir: 0, actions: 0, pointerX: null };
  const down = new Set();

  function onKeyDown(e) {
    if (e.repeat) return;
    if (CONFIRM.has(e.code)) state.actions |= ACTION_CONFIRM;
    if (PAUSE.has(e.code)) state.actions |= ACTION_PAUSE;
    if (LEFT.has(e.code)) state.dir = -1;
    else if (RIGHT.has(e.code)) state.dir = 1;
    down.add(e.code);
  }

  function onKeyUp(e) {
    down.delete(e.code);
    if (LEFT.has(e.code) && !hasAny(LEFT)) state.dir = state.dir === -1 ? 0 : state.dir;
    if (RIGHT.has(e.code) && !hasAny(RIGHT)) state.dir = state.dir === 1 ? 0 : state.dir;
  }

  function hasAny(set) {
    for (const code of set) if (down.has(code)) return true;
    return false;
  }

  function onPointerMove(e) {
    state.pointerX = e.clientX;
  }

  win.addEventListener('keydown', onKeyDown);
  win.addEventListener('keyup', onKeyUp);
  win.addEventListener('pointermove', onPointerMove);

  return {
    state,
    /** Clears the one-shot flags after the loop took them. */
    clearActions() {
      state.actions = 0;
    },
    dispose() {
      win.removeEventListener('keydown', onKeyDown);
      win.removeEventListener('keyup', onKeyUp);
      win.removeEventListener('pointermove', onPointerMove);
    },
  };
}
