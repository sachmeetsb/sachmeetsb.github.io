import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildNainaGuide, NAINA_CALL_SETTINGS, TOUR_GUIDE_RULES} from '../src/lib/nainaGuide.js';
import {products} from '../src/data/portfolio.js';
import {productIndustries} from '../src/data/productIndustries.js';
import {labs} from '../src/data/labs.js';

const guide = buildNainaGuide({products, industries: productIndustries, labs});

test('Naina can describe every public product and Labs page', () => {
  for (const product of products) {
    assert.ok(guide.includes(`${product.name} (`), product.name);
    assert.ok(guide.includes(product.description.split('. ')[0].replace(/\.$/, '')), `${product.name} description`);
  }
  for (const lab of labs) assert.ok(guide.includes(lab.shortTitle), lab.shortTitle);
  assert.match(guide, /60-minute video call/);
});

test('the guide stays far smaller than the old page dump, for a faster reply', () => {
  assert.ok(guide.length < 6000, `guide is ${guide.length} characters`);
});

test('Naina listens, notes and guides rather than selling', () => {
  assert.match(TOUR_GUIDE_RULES, /tour guide/);
  assert.match(TOUR_GUIDE_RULES, /Never push/);
  assert.match(TOUR_GUIDE_RULES, /Take notes/);
  assert.match(TOUR_GUIDE_RULES, /Mention booking only if/);
  assert.equal(NAINA_CALL_SETTINGS.stopSpeakingPlan.numWords, 0, 'she stops as soon as the visitor speaks');
  assert.equal(NAINA_CALL_SETTINGS.analysisPlan.structuredDataPlan.enabled, true);
});

test('the rules arrive silently at call start and Naina lives in the navbar', () => {
  const call = readFileSync(new URL('../src/lib/useVapiCall.js', import.meta.url), 'utf8');
  assert.match(call, /content: TOUR_GUIDE_RULES \},\n\s*triggerResponseEnabled: false/);
  assert.match(call, /\.\.\.NAINA_CALL_SETTINGS/);
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /FollowOrb|Talk to Naina/);
  assert.match(readFileSync(new URL('../src/components/Navbar.jsx', import.meta.url), 'utf8'), /<NainaButton/);
  assert.doesNotMatch(readFileSync(new URL('../src/components/Hero.jsx', import.meta.url), 'utf8'), /sachmeet\.jpg|Naina/);
});
