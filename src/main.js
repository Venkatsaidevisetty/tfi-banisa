import '@fontsource/ramabhadra';
import '@fontsource-variable/baloo-tammudu-2';
import '@fontsource/hind-guntur/latin-500.css';
import '@fontsource/hind-guntur/latin-700.css';
import './style.css';
import homeArt from './home.svg?raw';
import { createCard, hasPhoto, preloadPhotos } from './cards.js';
import { animate, snapshot } from './motion.js';
import { CREDITS } from './photo-credits.js';
import { CAST, CAST_IDS } from './cast.js';
import { castList } from './cast-list.js';
import { MOVIES } from './movies.js';
import { suggestTitles, titleWithYear } from './match.js';
import { HAND_SIZES, maxHand, deckIds } from './engine.js';
import { hostRoom, joinRoom, savedSeat, forgetSeat, rememberLeft, takeLeftId, possibleCode } from './net.js';

const app = document.getElementById('app');
const toastBox = document.getElementById('toast');

let session = null;
let view = null;
let selected = null;
let draft = '';
let busy = false;
let status = ''; // offline | silent (the host stopped answering) | nobody (no host ever answered)
let form = null;
let handSize = 7;
let reuse = false;
let tamil = false;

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

// GitHub Pages lets browsers keep the page for a while. If a newer build is live, load it, but never mid-game.
async function refreshIfOld() {
  if (session) return;
  try {
    const { built } = await (await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' })).json();
    if (!built || built === __BUILT__ || session || sessionStorage.getItem('tfi-banisa-refreshed') === built) return;
    sessionStorage.setItem('tfi-banisa-refreshed', built);
    const url = new URL(location.href);
    url.searchParams.set('v', Date.parse(built));
    location.replace(url);
  } catch { /* offline, or running without a build */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshIfOld(); });

const updated = () => new Date(__BUILT__).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

const roomFromUrl = () => (new URLSearchParams(location.search).get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
const setUrl = (code) => history.replaceState(null, '', code ? `?room=${code}` : location.pathname);

function resetMove() {
  selected = null;
  draft = '';
  busy = false;
  form = null;
}

function onView(next) {
  const changed = JSON.stringify(next) !== JSON.stringify(view);
  if (!changed) return;
  if (!view || next.turnNo !== view.turnNo || next.phase !== view.phase) {
    // A card picked while waiting for your turn stays picked.
    const keep = view?.phase === 'playing' && next.phase === 'playing' && view.turn !== view.me && next.hand.includes(selected) ? selected : null;
    resetMove();
    selected = keep;
  }
  view = next;
  render();
}
const onError = (message) => { busy = false; toast(message); render(); };
const onStatus = (next) => { if (next !== status) { status = next; render(); } };
function onTaken() {
  session = null;
  view = null;
  status = '';
  resetMove();
  setUrl('');
  render();
  toast('This room is now running in another tab.');
}

function leave() {
  if (session && view?.me !== 0) rememberLeft(session.code, session.id);
  session?.close();
  forgetSeat();
  session = null;
  view = null;
  status = '';
  resetMove();
  setUrl('');
  render();
}
function onRefused(message) {
  // Joining again after closing the tab: go back to the seat this browser already has in that room.
  const past = savedSeat(localStorage);
  if (!view && past && !past.host && past.code === session.code && past.id !== session.id) {
    session.close();
    session = null;
    guest(past.code, past.name, past.id);
    return;
  }
  leave();
  toast(message);
}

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

const guest = (code, name, id) => open(() => joinRoom({ code, name, id, onView, onError, onRefused, onStatus }));
const host = (name, saved) => open(() => hostRoom({ name, saved, onView, onError, onStatus, onTaken }));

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
    const room = code.value.trim().toUpperCase();
    if (!possibleCode(room)) return toast('That code has a letter or number we never use, such as O, I, L, 0 or 1. Check it with the host.');
    guest(room, value, takeLeftId(room));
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
        h('li', {}, `The game checks against ${MOVIES.length} popular movies from 2001 onwards. A title it does not know costs nothing.`))),
    h('a', { class: 'cast-link', href: '#cast' }, `Cast list: all ${CAST_IDS.length} cards and their films`),
    photoCredits(),
    h('p', { class: 'version' }, `Updated ${updated()}`)));
}

