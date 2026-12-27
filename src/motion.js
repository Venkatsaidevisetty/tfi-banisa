// Animations. Each render rebuilds the page, so this remembers where things were
// just before and moves the new elements from there. Only transform and opacity
// are animated, which phones can do smoothly. Nothing here changes the game.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const OUT = 'cubic-bezier(.2,.8,.3,1)';
const BOUNCE = 'cubic-bezier(.3,1.5,.5,1)';

let lastView = null;

const move = (el, frames, options) => el?.animate(frames, { easing: OUT, fill: 'backwards', ...options });
const pop = (el, options) => move(el, [{ transform: 'scale(.6)' }, { transform: 'none' }], { duration: 360, easing: BOUNCE, ...options });
const shake = (el) => move(el, [0, -8, 7, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 380, easing: 'ease-out' });

// Slide and scale an element from an old rectangle to where it is now.
function travel(el, from, { turn = 0, ...options } = {}) {
  const to = el.getBoundingClientRect();
  if (!to.width || !from?.width) return;
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  const scale = from.width / to.width;
  if (!turn && Math.abs(x) < 1 && Math.abs(y) < 1 && Math.abs(scale - 1) < .01) return;
  // Added to whatever the element is already doing, so an interrupted move carries on smoothly.
  move(el, [
    { transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${turn}deg)` },
    { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
  ], { duration: 320, composite: 'add', ...options });
}

export function snapshot(root) {
  if (still.matches) return null;
  const rect = (el) => el.getBoundingClientRect();
  const shown = [...root.querySelectorAll('.middle .card:not(.under)')];
  const middle = shown.at(-1);
  return {
    hand: new Map([...root.querySelectorAll('.hand .card')].map((el) => [el.dataset.id, rect(el)])),
    players: [...root.querySelectorAll('.players li')].map(rect),
    picked: shown.length > 1 ? { id: shown[0].dataset.id, rect: rect(shown[0]) } : null,
    middle: middle && { el: middle, id: middle.dataset.id, rect: rect(middle) },
  };
}

function petals(root) {
  const box = document.createElement('div');
  box.className = 'petals';
  box.setAttribute('aria-hidden', 'true');
  root.append(box);
  const falls = Array.from({ length: 28 }, (_, i) => {
    const petal = document.createElement('i');
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.background = ['#a3122f', '#fff6e0', '#0d6f73', '#d81e5b'][i % 4];
    box.append(petal);
    const drift = (Math.random() - .5) * 160;
    return petal.animate([
      { transform: 'translate(0, -30px) rotate(0deg)' },
      { transform: `translate(${drift}px, ${innerHeight + 30}px) rotate(${360 + Math.random() * 540}deg)` },
    ], { duration: 2200 + Math.random() * 1800, delay: Math.random() * 900, easing: 'linear', fill: 'both' }).finished;
  });
  Promise.allSettled(falls).then(() => box.remove());
}

const wasAt = (before, id) => (before.picked?.id === id ? before.picked.rect : before.hand.get(id));

// Call after every render, with the snapshot taken just before it.
export function animate(root, before, view) {
  const prev = lastView;
  lastView = view;
  // No earlier view means a fresh page or a reload: show the game as it is.
  if (!before || !view || !prev || still.matches) return;

  const players = [...root.querySelectorAll('.players li')];

  if (view.phase === 'lobby') {
    if (prev.phase === 'lobby') {
      players.slice(prev.players.length).forEach((el) => move(el, [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320 }));
    }
    return;
  }

  if (view.phase === 'over') {
    if (prev.phase === 'over') return;
    window.scrollTo(0, 0);
    pop(root.querySelector('.winner'));
    const card = root.querySelector('.over > .card');
    if (card) travel(card, wasAt(before, view.middle) || before.middle?.rect, { turn: 12, duration: 520 });
    petals(root);
    return;
  }

  const shown = [...root.querySelectorAll('.middle .card')];
  const middle = shown.at(-1);
  const picked = shown.length > 1 ? shown[0] : null;
  const cards = [...root.querySelectorAll('.hand .card')];
  const newMove = view.turnNo !== prev.turnNo;
  if (newMove && middle.getBoundingClientRect().top < 0) window.scrollTo(0, 0);

  if (prev.phase !== 'playing') {
    window.scrollTo(0, 0);
    pop(middle);
    const from = middle.getBoundingClientRect();
    cards.forEach((el, i) => travel(el, from, { turn: -14, duration: 380, delay: 160 + i * 55 }));
    return;
  }

  // The middle card: from my hand, from another player, or off the top of the deck.
  if (view.middle !== prev.middle) {
    const played = view.players.findIndex((p, i) => p.cards < prev.players[i]?.cards);
    const from = wasAt(before, view.middle) || (played >= 0 ? before.players[played] : null);
    if (before.middle) {
      const under = before.middle.el.cloneNode(true);
      under.classList.add('under');
      under.setAttribute('aria-hidden', 'true');
      under.removeAttribute('data-id');
      middle.after(under);
      setTimeout(() => under.remove(), 460);
    }
    if (from) travel(middle, from, { turn: 10, duration: 440 });
    else move(middle, [{ transform: 'translateY(-70px) rotate(-8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 440 });
  } else travel(middle, before.middle?.rect);

  if (picked) travel(picked, wasAt(before, picked.dataset.id), { duration: 260 });

  let drawn = 0;
  for (const el of cards) {
    const old = before.hand.get(el.dataset.id);
    if (old) travel(el, old, { duration: newMove ? 320 : 160 });
    else {
      move(el, [
        { transform: 'translateY(-90px) rotate(-10deg) scale(.8)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ], { duration: 420, delay: 180 + 80 * drawn++ });
    }
  }

  if (!newMove) return;
  const last = root.querySelector('.last');
  if (view.log.at(-1)?.kind === 'bad') { shake(last); shake(middle); } else move(last, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  players.forEach((el, i) => {
    if (view.players[i].cards !== prev.players[i]?.cards) pop(el.querySelector('b'));
  });
  pop(players[view.turn], { duration: 300 });
  if (view.turn === view.me) pop(root.querySelector('.your-turn'), { duration: 420 });
}
