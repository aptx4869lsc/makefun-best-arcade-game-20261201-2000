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
 * Creates an input state bound to one window.
 * @returns {{direction: number, take: () => number, dispose: () => void}}
 */
export function createInput(target) {
  let direction = 0;
  let queued = 0;
  const keys = new Set();

  const onKeyDown = (event) => {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'ArrowLeft' || event.code === 'ArrowRight') event.preventDefault();
    keys.add(event.code);
    if (CONFIRM.has(event.code)) queued |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) queued |= ACTION_PAUSE;
    recompute();
  };

  const onKeyUp = (event) => {
    keys.delete(event.code);
    recompute();
  };

  const recompute = () => {
    const left = [...LEFT].some((code) => keys.has(code));
    const right = [...RIGHT].some((code) => keys.has(code));
    direction = (right ? 1 : 0) - (left ? 1 : 0);
  };

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);

  return {
    get direction() { return direction; },
    take() { const value = queued; queued = 0; return value; },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
    },
  };
}
