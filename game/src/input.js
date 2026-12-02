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
 * @param {{addEventListener: Function, removeEventListener: Function}} target
 * @param {{clientX: number, clientY: number}} pointer
 */
export function createInput(target, pointer) {
  const held = { left: false, right: false };
  const queued = { actions: 0 };
  let pointerX = null;

  function onKeyDown(event) {
    if (event.repeat) return;
    if (LEFT.has(event.code)) held.left = true;
    else if (RIGHT.has(event.code)) held.right = true;
    else if (CONFIRM.has(event.code)) queued.actions |= ACTION_CONFIRM;
    else if (PAUSE.has(event.code)) queued.actions |= ACTION_PAUSE;
  }

  function onKeyUp(event) {
    if (LEFT.has(event.code)) held.left = false;
    else if (RIGHT.has(event.code)) held.right = false;
  }

  function onPointerMove(event) {
    pointerX = event.clientX;
  }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('pointermove', onPointerMove);

  return {
    /** Steer direction this frame: -1 left, 1 right, 0 still. */
    direction() {
      if (held.left) return -1;
      if (held.right) return 1;
      return 0;
    },
    /** The pointer's last known x in playfield pixels, or null when the mouse never moved. */
    pointerX() {
      return pointerX;
    },
    /** Takes and clears the queued one-shot actions. */
    takeActions() {
      const actions = queued.actions;
      queued.actions = 0;
      return actions;
    },
    /** True when the pointer steers the paddle this frame. */
    usesPointer() {
      return pointerX !== null;
    },
    /** Clears held state, so a key released while unfocused cannot stick. */
    release() {
      held.left = false;
      held.right = false;
      pointerX = null;
    },
  };
}
