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
    const sx = window.innerWidth / FIELD.width;
    const sy = window.innerHeight / FIELD.height;
    const s = Math.min(sx, sy);
    return { s, ox: (window.innerWidth - FIELD.width * s) / 2, oy: (window.innerHeight - FIELD.height * s) / 2 };
  }

  function apply() {
    const { s, ox, oy } = scale();
    ctx.setTransform(s, 0, 0, s, ox, oy);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.grid;
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.fillRect(x, 0, 1, FIELD.height);
    }
    for (let y = 0; y <= FIELD.height; y += 40) {
      ctx.fillRect(0, y, FIELD.width, 1);
    }
  }

  function drawHud(world) {
    ctx.font = FONT;
    ctx.textBaseline = 'top';
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`SCORE ${String(world.score).padStart(6, '0')}`, 24, 20);
    ctx.fillStyle = PALETTE.danger;
    ctx.fillText(`LIVES ${world.lives}`, FIELD.width - 150, 20);
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`WAVE ${world.level}`, FIELD.width / 2 - 40, 20);
  }

  function drawPlayer(world) {
    const p = world.player;
    ctx.fillStyle = PLAYER.color;
    ctx.fillRect(p.x - PLAYER.width / 2, p.y - PLAYER.height / 2, PLAYER.width, PLAYER.height);
  }

  function drawBricks(world) {
    for (const brick of world.bricks) {
      if (!brick.alive) continue;
      ctx.fillStyle = BRICK.colors[brick.row % BRICK.colors.length];
      ctx.fillRect(brick.x, brick.y, BRICK.width, BRICK.height);
    }
  }

  function drawBalls(world) {
    ctx.fillStyle = BALL.color;
    for (const ball of world.balls) {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPanel(title, lines) {
    ctx.fillStyle = 'rgba(5,6,15,0.86)';
    ctx.fillRect(FIELD.width / 2 - 260, 220, 520, 280);
    ctx.strokeStyle = PALETTE.dim;
    ctx.strokeRect(FIELD.width / 2 - 260, 220, 520, 280);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 260);
    ctx.font = '18px "Courier New", monospace';
    ctx.fillStyle = PALETTE.dim;
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 320 + i * 28));
    ctx.textAlign = 'left';
    ctx.font = FONT;
  }

  function draw(world) {
    apply();
    drawHud(world);
    if (world.screen === SCREEN_TITLE) {
      drawPanel('NEON BREAKER', ['ARROWS / A D  MOVE', 'SPACE  LAUNCH', 'P  PAUSE']);
      return;
    }
    drawBricks(world);
    drawPlayer(world);
    drawBalls(world);
    if (world.screen === SCREEN_PAUSED) drawPanel('PAUSED', ['P  RESUME']);
    if (world.screen === SCREEN_OVER) drawPanel('GAME OVER', [`SCORE ${world.score}`, 'SPACE  RESTART']);
  }

  return { draw };
}
