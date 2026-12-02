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
 * @returns {object}
 */
export function createWorld(random) {
  const state = {
    screen: 'title',
    score: 0,
    lives: LIVES,
    level: 1,
    paddle: { x: FIELD.width / 2 - PLAYER.width / 2, y: FIELD.groundY, vx: 0 },
    balls: [],
    bricks: [],
    events: 0,
  };

  function buildWall() {
    const rows = Math.min(BRICK.rows + (state.level - 1) * LEVEL.growth, LEVEL.maxRows);
    const cols = BRICK.cols;
    const totalW = cols * BRICK.width + (cols - 1) * BRICK.gap;
    const left = (FIELD.width - totalW) / 2;
    state.bricks = [];
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        state.bricks.push({
          x: left + col * (BRICK.width + BRICK.gap),
          y: BRICK.top + row * (BRICK.height + BRICK.gap),
          w: BRICK.width,
          h: BRICK.height,
          hp: BRICK.toughness[Math.min(row, BRICK.toughness.length - 1)],
          alive: true,
        });
      }
    }
  }

  function launchBall() {
    const angle = -Math.PI / 2 + (random() - 0.5) * 0.6;
    const speed = BALL.speed + (state.level - 1) * LEVEL.speedBonus;
    state.balls.push({
      x: state.paddle.x + PLAYER.width / 2,
      y: state.paddle.y - BALL.radius - 2,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      stuck: true,
    });
  }

  function resetBall() {
    state.balls.length = 0;
    launchBall();
  }

  function startPlay() {
    state.screen = 'play';
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    buildWall();
    resetBall();
  }

  function nextLevel() {
    state.level += 1;
    buildWall();
    resetBall();
  }

  function step(dt, steer) {
    state.events = 0;
    if (state.screen !== 'play') return state.events;

    // Paddle follows the steering direction at a fixed speed.
    const target = steer ? steer.x : state.paddle.x + steer.dir * PLAYER.speed * dt;
    const dx = target - state.paddle.x;
    const max = PLAYER.speed * dt;
    state.paddle.x += Math.max(-max, Math.min(max, dx));
    state.paddle.x = Math.max(0, Math.min(FIELD.width - PLAYER.width, state.paddle.x));

    for (const ball of state.balls) {
      if (ball.stuck) {
        ball.x = state.paddle.x + PLAYER.width / 2;
        ball.y = state.paddle.y - BALL.radius - 2;
        continue;
      }
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      if (ball.x < BALL.radius) { ball.x = BALL.radius; ball.vx = Math.abs(ball.vx); }
      if (ball.x > FIELD.width - BALL.radius) { ball.x = FIELD.width - BALL.radius; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < BALL.radius) { ball.y = BALL.radius; ball.vy = Math.abs(ball.vy); }

      // Paddle bounce: the hit point sets the outgoing angle, so the player steers the ball.
      if (ball.vy > 0 && ball.y + BALL.radius >= state.paddle.y &&
          ball.y - BALL.radius <= state.paddle.y + PLAYER.height &&
          ball.x >= state.paddle.x - BALL.radius &&
          ball.x <= state.paddle.x + PLAYER.width + BALL.radius) {
        const hit = (ball.x - (state.paddle.x + PLAYER.width / 2)) / (PLAYER.width / 2);
        const angle = -Math.PI / 2 + hit * 1.05;
        const speed = Math.min(BALL.maxSpeed, Math.hypot(ball.vx, ball.vy) * 1.01);
        ball.vx = Math.cos(angle) * speed;
        ball.vy = Math.sin(angle) * speed;
        ball.y = state.paddle.y - BALL.radius - 1;
      }

      // Brick collisions: one brick per step, the nearest first.
      for (const brick of state.bricks) {
        if (!brick.alive) continue;
        if (ball.x + BALL.radius < brick.x || ball.x - BALL.radius > brick.x + brick.w ||
            ball.y + BALL.radius < brick.y || ball.y - BALL.radius > brick.y + brick.h) continue;
        brick.hp -= 1;
        if (brick.hp <= 0) {
          brick.alive = false;
          state.score += 10 * state.level;
          state.events |= EVENT_BRICK;
        } else {
          state.score += 2;
        }
        const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + brick.w - (ball.x - BALL.radius));
        const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + brick.h - (ball.y - BALL.radius));
        if (overlapX < overlapY) ball.vx = -ball.vx;
        else ball.vy = -ball.vy;
        break;
      }

      // Lost below the field: a life goes, or the game is over.
      if (ball.y - BALL.radius > FIELD.height) {
        ball.dead = true;
        state.events |= EVENT_LOST;
      }
    }
    state.balls = state.balls.filter((ball) => !ball.dead);

    if (state.balls.length === 0) {
      state.lives -= 1;
      if (state.lives <= 0) {
        state.screen = 'over';
      } else {
        resetBall();
      }
    }

    if (state.bricks.every((brick) => !brick.alive)) {
      state.events |= EVENT_LEVEL;
      nextLevel();
    }

    return state.events;
  }

  return {
    state,
    step,
    startPlay,
    buildWall,
    resetBall,
    launchBall,
  };
}
