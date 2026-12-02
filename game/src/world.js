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
  const bricks = [];
  const balls = [];
  const state = {
    player: { x: (FIELD.width - PLAYER.width) / 2, y: PLAYER.y, width: PLAYER.width, height: PLAYER.height, speed: PLAYER.speed },
    bricks,
    balls,
    score: 0,
    lives: LIVES,
    level: 1,
    random,
  };

  function reset() {
    bricks.length = 0;
    balls.length = 0;
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.player.x = (FIELD.width - PLAYER.width) / 2;
    buildBricks(LEVEL.startRows);
    spawnBall();
  }

  function buildBricks(rows) {
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < BRICK.cols; col += 1) {
        bricks.push({
          x: BRICK.left + col * (BRICK.width + BRICK.gap),
          y: BRICK.top + row * (BRICK.height + BRICK.gap),
          width: BRICK.width,
          height: BRICK.height,
          alive: true,
        });
      }
    }
  }

  function spawnBall() {
    if (balls.length >= POOL_SIZE) return;
    balls.push({
      x: state.player.x + state.player.width / 2,
      y: state.player.y - BALL.radius - 2,
      vx: (random() * 2 - 1) * BALL.speed * 0.6,
      vy: -BALL.speed,
    });
  }

  function loseLife() {
    state.lives -= 1;
    balls.length = 0;
    spawnBall();
  }

  function step() {
    let events = 0;
    for (const ball of balls) {
      ball.x += ball.vx * STEP;
      ball.y += ball.vy * STEP;

      if (ball.x < BALL.radius || ball.x > FIELD.width - BALL.radius) ball.vx = -ball.vx;
      if (ball.y < BALL.radius) ball.vy = -ball.vy;

      const paddleTop = state.player.y;
      if (ball.vy > 0 && ball.y + BALL.radius >= paddleTop && ball.y < paddleTop + state.player.height) {
        if (ball.x >= state.player.x && ball.x <= state.player.x + state.player.width) {
          ball.vy = -Math.abs(ball.vy);
          const offset = (ball.x - (state.player.x + state.player.width / 2)) / (state.player.width / 2);
          ball.vx = offset * BALL.speed;
        }
      }

      for (const brick of bricks) {
        if (!brick.alive) continue;
        if (ball.x + BALL.radius < brick.x || ball.x - BALL.radius > brick.x + brick.width) continue;
        if (ball.y + BALL.radius < brick.y || ball.y - BALL.radius > brick.y + brick.height) continue;
        brick.alive = false;
        ball.vy = -ball.vy;
        events |= EVENT_BRICK;
        break;
      }

      if (ball.y > FIELD.height + 40) events |= EVENT_LOST;
    }

    if ((events & EVENT_LOST) && balls.length > 0) {
      balls.splice(0, balls.length);
      loseLife();
    }

    if (bricks.every((brick) => !brick.alive)) {
      state.level += 1;
      buildBricks(Math.min(LEVEL.maxRows, LEVEL.startRows + state.level - 1));
      for (const ball of balls) ball.vy = -Math.abs(ball.vy);
      events |= EVENT_LEVEL;
    }

    return events;
  }

  reset();

  return { ...state, reset, step, loseLife, get bricks() { return bricks; }, get balls() { return balls; } };
}
