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
    screen: 'title',
    score: 0,
    lives: LIVES,
    level: 1,
    paddle: { x: FIELD.width / 2, y: FIELD.groundY - PLAYER.height },
    balls: [],
    bricks: [],
  };

  /** Builds the brick wall for the current level. */
  function buildWall() {
    const cols = Math.round(BRICK.cols + (state.level - 1) * LEVEL.colsGrow);
    const rows = Math.round(BRICK.rows + (state.level - 1) * LEVEL.rowsGrow);
    const totalWidth = cols * BRICK.width + (cols - 1) * BRICK.gap;
    const left = FIELD.width / 2 - totalWidth / 2;
    state.bricks = [];
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const tough = random() < BRICK.toughChance;
        state.bricks.push({
          x: left + col * (BRICK.width + BRICK.gap),
          y: BRICK.top + row * (BRICK.height + BRICK.gap),
          width: BRICK.width,
          height: BRICK.height,
          colour: Math.floor(random() * 5),
          tough,
          cracked: false,
          alive: true,
        });
      }
    }
  }

  /** Launches one ball from the paddle's centre. */
  function launch() {
    const angle = -Math.PI / 2 + (random() - 0.5) * 0.6;
    state.balls = [{
      x: state.paddle.x,
      y: state.paddle.y - BALL.radius,
      vx: Math.cos(angle) * BALL.speed,
      vy: Math.sin(angle) * BALL.speed,
    }];
  }

  /** Clears dead bricks, scores them and rebuilds the wall when the wave is empty. */
  function settle() {
    let cleared = false;
    for (const brick of state.bricks) {
      if (!brick.alive) continue;
      brick.alive = false;
      state.score += brick.tough ? 200 : 100;
      cleared = true;
    }
    if (cleared) {
      state.level += 1;
      buildWall();
      launch();
    }
  }

  /** Resolves one ball against the walls, paddle and bricks. */
  function collide(ball) {
    if (ball.x - BALL.radius < 0) {
      ball.x = BALL.radius;
      ball.vx = Math.abs(ball.vx);
    } else if (ball.x + BALL.radius > FIELD.width) {
      ball.x = FIELD.width - BALL.radius;
      ball.vx = -Math.abs(ball.vx);
    }
    if (ball.y - BALL.radius < 0) {
      ball.y = BALL.radius;
      ball.vy = Math.abs(ball.vy);
    }
    const paddleTop = state.paddle.y;
    if (ball.vy > 0 &&
        ball.y + BALL.radius >= paddleTop &&
        ball.y - BALL.radius <= paddleTop + PLAYER.height &&
        ball.x >= state.paddle.x - PLAYER.width / 2 &&
        ball.x <= state.paddle.x + PLAYER.width / 2) {
      ball.y = paddleTop - BALL.radius;
      const offset = (ball.x - state.paddle.x) / (PLAYER.width / 2);
      const speed = Math.min(BALL.maxSpeed, Math.hypot(ball.vx, ball.vy) * BALL.speedUp);
      const angle = -Math.PI / 2 + offset * 1.05;
      ball.vx = Math.cos(angle) * speed;
      ball.vy = Math.sin(angle) * speed;
    }
    for (const brick of state.bricks) {
      if (!brick.alive) continue;
      if (ball.x + BALL.radius < brick.x || ball.x - BALL.radius > brick.x + brick.width ||
          ball.y + BALL.radius < brick.y || ball.y - BALL.radius > brick.y + brick.height) continue;
      const overlapX = Math.min(ball.x + BALL.radius - brick.x, brick.x + brick.width - (ball.x - BALL.radius));
      const overlapY = Math.min(ball.y + BALL.radius - brick.y, brick.y + brick.height - (ball.y - BALL.radius));
      if (overlapX < overlapY) ball.vx = -ball.vx;
      else ball.vy = -ball.vy;
      if (brick.tough) {
        brick.cracked = true;
        brick.tough = false;
      } else {
        brick.alive = false;
        state.score += 100;
      }
      break;
    }
  }

  return {
    /** Advances one fixed step. Returns event flags for the caller. */
    step(dt, dir, pointerX, actions) {
      let events = 0;
      if (state.screen === 'title' || state.screen === 'over') {
        if (actions & ACTION_CONFIRM) {
          state.score = 0;
          state.lives = LIVES;
          state.level = 1;
          state.screen = 'play';
          buildWall();
          launch();
        }
        return events;
      }
      if (state.screen === 'paused') return events;

      const target = pointerX !== null ? pointerX : state.paddle.x + dir * PLAYER.speed * dt;
      if (pointerX === null) {
        state.paddle.x += dir * PLAYER.speed * dt;
      }
      const half = PLAYER.width / 2 + PLAYER.margin;
      state.paddle.x = Math.max(half, Math.min(FIELD.width - half, state.paddle.x));
      if (pointerX !== null) state.paddle.x = Math.max(half, Math.min(FIELD.width - half, pointerX));

      for (const ball of state.balls) {
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        collide(ball);
      }
      settle();

      state.balls = state.balls.filter((ball) => ball.y - BALL.radius < FIELD.height);
      if (state.balls.length === 0) {
        state.lives -= 1;
        events |= EVENT_LOST;
        if (state.lives <= 0) {
          state.screen = 'over';
        } else {
          launch();
        }
      }
      return events;
    },

    /** Starts or restarts the run from the title or game-over screen. */
    start() {
      state.score = 0;
      state.lives = LIVES;
      state.level = 1;
      state.screen = 'play';
      buildWall();
      launch();
    },

    /** Toggles the paused screen. */
    togglePause() {
      if (state.screen === 'play') state.screen = 'paused';
      else if (state.screen === 'paused') state.screen = 'play';
    },
  };
}
