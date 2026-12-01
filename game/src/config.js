// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 96,
  height: 22,
  speed: 620,
  color: '#3df2ff',
};

export const BALL = {
  radius: 9,
  speed: 430,
  color: '#ffffff',
};

export const BRICK = {
  rows: 5,
  cols: 11,
  width: 96,
  height: 30,
  gap: 8,
  top: 96,
  colors: ['#ff2e88', '#ff8a2e', '#ffe23d', '#3dff7a', '#3df2ff'],
};

export const LEVEL = {
  startRows: 3,
  speedGain: 26,
  rowsGain: 1,
};

export const LIVES = { start: 3 };

export const POOL_SIZE = 8;

export const FONT = 'bold 22px "Courier New", monospace';

export const PALETTE = {
  bg: '#05060f',
  field: '#0b1024',
  text: '#eaf6ff',
  dim: '#7f8bb0',
};
