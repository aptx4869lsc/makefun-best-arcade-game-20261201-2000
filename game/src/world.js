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
    player: { x: FIELD.width / 2, y: FIELD.groundY },
    balls: [],
    bricks: [],
  };

  function buildBricks() {
    state.bricks = [];
    const total = BRICK.width * BRICK.cols + BRICK.gap * (BRICK.cols - 1);
    const left = (FIELD.width - total) / 2;
    for (let row = 0; row < BRICK.rows; row += 1) {
      for (let col = 0; col < BRICK.cols; col += 1) {
        state.bricks.push({
          x: left + col * (BRICK.width + BRICK.gap),
          y: BRICK.top + row * (BRICK.height + BRICK.gap),
          row,
          alive: true,
        });
      }
    }
  }

  function launchBall() {
    state.balls = [{
      x: state.player.x,
      y: state.player.y - 40,
      vx: (random() * 2 - 1) * 180,
      vy: -BALL.speed,
      stuck: true,
    }];
  }

  buildBricks();

  function step({ dir, actions }) {
    let events = 0;
    if (state.screen === 'title' || state.screen === 'over') {
      if (actions & ACTION_CONFIRM) {
        state.screen = 'play';
        state.score = 0;
        state.lives = LIVES;
        state.level = 1;
        buildBricks();
        launchBall();
      }
      return events;
    }

    state.player.x += dir * PLAYER.speed * STEP;
    state.player.x = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, state.player.x));

    for (const ball of state.balls) {
      if (ball.stuck) {
        ball.x = state.player.x;
        ball.y = state.player.y - 40;
        if (actions & ACTION_CONFIRM) ball.stuck = false;
        continue;
      }
      ball.x += ball.vx * STEP;
      ball.y += ball.vy * STEP;
      if (ball.x < BALL.radius || ball.x > FIELD.width - BALL.radius) ball.vx *= -1;
      if (ball.y < BALL.radius) ball.vy = Math.abs(ball.vy);
      if (ball.y > FIELD.height + 40) events |= EVENT_LOST;
    }

    state.balls = state.balls.filter((ball) => ball.y <= FIELD.height + 40);
    if (state.balls.length === 0) {
      state.lives -= 1;
      if (state.lives <= 0) {
        state.screen = 'over';
        return events;
      }
      launchBall();
      return events;
    }

    for (const ball of state.balls) {
      if (ball.stuck) continue;
      if (ball.y + BALL.radius > state.player.y - PLAYER.height / 2 &&
          ball.y - BALL.radius < state.player.y + PLAYER.height / 2 &&
          ball.x > state.player.x - PLAYER.width / 2 &&
          ball.x < state.player.x + PLAYER.width / 2) {
        ball.vy = -Math.abs(ball.vy);
        ball.vx = (ball.x - state.player.x) * 4;
      }
      for (const brick of state.bricks) {
        if (!brick.alive) continue;
        if (ball.x + BALL.radius > brick.x && ball.x - BALL.radius < brick.x + BRICK.width &&
            ball.y + BALL.radius > brick.y && ball.y - BALL.radius < brick.y + BRICK.height) {
          brick.alive = false;
          state.score += 10 * state.level;
          events |= EVENT_BRICK;
          ball.vy *= -1;
          break;
        }
      }
    }

    if (state.bricks.every((brick) => !brick.alive)) {
      state.level += 1;
      events |= EVENT_LEVEL;
      buildBricks();
      launchBall();
      for (const ball of state.balls) ball.stuck = false;
    }

    return events;
  }

  return { get screen() { return state.screen; }, set screen(v) { state.screen = v; },
    get score() { return state.score; }, get lives() { return state.lives; }, get level() { return state.level; },
    get player() { return state.player; }, get balls() { return state.balls; }, get bricks() { return state.bricks; },
    step };
}
