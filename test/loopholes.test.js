// Tricks that play-testing found, each kept here so that it stays closed.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as engine from '../src/engine.js';

const seated = (n = 3) => {
  const game = engine.createGame('TESTS');
  for (let i = 0; i < n; i++) engine.addPlayer(game, 'abcdefgh'[i], `P${i}`);
  return game;
};
const table = (n, options = {}) => {
  const game = seated(n);
  game.autoDraw = false; // only the cards each trick costs are counted
  engine.start(game, 5, Math.random, false, false, { now: 0, ...options });
  return game;
};
const wait = (game, seconds) => { for (let i = 0; i < seconds; i++) engine.tick(game, game.clockAt + 1000); };
const size = (game, id) => game.players.find((p) => p.id === id).hand.length;

test('leaving on your turn and coming back costs what passing costs', () => {
  const game = table(3);
  const { id } = game.players[game.turn];
  engine.removePlayer(game, id);
  engine.returnPlayer(game, id);
  assert.equal(size(game, id), 6);
});

test('leaving on someone else\'s turn and coming straight back costs nothing', () => {
  const game = table(3);
  const { id } = game.players[(game.turn + 1) % 3];
  engine.removePlayer(game, id);
  engine.returnPlayer(game, id);
  assert.equal(size(game, id), 5);
});

test('sitting out turns costs a card for each, up to a full hand', () => {
  const game = table(3);
  const away = game.players[(game.turn + 1) % 3];
  engine.removePlayer(game, away.id);
  const round = () => { for (let i = 0; i < 2; i++) engine.pass(game, game.players[game.turn].id, game.turnNo); };
  round();
  engine.returnPlayer(game, away.id);
  assert.equal(away.hand.length, 6);
  assert.match(game.log.at(-1).text, /is back and drew 1 card /);
  engine.removePlayer(game, away.id);
  for (let i = 0; i < 6; i++) round();
  engine.returnPlayer(game, away.id);
  assert.equal(away.hand.length, 5 + engine.EXTRA_CARDS);
});

test('being removed by the host costs no cards', () => {
  const game = table(3);
  const { id } = game.players[game.turn];
  engine.removePlayer(game, id, Math.random, true);
  for (let i = 0; i < 4; i++) engine.pass(game, game.players[game.turn].id, game.turnNo);
  engine.returnPlayer(game, id);
  assert.equal(size(game, id), 5);
});

test('leaving for good gives the last player the win, but coming back in time does not', () => {
  const game = table(2);
  engine.removePlayer(game, 'b');
  wait(game, 100);
  engine.returnPlayer(game, 'b');
  wait(game, 60);
  assert.equal(game.phase, 'playing');
  engine.removePlayer(game, 'b');
  assert.equal(engine.viewFor(game, 'a').forfeit, true);
  wait(game, 119);
  assert.equal(game.phase, 'playing');
  wait(game, 1);
  assert.equal(game.phase, 'over');
  assert.deepEqual(game.players.map((p) => p.place), [1, 2]);
});

test('removing the only other player wins nothing', () => {
  const game = table(2);
  engine.removePlayer(game, 'b', Math.random, true);
  assert.equal(engine.viewFor(game, 'a').forfeit, false);
  wait(game, 600);
  assert.equal(game.phase, 'playing');
});

test('the host cannot skip someone who is here until they have had time', () => {
  const game = table(3);
  const skip = (away) => { const { turnNo } = game; engine.skip(game, turnNo, Math.random, away); return game.turnNo > turnNo; };
  assert.equal(skip(false), false);
  wait(game, 29);
  assert.equal(engine.viewFor(game, 'a').canSkip, false);
  assert.equal(skip(false), false);
  wait(game, 1);
  assert.equal(engine.viewFor(game, 'a').canSkip, true);
  assert.equal(skip(false), true);
  assert.equal(skip(false), false, 'the next player gets their own time');
  assert.equal(skip(true), true, 'someone away can be skipped at once');
  // With a turn limit the clock decides.
  const timed = table(3, { turnSeconds: 60 });
  wait(timed, 40);
  engine.skip(timed, timed.turnNo, Math.random, false);
  assert.equal(timed.turnNo, 1);
});

test('names cannot hide, reverse or copy each other with invisible characters', () => {
  const game = engine.createGame('TESTS');
  ['Ravi', 'Ravi\u200b', '\u3164', '\u202eivaR', '  \n ', 'రవి తేజ'].forEach((name, i) => engine.addPlayer(game, String(i), name));
  assert.deepEqual(game.players.map((p) => p.name), ['Ravi', 'Ravi 2', 'Player', 'ivaR', 'Player 2', 'రవి తేజ']);
});

test('a right answer cannot carry a note to the others', () => {
  const game = table(2);
  game.turn = 0;
  game.pile = ['brahmi'];
  game.players[0].hand = ['mahesh', 'pk'];
  assert.equal(engine.play(game, 'a', game.turnNo, 'mahesh', 'Dokudu ｇｉｖｅ ｂｒａｈｍｉ नानी 🙏'), null);
  assert.equal(game.log.at(-1).text, 'P0 matched Mahesh Babu and Brahmanandam in Dookudu (typed "Dokudu").');
});

test('everyone sees who changed the settings', () => {
  const game = seated(2);
  engine.setOptions(game, { turnSeconds: 1 }, 'b');
  const view = engine.viewFor(game, 'a');
  assert.equal(view.optionsBy, 'P1');
  assert.equal(view.options.turnSeconds, 1);
});
