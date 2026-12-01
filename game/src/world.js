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
    level: 1,
    lives: LIVES,
    paddle: { x: FIELD.width / 2, y: FIELD.groundY },
    balls: [],
    bricks: [],
  };

  for (let i = 0; i < POOL_SIZE; i += 1) {
    state.balls.push({ active: false, x: 0, y: 0, vx: 0, vy: 0 });
  }

  function buildLevel() {
    state.bricks = [];
    const rows = Math.min(BRICK.rows, LEVEL.startRows + state.level - 1);
    const totalWidth = BRICK.cols * BRICK.width + (BRICK.cols - 1) * BRICK.gap;
    const left = (FIELD.width - totalWidth) / 2;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < BRICK.cols; c += 1) {
        state.bricks.push({
          x: left + c * (BRICK.width + BRICK.gap),
          y: BRICK.top + r * (BRICK.height + BRICK.gap),
          width: BRICK.width,
          height: BRICK.height,
          hits: BRICK.hits[r] || 1,
          maxHits: BRICK.hits[r] || 1,
          color: BRICK.colors[r % BRICK.colors.length],
        });
      }
    }
  }

  function launchBall() {
    const ball = state.balls.find((b) => !b.active);
    if (!ball) return;
    const speed = BALL.speed + (state.level - 1) * LEVEL.ballSpeedBonus;
    const angle = (-Math.PI / 2) + (random() - 0.5) * 0.6;
    ball.active = true;
    ball.x = state.paddle.x;
    ball.y = state.paddle.y - BALL.radius - 2;
    ball.vx = Math.cos(angle) * speed;
    ball.vy = Math.sin(angle) * speed;
  }

  function startRun() {
    state.score = 0;
    state.level = 1;
    state.lives = LIVES;
    state.screen = 'play';
    buildLevel();
    for (const ball of state.balls) ball.active = false;
    launchBall();
  }

  function step(dt, input) {
    if (state.screen !== 'play') return 0;
    let events = 0;

    const dir = input.dir || 0;
    state.paddle.x += dir * PLAYER.speed * dt;
    state.paddle.x = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, state.paddle.x));

    for (const ball of state.balls) {
      if (!ball.active) continue;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      if (ball.x - BALL.radius < 0) { ball.x = BALL.radius; ball.vx = Math.abs(ball.vx); }
      if (ball.x + BALL.radius > FIELD.width) { ball.x = FIELD.width - BALL.radius; ball.vx = -Math.abs(ball.vx); }
      if (ball.y - BALL.radius < 0) { ball.y = BALL.radius; ball.vy = Math.abs(ball.vy); }

      if (ball.vy > 0 &&
          ball.y + BALL.radius >= state.paddle.y &&
          ball.y + BALL.radius <= state.paddle.y + PLAYER.height + 8 &&
          ball.x >= state.paddle.x - PLAYER.width / 2 &&
          ball.x <= state.paddle.x + PLAYER.width / 2) {
        ball.y = state.paddle.y - BALL.radius;
        const hit = (ball.x - state.paddle.x) / (PLAYER.width / 2);
        const speed = Math.min(BALL.maxSpeed, Math.hypot(ball.vx, ball.vy) * 1.01);
        const angle = -Math.PI / 2 + hit * (Math.PI / 3);
        ball.vx = Math.cos(angle) * speed;
        ball.vy = Math.sin(angle) * speed;
      }

      if (ball.y - BALL.radius > FIELD.height) {
        ball.active = false;
        events |= EVENT_LOST;
      }

      for (const brick of state.bricks) {
        if (brick.hits <= 0) continue;
        if (ball.x + BALL.radius < brick.x || ball.x - BALL.radius > brick.x + brick.width ||
            ball.y + BALL.radius < brick.y || ball.y - BALL.radius > brick.y + brick.height) continue;
        brick.hits -= 1;
        if (brick.hits === 0) state.score += 100 * state.level;
        else state.score += 25;
        events |= EVENT_BRICK;
        const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + brick.width - (ball.x - BALL.radius));
        const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + brick.height - (ball.y - BALL.radius));
        if (overlapX < overlapY) ball.vx = -ball.vx; else ball.vy = -ball.vy;
        break;
      }
    }

    if (events & EVENT_LOST) {
      state.lives -= 1;
      if (state.lives <= 0) {
        state.screen = 'over';
      } else {
        launchBall();
      }
    }

    if (state.bricks.every((b) => b.hits <= 0)) {
      state.level += 1;
      state.score += 500;
      events |= EVENT_LEVEL;
      buildLevel();
      for (const ball of state.balls) ball.active = false;
      launchBall();
    }

    return events;
  }

  return { get screen() { return state.screen; }, set screen(v) { state.screen = v; },
    get score() { return state.score; }, get level() { return state.level; },
    get lives() { return state.lives; }, get paddle() { return state.paddle; },
    get balls() { return state.balls; }, get bricks() { return state.bricks; },
    startRun, step };
}
