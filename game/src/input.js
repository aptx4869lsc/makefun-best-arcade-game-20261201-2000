// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

/** @returns {{direction:number, actions:number}} direction -1, 0 or 1; actions bit flags. */
export function createInput() {
  const state = { direction: 0, actions: 0 };
  const down = new Set();

  function onKey(e) {
    if (e.repeat) return;
    if (CONFIRM.has(e.code)) {
      state.actions |= ACTION_CONFIRM;
      e.preventDefault();
      return;
    }
    if (PAUSE.has(e.code)) {
      state.actions |= ACTION_PAUSE;
      e.preventDefault();
      return;
    }
    if (LEFT.has(e.code)) { state.direction = -1; down.add(e.code); e.preventDefault(); return; }
    if (RIGHT.has(e.code)) { state.direction = 1; down.add(e.code); e.preventDefault(); return; }
  }

  function onKeyUp(e) {
    down.delete(e.code);
    if (down.size === 0) state.direction = 0;
    else if (down.has('ArrowLeft') || down.has('KeyA')) state.direction = -1;
    else state.direction = 1;
  }

  function onMove(clientX) {
    const rect = canvasRect();
    if (!rect) return;
    const ratio = FIELD_W / rect.width;
    const x = (clientX - rect.left) * ratio;
    state.pointerX = Math.max(0, Math.min(FIELD_W, x));
    state.direction = 0;
  }

  let canvasRect = null;
  function setCanvas(canvas) { canvasRect = canvas.getBoundingClientRect.bind(canvas); }

  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('pointermove', (e) => onMove(e.clientX));

  return {
    state,
    setCanvas,
    /** Take the queued one-shot actions and clear them. */
    takeActions() {
      const a = state.actions;
      state.actions = 0;
      return a;
    },
    clear() { state.direction = 0; state.pointerX = null; state.actions = 0; },
  };
}

const FIELD_W = 1280;
