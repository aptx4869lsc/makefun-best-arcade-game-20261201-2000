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
 * @returns {{direction: () => number, take: () => number, dispose: () => void}}
 */
export function createInput(win) {
  const held = { left: false, right: false };
  let queued = 0;

  const onKeyDown = (event) => {
    if (LEFT.has(event.code)) held.left = true;
    if (RIGHT.has(event.code)) held.right = true;
    if (CONFIRM.has(event.code)) queued |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) queued |= ACTION_PAUSE;
    if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
  };

  const onKeyUp = (event) => {
    if (LEFT.has(event.code)) held.left = false;
    if (RIGHT.has(event.code)) held.right = false;
  };

  const onPointer = (event) => {
    if (event.type === 'pointermove' && event.buttons === 1) {
      const rect = win.__neonRect;
      if (rect) {
        const x = ((event.clientX - rect.left) / rect.width) * 1280;
        win.__neonPointer = x;
      }
    }
  };

  win.addEventListener('keydown', onKeyDown);
  win.addEventListener('keyup', onKeyUp);
  win.addEventListener('pointermove', onPointer);
  win.addEventListener('pointerdown', onPointer);

  return {
    direction() {
      return (held.left ? -1 : 0) + (held.right ? 1 : 0);
    },
    pointerX() {
      return win.__neonPointer;
    },
    take() {
      const value = queued;
      queued = 0;
      return value;
    },
    dispose() {
      win.removeEventListener('keydown', onKeyDown);
      win.removeEventListener('keyup', onKeyUp);
      win.removeEventListener('pointermove', onPointer);
      win.removeEventListener('pointerdown', onPointer);
    },
  };
}
