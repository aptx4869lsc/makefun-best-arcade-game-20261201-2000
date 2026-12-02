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
};

export const BALL = {
  radius: 9,
  speed: 480,
  maxSpeed: 760,
  stepX: 0,
  stepY: 0,
};

export const BRICK = {
  rows: 6,
  cols: 12,
  width: 88,
  height: 30,
  gap: 10,
  top: 90,
  colors: ['#ff2e88', '#ff9f1c', '#ffe74c', '#3ddc97', '#3aa0ff', '#b46bff'],
};

export const LIVES = 3;

export const LEVEL = {
  rowsFor: (level) => Math.min(BRICK.rows + Math.floor((level - 1) / 2), 9),
  speedFor: (level) => BALL.speed + (level - 1) * 24,
};

export const POOL_SIZE = 8;

export const FONT = 'bold 22px ui-monospace, monospace';

export const PALETTE = {
  backdrop: '#05060f',
  field: '#0b0d1c',
  grid: '#141a33',
  paddle: '#3ddc97',
  ball: '#ffffff',
  text: '#e8ecff',
  dim: '#8b93b8',
};
