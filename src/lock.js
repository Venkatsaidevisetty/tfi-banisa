// The cast list is an answer sheet, so it is closed while this browser is in a running game,
// in any tab. The game keeps the lock fresh; one that was abandoned lets go by itself.
export const LOCK_KEY = 'tfi-banisa-playing';
export const LOCK_MS = 20 * 60 * 1000;

const read = (store) => {
  try { return JSON.parse(store.getItem(LOCK_KEY)) || {}; } catch { return {}; }
};
const write = (store, rooms) => {
  try { store.setItem(LOCK_KEY, JSON.stringify(rooms)); } catch { /* private mode */ }
};

// Call with every view of a room, and with playing = false on leaving it.
export function markGame(code, playing, now = Date.now(), store = globalThis.localStorage) {
  if (!store) return;
  const rooms = read(store);
  if (playing) rooms[code] = now + LOCK_MS;
  else if (code in rooms) delete rooms[code];
  else return;
  write(store, rooms);
}

export const castLocked = (now = Date.now(), store = globalThis.localStorage) => Boolean(store)
  && Object.values(read(store)).some((until) => until > now && until <= now + LOCK_MS);
