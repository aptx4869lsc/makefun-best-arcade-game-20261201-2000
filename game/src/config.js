// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  width: 96,
  height: 22,
  speed: 620,
  /** The paddle's centre is clamped this far inside the side walls. */
  margin: 8,
};

export const BALL = {
  radius: 9,
  speed: 520,
  /** A ball speeds up this much each time it leaves the paddle. */
  speedUp: 1.035,
  maxSpeed: 900,
};

export const BRICK = {
  /** Brick grid margins, in playfield pixels. */
  top: 96,
  side: 48,
  width: 64,
  height: 26,
  gap: 6,
  /** Columns and rows of the wall at wave 1; both grow with the wave. */
  cols: 12,
  rows: 5,
  /** Bricks worth two hits glow and crack on the first hit. */
  toughChance: 0.22,
};

export const LEVEL = {
  /** Waves cleared before the game is won; the run then restarts faster. */
  waves: 8,
  /** Bricks added to the wall's rows as the wave climbs. */
  rowsGrow: 0.5,
  colsGrow: 0.5,
};

export const LIVES = 3;

export const POOL_SIZE = 3;

export const PALETTE = {
  backdrop: '#05060f',
  field: '#0a0f22',
  grid: '#131a33',
  paddle: '#3df2ff',
  ball: '#fff6c8',
  brick: ['#ff3d7f', '#ffb02e', '#7dff5c', '#5cb8ff', '#b96bff'],
  brickTough: '#8b93b8',
  brickCrack: '#3a3f5c',
  hud: '#e8ecff',
  hudDim: '#7f88b8',
  warn: '#ff3d7f',
};

export const FONT = {
  family: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif',
  hud: 'bold 26px',
  title: 'bold 84px',
  panel: 'bold 34px',
};
