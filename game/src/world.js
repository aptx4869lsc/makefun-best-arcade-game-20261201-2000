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
    random,
    paddleX: FIELD.width / 2,
    ballX: FIELD.width / 2,
    ballY: PLAYER.y - BALL.radius - 2,
    ballDX: 0,
    ballDY: -BALL.speed,
    bricks: [],
    score: 0,
    lives: LIVES,
    level: 1,
  };

  buildBricks(state);
  return {
    get paddleX() { return state.paddleX; },
    get ballX() { return state.ballX; },
    get ballY() { return state.ballY; },
    get score() { return state.score; },
    get lives() { return state.lives; },
    get level() { return state.level; },
    get bricks() { return state.bricks; },
    reset() {
      state.paddleX = FIELD.width / 2;
      state.ballX = FIELD.width / 2;
      state.ballY = PLAYER.y - BALL.radius - 2;
      state.ballDX = 0;
      state.ballDY = -BALL.speed;
      state.score = 0;
      state.lives = LIVES;
      state.level = 1;
      buildBricks(state);
    },
    step(input) {
      movePaddle(state, input);
      moveBall(state);
      collide(state);
      return 0;
    },
  };
}

function buildBricks(state) {
  state.bricks = [];
  const totalWidth = BRICK.cols * BRICK.width + (BRICK.cols - 1) * BRICK.gapX;
  const left = (FIELD.width - totalWidth) / 2;
  for (let row = 0; row < BRICK.rows; row += 1) {
    for (let col = 0; col < BRICK.cols; col += 1) {
      state.bricks.push({
        x: left + col * (BRICK.width + BRICK.gapX),
        y: BRICK.top + row * (BRICK.height + BRICK.gapY),
        row,
        alive: true,
      });
    }
  }
}

function movePaddle(state, input) {
  if (input.dir) {
    state.paddleX += input.dir * PLAYER.speed * STEP;
  } else if (typeof input.pointerX === 'number') {
    state.paddleX = input.pointerX;
  }
  const half = PLAYER.width / 2;
  state.paddleX = Math.max(half, Math.min(FIELD.width - half, state.paddleX));
}

function moveBall(state) {
  state.ballX += state.ballDX * STEP;
  state.ballY += state.ballDY * STEP;

  if (state.ballX < BALL.radius) {
    state.ballX = BALL.radius;
    state.ballDX = Math.abs(state.ballDX);
  } else if (state.ballX > FIELD.width - BALL.radius) {
    state.ballX = FIELD.width - BALL.radius;
    state.ballDX = -Math.abs(state.ballDX);
  }

  if (state.ballY < BALL.radius) {
    state.ballY = BALL.radius;
    state.ballDY = Math.abs(state.ballDY);
  }
}

function collide(state) {
  const { paddleX } = state;
  const top = PLAYER.y;

  if (state.ballDY > 0 && state.ballY + BALL.radius >= top &&
      state.ballY - BALL.radius <= top + PLAYER.height &&
      state.ballX >= paddleX - PLAYER.width / 2 - BALL.radius &&
      state.ballX <= paddleX + PLAYER.width / 2 + BALL.radius) {
    state.ballY = top - BALL.radius;
    const offset = (state.ballX - paddleX) / (PLAYER.width / 2);
    const angle = offset * (Math.PI / 3);
    const speed = Math.min(BALL.maxSpeed, Math.hypot(state.ballDX, state.ballDY) + LEVEL.speedGain);
    state.ballDX = Math.sin(angle) * speed;
    state.ballDY = -Math.abs(Math.cos(angle) * speed);
  }

  for (const brick of state.bricks) {
    if (!brick.alive) continue;
    if (state.ballX + BALL.radius < brick.x || state.ballX - BALL.radius > brick.x + BRICK.width ||
        state.ballY + BALL.radius < brick.y || state.ballY - BALL.radius > brick.y + BRICK.height) continue;
    brick.alive = false;
    state.score += 10 * state.level;
    const overlapX = Math.min(state.ballX + BALL.radius - brick.x, brick.x + BRICK.width - (state.ballX - BALL.radius));
    const overlapY = Math.min(state.ballY + BALL.radius - brick.y, brick.y + BRICK.height - (state.ballY - BALL.radius));
    if (overlapX < overlapY) state.ballDX = -state.ballDX;
    else state.ballDY = -state.ballDY;
    break;
  }

  if (state.bricks.every((brick) => !brick.alive)) {
    state.level += 1;
    buildBricks(state);
    state.ballDY = -Math.abs(state.ballDY);
  }

  if (state.ballY > FIELD.height) state.lives -= 1;
}
