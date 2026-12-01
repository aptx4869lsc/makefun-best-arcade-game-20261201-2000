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
    lives: LIVES,
    level: 1,
    paddle: { x: (FIELD.width - PLAYER.width) / 2, y: FIELD.groundY, width: PLAYER.width, height: PLAYER.height },
    balls: [],
    bricks: [],
  };

  function buildBricks() {
    const bricks = [];
    const totalW = BRICK.cols * BRICK.width + (BRICK.cols - 1) * BRICK.gap;
    const offsetX = (FIELD.width - totalW) / 2;
    for (let row = 0; row < BRICK.rows; row += 1) {
      for (let col = 0; col < BRICK.cols; col += 1) {
        bricks.push({
          x: offsetX + col * (BRICK.width + BRICK.gap),
          y: BRICK.top + row * (BRICK.height + BRICK.gap),
          width: BRICK.width,
          height: BRICK.height,
          color: BRICK.colors[row % BRICK.colors.length],
          alive: true,
          points: (BRICK.rows - row) * 10,
        });
      }
    }
    return bricks;
  }

  function launchBall() {
    const ball = {
      x: state.paddle.x + state.paddle.width / 2,
      y: state.paddle.y - BALL.radius - 2,
      vx: (random() - 0.5) * 240,
      vy: -ballSpeed(),
      alive: true,
    };
    state.balls.push(ball);
  }

  function ballSpeed() {
    return Math.min(LEVEL.maxSpeed, LEVEL.startSpeed + (state.level - 1) * LEVEL.speedStep);
  }

  function startGame() {
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.balls = [];
    state.bricks = buildBricks();
    state.screen = 'play';
    launchBall();
  }

  function step(dt, input) {
    if (state.screen !== 'play') return 0;
    let events = 0;

    if (input.direction) {
      state.paddle.x += input.direction * PLAYER.speed * dt;
    }
    if (input.pointerX != null) {
      const centre = input.pointerX - state.paddle.width / 2;
      state.paddle.x = centre;
    }
    state.paddle.x = Math.max(0, Math.min(FIELD.width - state.paddle.width, state.paddle.x));

    for (const ball of state.balls) {
      if (!ball.alive) continue;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      if (ball.x < BALL.radius) { ball.x = BALL.radius; ball.vx = Math.abs(ball.vx); }
      if (ball.x > FIELD.width - BALL.radius) { ball.x = FIELD.width - BALL.radius; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < BALL.radius) { ball.y = BALL.radius; ball.vy = Math.abs(ball.vy); }

      if (ball.vy > 0 &&
          ball.y + BALL.radius >= state.paddle.y &&
          ball.y - BALL.radius <= state.paddle.y + state.paddle.height &&
          ball.x >= state.paddle.x && ball.x <= state.paddle.x + state.paddle.width) {
        ball.y = state.paddle.y - BALL.radius;
        const hit = (ball.x - (state.paddle.x + state.paddle.width / 2)) / (state.paddle.width / 2);
        const angle = hit * (Math.PI / 3);
        const speed = Math.hypot(ball.vx, ball.vy);
        ball.vx = speed * Math.sin(angle);
        ball.vy = -Math.abs(speed * Math.cos(angle));
        events |= EVENT_BRICK;
      }

      for (const brick of state.bricks) {
        if (!brick.alive) continue;
        if (ball.x + BALL.radius < brick.x || ball.x - BALL.radius > brick.x + brick.width ||
            ball.y + BALL.radius < brick.y || ball.y - BALL.radius > brick.y + brick.height) continue;
        brick.alive = false;
        state.score += brick.points;
        events |= EVENT_BRICK;
        const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + brick.width - (ball.x - BALL.radius));
        const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + brick.height - (ball.y - BALL.radius));
        if (overlapX < overlapY) ball.vx = -ball.vx; else ball.vy = -ball.vy;
        break;
      }

      if (ball.y > FIELD.height + 40) ball.alive = false;
    }

    const alive = state.balls.filter((b) => b.alive);
    if (alive.length === 0) {
      state.lives -= 1;
      events |= EVENT_LOST;
      if (state.lives <= 0) {
        state.screen = 'over';
      } else {
        launchBall();
      }
    }
    state.balls = alive.length ? alive : state.balls;

    if (state.bricks.every((b) => !b.alive)) {
      state.level += 1;
      state.bricks = buildBricks();
      launchBall();
      events |= EVENT_LEVEL;
    }
    return events;
  }

  return { get screen() { return state.screen; }, set screen(v) { state.screen = v; },
    get score() { return state.score; }, get lives() { return state.lives; },
    get level() { return state.level; }, get paddle() { return state.paddle; },
    get balls() { return state.balls; }, get bricks() { return state.bricks; },
    startGame, step };
}
