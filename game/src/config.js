// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 96,
  height: 22,
  speed: 620,
  maxBalls: 3,
};

export const BALL = { radius: 9, speed: 520, maxSpeed: 900 };

export const BRICK = {
  rows: 6,
  cols: 11,
  width: 96,
  height: 30,
  gap: 8,
  top: 96,
  side: 56,
};

export const LIVES = 3;
export const LEVEL = { startSpeed: 520, speedStep: 26, maxLevel: 99 };

export const POOL_SIZE = 64;

export const PALETTE = {
  bg: '#05060f',
  field: '#0a0e1f',
  wall: '#1b2450',
  paddle: '#3df0ff',
  ball: '#ffffff',
  brick: ['#ff2e88', '#ff7a2e', '#ffe23d', '#3dff8a', '#3df0ff', '#b46bff'],
  text: '#e8f0ff',
  danger: '#ff2e88',
};

export const FONT = 'bold 28px "Courier New", monospace';
