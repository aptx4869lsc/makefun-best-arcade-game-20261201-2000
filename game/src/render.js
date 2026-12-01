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

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    scale = Math.min(w / FIELD.width, h / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale);
    canvas.height = Math.round(FIELD.height * scale);
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(world) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    if (world.screen === SCREEN_TITLE) return drawTitle(world);
    drawBricks(world);
    drawBalls(world);
    drawPaddle(world);
    drawHud(world);
    if (world.screen === SCREEN_PAUSED) drawPanel('PAUSED', 'press P to resume');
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
      if (!ball.alive) continue;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fillStyle = BALL.color;
      ctx.fill();
    }
  }

  function drawPaddle(world) {
    const p = world.paddle;
    ctx.fillStyle = PLAYER.glow;
    ctx.fillRect(p.x - 4, p.y - 4, p.width + 8, p.height + 8);
    ctx.fillStyle = PLAYER.color;
    ctx.fillRect(p.x, p.y, p.width, p.height);
  }

  function drawHud(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.fillText(`SCORE ${world.score}`, 24, 22);
    ctx.fillText(`WAVE ${world.level}`, FIELD.width / 2 - 40, 22);
    ctx.fillText(`LIVES ${'\u2665'.repeat(world.lives)}`, FIELD.width - 150, 22);
  }

  function drawTitle(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NEON BREAKER', FIELD.width / 2, 260);
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('arrows or mouse to move \u00b7 space to start', FIELD.width / 2, 340);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('press SPACE', FIELD.width / 2, 420);
    ctx.textAlign = 'left';
  }

  function drawPanel(title, subtitle) {
    ctx.fillStyle = 'rgba(5, 6, 15, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 56px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 300);
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(subtitle, FIELD.width / 2, 360);
    ctx.textAlign = 'left';
  }

  function drawGameOver(world) {
    drawPanel('GAME OVER', `final score ${world.score} \u00b7 wave ${world.level}`);
  }

  return { draw };
}
