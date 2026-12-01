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
    lives: LIVES.start,
    level: 1,
    paddle: { x: (FIELD.width - PLAYER.width) / 2, y: FIELD.groundY, width: PLAYER.width, height: PLAYER.height },
    balls: [],
    bricks: [],
  };

  function buildBricks() {
    state.bricks = [];
    const rows = Math.min(BRICK.rows, LEVEL.startRows + (state.level - 1) * LEVEL.rowsGain);
    const totalWidth = BRICK.cols * BRICK.width + (BRICK.cols - 1) * BRICK.gap;
    const offsetX = (FIELD.width - totalWidth) / 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < BRICK.cols; col++) {
        state.bricks.push({
          x: offsetX + col * (BRICK.width + BRICK.gap),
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
    state.balls = [{
      x: state.paddle.x + state.paddle.width / 2,
      y: state.paddle.y - BALL.radius - 2,
      vx: (random() - 0.5) * 2 * BALL.speed,
      vy: -BALL.speed,
    }];
  }

  function reset() {
    state.score = 0;
    state.lives = LIVES.start;
    state.level = 1;
    buildBricks();
    launchBall();
  }

  function step(dt, input) {
    if (input && typeof input.dir === 'number') {
      state.paddle.x += input.dir * PLAYER.speed * dt;
    }
    state.paddle.x = Math.max(0, Math.min(FIELD.width - state.paddle.width, state.paddle.x));

    for (const ball of state.balls) {
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      if (ball.x < BALL.radius) { ball.x = BALL.radius; ball.vx = Math.abs(ball.vx); }
      if (ball.x > FIELD.width - BALL.radius) { ball.x = FIELD.width - BALL.radius; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < BALL.radius) { ball.y = BALL.radius; ball.vy = Math.abs(ball.vy); }

      const p = state.paddle;
      if (ball.vy > 0 && ball.y + BALL.radius >= p.y && ball.y - BALL.radius <= p.y + p.height &&
          ball.x >= p.x - BALL.radius && ball.x <= p.x + p.width + BALL.radius) {
        ball.y = p.y - BALL.radius;
        const hit = (ball.x - (p.x + p.width / 2)) / (p.width / 2);
        const speed = Math.hypot(ball.vx, ball.vy) * 1.01;
        ball.vx = hit * speed;
        ball.vy = -Math.sqrt(Math.max(speed * speed - ball.vx * ball.vx, 1));
      }

      for (const brick of state.bricks) {
        if (!brick.alive) continue;
        if (ball.x + BALL.radius < brick.x || ball.x - BALL.radius > brick.x + brick.width ||
            ball.y + BALL.radius < brick.y || ball.y - BALL.radius > brick.y + brick.height) continue;
        brick.alive = false;
        state.score += 10 * state.level;
        const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + brick.width - (ball.x - BALL.radius));
        const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + brick.height - (ball.y - BALL.radius));
        if (overlapX < overlapY) ball.vx = -ball.vx; else ball.vy = -ball.vy;
        break;
      }
    }

    state.balls = state.balls.filter(ball => ball.y - BALL.radius < FIELD.height + 40);
    if (state.balls.length === 0) {
      state.lives -= 1;
      if (state.lives > 0) launchBall();
      else { state.screen = 'over'; return EVENT_LOST; }
    }

    if (state.bricks.every(brick => !brick.alive)) {
      state.level += 1;
      buildBricks();
      launchBall();
      return EVENT_LEVEL;
    }
    return EVENT_BRICK;
  }

  return { get screen() { return state.screen; }, set screen(v) { state.screen = v; },
    get score() { return state.score; }, get lives() { return state.lives; }, get level() { return state.level; },
    get paddle() { return state.paddle; }, get balls() { return state.balls; }, get bricks() { return state.bricks; },
    step, reset };
}
