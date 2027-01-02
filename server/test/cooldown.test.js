import test from 'node:test';
import assert from 'node:assert/strict';
import { secondsUntilRetake } from '../src/cooldown.js';

test('no wait when there was no earlier attempt', () => {
  assert.equal(secondsUntilRetake(undefined), 0);
});

test('no wait after a pass', () => {
  assert.equal(secondsUntilRetake({ passed: true, age_seconds: 1 }), 0);
});

test('full wait right after a failed attempt', () => {
  assert.equal(secondsUntilRetake({ passed: false, age_seconds: 0 }), 600);
});

test('wait shrinks as time passes', () => {
  assert.equal(secondsUntilRetake({ passed: false, age_seconds: 300 }), 300);
});

test('no wait once the cooldown is over', () => {
  assert.equal(secondsUntilRetake({ passed: false, age_seconds: 700 }), 0);
});

test('a custom cooldown length is respected', () => {
  assert.equal(secondsUntilRetake({ passed: false, age_seconds: 10 }, 60), 50);
});
