import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { emoteGate, fitting, isEmote, newEntries, EMOTES } from '../src/emote-list.js';

const log = (...texts) => texts.map((t) => (typeof t === 'string' ? { text: t, kind: 'info' } : t));
const view = (over) => ({ phase: 'playing', me: 0, turn: 1, players: [{}, {}], log: log('Cards dealt.'), ...over });

test('the host lets one emote through at a time from each player', () => {
  const may = emoteGate(1000);
  assert.ok(may('a', 0));
  assert.ok(!may('a', 900));
  assert.ok(may('b', 900));
  assert.ok(may('a', 1000));
});

test('only known emotes count', () => {
  assert.ok(isEmote('mass'));
  for (const bad of ['nope', 'toString', null, 5, {}]) assert.ok(!isEmote(bad));
});

test('new log entries are found, also when old ones have dropped off or repeat', () => {
  assert.deepEqual(newEntries(log('a', 'b'), log('a', 'b', 'c')).map((e) => e.text), ['c']);
  assert.deepEqual(newEntries(log('a', 'b', 'c'), log('b', 'c', 'd')).map((e) => e.text), ['d']);
  assert.deepEqual(newEntries(log('a', 'a'), log('a', 'a', 'a')).map((e) => e.text), ['a']);
  assert.deepEqual(newEntries(log('a'), log('a')), []);
});

test('suggestions fit the move and always exist', () => {
  const after = (entry, extra) => fitting(view(extra), view({ ...extra, log: [...log('Cards dealt.'), entry] }));
  assert.ok(after({ text: 'Ravi used a hint.', kind: 'info' }).includes('hint'));
  assert.ok(after({ text: 'Ravi used a 3rd hint and drew a card.', kind: 'info' }).includes('hint'));
  assert.ok(after({ text: 'Ravi tried X with Y.', kind: 'bad' }).includes('flop'));
  assert.ok(after({ text: 'Ravi ran out of time and drew a card.', kind: 'bad' }).includes('interval'));
  assert.ok(!after({ text: 'Me tried X with Y.', kind: 'bad' }, { turn: 0 }).includes('flop'));
  assert.equal(after({ text: 'Ravi left.', kind: 'info' }), null);
  assert.equal(fitting(null, view()), null);
  const all = [after({ text: 'x', kind: 'good' }), fitting(view(), view({ phase: 'over' }))].flat();
  assert.ok(all.every((id) => EMOTES[id]));
});

test('every emote has a drawing and a movement', () => {
  const art = readFileSync(new URL('../src/emote-art.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/emotes.css', import.meta.url), 'utf8');
  for (const id of Object.keys(EMOTES)) {
    assert.ok(art.includes(`\n  ${id}: [`), id);
    assert.ok(css.includes(`.art-${id} `), id);
  }
});
