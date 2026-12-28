// The emotes players can send, and the rules the host applies to them. They never touch the game itself.
// Each nods to a well-known Telugu film line or meme. The drawings are in emote-art.js.
export const EMOTES = {
  mass: 'Thaggede le!', // Pushpa
  naatu: 'Naatu!', // RRR
  balayya: 'Jai Balayya!', // the cheer from the stalls
  mindblock: 'Mind block!', // Pokiri
  commit: 'Commit ayya!', // Pokiri
  kiraak: 'Adbhutam!', // Khaleja
  hint: 'Neelo nannu chusa!', // Ee Nagaraniki Emaindi
  flop: 'Em torture ra!', // Ee Nagaraniki Emaindi
  comedy: 'Comedy!',
  ayyo: 'Ayyo!',
  dandam: 'Dandam!',
  interval: 'Interval!',
};
export const isEmote = (id) => typeof id === 'string' && Object.hasOwn(EMOTES, id);

export const EMOTE_GAP_MS = 2000; // how long a player waits between two emotes

// The host's check. Messages can bunch up on the way, so it is a little less strict than the buttons.
export function emoteGate(gap = EMOTE_GAP_MS * 0.6) {
  const last = new Map();
  return (from, now = Date.now()) => {
    if (now - (last.get(from) ?? -Infinity) < gap) return false;
    last.set(from, now);
    return true;
  };
}

// The entries added to the log since an earlier view. The log drops its oldest entries.
export function newEntries(before, after) {
  for (let k = 0; k <= before.length; k++) {
    const kept = before.slice(k);
    if (kept.every((entry, i) => entry.text === after[i]?.text)) return after.slice(kept.length);
  }
  return after;
}

// Emotes that fit what just happened, or null when nothing worth reacting to did.
export function fitting(prev, view) {
  if (view.phase === 'over') return view.players[view.me]?.place === 1 ? ['naatu', 'balayya', 'mass'] : ['balayya', 'dandam', 'ayyo'];
  if (view.phase !== 'playing' || prev?.phase !== 'playing') return null;
  const mine = prev.turn === prev.me;
  for (const { text, kind } of newEntries(prev.log, view.log)) {
    if (kind === 'good') return mine ? ['mass', 'commit', 'naatu'] : ['balayya', 'kiraak', 'mindblock'];
    if (/ ran out of time /.test(text)) return mine ? ['ayyo', 'mindblock', 'dandam'] : ['interval', 'comedy', 'flop'];
    if (kind === 'bad') return mine ? ['mindblock', 'ayyo', 'dandam'] : ['flop', 'comedy', 'mindblock'];
    if (/ used a (\w+ )?hint/.test(text)) return mine ? ['dandam', 'commit', 'ayyo'] : ['hint', 'comedy', 'flop'];
    if (/ passed| missed the turn/.test(text)) return mine ? ['ayyo', 'commit', 'dandam'] : ['interval', 'hint', 'comedy'];
  }
  return null;
}
