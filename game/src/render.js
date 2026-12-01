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

  function draw(world) {
    ctx.fillStyle = PALETTE.background;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    drawBricks(world);
    drawBalls(world);
    drawPaddle(world);
    drawHud(world);

    if (world.screen === SCREEN_TITLE) drawTitle(world);
    if (world.screen === SCREEN_PAUSED) drawPanel(world, 'PAUSED', 'press P to resume');
    if (world.screen === SCREEN_OVER) drawGameOver(world);
  }

  function drawBricks(world) {
    for (const brick of world.bricks) {
      if (!brick.alive) continue;
      ctx.fillStyle = brick.color;
      ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
    }
  }

  function drawBalls(world) {
    for (const ball of world.balls) {
      ctx.fillStyle = BALL.color;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPaddle(world) {
    ctx.fillStyle = PLAYER.color;
    ctx.fillRect(world.paddle.x - PLAYER.width / 2, PLAYER.y, PLAYER.width, PLAYER.height);
  }

  function drawHud(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${world.score}`, 24, 44);
    ctx.fillText(`LIVES ${world.lives}`, FIELD.width - 160, 44);
    ctx.fillText(`WAVE ${world.level}`, FIELD.width / 2 - 40, 44);
  }

  function drawTitle(world) {
    ctx.fillStyle = 'rgba(5, 6, 15, 0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 72px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NEON BREAKER', FIELD.width / 2, 300);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText('press SPACE to start', FIELD.width / 2, 380);
    ctx.fillText('arrows or mouse to steer', FIELD.width / 2, 420);
  }

  function drawPanel(world, title, subtitle) {
    ctx.fillStyle = 'rgba(5, 6, 15, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 56px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 340);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(subtitle, FIELD.width / 2, 400);
  }

  function drawGameOver(world) {
    drawPanel(world, 'GAME OVER', `final score ${world.score}`);
  }

  return { draw };
}
