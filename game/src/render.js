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
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function layout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    scale = Math.min(w / FIELD.width, h / FIELD.height);
    offsetX = (w - FIELD.width * scale) / 2;
    offsetY = (h - FIELD.height * scale) / 2;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  }

  window.addEventListener('resize', layout);
  layout();

  function clear() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function field() {
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, FIELD.width - 2, FIELD.height - 2);
  }

  function drawBricks(world) {
    for (const brick of world.bricks) {
      if (!brick.alive) continue;
      ctx.fillStyle = PALETTE.rows[brick.row];
      ctx.globalAlpha = 0.35 + 0.65 * (brick.hp / brick.maxHp);
      ctx.fillRect(brick.x, brick.y, BRICK.width, BRICK.height);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#ffffff22';
      ctx.strokeRect(brick.x + 0.5, brick.y + 0.5, BRICK.width - 1, BRICK.height - 1);
    }
  }

  function drawPaddle(world) {
    const p = world.paddle;
    ctx.fillStyle = PALETTE.paddle;
    ctx.shadowColor = PALETTE.paddleGlow;
    ctx.shadowBlur = 18;
    ctx.fillRect(p.x, p.y, PLAYER.width, PLAYER.height);
    ctx.shadowBlur = 0;
  }

  function drawBalls(world) {
    for (const ball of world.balls) {
      if (!ball.stuck) {
        ctx.fillStyle = PALETTE.ball;
        ctx.shadowColor = PALETTE.ballGlow;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
  }

  function drawHud(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${String(world.score).padStart(6, '0')}`, 24, 20);
    ctx.textAlign = 'center';
    ctx.fillText(`WAVE ${world.level}`, FIELD.width / 2, 20);
    ctx.textAlign = 'right';
    ctx.fillText(`LIVES ${'◆'.repeat(Math.max(world.lives, 0))}`, FIELD.width - 24, 20);
  }

  function panel(title, lines) {
    ctx.fillStyle = '#05060fc8';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.panel;
    const w = 620;
    const h = 300;
    const x = (FIELD.width - w) / 2;
    const y = (FIELD.height - h) / 2;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = PALETTE.paddle;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = 'bold 46px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillText(title, FIELD.width / 2, y + 52);
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.dim;
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, y + 130 + i * 34));
  }

  /**
   * Paints one frame.
   * @param {object} world
   * @param {string} screen
   */
  function draw(world, screen) {
    clear();
    field();
    drawBricks(world);
    drawPaddle(world);
    drawBalls(world);
    drawHud(world);
    if (screen === SCREEN_TITLE) {
      panel('NEON BREAKER', ['Arrow keys or mouse steer', 'Space launches', 'Clear the wall, keep the ball']);
    } else if (screen === SCREEN_PAUSED) {
      panel('PAUSED', ['P or Esc resumes']);
    } else if (screen === SCREEN_OVER) {
      panel('GAME OVER', [`final score ${world.score}`, `wave reached ${world.level}`, 'Space restarts']);
    }
  }

  return { draw, get width() { return FIELD.width; } };
}
