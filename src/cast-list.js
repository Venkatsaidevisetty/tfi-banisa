// Every card in the game with the films the database gives it, for checking the data.
// Built from cast.js, movies.js and the photos at run time, so it never needs editing when they change.
import { CAST, CAST_IDS, TAMIL_IDS } from './cast.js';
import { MOVIES } from './movies.js';
import { shownTitle } from './match.js';
import { createCard, hasPhoto } from './cards.js';

const GROUPS = [['hero', 'Heroes'], ['heroine', 'Heroines'], ['support', 'Supporting cast']];

const el = (tag, className, ...children) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
};

function entry(id) {
  const person = CAST[id];
  const films = MOVIES.filter((m) => m.cast.includes(id));
  // By name, and without years: the order or the year would give answers away.
  const titles = [...new Set(films.map(shownTitle))].sort((a, b) => a.localeCompare(b));
  const notes = [person.te, person.title, TAMIL_IDS.includes(id) && person.title !== 'Tamil star' && 'Tamil star', !hasPhoto(id) && 'no photo yet'];
  const list = el('details', '',
    el('summary', '', `${films.length} ${films.length === 1 ? 'film' : 'films'}`),
    el('ol', '', ...titles.map((title) => el('li', '', title))));
  const item = el('li', 'cast-entry',
    createCard(person),
    el('div', 'cast-info', el('h3', '', person.name), el('p', '', notes.filter(Boolean).join(' · ')), list));
  item.dataset.cast = id;
  return item;
}

const backLink = () => {
  const back = el('a', '', '← Back');
  back.href = '#';
  return back;
};

export const castClosed = (why) => el('section', 'screen cast-list', backLink(), el('h2', '', 'Cast list'), el('p', 'hint', why));

export function castList() {
  const photos = CAST_IDS.filter(hasPhoto).length;
  return el('section', 'screen cast-list',
    backLink(),
    el('h2', '', 'Cast list'),
    el('p', 'hint', `${CAST_IDS.length} cards, ${MOVIES.length} films, ${photos} photos. Tap a film count to see the films.`),
    ...GROUPS.flatMap(([group, heading]) => {
      const ids = CAST_IDS.filter((id) => CAST[id].group === group);
      return [el('h3', 'cast-group', `${heading} (${ids.length})`), el('ul', '', ...ids.map(entry))];
    }));
}
