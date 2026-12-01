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
    score: 0,
    lives: LIVES.start,
    level: 1,
    paddle: { x: FIELD.width / 2 },
    balls: [],
    bricks: [],
  };

  function buildBricks() {
    const bricks = [];
    const totalWidth = BRICK.cols * BRICK.width + (BRICK.cols - 1) * BRICK.gap;
    const startX = (FIELD.width - totalWidth) / 2;
    for (let row = 0; row < BRICK.rows; row++) {
      for (let col = 0; col < BRICK.cols; col++) {
        bricks.push({
          x: startX + col * (BRICK.width + BRICK.gap),
          y: BRICK.top + row * (BRICK.height + BRICK.gap),
          width: BRICK.width,
          height: BRICK.height,
          color: BRICK.colors[row % BRICK.colors.length],
          alive: true,
        });
      }
    }
    return bricks;
  }

  function launchBall() {
    state.balls = [{
      x: state.paddle.x,
      y: PLAYER.y - BALL.radius - 2,
      vx: (random() - 0.5) * 2 * BALL.speed,
      vy: -BALL.speed,
      stuck: true,
    }];
  }

  function startGame() {
    state.screen = 'play';
    state.score = 0;
    state.lives = LIVES.start;
    state.level = 1;
    state.bricks = buildBricks();
    launchBall();
  }

  function nextLevel() {
    state.level += 1;
    state.bricks = buildBricks();
    launchBall();
  }

  function loseLife() {
    state.lives -= 1;
    if (state.lives <= 0) {
      state.screen = 'over';
      return EVENT_LOST;
    }
    launchBall();
    return EVENT_LOST;
  }

  function collideBricks(ball) {
    for (const brick of state.bricks) {
      if (!brick.alive) continue;
      if (ball.x + BALL.radius < brick.x || ball.x - BALL.radius > brick.x + brick.width) continue;
      if (ball.y + BALL.radius < brick.y || ball.y - BALL.radius > brick.y + brick.height) continue;
      brick.alive = false;
      state.score += 10 * state.level;
      ball.vy = -ball.vy;
      return EVENT_BRICK;
    }
    return 0;
  }

  function step(dir, actions) {
    if (state.screen === 'title') {
      if (actions & ACTION_CONFIRM) startGame();
      return 0;
    }
    if (state.screen === 'over') {
      if (actions & ACTION_CONFIRM) startGame();
      return 0;
    }
    if (state.screen === 'paused') {
      if (actions & ACTION_PAUSE) state.screen = 'play';
      return 0;
    }
    if (actions & ACTION_PAUSE) {
      state.screen = 'paused';
      return 0;
    }

    state.paddle.x += dir * PLAYER.speed * STEP;
    state.paddle.x = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, state.paddle.x));

    for (const ball of state.balls) {
      if (ball.stuck) {
        ball.x = state.paddle.x;
        if (actions & ACTION_CONFIRM) ball.stuck = false;
        continue;
      }
      ball.x += ball.vx * STEP;
      ball.y += ball.vy * STEP;

      if (ball.x < BALL.radius) { ball.x = BALL.radius; ball.vx = -ball.vx; }
      if (ball.x > FIELD.width - BALL.radius) { ball.x = FIELD.width - BALL.radius; ball.vx = -ball.vx; }
      if (ball.y < BALL.radius) { ball.y = BALL.radius; ball.vy = -ball.vy; }

      if (ball.y + BALL.radius >= PLAYER.y && ball.y + BALL.radius <= PLAYER.y + PLAYER.height + 8 &&
          ball.x >= state.paddle.x - PLAYER.width / 2 && ball.x <= state.paddle.x + PLAYER.width / 2) {
        ball.y = PLAYER.y - BALL.radius;
        ball.vy = -Math.abs(ball.vy);
        const offset = (ball.x - state.paddle.x) / (PLAYER.width / 2);
        ball.vx = offset * BALL.speed;
      }

      collideBricks(ball);

      if (ball.y > FIELD.height) return loseLife();
    }

    if (state.bricks.every((brick) => !brick.alive)) nextLevel();
    return 0;
  }

  return { ...state, step };
}
