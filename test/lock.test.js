import test from 'node:test';
import assert from 'node:assert/strict';
import { markGame, castLocked, LOCK_MS } from '../src/lock.js';

test('the cast list is closed during a game and opens afterwards', () => {
  const data = new Map();
  const store = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  assert.equal(castLocked(0, store), false);
  markGame('AAAAA', true, 0, store);
  markGame('BBBBB', false, 0, store); // another room's lobby does not open it
  assert.equal(castLocked(1000, store), true);
  markGame('AAAAA', false, 2000, store);
  assert.equal(castLocked(2000, store), false);
  markGame('AAAAA', true, 0, store);
  assert.equal(castLocked(LOCK_MS + 1, store), false); // abandoned
});
