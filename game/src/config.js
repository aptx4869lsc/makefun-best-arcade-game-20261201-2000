// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 96,
  height: 22,
  speed: 620,
  color: '#3df0ff',
};

export const BALL = { radius: 9, speed: 520, color: '#ffffff' };

export const BRICK = {
  rows: 5,
  cols: 11,
  width: 96,
  height: 30,
  gap: 8,
  top: 96,
  colors: ['#ff2d78', '#ff8a3d', '#ffe23d', '#5dff8a', '#3df0ff'],
};

export const LEVEL = { startRows: 3, rowsPerLevel: 2, maxRows: 5 };

export const LIVES = 3;

export const POOL_SIZE = 8;

export const PALETTE = {
  background: '#05060f',
  field: '#0b1024',
  text: '#e8f4ff',
  dim: '#7f8bb0',
  danger: '#ff2d78',
};

export const FONT = 'bold 28px monospace';
