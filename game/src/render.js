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
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawHud(world) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.fillText(`SCORE ${world.score}`, 24, 22);
    ctx.fillText(`WAVE ${world.level}`, FIELD.width / 2 - 40, 22);
    ctx.textAlign = 'right';
    ctx.fillText(`LIVES ${'◆'.repeat(world.lives)}`, FIELD.width - 24, 22);
    ctx.textAlign = 'left';
  }

  function drawPaddle(world) {
    const x = world.paddle.x - PLAYER.width / 2;
    const y = FIELD.groundY - PLAYER.height;
    ctx.fillStyle = PLAYER.color;
    ctx.fillRect(x, y, PLAYER.width, PLAYER.height);
  }

  function drawBricks(world) {
    for (const brick of world.bricks) {
      if (brick.alive) {
        ctx.fillStyle = brick.color;
        ctx.fillRect(brick.x, brick.y, BRICK.width, BRICK.height);
      }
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
    ctx.fillStyle = 'rgba(5, 6, 15, 0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px "Courier New", monospace';
    ctx.fillText(title, FIELD.width / 2, 220);
    ctx.font = FONT;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], FIELD.width / 2, 330 + i * 36);
    }
    ctx.textAlign = 'left';
  }

  function draw(world) {
    clear();
    drawHud(world);
    drawBricks(world);
    drawBalls(world);
    drawPaddle(world);
    if (world.screen === SCREEN_TITLE) {
      drawPanel('NEON BREAKER', ['ARROWS / A D to steer', 'SPACE to launch', 'P to pause']);
    } else if (world.screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', ['P to resume']);
    } else if (world.screen === SCREEN_OVER) {
      drawPanel('GAME OVER', [`FINAL SCORE ${world.score}`, 'SPACE to play again']);
    }
  }

  return { draw };
}
