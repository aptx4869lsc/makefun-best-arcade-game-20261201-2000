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
    paddle: { x: (FIELD.width - PLAYER.width) / 2, y: FIELD.groundY - PLAYER.height, width: PLAYER.width, height: PLAYER.height },
    balls: [],
    bricks: [],
  };

  function buildBricks() {
    const rows = Math.min(LEVEL.maxRows, LEVEL.startRows + state.level - 1);
    const bricks = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < BRICK.cols; c += 1) {
        bricks.push({
          x: 40 + c * (BRICK.width + BRICK.gap),
          y: BRICK.top + r * (BRICK.height + BRICK.gap),
          width: BRICK.width,
          height: BRICK.height,
          color: BRICK.colors[r % BRICK.colors.length],
          dead: false,
        });
      }
    }
    return bricks;
  }

  function launch() {
    state.balls = [{
      x: state.paddle.x + state.paddle.width / 2,
      y: state.paddle.y - BALL.radius - 2,
      vx: (random() - 0.5) * 160,
      vy: -BALL.speed - (state.level - 1) * LEVEL.speedGain,
    }];
  }

  function reset() {
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.bricks = buildBricks();
    state.paddle.x = (FIELD.width - PLAYER.width) / 2;
    launch();
  }

  function step(dt, input) {
    if (state.screen === 'title') {
      if (input.actions & 1) { state.screen = 'play'; reset(); }
      return 0;
    }
    if (state.screen === 'over') {
      if (input.actions & 1) { state.screen = 'play'; reset(); }
      return 0;
    }
    if (state.screen === 'paused') {
      if (input.actions & 2) state.screen = 'play';
      return 0;
    }
    if (input.actions & 2) { state.screen = 'paused'; return 0; }

    const paddle = state.paddle;
    paddle.x = Math.max(0, Math.min(FIELD.width - paddle.width, paddle.x + input.direction * PLAYER.speed * dt));

    for (const ball of state.balls) {
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.x < BALL.radius || ball.x > FIELD.width - BALL.radius) ball.vx *= -1;
      if (ball.y < BALL.radius) ball.vy *= -1;

      if (ball.vy > 0 && ball.y + BALL.radius >= paddle.y && ball.y + BALL.radius <= paddle.y + paddle.height + 8 &&
          ball.x >= paddle.x && ball.x <= paddle.x + paddle.width) {
        ball.vy = -Math.abs(ball.vy);
        const hit = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
        ball.vx = hit * 260;
      }

      for (const brick of state.bricks) {
        if (brick.dead) continue;
        if (ball.x + BALL.radius > brick.x && ball.x - BALL.radius < brick.x + brick.width &&
            ball.y + BALL.radius > brick.y && ball.y - BALL.radius < brick.y + brick.height) {
          brick.dead = true;
          state.score += 10 * state.level;
          ball.vy *= -1;
          break;
        }
      }
    }

    state.balls = state.balls.filter((ball) => ball.y - BALL.radius < FIELD.height + 40);
    if (state.balls.length === 0) {
      state.lives -= 1;
      if (state.lives <= 0) { state.screen = 'over'; return EVENT_LOST; }
      launch();
    }

    if (state.bricks.every((brick) => brick.dead)) {
      state.level += 1;
      state.bricks = buildBricks();
      launch();
      return EVENT_LEVEL;
    }
    return EVENT_BRICK;
  }

  return { step, get screen() { return state.screen; }, get score() { return state.score; }, get lives() { return state.lives; }, get level() { return state.level; }, get paddle() { return state.paddle; }, get balls() { return state.balls; }, get bricks() { return state.bricks; } };
}
