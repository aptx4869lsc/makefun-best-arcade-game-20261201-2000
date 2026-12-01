// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 96,
  height: 22,
  speed: 620,
  color: '#39d0ff',
  glow: 'rgba(57, 208, 255, 0.55)',
};

export const BALL = { radius: 9, speed: 520, color: '#ffffff' };

export const BRICK = {
  rows: 5,
  cols: 11,
  width: 96,
  height: 26,
  gap: 8,
  top: 96,
  colors: ['#ff3d68', '#ff8a3d', '#ffe23d', '#5dff8a', '#3dffe0'],
};

export const LIVES = 3;
export const POOL_SIZE = 4;

export const FONT = 'bold 22px monospace';

export const PALETTE = {
  bg: '#05060f',
  field: '#0a0f22',
  text: '#e8f2ff',
  dim: '#7f8bb0',
  danger: '#ff3d68',
};

export const LEVEL = {
  startSpeed: 520,
  speedStep: 42,
  maxSpeed: 900,
};
