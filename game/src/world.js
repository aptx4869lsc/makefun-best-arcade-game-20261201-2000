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
  const state = {
    paddleX: (FIELD.width - PLAYER.width) / 2,
    balls: [],
    bricks: [],
    score: 0,
    lives: LIVES,
    level: 1,
  };

  function buildBricks(level) {
    const rows = LEVEL.rowsFor(level);
    const bricks = [];
    const totalW = BRICK.cols * BRICK.width + (BRICK.cols - 1) * BRICK.gap;
    const x0 = (FIELD.width - totalW) / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < BRICK.cols; c++) {
        bricks.push({
          x: x0 + c * (BRICK.width + BRICK.gap),
          y: BRICK.top + r * (BRICK.height + BRICK.gap),
          color: BRICK.colors[r % BRICK.colors.length],
          alive: true,
        });
      }
    }
    return bricks;
  }

  function resetBall() {
    state.balls = [{
      x: state.paddleX + PLAYER.width / 2,
      y: PLAYER.y - BALL.radius - 2,
      vx: (random() - 0.5) * 2 * BALL.speed * 0.6,
      vy: -BALL.speed,
    }];
  }

  function reset() {
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.bricks = buildBricks(1);
    state.paddleX = (FIELD.width - PLAYER.width) / 2;
    resetBall();
  }

  reset();

  function step(input) {
    let events = 0;

    // Steering: keyboard first, pointer when the mouse is the last thing moved.
    if (input.dir !== 0) {
      state.paddleX += input.dir * PLAYER.speed * STEP;
    } else if (input.pointerX != null) {
      const target = (input.pointerX / window.innerWidth) * FIELD.width - PLAYER.width / 2;
      const delta = target - state.paddleX;
      state.paddleX += Math.max(-PLAYER.speed * STEP, Math.min(PLAYER.speed * STEP, delta));
    }
    state.paddleX = Math.max(0, Math.min(FIELD.width - PLAYER.width, state.paddleX));

    for (const ball of state.balls) {
      ball.x += ball.vx * STEP;
      ball.y += ball.vy * STEP;

      if (ball.x - BALL.radius < 0) { ball.x = BALL.radius; ball.vx = Math.abs(ball.vx); }
      if (ball.x + BALL.radius > FIELD.width) { ball.x = FIELD.width - BALL.radius; ball.vx = -Math.abs(ball.vx); }
      if (ball.y - BALL.radius < 0) { ball.y = BALL.radius; ball.vy = Math.abs(ball.vy); }

      // Paddle bounce: angle depends on where it lands on the paddle.
      if (ball.vy > 0 && ball.y + BALL.radius >= PLAYER.y && ball.y - BALL.radius <= PLAYER.y + PLAYER.height &&
          ball.x >= state.paddleX - BALL.radius && ball.x <= state.paddleX + PLAYER.width + BALL.radius) {
        ball.y = PLAYER.y - BALL.radius;
        const hit = (ball.x - (state.paddleX + PLAYER.width / 2)) / (PLAYER.width / 2);
        const speed = Math.min(BALL.maxSpeed, Math.hypot(ball.vx, ball.vy) * 1.02);
        const angle = hit * (Math.PI / 3);
        ball.vx = speed * Math.sin(angle);
        ball.vy = -Math.abs(speed * Math.cos(angle));
      }

      // Brick collisions, one per step per ball.
      for (const brick of state.bricks) {
        if (!brick.alive) continue;
        if (ball.x + BALL.radius < brick.x || ball.x - BALL.radius > brick.x + BRICK.width ||
            ball.y + BALL.radius < brick.y || ball.y - BALL.radius > brick.y + BRICK.height) continue;
        brick.alive = false;
        state.score += 10 * state.level;
        events |= EVENT_BRICK;
        const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + BRICK.width - (ball.x - BALL.radius));
        const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + BRICK.height - (ball.y - BALL.radius));
        if (overlapX < overlapY) ball.vx = -ball.vx; else ball.vy = -ball.vy;
        break;
      }

      // Lost ball.
      if (ball.y - BALL.radius > FIELD.height) {
        events |= EVENT_LOST;
      }
    }

    state.balls = state.balls.filter((b) => b.y - BALL.radius <= FIELD.height);

    if (events & EVENT_LOST) {
      state.lives -= 1;
      if (state.lives > 0) resetBall();
      else state.balls = [];
    }

    if (state.bricks.every((b) => !b.alive)) {
      state.level += 1;
      state.bricks = buildBricks(state.level);
      resetBall();
      events |= EVENT_LEVEL;
    }

    return events;
  }

  return { ...state, step, reset, resetBall };
}
