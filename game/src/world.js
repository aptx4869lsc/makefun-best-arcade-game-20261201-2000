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
    EVENT_LOST,
    EVENT_BRICK,
    EVENT_LEVEL,
    player: { x: (FIELD.width - PLAYER.width) / 2, y: FIELD.groundY - PLAYER.height },
    balls: [],
    bricks: [],
    score: 0,
    lives: LIVES,
    level: 1,
    random,
  };
  resetLevel(state);
  return state;
}

function resetLevel(state) {
  state.bricks = [];
  const rows = Math.min(BRICK.rows + state.level - 1, LEVEL.maxRows);
  const totalWidth = BRICK.cols * BRICK.width + (BRICK.cols - 1) * BRICK.gap;
  const left = (FIELD.width - totalWidth) / 2;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < BRICK.cols; col++) {
      state.bricks.push({
        x: left + col * (BRICK.width + BRICK.gap),
        y: BRICK.top + row * (BRICK.height + BRICK.gap),
        width: BRICK.width,
        height: BRICK.height,
        color: BRICK.colors[row % BRICK.colors.length],
        alive: true,
      });
    }
  }

  state.balls = [];
  for (let i = 0; i < POOL_SIZE; i++) {
    state.balls.push(makeBall(state, i));
  }
}

function makeBall(state, index) {
  const angle = state.random() * Math.PI * 2;
  const speed = BALL.speed + (state.level - 1) * LEVEL.ballSpeedStep;
  return {
    x: FIELD.width / 2 + (index - POOL_SIZE / 2) * 24,
    y: FIELD.groundY - 120,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    stuck: index === 0,
  };
}

/**
 * Advances the world one fixed step.
 * @param {number} dt
 * @param {{direction: number}} input
 * @returns {number} bit flags of what happened
 */
function step(state, dt, input) {
  let events = 0;

  state.player.x += input.direction * PLAYER.speed * dt;
  state.player.x = Math.max(0, Math.min(FIELD.width - PLAYER.width, state.player.x));

  for (const ball of state.balls) {
    if (ball.stuck) {
      ball.x = state.player.x + PLAYER.width / 2;
      ball.y = state.player.y - BALL.radius - 1;
      if (state.random() < 0.02) ball.stuck = false;
      continue;
    }

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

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

    const top = state.player.y;
    if (
      ball.vy > 0 &&
      ball.y + BALL.radius >= top &&
      ball.y - BALL.radius <= top + PLAYER.height &&
      ball.x >= state.player.x - BALL.radius &&
      ball.x <= state.player.x + PLAYER.width + BALL.radius
    ) {
      ball.y = top - BALL.radius;
      const hit = (ball.x - (state.player.x + PLAYER.width / 2)) / (PLAYER.width / 2);
      const speed = Math.hypot(ball.vx, ball.vy);
      const angle = hit * (Math.PI / 3);
      ball.vx = speed * Math.sin(angle);
      ball.vy = -Math.abs(speed * Math.cos(angle));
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
        state.score += 10;
        events |= EVENT_BRICK;
        const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + brick.width - (ball.x - BALL.radius));
        const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + brick.height - (ball.y - BALL.radius));
        if (overlapX < overlapY) ball.vx = -ball.vx;
        else ball.vy = -ball.vy;
        break;
      }
    }
  }

  state.balls = state.balls.filter((ball) => ball.y - BALL.radius < FIELD.height);
  if (state.balls.length === 0) {
    state.lives -= 1;
    if (state.lives <= 0) {
      events |= EVENT_LOST;
    } else {
      state.level = 1;
      state.score = 0;
      resetLevel(state);
    }
  } else if (state.bricks.every((brick) => !brick.alive)) {
    state.level += 1;
    resetLevel(state);
    events |= EVENT_LEVEL;
  }

  return events;
}

// Attach the step function to the state object created by createWorld.
const prototype = {};
prototype.step = function (dt, input) {
  return step(this, dt, input);
};

export { step };
