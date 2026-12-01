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

  function clear() {
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function drawHud(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${world.score}`, 24, 44);
    ctx.textAlign = 'center';
    ctx.fillText(`WAVE ${world.level}`, 640, 44);
    ctx.textAlign = 'right';
    ctx.fillText(`LIVES ${'◆'.repeat(Math.max(0, world.lives))}`, 1256, 44);
  }

  function drawBricks(world) {
    for (const brick of world.bricks) {
      if (!brick.alive) continue;
      ctx.fillStyle = PALETTE.brick[brick.row % PALETTE.brick.length];
      ctx.fillRect(brick.x, brick.y, brick.w, brick.h);
    }
  }

  function drawPaddle(world) {
    ctx.fillStyle = PALETTE.paddle;
    ctx.fillRect(world.paddleX - PLAYER.width / 2, FIELD.groundY, PLAYER.width, PLAYER.height);
  }

  function drawBalls(world) {
    ctx.fillStyle = PALETTE.ball;
    for (const ball of world.balls) {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(5,6,15,0.82)';
    ctx.fillRect(240, 200, 800, 320);
    ctx.strokeStyle = PALETTE.paddle;
    ctx.lineWidth = 3;
    ctx.strokeRect(240, 200, 800, 320);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.fillText(title, 640, 280);
    ctx.font = '20px "Courier New", monospace';
    for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], 640, 340 + i * 34);
  }

  function draw(world) {
    clear();
    drawHud(world);
    if (world.screen === SCREEN_TITLE) {
      drawPanel('NEON BREAKER', ['← → or mouse to steer', 'Space to launch', 'Clear the wall, keep the ball']);
      return;
    }
    drawBricks(world);
    drawPaddle(world);
    drawBalls(world);
    if (world.screen === SCREEN_PAUSED) drawPanel('PAUSED', ['Space to resume']);
    if (world.screen === SCREEN_OVER) drawPanel('GAME OVER', [`FINAL SCORE ${world.score}`, `WAVE REACHED ${world.level}`, 'Space to restart']);
  }

  return { draw };
}
