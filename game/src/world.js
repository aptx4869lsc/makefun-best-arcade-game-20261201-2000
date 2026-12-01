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
    paddle: { x: FIELD.width / 2 },
    balls: [],
    bricks: [],
  };

  function buildBricks() {
    state.bricks = [];
    const rows = Math.min(LEVEL.startRows + state.level - 1, LEVEL.maxRows);
    const totalWidth = BRICK.cols * BRICK.width + (BRICK.cols - 1) * BRICK.gap;
    const left = (FIELD.width - totalWidth) / 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < BRICK.cols; col++) {
        state.bricks.push({
          x: left + col * (BRICK.width + BRICK.gap),
          y: BRICK.top + row * (BRICK.height + BRICK.gap),
          color: BRICK.colors[row % BRICK.colors.length],
          alive: true,
        });
      }
    }
  }

  function launch() {
    state.balls = [{
      x: state.paddle.x,
      y: FIELD.groundY - PLAYER.height - BALL.radius - 2,
      vx: (random() - 0.5) * 240,
      vy: -BALL.speed,
    }];
  }

  function reset() {
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.paddle.x = FIELD.width / 2;
    state.balls = [];
    buildBricks();
  }

  function confirm() {
    if (state.screen === 'title' || state.screen === 'over') {
      reset();
      state.screen = 'play';
      launch();
    }
  }

  function togglePause() {
    if (state.screen === 'play') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'play';
  }

  function step(input, renderer) {
    if (state.screen !== 'play') return 0;
    let events = 0;

    if (input.left) state.paddle.x -= PLAYER.speed * STEP;
    if (input.right) state.paddle.x += PLAYER.speed * STEP;
    state.paddle.x = Math.max(PLAYER.width / 2, Math.min(FIELD.width - PLAYER.width / 2, state.paddle.x));

    for (const ball of state.balls) {
      ball.x += ball.vx * STEP;
      ball.y += ball.vy * STEP;
      if (ball.x < BALL.radius || ball.x > FIELD.width - BALL.radius) ball.vx *= -1;
      if (ball.y < BALL.radius) ball.vy *= -1;

      const paddleTop = FIELD.groundY - PLAYER.height;
      if (ball.y + BALL.radius >= paddleTop && ball.y < FIELD.groundY && Math.abs(ball.x - state.paddle.x) < PLAYER.width / 2 + BALL.radius) {
        ball.vy = -Math.abs(ball.vy);
        ball.y = paddleTop - BALL.radius;
      }

      for (const brick of state.bricks) {
        if (!brick.alive) continue;
        if (ball.x + BALL.radius > brick.x && ball.x - BALL.radius < brick.x + BRICK.width &&
            ball.y + BALL.radius > brick.y && ball.y - BALL.radius < brick.y + BRICK.height) {
          brick.alive = false;
          ball.vy *= -1;
          state.score += 10 * state.level;
          events |= EVENT_BRICK;
          break;
        }
      }

      if (ball.y > FIELD.height + BALL.radius) events |= EVENT_LOST;
    }

    state.balls = state.balls.filter(ball => ball.y <= FIELD.height + BALL.radius);
    if (state.balls.length === 0) {
      state.lives -= 1;
      if (state.lives <= 0) {
        state.screen = 'over';
      } else {
        launch();
      }
    }

    if (state.bricks.every(brick => !brick.alive)) {
      state.level += 1;
      buildBricks();
      launch();
      events |= EVENT_LEVEL;
    }

    return events;
  }

  return { get screen() { return state.screen; }, set screen(value) { state.screen = value; }, get score() { return state.score; }, get lives() { return state.lives; }, set lives(value) { state.lives = value; }, get level() { return state.level; }, get paddle() { return state.paddle; }, get balls() { return state.balls; }, get bricks() { return state.bricks; }, launch, confirm, togglePause, step };
}
