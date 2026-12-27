// Pure game rules. The host's browser owns the state; everyone else gets viewFor().
import { CAST, CAST_IDS, TAMIL_IDS } from './cast.js';
import { MOVIES } from './movies.js';
import { findMovie, titleWithYear } from './match.js';

export const MAX_PLAYERS = 8;
export const HAND_SIZES = [5, 7, 9];

// The largest hand everyone can be dealt in full, with one card left for the middle.
export const maxHand = (players, cards = deckIds(false).length) => HAND_SIZES.filter((n) => n * players < cards).at(-1);

export function createGame(code) {
  return { code, phase: 'lobby', players: [], handSize: 7, reuse: false, tamil: false, deck: [], pile: [], turn: 0, turnNo: 0, misses: 0, usedMovies: [], log: [], winner: null };
}

const note = (game, text, kind = 'info') => {
  game.log.push({ text, kind });
  if (game.log.length > 12) game.log.shift();
};

export function addPlayer(game, id, name) {
  if (game.players.some((p) => p.id === id)) return null;
  if (game.phase !== 'lobby') return 'That game has already started.';
  if (game.players.length >= MAX_PLAYERS) return `That room is full (${MAX_PLAYERS} players).`;
  let clean = String(name).trim().slice(0, 16) || 'Player';
  for (let n = 2; game.players.some((p) => p.name === clean); n++) clean = `${clean.replace(/ \d+$/, '')} ${n}`;
  game.players.push({ id, name: clean, hand: [] });
  note(game, `${clean} joined.`);
  return null;
}

const active = (game) => game.players.filter((p) => !p.left);

// Someone left, or the host removed them. Before the deal the seat is freed. After it, their hand is
// kept and their turns are passed over, so that they can come back.
export function removePlayer(game, id) {
  const player = game.players.find((p) => p.id === id);
  if (!player || player.left) return;
  if (game.phase === 'lobby') game.players = game.players.filter((p) => p !== player);
  else {
    player.left = true;
    if (game.phase === 'playing' && game.players[game.turn] === player) nextTurn(game);
  }
  note(game, `${player.name} left.`);
}

export function returnPlayer(game, id) {
  const player = game.players.find((p) => p.id === id);
  if (!player?.left) return;
  player.left = false;
  note(game, `${player.name} is back.`);
}

export function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The cards in play. The Tamil actors join only when the host asks for them.
export const deckIds = (tamil) => (tamil ? CAST_IDS : CAST_IDS.filter((id) => !TAMIL_IDS.includes(id)));

// A card with only a few films makes a hard opening.
const goodOpener = (id) => CAST[id].group !== 'support' && MOVIES.filter((m) => m.cast.includes(id)).length >= 12;

export function start(game, handSize = game.handSize, random = Math.random, reuse = false, tamil = false) {
  if (game.players.length < 2) return 'You need at least 2 players.';
  game.reuse = reuse === true;
  game.tamil = tamil === true;
  game.handSize = Math.min(HAND_SIZES.includes(handSize) ? handSize : 7, maxHand(game.players.length, deckIds(game.tamil).length));
  let deck = shuffle(deckIds(game.tamil), random);
  // Open on a star with plenty of films, so the first turn is playable.
  const first = deck.find(goodOpener);
  deck = deck.filter((id) => id !== first);
  game.players.forEach((p) => { p.hand = deck.splice(0, game.handSize); });
  Object.assign(game, { phase: 'playing', deck, pile: [first], turn: Math.floor(random() * game.players.length), turnNo: 1, misses: 0, usedMovies: [], log: [], winner: null });
  note(game, `Cards dealt. ${game.players[game.turn].name} goes first.${game.tamil ? ' Tamil stars are in the deck.' : ''}${game.reuse ? ' Movies can be used again.' : ''}`);
  return null;
}

function refill(game, random) {
  if (game.deck.length || game.pile.length < 2) return;
  const top = game.pile.pop();
  game.deck = shuffle(game.pile, random);
  game.pile = [top];
}

