import '@fontsource/ramabhadra';
import '@fontsource-variable/baloo-tammudu-2';
import '@fontsource/hind-guntur/latin-500.css';
import '@fontsource/hind-guntur/latin-700.css';
import './style.css';
import homeArt from './home.svg?raw';
import { createCard } from './cards.js';
import { CAST } from './cast.js';
import { MOVIES } from './movies.js';
import { suggestTitles } from './match.js';
import { HAND_SIZES } from './engine.js';
import { hostRoom, joinRoom, savedSeat, forgetSeat } from './net.js';

const app = document.getElementById('app');
const toastBox = document.getElementById('toast');

let session = null;
let view = null;
let selected = null;
let draft = '';
let busy = false;
let hostSilent = false;
let handSize = 7;
let reuse = false;

// Text only ever goes in through textContent, so names from other players are safe.
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else if (value === true) node.setAttribute(key, '');
    else if (value !== false && value != null) node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}

let toastTimer;
function toast(text) {
  toastBox.textContent = text;
  toastBox.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastBox.hidden = true; }, 5000);
}

function picture() {
  const box = h('div', { class: 'home-art' });
  box.innerHTML = homeArt; // our own drawing, bundled at build time
  return box;
}

const roomFromUrl = () => (new URLSearchParams(location.search).get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
const setUrl = (code) => history.replaceState(null, '', code ? `?room=${code}` : location.pathname);

function onView(next) {
  const changed = JSON.stringify(next) !== JSON.stringify(view);
  if (!changed) return;
  if (!view || next.turnNo !== view.turnNo || next.phase !== view.phase) { selected = null; draft = ''; busy = false; }
  // Rebuilding the screen closes the iPhone keyboard, so leave it alone while someone is typing.
  const typing = view && document.activeElement?.id === 'movie' && next.turnNo === view.turnNo && next.phase === view.phase;
  view = next;
  if (!typing) render();
}
const onError = (message) => { busy = false; toast(message); render(); };
const onHostSilent = (silent) => { if (silent !== hostSilent) { hostSilent = silent; render(); } };

function leave() {
  session?.close();
  forgetSeat();
  session = null;
  view = null;
  hostSilent = false;
  setUrl('');
  render();
}
const onRefused = (message) => { leave(); toast(message); };

async function open(start) {
  if (busy) return;
  busy = true;
  render();
  try {
    session = await start();
    setUrl(session.code);
  } catch (error) {
    toast(`${error.message} Check your connection and try again.`);
  }
  busy = false;
  render();
}

const guest = (code, name, id) => open(() => joinRoom({ code, name, id, onView, onError, onRefused, onHostSilent }));
const host = (name, saved) => open(() => hostRoom({ name, saved, onView, onError }));

function home() {
  const invited = roomFromUrl();
  const past = savedSeat(localStorage);
  let lastName = '';
  try { lastName = localStorage.getItem('tfi-banisa-name') || ''; } catch { /* private mode */ }
  const name = h('input', { id: 'name', maxlength: '16', placeholder: 'Your name', 'aria-label': 'Your name', value: lastName, autocomplete: 'nickname' });
  const code = h('input', { id: 'code', maxlength: '5', placeholder: 'Room code', 'aria-label': 'Room code', value: invited, autocapitalize: 'characters', autocomplete: 'off' });
  const named = () => {
    const value = name.value.trim();
    if (!value) { toast('Enter your name first.'); name.focus(); return null; }
    try { localStorage.setItem('tfi-banisa-name', value); } catch { /* private mode */ }
    return value;
  };
  const join = () => {
    const value = named();
    if (!value) return;
    if (code.value.trim().length !== 5) return toast('Room codes have 5 characters.');
    guest(code.value.trim().toUpperCase(), value);
  };
  const create = () => { const value = named(); if (value) host(value); };
  const canRejoin = past && (!invited || invited === (past.game?.code || past.code));

  return h('section', { class: 'screen home' }, picture(), h('div', { class: 'home-main' },
    h('h1', { class: 'logo' }, 'TFI Banisa'),
    h('p', { class: 'logo-te', lang: 'te' }, 'టి.ఎఫ్.ఐ బానిస'),
    h('p', { class: 'tagline' }, 'Match the middle star with one of yours. Name the movie. Empty your hand first.'),
    h('div', { class: 'panel' },
      name,
      invited
        ? h('button', { class: 'primary', disabled: busy, onclick: join }, busy ? 'Joining…' : `Join room ${invited}`)
        : h('button', { class: 'primary', disabled: busy, onclick: create }, busy ? 'Opening…' : 'Create a room'),
      !invited && h('div', { class: 'row' }, code, h('button', { disabled: busy, onclick: join }, 'Join')),
      canRejoin && h('button', { class: 'link', disabled: busy, onclick: () => (past.host ? host(null, past) : guest(past.code, past.name, past.id)) },
        `Rejoin room ${past.game?.code || past.code}`),
      invited && h('button', { class: 'link', onclick: () => { setUrl(''); render(); } }, 'Start my own room instead')),
    h('details', { class: 'rules' },
      h('summary', {}, 'How to play'),
      h('ul', {},
        h('li', {}, 'Everyone gets a hand of TFI cast cards. One card sits in the middle.'),
        h('li', {}, 'On your turn, pick a card and name a movie that has both that person and the middle one.'),
        h('li', {}, 'Right: your card becomes the new middle card. Wrong: you draw a card.'),
        h('li', {}, 'No idea? Pass and draw. If a whole round misses, a new middle card turns up.'),
        h('li', {}, 'Each movie works once per game, unless the host allows repeats. First empty hand wins.'),
        h('li', {}, `The game checks against ${MOVIES.length} popular movies from 2001 onwards. A title it does not know costs nothing.`)))));
}

const inviteLink = () => `${location.origin}${location.pathname}?room=${view.code}`;

async function share() {
  const data = { title: 'TFI Banisa', text: `Play TFI Banisa with me. Room code ${view.code}`, url: inviteLink() };
  try {
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(data.url); toast('Invite link copied.'); }
  } catch (error) {
    if (error.name !== 'AbortError') toast(`Share this link: ${data.url}`);
  }
}

