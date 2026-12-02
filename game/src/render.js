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

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }

  window.addEventListener('resize', resize);
  resize();

  function draw(world, screen) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);

    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, FIELD.height); ctx.stroke();
    }
    for (let y = 0; y <= FIELD.height; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
    }

    for (const brick of world.bricks) {
      if (!brick.alive) continue;
      ctx.fillStyle = brick.color;
      ctx.fillRect(brick.x, brick.y, BRICK.width, BRICK.height);
    }

    ctx.fillStyle = PALETTE.paddle;
    ctx.fillRect(world.paddleX, PLAYER.y, PLAYER.width, PLAYER.height);

    for (const ball of world.balls) {
      ctx.beginPath();
      ctx.fillStyle = PALETTE.ball;
      ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.fillText(`SCORE ${world.score}`, 24, 24);
    ctx.fillText(`LIVES ${world.lives}`, FIELD.width - 150, 24);
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`LEVEL ${world.level}`, FIELD.width / 2 - 50, 24);

    if (screen === SCREEN_TITLE) panel(ctx, 'NEON BREAKER', 'Space or Enter to start', 'Arrow keys or mouse to steer');
    else if (screen === SCREEN_PAUSED) panel(ctx, 'PAUSED', 'P or Esc to resume', '');
    else if (screen === SCREEN_OVER) panel(ctx, 'GAME OVER', `Score ${world.score}`, 'Space or Enter to retry');
  }

  function panel(ctx, title, line1, line2) {
    ctx.fillStyle = 'rgba(5,6,15,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px ui-monospace, monospace';
    ctx.fillText(title, FIELD.width / 2, 260);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = FONT;
    ctx.fillText(line1, FIELD.width / 2, 380);
    if (line2) ctx.fillText(line2, FIELD.width / 2, 420);
    ctx.textAlign = 'left';
  }

  return { draw, resize };
}
