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

export const BALL = {
  radius: 9,
  speed: 470,
  color: '#ffffff',
};

export const BRICK = {
  rows: 5,
  cols: 12,
  width: 92,
  height: 26,
  gap: 8,
  top: 96,
  colors: ['#ff3d6e', '#ff8a3d', '#ffe23d', '#7dff3d', '#3dffe6'],
};

export const LIVES = 3;

export const LEVEL = {
  startRows: 4,
  maxRows: 5,
  speedGain: 0.08,
};

export const POOL_SIZE = 3;

export const PALETTE = {
  bg: '#05060f',
  field: '#0b1024',
  text: '#e8f0ff',
  dim: '#7f8bb0',
  danger: '#ff3d6e',
};

export const FONT = 'bold 22px "Courier New", monospace';