function photoCredits() {
  const link = (href, text) => h('a', { href, target: '_blank', rel: 'noopener' }, text);
  return h('details', { class: 'credits' },
    h('summary', {}, 'Photo credits'),
    h('p', {}, 'Photos come from Wikimedia Commons and are cropped and resized. Cropped versions keep the licence of the original. The people shown are not connected with this game.'),
    h('ul', {}, Object.entries(CREDITS).filter(([id]) => CAST[id] && hasPhoto(id)).map(([id, c]) => h('li', {},
      link(c.page, CAST[id].name), ` by ${c.by}, `, c.licenseUrl ? link(c.licenseUrl, c.license) : c.license))));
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
  preloadPhotos();
  const amHost = view.me === 0;
  const most = maxHand(view.players.length, deckIds(tamil).length);
  if (handSize > most) handSize = most;
  return h('section', { class: 'screen lobby' },
    h('div', { class: 'ticket' },
      h('h2', {}, 'Room code'),
      h('p', { class: 'room-code' }, view.code),
      h('button', { class: 'primary', onclick: share }, 'Share invite link'),
      h('p', { class: 'invite-url' }, inviteLink())),
    h('ul', { class: 'players' }, view.players.map((p, i) => h('li', { class: p.online ? '' : 'offline' },
      p.name, p.host && h('small', {}, ' host'), i === view.me && h('small', {}, ' (you)'),
      amHost && !p.host && h('button', { class: 'link', 'aria-label': `Remove ${p.name}`, onclick: () => session.remove(p.name) }, 'Remove')))),
    amHost
      ? h('div', { class: 'panel' },
        h('label', {}, 'Cards each ', h('select', { id: 'hand-size', onchange: (e) => { handSize = Number(e.target.value); } },
          HAND_SIZES.map((n) => h('option', { value: n, selected: n === handSize, disabled: n > most }, String(n))))),
        h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'reuse', checked: reuse, onchange: (e) => { reuse = e.target.checked; } }),
          h('span', {}, 'Allow the same movie more than once')),
        h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'tamil', checked: tamil, onchange: (e) => { tamil = e.target.checked; render(); } }),
          h('span', {}, 'Add Tamil stars who played leads in Telugu films')),
        h('button', { class: 'primary', id: 'start', disabled: view.players.length < 2, onclick: () => session.start(handSize, reuse, tamil) },
          view.players.length < 2 ? 'Waiting for a friend…' : 'Deal the cards'),
        h('p', { class: 'hint' }, 'Keep this tab open: your phone runs the game.'))
      : h('p', { class: 'hint' }, 'Waiting for the host to deal…'),
    h('button', { class: 'link', onclick: leave }, 'Leave room'));
}

// The movie box lives through redraws, so typing, the cursor and the iPhone keyboard are never disturbed.
function moveForm() {
  form ??= buildMoveForm();
  form.play.disabled = busy;
  form.play.textContent = busy ? 'Sending…' : 'Play';
  return form.element;
}

function buildMoveForm() {
  const list = h('ul', { class: 'suggestions' });
  const input = h('input', { id: 'movie', placeholder: 'Movie with both of them', 'aria-label': 'Movie with both of them', value: draft,
    autocomplete: 'off', autocorrect: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'go' });
  const play = h('button', { class: 'primary', type: 'submit', id: 'play' }, 'Play');
  const submit = () => {
    if (busy) return;
    if (!draft.trim()) return toast('Name the movie.');
    act(() => session.play(view.turnNo, selected, draft));
  };
  const suggest = () => {
    list.replaceChildren(...suggestTitles(draft).map((m) => h('li', {},
      h('button', { type: 'button', onclick: () => { draft = m.title; input.value = m.title; list.replaceChildren(); } }, titleWithYear(m)))));
  };
  input.addEventListener('input', () => { draft = input.value; suggest(); });
  const element = h('form', { class: 'move', onsubmit: (e) => { e.preventDefault(); submit(); } }, h('div', { class: 'row' }, input, play), list);
  return { element, play };
}

// Buttons stay off until the host has answered.
function act(send) {
  if (busy) return;
  busy = true;
  render();
  send();
}

function choose(id) {
  selected = id === selected ? null : id;
  render();
  // Inside the tap, so that iPhones open the keyboard.
  if (selected) document.getElementById('movie')?.focus();
}

// Makes nodes the children of parent without detaching the ones already there.
function place(parent, ...nodes) {
  const wanted = nodes.filter(Boolean);
  [...parent.childNodes].forEach((child) => { if (!wanted.includes(child)) child.remove(); });
  let at = parent.firstChild;
  for (const node of wanted) {
    if (node === at) at = at.nextSibling;
    else parent.insertBefore(node, at);
  }
  return parent;
}

