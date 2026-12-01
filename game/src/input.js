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
 * @param {Window} win
 * @param {HTMLElement} target
 */
export function createInput(win, target) {
  const held = { left: false, right: false };
  const queued = { confirm: false, pause: false };

  function onKeyDown(event) {
    if (LEFT.has(event.code)) held.left = true;
    else if (RIGHT.has(event.code)) held.right = true;
    else if (CONFIRM.has(event.code)) queued.confirm = true;
    else if (PAUSE.has(event.code)) queued.pause = true;
    if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
  }

  function onKeyUp(event) {
    if (LEFT.has(event.code)) held.left = false;
    else if (RIGHT.has(event.code)) held.right = false;
  }

  function onPointerMove(event) {
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * FIELD_W;
    if (x < 0) x = 0;
    if (x > FIELD_W) x = FIELD_W;
    pointerX = x;
  }

  let pointerX = -1;
  const FIELD_W = 1280;

  win.addEventListener('keydown', onKeyDown);
  win.addEventListener('keyup', onKeyUp);
  target.addEventListener('pointermove', onPointerMove);

  return {
    held,
    pointerX: () => pointerX,
    takeActions() {
      const actions = (queued.confirm ? ACTION_CONFIRM : 0) | (queued.pause ? ACTION_PAUSE : 0);
      queued.confirm = false;
      queued.pause = false;
      return actions;
    },
    dispose() {
      win.removeEventListener('keydown', onKeyDown);
      win.removeEventListener('keyup', onKeyUp);
      target.removeEventListener('pointermove', onPointerMove);
    },
  };
}
