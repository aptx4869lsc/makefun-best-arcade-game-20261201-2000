// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 96,
  height: 22,
  speed: 620,
  y: FIELD.groundY - 22,
  color: '#3df0ff',
};

export const BALL = { radius: 9, speed: 520, color: '#ffffff' };

export const BRICK = {
  rows: 6,
  cols: 12,
  width: 88,
  height: 28,
  gap: 8,
  top: 96,
  colors: ['#ff2e63', '#ff7a2e', '#ffd23f', '#3df0ff', '#7a5cff', '#b14cff'],
};

export const LEVEL = { bricksPerRow: 12, speedGain: 18 };

export const LIVES = { start: 3, max: 5 };

export const POOL_SIZE = 1;

export const FONT = 'bold 22px "Courier New", monospace';

export const PALETTE = {
  background: '#05060f',
  field: '#0a0d1f',
  text: '#e8ecff',
  dim: '#7a82a8',
  accent: '#3df0ff',
};
