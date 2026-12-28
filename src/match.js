import { MOVIES } from './movies.js';
import { TELUGU, OTHER_FILMS } from './titles.js';

// Letters and digits only, in English or Telugu script.
const squash = (s) => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9\u0c00-\u0c7f]/g, '');

// Telugu titles have no fixed English spelling, so sounds that people write differently are made equal:
// Sarileru Neekevvaru and Sarileru Nikevvaru, or Sankranthiki and Sankrantiki.
const NUMBERS = { one: '1', two: '2', three: '3', ii: '2', iii: '3', number: 'no' };
const sound = (s) => squash(String(s).toLowerCase().replace(/[a-z]+/g, (word) => NUMBERS[word] || word))
  .replace(/aa/g, 'a').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u')
  .replace(/([bdgkptj])h/g, '$1').replace(/chh/g, 'ch').replace(/sh/g, 's').replace(/w/g, 'v').replace(/z/g, 'j')
  .replace(/([a-z])\1/g, '$1');

// Short names that people really use and that no rule would find.
const SHORT = { OG: 'They Call Him OG', Ega: 'Eega', 'Em Maya Chesave': 'Ye Maaya Chesave' };

const add = (map, key, movie) => {
  if (!key) return;
  const list = map.get(key) || [];
  if (!list.includes(movie)) map.set(key, [...list, movie]);
};
const beforeColon = (title) => (title.includes(':') ? title.split(':')[0] : '');

const bare = (movie) => movie.title.replace(/ \(\d{4}\)$/, '');

const byName = new Map();
// Titles first, so that another film's second name never hides a title.
MOVIES.forEach((movie) => [movie.title, TELUGU[movie.wiki] || ''].forEach((name) => add(byName, squash(name), movie)));
// "Kushi" finds every film of that name.
MOVIES.forEach((movie) => add(byName, squash(bare(movie)), movie));
MOVIES.forEach((movie) => movie.aliases.forEach((name) => add(byName, squash(name), movie)));
Object.entries(SHORT).forEach(([name, title]) => {
  const movie = byName.get(squash(title))?.[0];
  if (movie && !byName.has(squash(name))) byName.set(squash(name), [movie]);
});
// "Devara" for "Devara: Part 1", unless that is another film's name or a number.
const parts = new Map();
MOVIES.forEach((movie) => [movie.title, TELUGU[movie.wiki] || ''].forEach((name) => add(parts, squash(beforeColon(name)), movie)));
parts.forEach((movies, key) => { if (!byName.has(key) && /\D/.test(key)) byName.set(key, movies); });

const names = new Map(MOVIES.map((movie) => [movie, [movie.title, ...movie.aliases, TELUGU[movie.wiki] || ''].filter(Boolean)]));
const bySound = new Map();
names.forEach((list, movie) => list.forEach((name) => add(bySound, sound(name), movie)));

const others = new Map(OTHER_FILMS.map((title) => [squash(title), title]));
const othersBySound = new Map(OTHER_FILMS.map((title) => [sound(title), title]));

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

const digits = (s) => s.replace(/\D/g, '');

function closeTo(map, key) {
  const close = new Set();
  // Sequels differ only by a number, so numbers must match exactly.
  if (key.length >= 6) for (const [name, movies] of map) if (digits(name) === digits(key) && oneEditApart(name, key)) movies.forEach((m) => close.add(m));
  return [...close];
}

// Finds a film from our list, or the title of another film that has too few of our cards.
// Some films share a title, such as Kushi (2001) and Kushi (2023). Pass the cast being
// matched to get the film that has them; otherwise the more popular film is returned.
function search(input, cast, used = []) {
  const key = squash(input);
  if (!key) return {};
  // Among films with both cards, one not yet used in this game comes first.
  const withCast = (movies) => {
    const fits = movies.filter((m) => cast.length && cast.every((c) => m.cast.includes(c)));
    return fits.find((m) => !used.includes(m.title)) || fits[0];
  };
  const exact = byName.get(key);
  if (exact) return { movie: withCast(exact) || exact[0] };
  if (others.has(key)) return { other: others.get(key) };
  // A guess between different films is only safe when the cards settle it.
  const guess = (movies) => withCast(movies) || (new Set(movies.map(bare)).size === 1 ? movies[0] : null);
  const heard = sound(input);
  if (heard.length >= 3 && bySound.has(heard)) {
    const movie = guess(bySound.get(heard));
    if (movie) return { movie };
  }
  if (othersBySound.has(heard)) return { other: othersBySound.get(heard) };
  const movie = guess(closeTo(byName, key)) || guess(closeTo(bySound, heard));
  return movie ? { movie } : {};
}
export const findMovie = (input, cast = [], used = []) => search(input, cast, used).movie || null;
export const otherFilm = (input) => search(input, []).other?.replace(/ \(\d{4}\)$/, '') || null;

// The name as players see it. No year is ever shown: it gives answers away.
export const shownTitle = bare;

// Suggestions cannot be searched by year either, so it is dropped from every name they look through.
const undated = (name, year) => name.replace(new RegExp(`\\s*(\\(\\d{4}\\)|\\b${year})$`), '') || name;
const keys = MOVIES.map((movie) => {
  const list = names.get(movie).map((name) => undated(name, movie.year));
  return { movie, plain: list.map(squash), sounds: list.map(sound) };
});
export function suggestTitles(input, limit = 6) {
  const key = squash(input);
  if (key.length < 2) return [];
  const heard = sound(input);
  const found = [[], [], []];
  for (const { movie, plain, sounds } of keys) {
    if (plain.some((n) => n.startsWith(key))) found[0].push(movie);
    else if (heard.length > 2 && sounds.some((n) => n.startsWith(heard))) found[1].push(movie);
    else if (plain.some((n) => n.includes(key))) found[2].push(movie);
  }
  // Films that share a name are offered once; the cards decide which one is meant.
  const offered = new Map();
  for (const movie of found.flat()) if (!offered.has(bare(movie))) offered.set(bare(movie), movie);
  return [...offered.keys()].slice(0, limit);
}
