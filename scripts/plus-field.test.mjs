import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  FLOW_SPEED, PLUS_SPACING, attachPlusField, createPlusField, fadeOpacity, flowObstacle, flowVelocity, staticPluses, stepPlusField,
} from '../src/lib/plusField.js';
import {spongeLayout} from '../src/lib/mengerSponge.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const SCREENS = [[1440, 900], [1024, 768], [390, 844]];

test('the flow centres on the cube and moves right at the set slow speed far from it', () => {
  for (const [width, height] of SCREENS) {
    const obstacle = flowObstacle(width, height);
    const layout = spongeLayout(width, height);
    assert.equal(obstacle.x, layout.centerX);
    assert.equal(obstacle.y, layout.centerY);
    assert.ok(obstacle.radius >= layout.diameter / 2, 'the flow parts outside the cube');
  }
  const obstacle = {x: 0, y: 0, radius: 100};
  const far = flowVelocity(-100000, 300, obstacle);
  assert.ok(Math.abs(far.vx - FLOW_SPEED) < 0.01 && Math.abs(far.vy) < 0.01);
  assert.ok(FLOW_SPEED <= 20, 'drift stays slow');
});

test('pluses curve around the cube: no flow into it, and they bend away in front of it', () => {
  const obstacle = {x: 0, y: 0, radius: 100};
  for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
    const x = Math.cos(angle) * 100.001, y = Math.sin(angle) * 100.001;
    const {vx, vy} = flowVelocity(x, y, obstacle);
    const radial = (vx * x + vy * y) / 100;
    assert.ok(Math.abs(radial) < 0.01, `radial flow ${radial} at angle ${angle}`);
  }
  assert.ok(flowVelocity(-150, -40, obstacle).vy < 0, 'above the axis, pluses rise over the cube');
  assert.ok(flowVelocity(-150, 40, obstacle).vy > 0, 'below the axis, pluses dip under the cube');
});

test('pluses stay visible until the cube centre, then fade out within one radius', () => {
  const obstacle = {x: 500, y: 300, radius: 200};
  assert.equal(fadeOpacity(100, obstacle), 1);
  assert.equal(fadeOpacity(500, obstacle), 1);
  const half = fadeOpacity(600, obstacle);
  assert.ok(half > 0 && half < 1);
  assert.equal(fadeOpacity(700, obstacle), 0);
});

test('over a long run, pluses never enter the cube, faded ones leave and new ones keep arriving', () => {
  for (const [width, height] of SCREENS) {
    const field = createPlusField(width, height);
    const startCount = field.pluses.length;
    for (let second = 0; second < 240; second += 1 / 30) stepPlusField(field, 1 / 30);
    const {obstacle} = field;
    for (const plus of field.pluses) {
      assert.ok(Math.hypot(plus.x - obstacle.x, plus.y - obstacle.y) > obstacle.radius * 0.97, `plus inside cube at ${plus.x},${plus.y}`);
      assert.ok(fadeOpacity(plus.x, obstacle) > 0);
    }
    assert.ok(field.pluses.some(plus => plus.x < PLUS_SPACING), 'new pluses enter on the left');
    assert.ok(field.pluses.length < startCount * 1.6, `count stays bounded (${startCount} → ${field.pluses.length})`);
    assert.ok(field.pluses.length > startCount * 0.6, `field stays full (${startCount} → ${field.pluses.length})`);
  }
});

test('reduced motion keeps the original even pattern; the hero uses the moving field instead of the static overlay', () => {
  const pluses = staticPluses(120, 60);
  assert.deepEqual(pluses.slice(0, 2), [{x: 5, y: 5, opacity: 1}, {x: 35, y: 5, opacity: 1}]);
  const hero = read('src/components/Hero.jsx');
  assert.doesNotMatch(hero, /data:image\/svg\+xml/);
  assert.match(read('src/components/HeroMengerSponge.jsx'), /<HeroPlusField paused=\{paused\}/);
  const component = read('src/components/HeroPlusField.jsx');
  assert.match(component, /PATTERN_OPACITY = 0\.018/);
  assert.match(component, /still: reduced/);
});

/** A canvas and browser stand-in that records what the field draws. */
function fakeHero({width, height, pixelRatio}) {
  const rects = [];
  const ctx = {
    transform: null,
    setTransform(...matrix) { this.transform = matrix; },
    clearRect() { rects.length = 0; },
    fillRect(x, y, w, h) { rects.push([x, y, w, h]); },
  };
  const canvas = {width: 0, height: 0, getContext: () => ctx, parentElement: {getBoundingClientRect: () => ({width, height})}};
  let frame = null, timer = null, showHero = null;
  const environment = {
    devicePixelRatio: pixelRatio,
    document: {hidden: false, addEventListener() {}, removeEventListener() {}},
    ResizeObserver: class { observe() {} disconnect() {} },
    IntersectionObserver: class { constructor(callback) { showHero = callback; } observe() {} disconnect() {} },
    requestAnimationFrame: callback => { frame = callback; return 1; },
    cancelAnimationFrame() {},
    setTimeout: callback => { timer = callback; return 1; },
    clearTimeout() {},
  };
  const runFrames = (count, frameMs) => {
    showHero([{isIntersecting: true}]);
    for (let index = 0; index < count; index++) { frame(index * frameMs); timer(); }
  };
  return {canvas, ctx, rects, environment, runFrames};
}

test('the field draws at full device resolution with pluses on whole device pixels, so its faint pluses stay visible', () => {
  const ODD_FRAME_MS = 37;
  for (const pixelRatio of [1, 2]) {
    const hero = fakeHero({width: 1440, height: 900, pixelRatio});
    const dispose = attachPlusField(hero.canvas, {environment: hero.environment});
    assert.equal(hero.canvas.width, 1440 * pixelRatio, 'no downscaled canvas to blur the arms');
    assert.equal(hero.canvas.height, 900 * pixelRatio);
    assert.deepEqual(hero.ctx.transform, [pixelRatio, 0, 0, pixelRatio, 0, 0]);
    hero.runFrames(20, ODD_FRAME_MS);
    assert.ok(hero.rects.length > 0);
    for (const [x, y] of hero.rects) {
      assert.ok(Number.isInteger(x * pixelRatio) && Number.isInteger(y * pixelRatio), `plus arm at ${x},${y} is off the pixel grid`);
    }
    dispose();
  }
});
