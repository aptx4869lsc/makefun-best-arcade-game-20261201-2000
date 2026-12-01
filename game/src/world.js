// The game's rules and state, with no drawing and no browser in it: the paddle, the balls, the
// brick wall, collisions, score, lives and level. step() advances one fixed step and returns what
// happened as bit flags, so the caller can react without the world knowing about screens.
import { BALL, BRICK, FIELD, LEVEL, LIVES, PLAYER, POOL_SIZE, STEP } from './config.js';

export const EVENT_LOST = 1;
export const EVENT_BRICK = 2;
export const EVENT_LEVEL = 4;

export function createWorld(random) {
  const state = {
    screen: 'title',
    seed: 1,
    score: 0,
    lives: LIVES,
    level: 1,
    paddle: { x: FIELD.width / 2, y: FIELD.groundY },
    balls: [],
    bricks: [],
  };

  for (let i = 0; i < POOL_SIZE; i++) {
    state.balls.push({ x: 0, y: 0, vx: 0, vy: 0, alive: false });
  }

  function reset(seed) {
    state.seed = seed;
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.paddle.x = FIELD.width / 2;
    buildBricks();
    launchBall();
  }

  function buildBricks() {
    state.bricks = [];
    const rows = Math.min(LEVEL.startRows + (state.level - 1) * LEVEL.rowsPerLevel, LEVEL.maxRows);
    const totalWidth = BRICK.cols * BRICK.width + (BRICK.cols - 1) * BRICK.gap;
    const startX = (FIELD.width - totalWidth) / 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < BRICK.cols; col++) {
        state.bricks.push({
          x: startX + col * (BRICK.width + BRICK.gap),
          y: BRICK.top + row * (BRICK.height + BRICK.gap),
          width: BRICK.width,
          height: BRICK.height,
          color: BRICK.colors[row % BRICK.colors.length],
          alive: true,
        });
      }
    }
  }

  function launchBall() {
    for (const ball of state.balls) ball.alive = false;
    const ball = state.balls[0];
    ball.x = state.paddle.x;
    ball.y = state.paddle.y - BALL.radius - 2;
    const angle = -Math.PI / 2 + (random() - 0.5) * 0.6;
    ball.vx = Math.cos(angle) * BALL.speed;
    ball.vy = Math.sin(angle) * BALL.speed;
    ball.alive = true;
  }

  function step(dt, direction, pointerX) {
    if (direction !== null && direction !== 0) {
      state.paddle.x += direction * PLAYER.speed * dt;
    }
    if (pointerX !== null) {
      state.paddle.x += (pointerX - state.paddle.x) * 0.35;
    }
    state.paddle.x = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, state.paddle.x));

    for (const ball of state.balls) {
      if (!ball.alive) continue;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      if (ball.x - BALL.radius < 0) {
        ball.x = BALL.radius;
        ball.vx = Math.abs(ball.vx);
      }
      if (ball.x + BALL.radius > FIELD.width) {
        ball.x = FIELD.width - BALL.radius;
        ball.vx = -Math.abs(ball.vx);
      }
      if (ball.y - BALL.radius < 0) {
        ball.y = BALL.radius;
        ball.vy = Math.abs(ball.vy);
      }

      const paddleTop = state.paddle.y;
      if (
        ball.vy > 0 &&
        ball.y + BALL.radius >= paddleTop &&
        ball.y + BALL.radius <= paddleTop + PLAYER.height + 8 &&
        ball.x >= state.paddle.x - PLAYER.width / 2 &&
        ball.x <= state.paddle.x + PLAYER.width / 2
      ) {
        ball.y = paddleTop - BALL.radius;
        const hit = (ball.x - state.paddle.x) / (PLAYER.width / 2);
        const angle = -Math.PI / 2 + hit * (Math.PI / 3);
        const speed = Math.min(BALL.speed * (1 + state.level * 0.05), 900);
        ball.vx = Math.cos(angle) * speed;
        ball.vy = Math.sin(angle) * speed;
      }

      if (ball.y - BALL.radius > FIELD.height) {
        ball.alive = false;
      }

      for (const brick of state.bricks) {
        if (!brick.alive) continue;
        if (
          ball.x + BALL.radius > brick.x &&
          ball.x - BALL.radius < brick.x + brick.width &&
          ball.y + BALL.radius > brick.y &&
          ball.y - BALL.radius < brick.y + brick.height
        ) {
          brick.alive = false;
          state.score += 10 * state.level;
          const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + brick.width - (ball.x - BALL.radius));
          const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + brick.height - (ball.y - BALL.radius));
          if (overlapX < overlapY) ball.vx = -ball.vx;
          else ball.vy = -ball.vy;
          break;
        }
      }
    }

    if (state.bricks.every((brick) => !brick.alive)) {
      state.level += 1;
      buildBricks();
      launchBall();
      return EVENT_LEVEL;
    }

    if (!state.balls.some((ball) => ball.alive)) {
      state.lives -= 1;
      if (state.lives <= 0) {
        state.screen = 'over';
        return EVENT_LOST;
      }
      launchBall();
      return EVENT_LOST;
    }

    return 0;
  }

  return {
    get screen() { return state.screen; },
    set screen(value) { state.screen = value; },
    get seed() { return state.seed; },
    get score() { return state.score; },
    get lives() { return state.lives; },
    get level() { return state.level; },
    get paddle() { return state.paddle; },
    get balls() { return state.balls; },
    get bricks() { return state.bricks; },
    reset,
    step,
  };
}
