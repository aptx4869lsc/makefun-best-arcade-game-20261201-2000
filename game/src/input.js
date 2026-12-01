// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

/** @return {{dir: number, actions: number}} */
export function createInput(target) {
  const held = new Set();
  const queued = { actions: 0 };

  function onKeyDown(event) {
    if (event.code === 'Space' || event.code.indexOf('Arrow') === 0) event.preventDefault();
    if (LEFT.has(event.code)) held.add('left');
    if (RIGHT.has(event.code)) held.add('right');
    if (CONFIRM.has(event.code)) queued.actions |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) queued.actions |= ACTION_PAUSE;
  }

  function onKeyUp(event) {
    if (LEFT.has(event.code)) held.delete('left');
    if (RIGHT.has(event.code)) held.delete('right');
  }

  function onPointerMove(event) {
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * FIELD.width;
    if (x < PLAYER.width / 2) held.delete('left');
    else if (x > FIELD.width - PLAYER.width / 2) held.delete('right');
    else {
      held.delete('left');
      held.delete('right');
      held.add('pointer');
      pointerX = x;
    }
  }

  let pointerX = -1;

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('pointermove', onPointerMove);

  return {
    dir() {
      if (held.has('pointer')) return pointerX < PLAYER.width / 2 ? -1 : pointerX > FIELD.width - PLAYER.width / 2 ? 1 : 0;
      if (held.has('left')) return -1;
      if (held.has('right')) return 1;
      return 0;
    },
    takeActions() {
      const actions = queued.actions;
      queued.actions = 0;
      return actions;
    },
  };
}