function lobby() {
  const amHost = view.me === 0;
  return h('section', { class: 'screen lobby' },
    h('div', { class: 'ticket' },
      h('h2', {}, 'Room code'),
      h('p', { class: 'room-code' }, view.code),
      h('button', { class: 'primary', onclick: share }, 'Share invite link'),
      h('p', { class: 'invite-url' }, inviteLink())),
    h('ul', { class: 'players' }, view.players.map((p, i) => h('li', { class: p.online ? '' : 'offline' },
      p.name, p.host && h('small', {}, ' host'), i === view.me && h('small', {}, ' (you)')))),
    amHost
      ? h('div', { class: 'panel' },
        h('label', {}, 'Cards each ', h('select', { id: 'hand-size', onchange: (e) => { handSize = Number(e.target.value); } },
          HAND_SIZES.map((n) => h('option', { value: n, selected: n === handSize }, String(n))))),
        h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'reuse', checked: reuse, onchange: (e) => { reuse = e.target.checked; } }),
          h('span', {}, 'Allow the same movie more than once')),
        h('button', { class: 'primary', id: 'start', disabled: view.players.length < 2, onclick: () => session.start(handSize, reuse) },
          view.players.length < 2 ? 'Waiting for a friend…' : 'Deal the cards'),
        h('p', { class: 'hint' }, 'Keep this tab open: your phone runs the game.'))
      : h('p', { class: 'hint' }, 'Waiting for the host to deal…'),
    h('button', { class: 'link', onclick: leave }, 'Leave room'));
}

