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
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }

  window.addEventListener('resize', resize);
  resize();

  function clear() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function panel() {
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    return { ox, oy };
  }

  function draw() {
    clear();
    const { ox, oy } = panel();
    window.__neonRect = { left: ox / scale, top: oy / scale, width: canvas.width / scale, height: canvas.height / scale };

    ctx.fillStyle = PALETTE.paddle;
    ctx.fillRect(world.player.x, world.player.y, world.player.width, world.player.height);

    ctx.fillStyle = PALETTE.ball;
    for (const b of world.balls) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    world.bricks.forEach((brick, index) => {
      if (!brick.alive) return;
      ctx.fillStyle = PALETTE.brick[index % PALETTE.brick.length];
      ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
    });

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.fillText(`Score ${world.score}   Lives ${world.lives}   Level ${world.level}`, 16, 28);
  }

  return { draw };
}
