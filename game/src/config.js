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
  color: '#ffd23f',
};

export const BRICK = {
  rows: 5,
  cols: 11,
  width: 96,
  height: 30,
  gap: 8,
  top: 96,
  colors: ['#ff3860', '#ff8c42', '#ffd23f', '#3ddc84', '#39d0ff'],
};

export const LEVEL = {
  startRows: 3,
  maxRows: BRICK.rows,
  speedGain: 28,
  ballGain: 18,
};

export const LIVES = 3;

export const POOL_SIZE = 8;

export const FONT = 'bold 22px "Segoe UI", Arial, sans-serif';

export const PALETTE = {
  backdrop: '#05060f',
  field: '#0b1026',
  text: '#eaf2ff',
  dim: '#8ea0c6',
  danger: '#ff3860',
};