function moveForm() {
  const list = h('ul', { class: 'suggestions' });
  const input = h('input', { id: 'movie', placeholder: 'Movie with both of them', 'aria-label': 'Movie with both of them', autocomplete: 'off', value: draft, enterkeyhint: 'go' });
  const submit = () => {
    if (!selected) return toast('Pick one of your cards first.');
    if (!draft.trim()) return toast('Name the movie.');
    session.play(view.turnNo, selected, draft);
  };
  const suggest = () => {
    list.replaceChildren(...suggestTitles(draft).map((m) => h('li', {},
      h('button', { type: 'button', onclick: () => { draft = m.title; input.value = m.title; list.replaceChildren(); } }, `${m.title} (${m.year})`))));
  };
  input.addEventListener('input', () => { draft = input.value; suggest(); });
  return h('form', { class: 'move', onsubmit: (e) => { e.preventDefault(); submit(); } },
    input, list,
    h('div', { class: 'row' },
      h('button', { class: 'primary', type: 'submit', id: 'play' }, 'Play card'),
      h('button', { type: 'button', id: 'pass', onclick: () => session.pass(view.turnNo) }, 'Pass and draw')));
}

function table() {
  const mine = view.turn === view.me;
  const current = view.players[view.turn];
  const last = view.log.at(-1);
  return h('section', { class: 'screen table' },
    h('ul', { class: 'players' }, view.players.map((p, i) => h('li', { class: `${i === view.turn ? 'turn' : ''}${p.online ? '' : ' offline'}` },
      h('span', {}, i === view.me ? 'You' : p.name), h('b', {}, String(p.cards))))),
    h('div', { class: 'middle' }, createCard(CAST[view.middle])),
    last && h('p', { class: `last ${last.kind}`, 'aria-live': 'polite' }, last.text),
    h('div', { class: 'hand-area' }, h('h2', { class: mine ? 'your-turn' : '' }, mine ? 'Your turn' : `${current.name}'s turn${current.online ? '' : ' (away)'}`),
    mine && moveForm(),
    view.me === 0 && !mine && h('button', { class: 'link', onclick: () => session.skip(view.turnNo) }, `Skip ${current.name}`),
    h('div', { class: 'hand' }, view.hand.map((id) => createCard(CAST[id], {
      selected: id === selected,
      onclick: () => { selected = id === selected ? null : id; render(); },
    })))),
    h('details', { class: 'history' }, h('summary', {}, 'Earlier moves'),
      h('ul', {}, [...view.log].reverse().map((entry) => h('li', { class: entry.kind }, entry.text)))),
    h('button', { class: 'link', onclick: () => { if (confirm(view.me === 0 ? 'Leaving ends the game for everyone. Leave?' : 'Leave the game?')) leave(); } }, 'Leave game'));
}

function over() {
  return h('section', { class: 'screen over' },
    h('h2', { class: 'winner' }, `${view.winner} wins!`),
    view.middle && createCard(CAST[view.middle]),
    h('ul', { class: 'players' }, view.players.map((p) => h('li', {}, h('span', {}, p.name), h('b', {}, String(p.cards))))),
    h('ul', { class: 'history' }, [...view.log].reverse().slice(0, 6).map((entry) => h('li', { class: entry.kind }, entry.text))),
    view.me === 0
      ? h('button', { class: 'primary', id: 'again', onclick: () => session.again() }, 'Play again')
      : h('p', { class: 'hint' }, 'Waiting for the host to start another round…'),
    h('button', { class: 'link', onclick: leave }, 'Leave room'));
}

function render() {
  const focused = document.activeElement?.id;
  let screen;
  if (!view) screen = session
    ? h('section', { class: 'screen' }, h('p', { class: 'hint' }, `Looking for room ${session.code}…`), h('button', { class: 'link', onclick: leave }, 'Cancel'))
    : home();
  else screen = view.phase === 'lobby' ? lobby() : view.phase === 'over' ? over() : table();
  app.replaceChildren(
    ...[hostSilent && h('p', { class: 'banner' }, 'The host is not answering. Ask them to keep the game tab open.'), screen].filter(Boolean));
  if (focused === 'movie') document.getElementById('movie')?.focus();
}

// Reloading the tab puts you back in your seat.
const seat = savedSeat(sessionStorage);
const invited = roomFromUrl();
if (seat && (!invited || invited === (seat.game?.code || seat.code))) {
  if (seat.host) host(null, seat); else guest(seat.code, seat.name, seat.id);
} else render();
