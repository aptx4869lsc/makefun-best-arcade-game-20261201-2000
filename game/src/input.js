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
    keys.add(event.code);
    if (CONFIRM.has(event.code)) state.actions |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) state.actions |= ACTION_PAUSE;
    if (event.code === 'Space' || event.code === 'ArrowLeft' || event.code === 'ArrowRight') event.preventDefault();
  }

  function onKeyUp(event) { keys.delete(event.code); }

  function onBlur() { keys.clear(); }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('blur', onBlur);

  function read() {
    let dir = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) dir -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) dir += 1;
    state.dir = dir;
    return state;
  }

  function consume() {
    const actions = state.actions;
    state.actions = 0;
    return actions;
  }

  return { read, consume };
}
