// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 96,
  height: 22,
  speed: 620,
  color: '#3fe0cb',
  glow: '#0fd0b8',
};

export const BALL = {
  radius: 9,
  speed: 430,
  maxSpeed: 760,
  color: '#ffd166',
  trail: 6,
};

export const BRICK = {
  rows: 5,
  cols: 11,
  width: 92,
  height: 30,
  gap: 8,
  top: 96,
  colors: ['#ff5d73', '#ff8f5d', '#ffd166', '#7be0a2', '#5db4ff'],
  hits: [3, 2, 2, 1, 1],
};

export const LEVEL = {
  startRows: 3,
  maxRows: 5,
  speedBonus: 42,
  ballSpeedBonus: 26,
};

export const LIVES = 3;

export const POOL_SIZE = 8;

export const FONT = 'bold 22px ui-monospace, Menlo, Consolas, monospace';

export const PALETTE = {
  bg: '#05060f',
  field: '#0a0f22',
  grid: '#16204a',
  text: '#e8f0ff',
  dim: '#8fa3c8',
  danger: '#ff5d73',
};
