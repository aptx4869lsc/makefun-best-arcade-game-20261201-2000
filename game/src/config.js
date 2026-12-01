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
};

export const BALL = {
  radius: 9,
  speed: 520,
  speedUp: 1.035,
  maxSpeed: 980,
  color: '#ffffff',
};

export const BRICK = {
  rows: 6,
  cols: 12,
  width: 92,
  height: 30,
  gap: 8,
  top: 96,
  colors: ['#ff2e63', '#ff7a2e', '#ffd23f', '#3ddc84', '#39d0ff', '#b06bff'],
  points: [60, 50, 40, 30, 20, 10],
};

export const LIVES = 3;

export const LEVEL = {
  startRows: 4,
  maxRows: BRICK.rows,
  speedScale: 1.08,
};

export const PALETTE = {
  background: '#05060f',
  grid: '#101735',
  text: '#e8f0ff',
  dim: '#7f8bb0',
  paddle: '#39d0ff',
  ball: '#ffffff',
};

export const FONT = 'bold 22px "Segoe UI", Arial, sans-serif';

export const POOL_SIZE = 4;
