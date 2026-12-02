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
  speed: 460,
  maxSpeed: 760,
};

export const BRICK = {
  rows: 6,
  cols: 10,
  width: 112,
  height: 30,
  gap: 8,
  top: 96,
  left: 64,
};

export const LEVEL = {
  startRows: 4,
  maxRows: 6,
  speedStep: 18,
};

export const LIVES = 3;

export const POOL_SIZE = 8;

export const FONT = '16px "Segoe UI", system-ui, sans-serif';

export const PALETTE = {
  backdrop: '#05060f',
  field: '#0b0e1c',
  paddle: '#39d0ff',
  ball: '#f2f6ff',
  brick: ['#ff3d68', '#ff8a3d', '#ffd23d', '#3dff9e', '#3d9eff', '#b13dff'],
  text: '#e8ecff',
  dim: '#7c86b8',
};
