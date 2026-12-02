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
  color: '#ffffff',
};

export const BRICK = {
  rows: 6,
  cols: 12,
  width: 92,
  height: 26,
  gap: 8,
  top: 96,
  colors: ['#ff3b6b', '#ff8a3b', '#ffd23b', '#5bff7a', '#3bd0ff', '#b46bff'],
};

export const LIVES = 3;

export const LEVEL = {
  startRows: 4,
  maxRows: BRICK.rows,
  speedBonus: 40,
};

export const PALETTE = {
  backdrop: '#05060f',
  field: '#0b0d1c',
  text: '#e8ecff',
  dim: '#8b93b8',
};

export const FONT = 'bold 22px "Segoe UI", system-ui, sans-serif';

export const POOL_SIZE = 8;
