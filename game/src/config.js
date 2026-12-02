// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 96,
  height: 22,
  speed: 620,
  /** Paddle's left edge when centred on the field. */
  get centerX() { return FIELD.width / 2; },
};

export const BALL = { radius: 9, speed: 520, maxSpeed: 900 };

export const BRICK = {
  rows: 5,
  cols: 11,
  width: 96,
  height: 30,
  gap: 8,
  top: 96,
  /** Hit points per row; the bottom row is the toughest. */
  toughness: [1, 1, 2, 2, 3],
};

export const LEVEL = {
  /** Bricks per row added each level, capped so the wall stays readable. */
  growth: 1,
  maxRows: 8,
  /** Ball speed added per level. */
  speedBonus: 24,
};

export const LIVES = 3;

export const POOL_SIZE = 4;

export const PALETTE = {
  backdrop: '#05060f',
  field: '#0b1026',
  grid: '#141b3d',
  paddle: '#3df0c8',
  ball: '#ffffff',
  brickRows: ['#ff4d6d', '#ff9f45', '#ffd23f', '#7cfc5f', '#4dd0ff'],
  hud: '#e8ecff',
  hudDim: '#8b93b8',
  panel: '#0d1330',
  panelEdge: '#3df0c8',
};

export const FONT = 'bold 22px ui-monospace, monospace';
