// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Flat
// rectangles and circles, canvas text for the HUD and the panels.
import { BALL, BRICK, FIELD, FONT, LIVES, PALETTE, PLAYER } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;

  function fit() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    scale = Math.min(w / FIELD.width, h / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale);
    canvas.height = Math.round(FIELD.height * scale);
  }

  window.addEventListener('resize', fit);
  fit();

  function text(str, x, y, color, size) {
    ctx.fillStyle = color;
    ctx.font = (size || FONT);
    ctx.textAlign = 'center';
    ctx.fillText(str, x, y);
  }

  function drawHud(world) {
    text(String(world.score).padStart(6, '0'), FIELD.width / 2, 40, PALETTE.text);
    text('LIVES ' + world.lives, 24, 40, PALETTE.danger, 'bold 18px monospace');
    text('WAVE ' + world.level, FIELD.width - 24, 40, PALETTE.dim, 'bold 18px monospace');
  }

  function drawPaddle(world) {
    const p = world.paddle;
    ctx.fillStyle = PLAYER.color;
    ctx.fillRect(p.x, p.y, p.width, p.height);
  }

  function drawBricks(world) {
    for (const brick of world.bricks) {
      if (brick.dead) continue;
      ctx.fillStyle = brick.color;
      ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
    }
  }

  function drawBalls(world) {
    for (const ball of world.balls) {
      ctx.beginPath();
      ctx.fillStyle = BALL.color;
      ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(5,6,15,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(title, FIELD.width / 2, 250, PALETTE.text, 'bold 64px "Segoe UI", Arial, sans-serif');
    for (let i = 0; i < lines.length; i++) {
      text(lines[i], FIELD.width / 2, 330 + i * 40, PALETTE.dim, 'bold 24px "Segoe UI", Arial, sans-serif');
    }
  }

  function draw(world) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);

    if (world.screen === SCREEN_TITLE) {
      drawPanel('NEON BREAKER', ['Move: arrows or A/D', 'Serve: Space', 'Pause: P']);
      return;
    }
    if (world.screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', ['Press P to resume']);
      return;
    }

    drawBricks(world);
    drawPaddle(world);
    drawBalls(world);
    drawHud(world);

    if (world.screen === SCREEN_OVER) {
      drawPanel('GAME OVER', ['Final score ' + world.score, 'Wave reached ' + world.level, 'Press Space to retry']);
    }
  }

  return { draw };
}
