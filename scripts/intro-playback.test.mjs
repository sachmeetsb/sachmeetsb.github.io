import test from 'node:test';
import assert from 'node:assert/strict';
import { rememberIntroSeen, shouldPlayIntro } from '../src/lib/introPlayback.js';

const ORIGIN = 'https://kartar.ai';

function memoryStorage() {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test('the intro plays for a first visit from outside the site', () => {
  assert.equal(shouldPlayIntro({ referrer: '', origin: ORIGIN, storage: memoryStorage() }), true);
  assert.equal(shouldPlayIntro({ referrer: 'https://www.google.com/', origin: ORIGIN, storage: memoryStorage() }), true);
});

test('coming back from a Labs or product page skips the intro', () => {
  for (const referrer of [`${ORIGIN}/labs/eml/`, `${ORIGIN}/products/datamind/`]) {
    assert.equal(shouldPlayIntro({ referrer, origin: ORIGIN, storage: memoryStorage() }), false);
  }
});

test('the intro plays once per tab', () => {
  const storage = memoryStorage();
  rememberIntroSeen(storage);
  assert.equal(shouldPlayIntro({ referrer: '', origin: ORIGIN, storage }), false);
});

test('blocked storage and malformed referrers fall back to playing the intro', () => {
  const blocked = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.doesNotThrow(() => rememberIntroSeen(blocked));
  assert.equal(shouldPlayIntro({ referrer: 'not a url', origin: ORIGIN, storage: blocked }), true);
});
