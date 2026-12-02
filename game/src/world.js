// The game's rules and state, with no drawing and no browser in it: the paddle, the balls, the
// brick wall, collisions, score, lives and level. step() advances one fixed step and returns what
// happened as bit flags, so the caller can react without the world knowing about screens.
import { BALL, BRICK, FIELD, LEVEL, LIVES, PLAYER, POOL_SIZE, STEP } from './config.js';

export const EVENT_LOST = 1;
export const EVENT_BRICK = 2;
export const EVENT_LEVEL = 4;

/**
 * Creates a fresh game world driven by one seeded random source.
 * @param {() => number} random
 */
export function createWorld(random) {
  return {
    score: 0,
    lives: LIVES,
    level: 1,
    paddle: { x: (FIELD.width - PLAYER.width) / 2 },
    balls: makeBalls(),
    bricks: makeBricks(),
    random,
  };

  function makeBalls() {
    const balls = [];
    for (let i = 0; i < POOL_SIZE; i += 1) {
      balls.push({ x: 0, y: 0, vx: 0, vy: 0, stuck: true });
    }
    return balls;
  }

  function makeBricks() {
    const bricks = [];
    for (let row = 0; row < BRICK.rows; row += 1) {
      for (let col = 0; col < BRICK.cols; col += 1) {
        bricks.push({
          x: BRICK.leftX + col * (BRICK.width + BRICK.gapX),
          y: BRICK.topY + row * (BRICK.height + BRICK.gapY),
          row,
          hp: BRICK.hitPoints[row],
          maxHp: BRICK.hitPoints[row],
          alive: true,
        });
      }
    }
    return bricks;
  }
}

/**
 * Advances the world one fixed step.
 * @param {number} steer -1, 0 or 1 from held keys
 * @param {number|null} pointerX
 * @param {number} viewWidth
 * @returns {number} event flags
 */
worldStep.prototype = null;

function worldStep(world, steer, pointerX, viewWidth) {
  const p = world.paddle;
  if (typeof pointerX === 'number' && pointerX >= 0) {
    const target = pointerX;
    const dx = target - (p.x + PLAYER.width / 2);
    p.x += Math.max(-PLAYER.speed * STEP, Math.min(PLAYER.speed * STEP, dx));
  } else if (steer !== 0) {
    p.x += steer * PLAYER.speed * STEP;
  }
  p.x = Math.max(PLAYER.minX, Math.min(PLAYER.maxX - PLAYER.width, p.x));

  const speed = BALL.speed * (1 + (world.level - 1) * LEVEL.speedScale);
  for (const ball of world.balls) {
    if (ball.stuck) {
      ball.x = p.x + PLAYER.width / 2;
      ball.y = PLAYER.y - BALL.radius - 2;
      continue;
    }
    ball.x += ball.vx * speed * STEP;
    ball.y += ball.vy * speed * STEP;

    if (ball.x < BALL.radius) {
      ball.x = BALL.radius;
      ball.vx = Math.abs(ball.vx);
    } else if (ball.x > FIELD.width - BALL.radius) {
      ball.x = FIELD.width - BALL.radius;
      ball.vx = -Math.abs(ball.vx);
    }
    if (ball.y < BALL.radius) {
      ball.y = BALL.radius;
      ball.vy = Math.abs(ball.vy);
    }

    if (ball.vy > 0 &&
        ball.y + BALL.radius >= PLAYER.y &&
        ball.y + BALL.radius <= PLAYER.y + PLAYER.height + 8 &&
        ball.x >= p.x - BALL.radius &&
        ball.x <= p.x + PLAYER.width + BALL.radius) {
      const hit = (ball.x - (p.x + PLAYER.width / 2)) / (PLAYER.width / 2);
      const angle = BALL.launchAngle + hit * BALL.spread;
      ball.vx = Math.cos(angle);
      ball.vy = Math.sin(angle);
      ball.y = PLAYER.y - BALL.radius - 1;
    }

    if (ball.y > FIELD.height + 40) {
      return EVENT_LOST;
    }

    for (const brick of world.bricks) {
      if (!brick.alive) continue;
      if (ball.x + BALL.radius < brick.x ||
          ball.x - BALL.radius > brick.x + BRICK.width ||
          ball.y + BALL.radius < brick.y ||
          ball.y - BALL.radius > brick.y + BRICK.height) continue;
      brick.hp -= 1;
      if (brick.hp <= 0) {
        brick.alive = false;
        world.score += BRICK.score[brick.row];
      } else {
        world.score += 5;
      }
      const overlapX = Math.min(ball.x + BALL.radius, brick.x + BRICK.width) - Math.max(ball.x - BALL.radius, brick.x);
      const overlapY = Math.min(ball.y + BALL.radius, brick.y + BRICK.height) - Math.max(ball.y - BALL.radius, brick.y);
      if (overlapX < overlapY) {
        ball.vx = -ball.vx;
      } else {
        ball.vy = -ball.vy;
      }
      return EVENT_BRICK;
    }
  }

  const alive = world.bricks.filter((b) => b.alive);
  if (alive.length === 0) {
    world.level += 1;
    world.bricks = createWorld(world.random).bricks;
    return EVENT_LEVEL;
  }
  return 0;
}

export function step(world, steer, pointerX, viewWidth) {
  return worldStep(world, steer, pointerX, viewWidth);
}

export function loseLife(world) {
  world.lives -= 1;
}
