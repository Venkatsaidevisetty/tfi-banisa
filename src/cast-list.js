// Every card in the game with the films the database gives it, for checking the data.
// Built from cast.js, movies.js and the photos at run time, so it never needs editing when they change.
import { CAST, CAST_IDS, TAMIL_IDS } from './cast.js';
import { MOVIES } from './movies.js';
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
  const films = MOVIES.filter((m) => m.cast.includes(id)).sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
  const notes = [person.te, person.title, TAMIL_IDS.includes(id) && person.title !== 'Tamil star' && 'Tamil star', !hasPhoto(id) && 'no photo yet'];
  const list = el('details', '',
    el('summary', '', `${films.length} ${films.length === 1 ? 'film' : 'films'}`),
    el('ol', '', ...films.map((m) => el('li', '', /\(\d{4}\)$/.test(m.title) ? m.title : `${m.title} (${m.year})`))));
  const item = el('li', 'cast-entry',
    createCard(person),
    el('div', 'cast-info', el('h3', '', person.name), el('p', '', notes.filter(Boolean).join(' · ')), list));
  item.dataset.cast = id;
  return item;
}

export function castList() {
  const photos = CAST_IDS.filter(hasPhoto).length;
  const back = el('a', '', '← Back');
  back.href = '#';
  return el('section', 'screen cast-list',
    back,
    el('h2', '', 'Cast list'),
    el('p', 'hint', `${CAST_IDS.length} cards, ${MOVIES.length} films, ${photos} photos. Tap a film count to see the films.`),
    ...GROUPS.flatMap(([group, heading]) => {
      const ids = CAST_IDS.filter((id) => CAST[id].group === group);
      return [el('h3', 'cast-group', `${heading} (${ids.length})`), el('ul', '', ...ids.map(entry))];
    }));
}
