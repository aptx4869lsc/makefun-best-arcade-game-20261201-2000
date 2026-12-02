// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Flat
// rectangles and circles, canvas text for the HUD and the panels.
import { BALL, BRICK, FIELD, FONT, LIVES, PALETTE, PLAYER } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/**
 * Creates a renderer bound to one canvas.
 * @param {HTMLCanvasElement} canvas
 */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = { x: 1, y: 1 };

  function fit() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const s = Math.min(w / FIELD.width, h / FIELD.height);
    scale.x = scale.y = s;
    canvas.width = FIELD.width;
    canvas.height = FIELD.height;
    canvas.style.width = `${Math.round(FIELD.width * s)}px`;
    canvas.style.height = `${Math.round(FIELD.height * s)}px`;
  }

  window.addEventListener('resize', fit);
  fit();

  function rect(x, y, w, h, colour) {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  }

  function circle(x, y, r, colour) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function text(value, x, y, size, colour, align) {
    ctx.fillStyle = colour;
    ctx.font = `${size} ${FONT.family}`;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(value, x, y);
  }

  /** Draws the playfield frame, grid and the world's bricks, paddle and balls. */
  function drawWorld(world) {
    rect(0, 0, FIELD.width, FIELD.height, PALETTE.field);
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= FIELD.width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, FIELD.height);
      ctx.stroke();
    }
    for (let y = 0; y <= FIELD.height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    for (const brick of world.bricks) {
      const colour = brick.tough ? PALETTE.brickTough : PALETTE.brick[brick.colour];
      rect(brick.x, brick.y, brick.width, brick.height, brick.cracked ? PALETTE.brickCrack : colour);
    }
    rect(world.paddle.x - PLAYER.width / 2, world.paddle.y, PLAYER.width, PLAYER.height, PALETTE.paddle);
    for (const ball of world.balls) circle(ball.x, ball.y, BALL.radius, PALETTE.ball);
  }

  /** Draws the HUD: score top left, wave top centre, lives bottom left. */
  function drawHud(world) {
    text(`SCORE ${String(world.score).padStart(6, '0')}`, 24, 18, FONT.hud, PALETTE.hud);
    text(`WAVE ${world.level}`, FIELD.width / 2, 18, FONT.hud, PALETTE.hud, 'center');
    text(`LIVES `, 24, FIELD.height - 40, FONT.hud, PALETTE.hudDim);
    for (let i = 0; i < world.lives; i += 1) {
      circle(96 + i * 26, FIELD.height - 26, 8, PALETTE.paddle);
    }
  }

  /** Draws one of the four full-screen panels. */
  function drawPanel(world) {
    rect(0, 0, FIELD.width, FIELD.height, 'rgba(5, 6, 15, 0.72)');
    if (world.screen === SCREEN_TITLE) {
      text('NEON BREAKER', FIELD.width / 2, 210, FONT.title, PALETTE.paddle, 'center');
      text('arrows or mouse to steer · space to launch', FIELD.width / 2, 330, FONT.panel, PALETTE.hud, 'center');
      text('press space', FIELD.width / 2, 400, FONT.panel, PALETTE.warn, 'center');
    } else if (world.screen === SCREEN_PAUSED) {
      text('PAUSED', FIELD.width / 2, 300, FONT.title, PALETTE.hud, 'center');
      text('press p to resume', FIELD.width / 2, 420, FONT.panel, PALETTE.hudDim, 'center');
    } else if (world.screen === SCREEN_OVER) {
      text('GAME OVER', FIELD.width / 2, 220, FONT.title, PALETTE.warn, 'center');
      text(`final score ${world.score}`, FIELD.width / 2, 340, FONT.panel, PALETTE.hud, 'center');
      text(`wave ${world.level} · press space`, FIELD.width / 2, 400, FONT.panel, PALETTE.hudDim, 'center');
    }
  }

  return {
    /** Paints the world, HUD and panel for the world's current screen. */
    draw(world) {
      ctx.setTransform(scale.x, 0, 0, scale.y, 0, 0);
      ctx.clearRect(0, 0, FIELD.width, FIELD.height);
      rect(0, 0, FIELD.width, FIELD.height, PALETTE.backdrop);
      drawWorld(world);
      drawHud(world);
      if (world.screen !== SCREEN_PLAY) drawPanel(world);
    },
  };
}
