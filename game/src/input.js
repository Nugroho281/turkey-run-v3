// Keyboard + mouse input for both variants. Held keys steer (variant A) or duck
// (variant B); one-shot presses (start/restart, jump, pause) are queued as bit
// flags and taken once by the loop, so a press between frames is never lost.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_JUMP = 4;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  let left = false;
  let right = false;
  let up = false;
  let down = false;
  let actions = 0;
  let pointer = null; // { x, y } in canvas CSS pixels, for mouse steering (variant A)

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (UP.has(event.code)) { up = true; if (!event.repeat) actions |= ACTION_JUMP; }
    else if (DOWN.has(event.code)) down = true;
    else if (CONFIRM.has(event.code)) {
      // Space / Enter both confirms (start, restart) and jumps (variant B).
      if (!event.repeat) actions |= ACTION_CONFIRM | ACTION_JUMP;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
    else if (UP.has(event.code)) up = false;
    else if (DOWN.has(event.code)) down = false;
  });
  window.addEventListener('blur', () => {
    left = false; right = false; up = false; down = false; pointer = null;
  });
  target.addEventListener('pointermove', (event) => {
    const rect = target.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top, w: rect.width, h: rect.height };
  });
  target.addEventListener('pointerdown', (event) => {
    const rect = target.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top, w: rect.width, h: rect.height };
    actions |= ACTION_CONFIRM | ACTION_JUMP;
  });

  return {
    /** Steering -1..1 on each axis (variant A); keys, or toward the pointer. */
    steer(turkeyX, turkeyY, scale) {
      if (pointer) {
        const px = (pointer.x / pointer.w) * 1280;
        const py = (pointer.y / pointer.h) * 720;
        const dx = (px - turkeyX) / 60;
        const dy = (py - turkeyY) / 60;
        return { dx: Math.max(-1, Math.min(1, dx)), dy: Math.max(-1, Math.min(1, dy)) };
      }
      return { dx: (right ? 1 : 0) - (left ? 1 : 0), dy: (down ? 1 : 0) - (up ? 1 : 0) };
    },
    duckHeld() { return down; },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
