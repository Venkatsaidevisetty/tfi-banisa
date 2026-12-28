// Emote bubbles over the seats, and the buttons that send them. All of it lives outside the redraws
// of the game, so a bubble is never cut short by a move and a tap never disturbs typing.
import { EMOTES, EMOTE_GAP_MS, EMOTE_TABS, fitting } from './emote-list.js';
import { drawEmote } from './emote-art.js';

const KEY = 'tfi-banisa-emotes';
const SHOW_MS = 3600; // as in emotes.css
const QUICK_MS = 8000;

export const emotesOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export function setEmotes(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
  if (!on) { layer.replaceChildren(); live.clear(); }
  openTray(false);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Bubbles
const layer = el('div', 'emotes');
document.body.append(layer);
const live = new Map(); // player index → bubble

export function showEmote(from, id, name) {
  if (!emotesOn()) return;
  live.get(from)?.remove();
  const bubble = el('div', 'emote');
  bubble.dataset.emote = id;
  bubble.append(drawEmote(id), el('b', '', EMOTES[id]), el('small', '', name));
  layer.append(bubble);
  live.set(from, bubble);
  seatEmotes();
  setTimeout(() => { bubble.remove(); if (live.get(from) === bubble) live.delete(from); }, SHOW_MS);
}

// Puts each bubble over its player, or at the top of the screen with a name when the seat is out of sight.
// Call after every redraw.
export function seatEmotes() {
  if (!live.size) return;
  layer.classList.toggle('big', Boolean(document.querySelector('.board')));
  let floating = 6;
  for (const [from, bubble] of live) {
    const seat = document.querySelector(`#app [data-seat="${from}"]`)?.getBoundingClientRect();
    const seated = Boolean(seat?.width) && seat.bottom > 0 && seat.top < innerHeight;
    bubble.classList.toggle('floating', !seated);
    const { offsetWidth: width, offsetHeight: height } = bubble;
    if (seated) {
      const left = Math.min(Math.max(seat.left + seat.width / 2 - width / 2, 4), document.documentElement.clientWidth - width - 4);
      // Centred on the seat, but kept on the table, so that it hides neither the hand nor the buttons.
      const table = document.querySelector('.tabletop')?.getBoundingClientRect();
      const top = Math.min(seat.top + seat.height / 2 - height / 2, (table?.bottom ?? Infinity) - height);
      bubble.style.left = `${left + scrollX}px`;
      bubble.style.top = `${Math.max(top + scrollY, 2)}px`;
    } else {
      bubble.style.left = '6px';
      bubble.style.top = `${floating}px`;
      floating += height + 6;
    }
  }
}
addEventListener('resize', seatEmotes);

// Buttons
let send = () => false;
let coolTimer;
function emoteButton(id) {
  const button = el('button', 'emote-pick');
  button.type = 'button';
  button.dataset.send = id;
  button.setAttribute('aria-label', EMOTES[id]);
  button.append(drawEmote(id), el('b', '', EMOTES[id]));
  button.addEventListener('click', () => {
    if (bar.classList.contains('cooling') || !send(id)) return;
    openTray(false);
    bar.classList.add('cooling');
    clearTimeout(coolTimer);
    coolTimer = setTimeout(() => bar.classList.remove('cooling'), EMOTE_GAP_MS);
  });
  return button;
}

const bar = el('div', 'emote-bar');
const quick = el('div', 'emote-quick');
const tray = el('div', 'emote-tray');
tray.id = 'emote-tray';
tray.hidden = true;
const tabs = el('div', 'emote-tabs');
const pages = Object.entries(EMOTE_TABS).map(([name, ids]) => {
  const page = el('div', 'emote-page');
  page.append(...ids.map(emoteButton));
  const tab = el('button', 'emote-tab', name);
  tab.type = 'button';
  tab.addEventListener('click', () => openPage(page));
  tabs.append(tab);
  return { page, tab };
});
function openPage(shown) {
  for (const { page, tab } of pages) {
    page.hidden = page !== shown;
    tab.setAttribute('aria-pressed', String(page === shown));
  }
}
openPage(pages[0].page);
tray.append(tabs, ...pages.map(({ page }) => page));
const toggle = el('button', 'emote-toggle');
toggle.append(drawEmote('comedy'));
toggle.type = 'button';
toggle.setAttribute('aria-label', 'Send a reaction');
toggle.setAttribute('aria-controls', tray.id);
toggle.addEventListener('click', () => openTray(tray.hidden));
bar.append(quick, tray, toggle);
// Keeps the movie box focused, so the phone keyboard stays up.
bar.addEventListener('mousedown', (e) => e.preventDefault());

function openTray(open) {
  tray.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}
openTray(false);
document.addEventListener('click', (e) => { if (!tray.hidden && !bar.contains(e.target)) openTray(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') openTray(false); });

// The buttons for this screen, or null for a screen that is not a player or has emotes turned off.
export const emoteBar = (view) => (view.me >= 0 && emotesOn() ? bar : null);
export const onSend = (handler) => { send = handler; };

// Offers a few emotes that fit the latest move, for a short while.
let quickTimer;
export function suggestEmotes(prev, view) {
  if (prev?.phase !== view.phase) openTray(false);
  const over = view.phase === 'over';
  if (over && prev?.phase === 'over') return;
  const ids = fitting(prev, view);
  if (!ids) {
    if (view.phase !== prev?.phase) quick.replaceChildren();
    return;
  }
  quick.replaceChildren(...ids.map(emoteButton));
  clearTimeout(quickTimer);
  if (!over) quickTimer = setTimeout(() => quick.replaceChildren(), QUICK_MS);
}
