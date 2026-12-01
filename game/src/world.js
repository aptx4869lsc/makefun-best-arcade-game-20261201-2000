// The game's rules and state, with no drawing and no browser in it: the paddle, the balls, the
// brick wall, collisions, score, lives and level. step() advances one fixed step and returns what
// happened as bit flags, so the caller can react without the world knowing about screens.
import { BALL, BRICK, FIELD, LEVEL, LIVES, PLAYER, POOL_SIZE } from './config.js';

export const EVENT_LOST = 1;
export const EVENT_BRICK = 2;
export const EVENT_LEVEL = 4;

export function createWorld(random) {
  const state = {
    screen: 'title',
    score: 0,
    lives: LIVES,
    level: 1,
    paddleX: 640,
    balls: [],
    bricks: [],
    events: 0,
  };

  function buildBricks() {
    const bricks = [];
    for (let row = 0; row < BRICK.rows; row++) {
      for (let col = 0; col < BRICK.cols; col++) {
        bricks.push({
          x: BRICK.side + col * (BRICK.width + BRICK.gap),
          y: BRICK.top + row * (BRICK.height + BRICK.gap),
          w: BRICK.width,
          h: BRICK.height,
          row,
          alive: true,
        });
      }
    }
    return bricks;
  }

  function launchBall() {
    state.balls = [{
      x: state.paddleX,
      y: FIELD.groundY - 40,
      vx: (random() - 0.5) * 120,
      vy: -BALL.speed,
    }];
  }

  function startLevel() {
    state.bricks = buildBricks();
    state.balls = [];
    state.events = 0;
  }

  state.start = () => {
    state.screen = 'play';
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.paddleX = 640;
    startLevel();
    launchBall();
  };

  state.restart = () => {
    state.start();
  };

  state.step = (dir, dt) => {
    if (state.screen !== 'play') return 0;
    state.events = 0;

    state.paddleX += dir * PLAYER.speed * dt;
    state.paddleX = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, state.paddleX));

    const speed = Math.min(BALL.maxSpeed, LEVEL.startSpeed + (state.level - 1) * LEVEL.speedStep);

    for (let i = state.balls.length - 1; i >= 0; i--) {
      const ball = state.balls[i];
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      if (ball.x < BALL.radius || ball.x > FIELD.width - BALL.radius) ball.vx = -ball.vx;
      if (ball.y < BALL.radius) ball.vy = -ball.vy;

      // paddle
      if (ball.vy > 0 && ball.y + BALL.radius >= FIELD.groundY && ball.y < FIELD.groundY + 20 &&
          Math.abs(ball.x - state.paddleX) < PLAYER.width / 2 + BALL.radius) {
        ball.y = FIELD.groundY - BALL.radius;
        const hit = (ball.x - state.paddleX) / (PLAYER.width / 2);
        ball.vx = hit * speed * 0.8;
        ball.vy = -Math.sqrt(Math.max(1, speed * speed - ball.vx * ball.vx));
      }

      // bricks
      for (const brick of state.bricks) {
        if (!brick.alive) continue;
        if (ball.x > brick.x - BALL.radius && ball.x < brick.x + brick.w + BALL.radius &&
            ball.y > brick.y - BALL.radius && ball.y < brick.y + brick.h + BALL.radius) {
          brick.alive = false;
          state.score += 10 * (BRICK.rows - brick.row);
          state.events |= EVENT_BRICK;
          const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + brick.w - (ball.x - BALL.radius));
          const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + brick.h - (ball.y - BALL.radius));
          if (overlapX < overlapY) ball.vx = -ball.vx; else ball.vy = -ball.vy;
          break;
        }
      }

      if (ball.y > FIELD.height + 40) {
        state.balls.splice(i, 1);
        state.events |= EVENT_LOST;
      }
    }

    if (state.balls.length === 0) {
      state.lives -= 1;
      if (state.lives <= 0) {
        state.screen = 'over';
      } else {
        launchBall();
      }
    }

    if (state.bricks.every((b) => !b.alive)) {
      state.level += 1;
      state.score += 100;
      state.events |= EVENT_LEVEL;
      startLevel();
      launchBall();
    }

    return state.events;
  };

  return state;
}
