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
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackdrop();
    drawBricks(world);
    drawBalls(world);
    drawPaddle(world);
    drawHud(world);
    if (world.screen === SCREEN_TITLE) drawTitle();
    if (world.screen === SCREEN_PAUSED) drawPaused();
    if (world.screen === SCREEN_OVER) drawOver(world);
  }

  function drawBackdrop() {
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= FIELD.width; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, FIELD.height); ctx.stroke();
    }
    for (let y = 0; y <= FIELD.height; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
    }
  }

  function drawBricks(world) {
    for (const brick of world.bricks) {
      if (brick.hits <= 0) continue;
      ctx.globalAlpha = 0.35 + 0.65 * (brick.hits / brick.maxHits);
      ctx.fillStyle = brick.color;
      ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
      ctx.globalAlpha = 1;
    }
  }

  function drawBalls(world) {
    for (const ball of world.balls) {
      if (!ball.active) continue;
      ctx.fillStyle = BALL.color;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPaddle(world) {
    const p = world.paddle;
    ctx.fillStyle = PLAYER.color;
    ctx.fillRect(p.x - PLAYER.width / 2, p.y, PLAYER.width, PLAYER.height);
  }

  function drawHud(world) {
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.text;
    ctx.textBaseline = 'top';
    ctx.fillText(`SCORE ${String(world.score).padStart(6, '0')}`, 24, 22);
    ctx.fillText(`WAVE ${world.level}`, FIELD.width / 2 - 40, 22);
    ctx.textAlign = 'right';
    ctx.fillText(`LIVES ${'\u25cf'.repeat(Math.max(0, world.lives))}`, FIELD.width - 24, 22);
    ctx.textAlign = 'left';
  }

  function drawTitle() {
    ctx.fillStyle = 'rgba(3,5,14,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 74px ui-monospace, Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NEON BREAKER', FIELD.width / 2, 250);
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('ARROWS / MOUSE TO MOVE   \u00b7   SPACE TO START', FIELD.width / 2, 340);
    ctx.fillStyle = '#ffd166';
    ctx.fillText('BREAK EVERY BRICK', FIELD.width / 2, 380);
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(3,5,14,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 56px ui-monospace, Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2 - 30);
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('PRESS P TO RESUME', FIELD.width / 2, FIELD.height / 2 + 30);
    ctx.textAlign = 'left';
  }

  function drawOver(world) {
    ctx.fillStyle = 'rgba(3,5,14,0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 64px ui-monospace, Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', FIELD.width / 2, 240);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`FINAL SCORE ${String(world.score).padStart(6, '0')}`, FIELD.width / 2, 330);
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`WAVE ${world.level}   \u00b7   SPACE TO RESTART`, FIELD.width / 2, 370);
    ctx.textAlign = 'left';
  }

  return { draw };
}