function draw(game, player, random) {
  refill(game, random);
  if (game.deck.length) player.hand.push(game.deck.shift());
}

function nextTurn(game) {
  if (!active(game).length) return;
  do game.turn = (game.turn + 1) % game.players.length; while (game.players[game.turn].left);
  game.turnNo++;
}

// A turn that sheds no card. A full round of them turns up a new middle card.
function miss(game, player, random) {
  draw(game, player, random);
  game.misses++;
  if (game.misses >= active(game).length) {
    refill(game, random);
    if (game.deck.length) {
      game.pile.push(game.deck.shift());
      note(game, `Nobody could match. New middle card: ${CAST[game.pile.at(-1)].name}.`);
    }
    game.misses = 0;
  }
  nextTurn(game);
}

const turnError = (game, id, turnNo) => {
  if (game.phase !== 'playing') return 'The game is not running.';
  if (game.players[game.turn].id !== id) return 'It is not your turn.';
  if (turnNo !== game.turnNo) return 'That turn is over.';
  return null;
};

// Returns an error message for moves that cost nothing, otherwise null.
export function play(game, id, turnNo, card, title, random = Math.random) {
  const error = turnError(game, id, turnNo);
  if (error) return error;
  const player = game.players[game.turn];
  if (!player.hand.includes(card)) return 'You do not hold that card.';
  const middle = game.pile.at(-1);
  const movie = findMovie(title, [card, middle]);
  if (!movie) return `"${String(title).slice(0, 60)}" is not in our movie list. Try another film.`;
  if (!game.reuse && game.usedMovies.includes(movie.title)) return `${movie.title} was already used in this game.`;
  const absent = [card, middle].filter((c) => !movie.cast.includes(c)).map((c) => CAST[c].name);
  if (absent.length) {
    note(game, `${player.name} tried ${CAST[card].name} with ${movie.title}. Our cast list does not have ${absent.join(' or ')} in it. One card drawn.`, 'bad');
    miss(game, player, random);
    return null;
  }
  player.hand.splice(player.hand.indexOf(card), 1);
  game.pile.push(card);
  game.usedMovies.push(movie.title);
  game.misses = 0;
  note(game, `${player.name} matched ${CAST[card].name} and ${CAST[middle].name} in ${titleWithYear(movie)}.`, 'good');
  if (!player.hand.length) {
    game.phase = 'over';
    game.winner = player.name;
    note(game, `${player.name} wins!`, 'good');
  } else nextTurn(game);
  return null;
}

export function pass(game, id, turnNo, random = Math.random) {
  const error = turnError(game, id, turnNo);
  if (error) return error;
  const player = game.players[game.turn];
  note(game, `${player.name} passed and drew a card.`);
  miss(game, player, random);
  return null;
}

// Host only: move past someone who has dropped out.
export function skip(game, turnNo) {
  if (game.phase !== 'playing' || turnNo !== game.turnNo) return;
  note(game, `The host skipped ${game.players[game.turn].name}.`);
  nextTurn(game);
}

export function backToLobby(game) {
  Object.assign(game, { phase: 'lobby', deck: [], pile: [], usedMovies: [], log: [], winner: null, misses: 0 });
  game.players = active(game);
  game.players.forEach((p) => { p.hand = []; });
}

// What one player may see: their own hand, and only card counts for the others.
export function viewFor(game, id, online = () => true) {
  const me = game.players.findIndex((p) => p.id === id);
  return {
    code: game.code,
    phase: game.phase,
    handSize: game.handSize,
    reuse: game.reuse,
    tamil: game.tamil,
    me,
    turn: game.turn,
    turnNo: game.turnNo,
    middle: game.pile.at(-1) ?? null,
    hand: me < 0 ? [] : game.players[me].hand,
    players: game.players.map((p, i) => ({ name: p.name, cards: p.hand.length, online: !p.left && online(p.id), left: Boolean(p.left), host: i === 0 })),
    log: game.log,
    winner: game.winner,
  };
}
