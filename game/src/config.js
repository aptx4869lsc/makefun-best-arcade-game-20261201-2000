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
  speed: 420,
  color: '#ffffff',
};

export const BRICK = {
  rows: 6,
  cols: 11,
  width: 96,
  height: 28,
  gap: 8,
  top: 96,
  colors: ['#ff2e88', '#ff8a3d', '#ffe23d', '#4dff88', '#39d0ff', '#b46bff'],
};

export const LIVES = 3;

export const LEVEL = {
  ballSpeedStep: 28,
  maxRows: 8,
};

export const POOL_SIZE = 8;

export const PALETTE = {
  background: '#05060f',
  text: '#e8ecff',
  dim: '#8b93b8',
  panel: 'rgba(6, 8, 20, 0.82)',
  accent: '#39d0ff',
};

export const FONT = '16px "Courier New", monospace';
