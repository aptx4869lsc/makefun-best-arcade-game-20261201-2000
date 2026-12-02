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
  const state = {
    random,
    player: { x: FIELD.width / 2 - PLAYER.width / 2, y: FIELD.groundY - PLAYER.height },
    balls: [],
    bricks: [],
    score: 0,
    lives: LIVES,
    level: 1,
    screen: 'play',
  };

  function spawnBall() {
    if (state.balls.length < POOL_SIZE) {
      state.balls.push({
        x: state.player.x + PLAYER.width / 2,
        y: state.player.y - BALL.radius - 2,
        vx: 0,
        vy: 0,
      });
    }
  }

  function buildBricks() {
    state.bricks = [];
    const rows = Math.min(LEVEL.startRows + state.level - 1, LEVEL.maxRows);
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

  function reset() {
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.screen = 'play';
    state.balls = [];
    buildBricks();
    spawnBall();
  }

  function step(direction) {
    if (state.screen !== 'play') return 0;
    let events = 0;

    state.player.x += direction * PLAYER.speed * STEP;
    state.player.x = Math.max(0, Math.min(FIELD.width - PLAYER.width, state.player.x));

    for (const ball of state.balls) {
      ball.x += ball.vx * STEP;
      ball.y += ball.vy * STEP;

      if (ball.x - BALL.radius < 0) { ball.x = BALL.radius; ball.vx = Math.abs(ball.vx); }
      if (ball.x + BALL.radius > FIELD.width) { ball.x = FIELD.width - BALL.radius; ball.vx = -Math.abs(ball.vx); }
      if (ball.y - BALL.radius < 0) { ball.y = BALL.radius; ball.vy = Math.abs(ball.vy); }

      if (ball.vy > 0 &&
          ball.y + BALL.radius >= state.player.y &&
          ball.y + BALL.radius <= state.player.y + PLAYER.height + 8 &&
          ball.x >= state.player.x - BALL.radius &&
          ball.x <= state.player.x + PLAYER.width + BALL.radius) {
        ball.y = state.player.y - BALL.radius;
        const hit = (ball.x - (state.player.x + PLAYER.width / 2)) / (PLAYER.width / 2);
        const angle = hit * (Math.PI / 3);
        const speed = Math.hypot(ball.vx, ball.vy) || BALL.speed;
        ball.vx = speed * Math.sin(angle);
        ball.vy = -Math.abs(speed * Math.cos(angle));
      }

      for (const brick of state.bricks) {
        if (!brick.alive) continue;
        if (ball.x + BALL.radius > brick.x && ball.x - BALL.radius < brick.x + brick.width &&
            ball.y + BALL.radius > brick.y && ball.y - BALL.radius < brick.y + brick.height) {
          brick.alive = false;
          state.score += 10;
          events |= EVENT_BRICK;
          const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + brick.width - (ball.x - BALL.radius));
          const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + brick.height - (ball.y - BALL.radius));
          if (overlapX < overlapY) ball.vx = -ball.vx; else ball.vy = -ball.vy;
          break;
        }
      }

      if (ball.y - BALL.radius > FIELD.height) {
        events |= EVENT_LOST;
      }
    }

    state.balls = state.balls.filter((ball) => ball.y - BALL.radius <= FIELD.height);
    if (state.balls.length === 0) {
      state.lives -= 1;
      if (state.lives <= 0) {
        state.screen = 'over';
      } else {
        spawnBall();
      }
    }

    if (state.bricks.every((brick) => !brick.alive)) {
      state.level += 1;
      buildBricks();
      spawnBall();
      events |= EVENT_LEVEL;
    }

    return events;
  }

  reset();

  return {
    get player() { return state.player; },
    get balls() { return state.balls; },
    get bricks() { return state.bricks; },
    get score() { return state.score; },
    get lives() { return state.lives; },
    set lives(value) { state.lives = value; },
    get level() { return state.level; },
    get screen() { return state.screen; },
    reset,
    step,
  };
}
