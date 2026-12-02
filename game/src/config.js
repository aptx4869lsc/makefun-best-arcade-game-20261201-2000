// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 96,
  height: 22,
  speed: 620,
  minX: 24,
  maxX: 1216,
  y: 640,
};

export const BALL = {
  radius: 9,
  speed: 520,
  speedGain: 14,
  maxSpeed: 900,
  launchAngle: -Math.PI / 2,
  spread: 0.55,
};

export const BRICK = {
  rows: 6,
  cols: 11,
  width: 96,
  height: 28,
  gapX: 8,
  gapY: 8,
  topY: 96,
  leftX: 64,
  hitPoints: [3, 3, 2, 2, 1, 1],
  score: [120, 100, 80, 60, 40, 20],
};

export const LIVES = 3;

export const LEVEL = {
  bricksPerPoint: 6,
  speedScale: 0.08,
};

export const POOL_SIZE = 8;

export const PALETTE = {
  bg: '#05060f',
  field: '#0b1026',
  grid: '#1b2450',
  paddle: '#3df0ff',
  paddleGlow: '#3df0ff',
  ball: '#ffe14d',
  ballGlow: '#ff9d1c',
  rows: ['#ff2d78', '#ff5e3a', '#ffb020', '#7dff5a', '#3df0ff', '#8a5cff'],
  text: '#e8f2ff',
  dim: '#8fa3c8',
  panel: '#0d1330',
};

export const FONT = 'bold 22px ui-monospace, Menlo, Consolas, monospace';
