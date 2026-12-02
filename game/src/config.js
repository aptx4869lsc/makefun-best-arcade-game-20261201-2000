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

export const BALL = { radius: 9, speed: 460, maxSpeed: 760 };

export const BRICK = {
  rows: 6,
  cols: 10,
  width: 108,
  height: 30,
  gapX: 12,
  gapY: 10,
  top: 96,
};

export const LIVES = 3;

export const LEVEL = { bricksPerHit: 1, speedGain: 24 };

export const POOL_SIZE = 4;

export const PALETTE = {
  backdrop: '#05060f',
  field: '#0b0e1d',
  paddle: '#39d0ff',
  ball: '#f5f7ff',
  brick: ['#ff3d81', '#ff7a3d', '#ffd23d', '#7dff5a', '#39d0ff', '#9d6bff'],
  hud: '#e8ecff',
  panel: '#0d1226',
};

export const FONT = '16px "Segoe UI", system-ui, sans-serif';
