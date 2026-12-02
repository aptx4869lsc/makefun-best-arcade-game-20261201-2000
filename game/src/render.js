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
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }

  window.addEventListener('resize', resize);
  resize();

  function draw(world, screen) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(scale, 0, 0, scale,
      (canvas.width - FIELD.width * scale) / 2,
      (canvas.height - FIELD.height * scale) / 2);

    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    if (screen === SCREEN_TITLE) {
      drawPanel(world, 'NEON BREAKER', 'Arrow keys or the mouse steer the paddle', 'Space to start');
      return;
    }

    drawBricks(world);
    drawPaddle(world);
    drawBall(world);
    drawHud(world);

    if (screen === SCREEN_PAUSED) drawPanel(world, 'PAUSED', 'P or Esc to resume');
    if (screen === SCREEN_OVER) drawPanel(world, 'GAME OVER', `Score ${world.score}`, 'Space to restart');
  }

  function drawBricks(world) {
    for (const brick of world.bricks) {
      if (!brick.alive) continue;
      ctx.fillStyle = PALETTE.brick[brick.row % PALETTE.brick.length];
      ctx.fillRect(brick.x, brick.y, BRICK.width, BRICK.height);
    }
  }

  function drawPaddle(world) {
    ctx.fillStyle = PALETTE.paddle;
    ctx.fillRect(world.paddleX - PLAYER.width / 2, PLAYER.y, PLAYER.width, PLAYER.height);
  }

  function drawBall(world) {
    ctx.fillStyle = PALETTE.ball;
    ctx.beginPath();
    ctx.arc(world.ballX, world.ballY, BALL.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHud(world) {
    ctx.fillStyle = PALETTE.hud;
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.fillText(`Score ${world.score}`, 16, 16);
    ctx.fillText(`Lives ${world.lives}`, 16, 40);
    ctx.fillText(`Level ${world.level}`, FIELD.width - 110, 16);
  }

  function drawPanel(world, title, subtitle, hint) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(FIELD.width / 2 - 260, 240, 520, 200);
    ctx.fillStyle = PALETTE.hud;
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(title, FIELD.width / 2, 280);
    ctx.font = FONT;
    ctx.fillText(subtitle, FIELD.width / 2, 340);
    if (hint) ctx.fillText(hint, FIELD.width / 2, 380);
    ctx.textAlign = 'left';
  }

  return { draw };
}
