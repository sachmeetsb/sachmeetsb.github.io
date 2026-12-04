// The hero's background pluses drift slowly to the right and part around the
// cube like water around a stone, then fade once they have passed it.
//
// The drift follows ideal flow around a cylinder sitting where the cube is
// drawn. That flow neither bunches nor thins the pluses, so the lattice keeps
// the same even look it had as a static pattern, only bent around the cube.

import {spongeLayout} from './mengerSponge.js';

// The lattice and shape of the original static pattern (a 60px tile holding
// four pluses), so the moving field looks like the old background.
export const PLUS_SPACING = 30;
export const PLUS_OFFSET = 5;
export const PLUS_ARM = 10;
export const PLUS_THICKNESS = 2;
// Pixels per second, far from the cube.
export const FLOW_SPEED = 12;
// The flow parts at the circle that holds the cube in any rotation, so pluses never cross it.
const CLEARANCE = 1;
// Pluses fade from the cube's centre line until this many radii past it.
const FADE_RADII = 1;
// Rows this close to the cube's centre line would stall on its front face.
const MIN_AXIS_OFFSET = 4;
const FRAME_MS = 1000 / 30;
// At 1.8% opacity a plus only shows when its 2px arms land crisply on whole
// device pixels; a scaled-down canvas blurs them into the background.
const MAX_PIXEL_RATIO = 2;
// After a pause (tab switch, scroll away), resume from where the pluses were.
const MAX_STEP_SECONDS = 0.1;

export function flowObstacle(width, height) {
  const {centerX, centerY, diameter} = spongeLayout(width, height);
  return {x: centerX, y: centerY, radius: (diameter / 2) * CLEARANCE};
}

/** Velocity of ideal flow moving right at `speed`, around a cylinder at the obstacle. */
export function flowVelocity(x, y, obstacle, speed = FLOW_SPEED) {
  const dx = x - obstacle.x;
  const dy = y - obstacle.y;
  const distanceSquared = dx * dx + dy * dy;
  const radiusSquared = obstacle.radius * obstacle.radius;
  if (distanceSquared <= radiusSquared) return {vx: 0, vy: 0};
  const ratio = radiusSquared / (distanceSquared * distanceSquared);
  return {
    vx: speed * (1 - ratio * (dx * dx - dy * dy)),
    vy: -speed * ratio * 2 * dx * dy,
  };
}

/** 1 before the cube's centre line, easing to 0 one radius past it. */
export function fadeOpacity(x, obstacle) {
  const progress = (x - obstacle.x) / (obstacle.radius * FADE_RADII);
  if (progress <= 0) return 1;
  if (progress >= 1) return 0;
  const eased = progress * progress * (3 - 2 * progress);
  return 1 - eased;
}

function rowHeights(height, obstacle) {
  const rows = [];
  for (let y = PLUS_OFFSET; y < height + PLUS_SPACING; y += PLUS_SPACING) {
    const offset = y - obstacle.y;
    rows.push(Math.abs(offset) < MIN_AXIS_OFFSET ? obstacle.y + Math.sign(offset || 1) * MIN_AXIS_OFFSET : y);
  }
  return rows;
}

function insideObstacle(x, y, obstacle) {
  return Math.hypot(x - obstacle.x, y - obstacle.y) <= obstacle.radius;
}

/** The starting lattice, minus the pluses the cube covers or that would already have faded. */
export function createPlusField(width, height) {
  const obstacle = flowObstacle(width, height);
  const spawnX = -PLUS_SPACING;
  const rows = rowHeights(height, obstacle).map(y => ({y, newest: null}));
  const pluses = [];
  for (const row of rows) {
    for (let x = spawnX + PLUS_OFFSET; x < width + PLUS_SPACING; x += PLUS_SPACING) {
      if (insideObstacle(x, row.y, obstacle) || fadeOpacity(x, obstacle) === 0) continue;
      const plus = {x, y: row.y};
      pluses.push(plus);
      if (!row.newest) row.newest = plus;
    }
  }
  return {width, height, obstacle, spawnX, rows, pluses};
}

/** The original static pattern, for visitors who prefer reduced motion. */
export function staticPluses(width, height) {
  const pluses = [];
  for (let y = PLUS_OFFSET; y < height + PLUS_SPACING; y += PLUS_SPACING) {
    for (let x = PLUS_OFFSET; x < width + PLUS_SPACING; x += PLUS_SPACING) pluses.push({x, y, opacity: 1});
  }
  return pluses;
}

function advance(plus, obstacle, seconds) {
  // Midpoint step: keeps pluses on their curve around the cube instead of
  // cutting the corner into it.
  const start = flowVelocity(plus.x, plus.y, obstacle);
  const middle = flowVelocity(plus.x + start.vx * seconds / 2, plus.y + start.vy * seconds / 2, obstacle);
  plus.x += middle.vx * seconds;
  plus.y += middle.vy * seconds;
}

