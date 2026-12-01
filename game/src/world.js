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
    paddle: { x: (FIELD.width - PLAYER.width) / 2, y: FIELD.groundY - PLAYER.height },
    balls: [],
    bricks: [],
  };

  function buildBricks(level) {
    const rows = Math.min(LEVEL.startRows + level - 1, BRICK.rows);
    const totalWidth = BRICK.cols * BRICK.width + (BRICK.cols - 1) * BRICK.gap;
    const offsetX = (FIELD.width - totalWidth) / 2;
    const bricks = [];
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < BRICK.cols; col += 1) {
        bricks.push({
          x: offsetX + col * (BRICK.width + BRICK.gap),
          y: BRICK.top + row * (BRICK.height + BRICK.gap),
          color: BRICK.colors[row % BRICK.colors.length],
          points: BRICK.points[row % BRICK.points.length],
          dead: false,
        });
      }
    }
    return bricks;
  }

  function launchBall() {
    const balls = [];
    for (let i = 0; i < POOL_SIZE; i += 1) {
      balls.push({
        x: state.paddle.x + PLAYER.width / 2,
        y: state.paddle.y - BALL.radius - 2,
        vx: (random() - 0.5) * 240,
        vy: -BALL.speed,
        stuck: true,
      });
    }
    return balls;
  }

  function start() {
    state.screen = 'play';
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.paddle.x = (FIELD.width - PLAYER.width) / 2;
    state.bricks = buildBricks(1);
    state.balls = launchBall();
  }

  function pause() {
    if (state.screen === 'play') state.screen = 'paused';
  }

  function resume() {
    if (state.screen === 'paused') state.screen = 'play';
  }

  function step(held, pointerX) {
    if (state.screen !== 'play') return 0;
    let events = 0;

    const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    if (dir !== 0) state.paddle.x += dir * PLAYER.speed * STEP;
    if (pointerX >= 0) state.paddle.x = pointerX - PLAYER.width / 2;
    state.paddle.x = Math.max(0, Math.min(FIELD.width - PLAYER.width, state.paddle.x));

    for (const ball of state.balls) {
      if (ball.stuck) {
        ball.x = state.paddle.x + PLAYER.width / 2;
        ball.y = state.paddle.y - BALL.radius - 2;
        if (state.balls.every(b => b.stuck) === false && Math.random() < 0.02) ball.stuck = false;
        continue;
      }

      ball.x += ball.vx * STEP;
      ball.y += ball.vy * STEP;

      if (ball.x < BALL.radius) { ball.x = BALL.radius; ball.vx = Math.abs(ball.vx); }
      if (ball.x > FIELD.width - BALL.radius) { ball.x = FIELD.width - BALL.radius; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < BALL.radius) { ball.y = BALL.radius; ball.vy = Math.abs(ball.vy); }

      if (ball.vy > 0 &&
          ball.y + BALL.radius >= state.paddle.y &&
          ball.y + BALL.radius <= state.paddle.y + PLAYER.height + 12 &&
          ball.x >= state.paddle.x - BALL.radius &&
          ball.x <= state.paddle.x + PLAYER.width + BALL.radius) {
        ball.y = state.paddle.y - BALL.radius;
        const hit = (ball.x - (state.paddle.x + PLAYER.width / 2)) / (PLAYER.width / 2);
        const angle = hit * (Math.PI / 3);
        const speed = Math.min(BALL.maxSpeed, Math.hypot(ball.vx, ball.vy) * BALL.speedUp);
        ball.vx = speed * Math.sin(angle);
        ball.vy = -Math.abs(speed * Math.cos(angle));
        events |= EVENT_BRICK;
      }

      for (const brick of state.bricks) {
        if (brick.dead) continue;
        if (ball.x + BALL.radius > brick.x && ball.x - BALL.radius < brick.x + BRICK.width &&
            ball.y + BALL.radius > brick.y && ball.y - BALL.radius < brick.y + BRICK.height) {
          brick.dead = true;
          state.score += brick.points;
          events |= EVENT_BRICK;
          const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + BRICK.width - (ball.x - BALL.radius));
          const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + BRICK.height - (ball.y - BALL.radius));
          if (overlapX < overlapY) ball.vx = -ball.vx;
          else ball.vy = -ball.vy;
          break;
        }
      }

      if (ball.y > FIELD.height + 40) {
        ball.stuck = true;
        ball.vx = (random() - 0.5) * 240;
        ball.vy = -BALL.speed;
        if (state.balls.every(b => b.stuck)) {
          state.lives -= 1;
          events |= EVENT_LOST;
          if (state.lives <= 0) {
            state.screen = 'over';
          }
        }
      }
    }

    if (state.bricks.every(b => b.dead)) {
      state.level += 1;
      state.bricks = buildBricks(state.level);
      state.balls = launchBall();
      events |= EVENT_LEVEL;
    }

    return events;
  }

  return { ...state, start, pause, resume, step };
}
