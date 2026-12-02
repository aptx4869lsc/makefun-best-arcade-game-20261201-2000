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
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }

  window.addEventListener('resize', resize);
  resize();

  return {
    draw(world, screen) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = PALETTE.background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);

      for (const brick of world.bricks) {
        if (!brick.alive) continue;
        ctx.fillStyle = brick.color;
        ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
      }

      ctx.fillStyle = PLAYER.color;
      ctx.fillRect(world.player.x, world.player.y, PLAYER.width, PLAYER.height);

      for (const ball of world.balls) {
        ctx.beginPath();
        ctx.fillStyle = BALL.color;
        ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = FONT;
      ctx.fillStyle = PALETTE.text;
      ctx.textBaseline = 'top';
      ctx.fillText(`SCORE ${world.score}`, 24, 24);
      ctx.fillText(`LIVES ${world.lives}/${LIVES}`, 24, 48);
      ctx.fillText(`LEVEL ${world.level}`, FIELD.width - 120, 24);

      if (screen !== SCREEN_PLAY) {
        ctx.fillStyle = PALETTE.panel;
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.accent;
        ctx.font = '48px "Courier New", monospace';
        const title = screen === SCREEN_TITLE ? 'NEON BREAKER' : screen === SCREEN_PAUSED ? 'PAUSED' : 'GAME OVER';
        ctx.fillText(title, FIELD.width / 2, FIELD.height / 2 - 60);
        ctx.font = FONT;
        ctx.fillStyle = PALETTE.text;
        ctx.fillText('Space / Enter to start', FIELD.width / 2, FIELD.height / 2 + 20);
        ctx.textAlign = 'left';
      }
    },
  };
}