const tableScreen = h('section', { class: 'screen table' });
const handArea = h('div', { class: 'hand-area' });
const handBox = h('div', { class: 'hand' });
const handCards = new Map();
// These stay on the page too, so a screen reader announces the move and keeps its place.
const lastLine = h('p', { 'aria-live': 'polite' });
const historyList = h('ul');
const historyBox = h('details', { class: 'history' }, h('summary', {}, 'Earlier moves'), historyList);

function hand() {
  for (const id of handCards.keys()) if (!view.hand.includes(id)) handCards.delete(id);
  return place(handBox, ...view.hand.map((id) => {
    if (!handCards.has(id)) handCards.set(id, createCard(CAST[id], { onclick: () => choose(id) }));
    const card = handCards.get(id);
    card.classList.toggle('selected', id === selected);
    card.setAttribute('aria-pressed', String(id === selected));
    return card;
  }));
}

function table() {
  const mine = view.turn === view.me;
  const amHost = view.me === 0;
  const current = view.players[view.turn];
  const last = view.log.at(-1);
  const picking = mine && selected;
  const alone = view.players.filter((p) => !p.left).length < 2;
  tableScreen.classList.toggle('picking', Boolean(picking));
  if (last) {
    lastLine.className = `last ${last.kind}`;
    if (lastLine.textContent !== last.text) lastLine.textContent = last.text;
  }
  historyList.replaceChildren(...[...view.log].reverse().map((entry) => h('li', { class: entry.kind }, entry.text)));
  place(handArea,
    picking && moveForm(),
    h('div', { class: 'turn-row' },
      h('h2', { class: mine ? 'your-turn' : '' }, mine ? (picking ? 'Your turn' : 'Your turn: pick a card') : `${current.name}'s turn${current.online ? '' : ' (away)'}`),
      mine && h('button', { type: 'button', id: 'pass', disabled: busy, onclick: () => act(() => session.pass(view.turnNo)) }, 'Pass and draw')),
    amHost && !mine && h('div', { class: 'host-row' },
      h('button', { class: 'link', id: 'skip', onclick: () => session.skip(view.turnNo) }, `Skip ${current.name}`),
      !current.online && h('button', { class: 'link', onclick: () => session.remove(current.name) }, `Remove ${current.name}`)),
    hand());
  return place(tableScreen,
    h('ul', { class: 'players' }, view.players.map((p, i) => h('li', { class: `${i === view.turn ? 'turn' : ''}${p.online ? '' : ' offline'}` },
      h('span', {}, i === view.me ? 'You' : `${p.name}${p.left ? ' (left)' : ''}`), h('b', {}, String(p.cards))))),
    h('div', { class: 'middle' }, picking && createCard(CAST[selected]), picking && h('span', { class: 'plus', 'aria-hidden': 'true' }, '+'), createCard(CAST[view.middle])),
    last && lastLine,
    alone && h('p', { class: 'hint' }, amHost ? 'Everyone else has left. They can come back with the same link.' : 'Everyone else has left.'),
    alone && amHost && h('button', { class: 'primary', id: 'to-lobby', onclick: () => session.again() }, 'Back to the lobby'),
    handArea,
    historyBox,
    h('button', { class: 'link', id: 'leave', onclick: () => { if (confirm(amHost ? 'Leaving ends the game for everyone. Leave?' : 'Leave the game? You can come back with the same link.')) leave(); } }, 'Leave game'));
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

const STATUS = {
  offline: 'You are offline. Reconnecting…',
  silent: 'The host is not answering. Ask them to keep the game tab open.',
  nobody: 'No answer from this room yet. Check the code, or ask the host to open the game. We will keep trying.',
};

function render() {
  const before = snapshot(app); // first, because table() reuses elements
  const focused = document.activeElement?.id;
  let screen;
  if (!view) screen = session
    ? h('section', { class: 'screen' }, h('p', { class: 'hint' }, `Looking for room ${session.code}…`), h('button', { class: 'link', onclick: leave }, 'Cancel'))
    : location.hash === '#cast' ? castList() : home();
  else screen = view.phase === 'lobby' ? lobby() : view.phase === 'over' ? over() : table();
  place(app,
    status && h('p', { class: 'banner', role: 'status' }, STATUS[status]), screen);
  if (focused && document.activeElement?.id !== focused) document.getElementById(focused)?.focus({ preventScroll: true });
  animate(app, before, view);
}

window.addEventListener('hashchange', () => { if (!session && !view) { render(); window.scrollTo(0, 0); } });

// Reloading the tab puts you back in your seat.
const seat = savedSeat(sessionStorage);
const invited = roomFromUrl();
if (seat && (!invited || invited === (seat.game?.code || seat.code))) {
  if (seat.host) host(null, seat); else guest(seat.code, seat.name, seat.id);
} else render();
refreshIfOld();
