import { MOVIES } from './movies.js';

const squash = (s) => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');

const byName = new Map();
MOVIES.forEach((movie) => {
  [movie.title, ...movie.aliases].forEach((name) => byName.set(squash(name), movie));
});

// One typo (a wrong, missing, extra or swapped letter).
function oneEditApart(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) {
    return a.slice(i + 1) === b.slice(i + 1)
      || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  const [long, short] = a.length > b.length ? [a, b] : [b, a];
  return long.slice(i + 1) === short.slice(i);
}

export function findMovie(input) {
  const key = squash(input);
  if (!key) return null;
  if (byName.has(key)) return byName.get(key);
  if (key.length < 6) return null;
  const digits = (s) => s.replace(/\D/g, '');
  const close = new Set();
  for (const [name, movie] of byName) {
    // Sequels differ only by a number, so numbers must match exactly.
    if (digits(name) === digits(key) && oneEditApart(name, key)) close.add(movie);
  }
  return close.size === 1 ? [...close][0] : null;
}

export function suggestTitles(input, limit = 6) {
  const key = squash(input);
  if (key.length < 2) return [];
  const starts = [];
  const contains = [];
  for (const movie of MOVIES) {
    const names = [movie.title, ...movie.aliases].map(squash);
    if (names.some((n) => n.startsWith(key))) starts.push(movie);
    else if (names.some((n) => n.includes(key))) contains.push(movie);
  }
  return [...starts, ...contains].slice(0, limit);
}
