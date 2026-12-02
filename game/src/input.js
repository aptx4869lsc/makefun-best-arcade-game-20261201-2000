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
 * @returns {{steer: () => number, take: () => number, pointerX: (number|null)}}
 */
export function createInput(target) {
  const held = new Set();
  let queued = 0;
  let pointerX = null;

  const onKeyDown = (event) => {
    if (event.repeat) return;
    if (LEFT.has(event.code) || RIGHT.has(event.code)) held.add(event.code);
    if (CONFIRM.has(event.code)) queued |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) queued |= ACTION_PAUSE;
    if (event.code === 'Space' || event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      event.preventDefault();
    }
  };

  const onKeyUp = (event) => {
    held.delete(event.code);
  };

  const onPointerMove = (event) => {
    pointerX = event.clientX;
  };

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('pointermove', onPointerMove);

  return {
    steer() {
      let dir = 0;
      for (const code of held) {
        if (LEFT.has(code)) dir -= 1;
        if (RIGHT.has(code)) dir += 1;
      }
      return dir;
    },
    take() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    pointerX: () => pointerX,
  };
}
