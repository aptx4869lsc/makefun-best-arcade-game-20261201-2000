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
 * @returns {{direction:number, take:() => number}}
 */
export function createInput(target) {
  const held = new Set();
  const queued = { flags: 0 };

  function onKeyDown(event) {
    if (LEFT.has(event.code) || RIGHT.has(event.code)) {
      held.add(event.code);
      event.preventDefault();
    }
    if (CONFIRM.has(event.code)) {
      queued.flags |= ACTION_CONFIRM;
      event.preventDefault();
    }
    if (PAUSE.has(event.code)) {
      queued.flags |= ACTION_PAUSE;
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function onPointerMove(event) {
    const rect = target.canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * FIELD_W;
    if (x < 0 || x > FIELD_W) return;
    pointerX = x;
    usingPointer = true;
  }

  let pointerX = 0;
  let usingPointer = false;

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('pointermove', onPointerMove);

  return {
    get direction() {
      if (usingPointer) return 0;
      let dir = 0;
      if (held.size > 0) {
        for (const code of held) {
          if (LEFT.has(code)) dir -= 1;
          if (RIGHT.has(code)) dir += 1;
        }
      }
      return dir;
    },
    get pointerX() { return pointerX; },
    get usingPointer() { return usingPointer; },
    take() {
      const flags = queued.flags;
      queued.flags = 0;
      return flags;
    },
  };
}
