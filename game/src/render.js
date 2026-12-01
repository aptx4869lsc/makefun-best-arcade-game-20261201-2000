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

  function scale() {
    const scaleX = canvas.width / FIELD.width;
    const scaleY = canvas.height / FIELD.height;
    const scale = Math.min(scaleX, scaleY);
    const offsetX = (canvas.width - FIELD.width * scale) / 2;
    const offsetY = (canvas.height - FIELD.height * scale) / 2;
    return { scale, offsetX, offsetY };
  }

  function clear() {
    const { scale, offsetX, offsetY } = scale();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawHud(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${world.score}`, 24, 24);
    ctx.textAlign = 'right';
    ctx.fillText(`LEVEL ${world.level}`, FIELD.width - 24, 24);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.danger;
    ctx.fillText(`LIVES ${world.lives}`, 24, FIELD.height - 40);
  }

  function drawPaddle(world) {
    const { x, y } = world.paddle;
    ctx.fillStyle = PLAYER.color;
    ctx.fillRect(x - PLAYER.width / 2, y, PLAYER.width, PLAYER.height);
  }

  function drawBricks(world) {
    for (const brick of world.bricks) {
      if (!brick.alive) continue;
      ctx.fillStyle = brick.color;
      ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
    }
  }

  function drawBalls(world) {
    ctx.fillStyle = BALL.color;
    for (const ball of world.balls) {
      if (!ball.alive) continue;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(5, 6, 15, 0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 64px monospace';
    ctx.fillText(title, FIELD.width / 2, 220);
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.dim;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], FIELD.width / 2, 340 + i * 44);
    }
  }

  function draw(world) {
    clear();
    if (world.screen === SCREEN_TITLE) {
      drawPanel('NEON BREAKER', ['MOVE WITH ARROWS OR MOUSE', 'PRESS SPACE TO START']);
      return;
    }
    drawHud(world);
    drawBricks(world);
    drawPaddle(world);
    drawBalls(world);
    if (world.screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', ['PRESS P TO RESUME']);
    } else if (world.screen === SCREEN_OVER) {
      drawPanel('GAME OVER', [`FINAL SCORE ${world.score}`, 'PRESS SPACE TO RESTART']);
    }
  }

  return { draw };
}
