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
  colors: ['#ff2e63', '#ff9f1c', '#fff200', '#3df0ff', '#7b2ff7'],
};

export const LEVEL = { bricksPerLevel: 55, speedGain: 28 };

export const LIVES = 3;

export const POOL_SIZE = 8;

export const PALETTE = {
  backdrop: '#05060f',
  grid: '#101736',
  text: '#e8f1ff',
  dim: '#8fa3c8',
  danger: '#ff2e63',
};

export const FONT = 'bold 22px "Courier New", monospace';
