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
    ctx.fillStyle = PALETTE.background;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= FIELD.width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, FIELD.height);
      ctx.stroke();
    }
    for (let y = 0; y <= FIELD.height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(FIELD.width, y + 0.5);
      ctx.stroke();
    }
  }

  function drawHud(world) {
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`SCORE ${String(world.score).padStart(6, '0')}`, 24, 24);
    ctx.textAlign = 'right';
    ctx.fillText(`WAVE ${String(world.level).padStart(2, '0')}`, FIELD.width - 24, 24);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`LIVES `, 24, FIELD.height - 34);
    ctx.fillStyle = PALETTE.paddle;
    for (let i = 0; i < world.lives; i += 1) {
      ctx.fillRect(92 + i * 26, FIELD.height - 34, 18, 18);
    }
  }

  function drawBricks(world) {
    for (const brick of world.bricks) {
      if (brick.dead) continue;
      ctx.fillStyle = brick.color;
      ctx.fillRect(brick.x, brick.y, BRICK.width, BRICK.height);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(brick.x, brick.y, BRICK.width, 4);
    }
  }

  function drawPaddle(world) {
    const p = world.paddle;
    ctx.fillStyle = PALETTE.paddle;
    ctx.fillRect(p.x, p.y, PLAYER.width, PLAYER.height);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(p.x, p.y, PLAYER.width, 4);
  }

  function drawBalls(world) {
    for (const ball of world.balls) {
      ctx.beginPath();
      ctx.fillStyle = PALETTE.ball;
      ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(5,6,15,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 64px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(title, FIELD.width / 2, FIELD.height / 2 - 90);
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.dim;
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], FIELD.width / 2, FIELD.height / 2 + i * 36);
    }
  }

  return {
    draw(world) {
      clear();
      if (world.screen === SCREEN_TITLE) {
        drawPanel('NEON BREAKER', [
          'Move with  A / D  or the arrows',
          'or move the mouse',
          'Space or Enter to start',
          'P pauses',
        ]);
        return;
      }
      drawHud(world);
      drawBricks(world);
      drawPaddle(world);
      drawBalls(world);
      if (world.screen === SCREEN_PAUSED) {
        drawPanel('PAUSED', ['P or Space resumes']);
      } else if (world.screen === SCREEN_OVER) {
        drawPanel('GAME OVER', [
          `Final score  ${world.score}`,
          `Wave reached  ${world.level}`,
          'Space or Enter to play again',
        ]);
      }
    },
  };
}
