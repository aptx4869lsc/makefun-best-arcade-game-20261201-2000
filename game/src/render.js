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
    const ratio = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    scale = ratio;
    canvas.width = Math.round(FIELD.width * ratio);
    canvas.height = Math.round(FIELD.height * ratio);
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(world, screen) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    for (const brick of world.bricks) {
      if (!brick.alive) continue;
      ctx.fillStyle = brick.color;
      ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
    }

    ctx.fillStyle = PLAYER.color;
    ctx.fillRect(world.player.x, world.player.y, PLAYER.width, PLAYER.height);

    for (const ball of world.balls) {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fillStyle = BALL.color;
      ctx.fill();
    }

    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.fillText(`Score ${world.score}`, 24, 24);
    ctx.fillText(`Lives ${world.lives}`, FIELD.width - 160, 24);
    ctx.fillText(`Level ${world.level}`, FIELD.width / 2 - 40, 24);

    if (screen === SCREEN_TITLE) drawPanel('NEON BREAKER', 'Press Space to play');
    if (screen === SCREEN_PAUSED) drawPanel('PAUSED', 'Press P to resume');
    if (screen === SCREEN_OVER) drawPanel('GAME OVER', `Score ${world.score} - Press Space`);
  }

  function drawPanel(title, subtitle) {
    ctx.fillStyle = 'rgba(5, 6, 15, 0.72)';
    ctx.fillRect(0, FIELD.height / 2 - 90, FIELD.width, 180);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, FIELD.height / 2 - 50);
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(subtitle, FIELD.width / 2, FIELD.height / 2 + 10);
    ctx.textAlign = 'left';
  }

  return { draw };
}