function spawnNewRows(field) {
  for (const row of field.rows) {
    const newest = row.newest;
    if (newest && newest.x < field.spawnX + PLUS_SPACING) continue;
    const plus = {x: (newest ? newest.x : field.spawnX + PLUS_SPACING) - PLUS_SPACING, y: row.y};
    field.pluses.push(plus);
    row.newest = plus;
  }
}

/** Moves every plus `seconds` along the flow, drops faded ones and feeds new ones in from the left. */
export function stepPlusField(field, seconds) {
  const step = Math.min(Math.max(seconds, 0), MAX_STEP_SECONDS);
  for (const plus of field.pluses) advance(plus, field.obstacle, step);
  field.pluses = field.pluses.filter(plus => fadeOpacity(plus.x, field.obstacle) > 0 && plus.x < field.width + PLUS_SPACING);
  spawnNewRows(field);
  return field;
}

/** Rounds a position to the nearest device pixel, keeping the arms sharp. */
function snapToPixel(value, pixelRatio) {
  return Math.round(value * pixelRatio) / pixelRatio;
}

function drawPluses(ctx, width, height, pluses, opacityOf, pixelRatio) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  const half = PLUS_ARM / 2;
  const halfThickness = PLUS_THICKNESS / 2;
  for (const plus of pluses) {
    const opacity = opacityOf(plus);
    if (opacity <= 0) continue;
    const x = snapToPixel(plus.x, pixelRatio);
    const y = snapToPixel(plus.y, pixelRatio);
    ctx.globalAlpha = opacity;
    ctx.fillRect(x - half, y - halfThickness, PLUS_ARM, PLUS_THICKNESS);
    ctx.fillRect(x - halfThickness, y - half, PLUS_THICKNESS, half - halfThickness);
    ctx.fillRect(x - halfThickness, y + halfThickness, PLUS_THICKNESS, half - halfThickness);
  }
  ctx.globalAlpha = 1;
}

/**
 * Animates the field on `canvas`, sized to its parent. Runs only while the
 * hero is on screen and the tab is visible. Returns a dispose function with
 * `setPaused`. With `still`, draws the original static pattern and never moves.
 */
export function attachPlusField(canvas, {paused = false, still = false, environment = window} = {}) {
  const ctx = canvas?.getContext('2d');
  const host = canvas?.parentElement;
  if (!ctx || !host) return Object.assign(() => {}, {setPaused() {}});
  const env = environment;
  let field = null, size = null, frame = null, timer = null, lastTime = null;
  let visible = false, disposed = false, motionPaused = paused;
  const running = () => !disposed && !still && !motionPaused && visible && !env.document.hidden && field;

  const draw = () => {
    if (!size) return;
    if (still) drawPluses(ctx, size.width, size.height, staticPluses(size.width, size.height), plus => plus.opacity, size.pixelRatio);
    else if (field) drawPluses(ctx, size.width, size.height, field.pluses, plus => fadeOpacity(plus.x, field.obstacle), size.pixelRatio);
  };
  const stop = () => {
    if (frame !== null) env.cancelAnimationFrame(frame);
    if (timer !== null) env.clearTimeout(timer);
    frame = timer = null;
    lastTime = null;
  };
  const tick = time => {
    frame = null;
    if (!running()) return;
    if (lastTime !== null) stepPlusField(field, (time - lastTime) / 1000);
    lastTime = time;
    draw();
    timer = env.setTimeout(() => {
      timer = null;
      if (running()) frame = env.requestAnimationFrame(tick);
    }, FRAME_MS);
  };
  const sync = () => {
    if (!running()) stop();
    else if (frame === null && timer === null) frame = env.requestAnimationFrame(tick);
  };
  const resize = () => {
    if (disposed) return;
    const {width, height} = host.getBoundingClientRect();
    if (!width || !height) { field = null; size = null; stop(); return; }
    const pixelRatio = Math.min(Math.max(env.devicePixelRatio || 1, 1), MAX_PIXEL_RATIO);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    size = {width, height, pixelRatio};
    field = still ? null : createPlusField(width, height);
    draw();
    sync();
  };
  const visibilityChange = () => (env.document.hidden ? stop() : sync());
  const resizeObserver = new env.ResizeObserver(resize);
  const intersection = new env.IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  }, {threshold: 0});
  resizeObserver.observe(host);
  intersection.observe(host);
  env.document.addEventListener('visibilitychange', visibilityChange);
  resize();

  const dispose = () => {
    disposed = true;
    stop();
    resizeObserver.disconnect();
    intersection.disconnect();
    env.document.removeEventListener('visibilitychange', visibilityChange);
  };
  dispose.setPaused = value => { motionPaused = value; sync(); };
  return dispose;
}
