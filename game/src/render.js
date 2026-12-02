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
 * @returns {{draw: (world: object, screen: string) => void}}
 */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(FIELD.width * dpr);
    canvas.height = Math.round(FIELD.height * dpr);
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    scale = dpr;
  }

  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function text(str, x, y, color, size, align) {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px ui-monospace, monospace`;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(str, x, y);
  }

  function drawHud(world) {
    text(`SCORE ${String(world.state.score).padStart(6, '0')}`, 24, 20, PALETTE.hud, 22);
    text(`WAVE ${world.state.level}`, FIELD.width / 2, 20, PALETTE.hud, 22, 'center');
    text(`LIVES ${world.state.lives}`, FIELD.width - 24, 20, PALETTE.hud, 22, 'right');
  }

  function drawPaddle(world) {
    const p = world.state.paddle;
    rect(p.x, p.y, PLAYER.width, PLAYER.height, PALETTE.paddle);
    rect(p.x, p.y + PLAYER.height - 4, PLAYER.width, 4, '#0b1026');
  }

  function drawBricks(world) {
    for (const brick of world.state.bricks) {
      if (!brick.alive) continue;
      const color = PALETTE.brickRows[Math.min(brick.hp - 1, PALETTE.brickRows.length - 1)];
      rect(brick.x, brick.y, brick.w, brick.h, color);
      rect(brick.x, brick.y, brick.w, 4, '#0b1026');
    }
  }

  function drawBalls(world) {
    ctx.fillStyle = PALETTE.ball;
    for (const ball of world.state.balls) {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPanel(title, lines) {
    rect(0, 0, FIELD.width, FIELD.height, PALETTE.panel);
    rect(FIELD.width / 2 - 260, 200, 520, 260, '#0a0f28');
    rect(FIELD.width / 2 - 260, 200, 520, 4, PALETTE.panelEdge);
    text(title, FIELD.width / 2, 240, PALETTE.hud, 34, 'center');
    lines.forEach((line, i) => {
      text(line, FIELD.width / 2, 300 + i * 34, PALETTE.hudDim, 20, 'center');
    });
  }

  function draw(world, screen) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    rect(0, 0, FIELD.width, FIELD.height, PALETTE.field);

    // Faint grid so the playfield reads as a field, not a void.
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, FIELD.height); ctx.stroke();
    }
    for (let y = 0; y <= FIELD.height; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
    }

    if (screen === SCREEN_TITLE) {
      drawPanel('NEON BREAKER', [
        'Arrow keys or the mouse steer the paddle',
        'Space or Enter to start',
        'Clear every brick to advance a wave',
      ]);
      return;
    }

    drawHud(world);
    drawBricks(world);
    drawPaddle(world);
    drawBalls(world);

    if (screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', ['P or Esc pauses and resumes']);
    }
    if (screen === SCREEN_OVER) {
      drawPanel('GAME OVER', [
        `Final score ${world.state.score}`,
        `Wave reached ${world.state.level}`,
        'Space or Enter to play again',
      ]);
    }
  }

  resize();
  window.addEventListener('resize', resize);

  return { draw };
}
