// Players talk through a public MQTT broker, so the site needs no server of its own.
// The host's browser runs the game; guests send moves and receive their own view.
import mqtt from 'mqtt';
import * as engine from './engine.js';

const BROKERS = (import.meta.env?.VITE_BROKERS
  || 'wss://broker.emqx.io:8084/mqtt,wss://broker.hivemq.com:8884/mqtt').split(',');
const ROOT = 'tfibanisa/v1';
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const PING_MS = 5000;
const STALE_MS = 16000;

const random = (n) => Array.from(crypto.getRandomValues(new Uint32Array(n)), (x) => LETTERS[x % LETTERS.length]).join('');
export const newPlayerId = () => random(20);
// The first character of a room code says which broker the room lives on.
const brokerFor = (code) => BROKERS[LETTERS.indexOf(code[0]) % BROKERS.length];

function connect(url) {
  return new Promise((resolve, reject) => {
    const client = mqtt.connect(url, { connectTimeout: 7000, reconnectPeriod: 2000, keepalive: 30 });
    const fail = () => { client.end(true); reject(new Error('Could not reach the game relay.')); };
    const timer = setTimeout(fail, 8000);
    client.once('connect', () => { clearTimeout(timer); resolve(client); });
    client.on('error', () => {});
  });
}

const send = (client, topic, message) => client.publish(topic, JSON.stringify(message), { qos: 1 });

function listen(client, topic, handler) {
  client.subscribe(topic, { qos: 1 });
  client.on('message', (_, payload) => {
    let message;
    try { message = JSON.parse(payload.toString()); } catch { return; }
    if (message && typeof message === 'object') handler(message);
  });
}

export async function hostRoom({ name, saved, onView, onError }) {
  let client;
  let game = saved?.game;
  const id = saved?.id || newPlayerId();
  if (game) client = await connect(brokerFor(game.code));
  else {
    for (let i = 0; i < BROKERS.length && !client; i++) {
      try {
        client = await connect(BROKERS[i]);
        const rest = random(4);
        game = engine.createGame(LETTERS[i] + rest);
        engine.addPlayer(game, id, name);
      } catch (error) {
        if (i === BROKERS.length - 1) throw error;
      }
    }
  }

  const base = `${ROOT}/${game.code}`;
  const seen = new Map();
  const online = (pid) => pid === id || Date.now() - (seen.get(pid) || 0) < STALE_MS;
  const sendTo = (pid) => {
    if (pid === id) onView(engine.viewFor(game, pid, online));
    else send(client, `${base}/p/${pid}`, { type: 'view', view: engine.viewFor(game, pid, online) });
  };
  const broadcast = () => {
    save({ host: true, id, game });
    game.players.forEach((p) => sendTo(p.id));
  };

  function apply(from, message) {
    let error = null;
    if (message.type === 'play') error = engine.play(game, from, message.turnNo, message.card, message.title);
    else if (message.type === 'pass') error = engine.pass(game, from, message.turnNo);
    else return;
    if (error) {
      if (from === id) onError(error);
      else send(client, `${base}/p/${from}`, { type: 'error', error });
    } else broadcast();
  }

  listen(client, `${base}/host`, (message) => {
    const from = message.id;
    if (typeof from !== 'string' || !/^[A-Z0-9]{20}$/.test(from) || from === id) return;
    seen.set(from, Date.now());
    const known = game.players.some((p) => p.id === from);
    if (message.type === 'join' && !known) {
      const error = engine.addPlayer(game, from, message.name);
      if (error) send(client, `${base}/p/${from}`, { type: 'refused', error });
      else broadcast();
    } else if (!known) send(client, `${base}/p/${from}`, { type: 'refused', error: 'You are not in this game.' });
    else if (message.type === 'join' || message.type === 'ping') sendTo(from);
    else apply(from, message);
  });
  client.on('connect', broadcast);
  const timer = setInterval(broadcast, PING_MS);
  broadcast();

  return {
    id,
    code: game.code,
    start(handSize) {
      const error = engine.start(game, handSize);
      if (error) onError(error); else broadcast();
    },
    play: (turnNo, card, title) => apply(id, { type: 'play', turnNo, card, title }),
    pass: (turnNo) => apply(id, { type: 'pass', turnNo }),
    skip(turnNo) { engine.skip(game, turnNo); broadcast(); },
    again() { engine.backToLobby(game); broadcast(); },
    close() { clearInterval(timer); client.end(true); },
  };
}

export async function joinRoom({ code, name, id = newPlayerId(), onView, onError, onRefused, onHostSilent }) {
  const client = await connect(brokerFor(code));
  const base = `${ROOT}/${code}`;
  let heard = 0;
  const startedAt = Date.now();
  const tell = (message) => send(client, `${base}/host`, { ...message, id });
  listen(client, `${base}/p/${id}`, (message) => {
    heard = Date.now();
    if (message.type === 'view') { save({ host: false, id, code, name }); onHostSilent(false); onView(message.view); }
    else if (message.type === 'error') onError(message.error);
    else if (message.type === 'refused') onRefused(message.error);
  });
  const hello = () => tell({ type: 'join', name });
  client.on('connect', hello);
  hello();
  const timer = setInterval(() => {
    if (heard) tell({ type: 'ping' }); else hello();
    if (Date.now() - (heard || startedAt) > STALE_MS) onHostSilent(true);
  }, PING_MS);

  return {
    id,
    code,
    play: (turnNo, card, title) => tell({ type: 'play', turnNo, card, title }),
    pass: (turnNo) => tell({ type: 'pass', turnNo }),
    close() { clearInterval(timer); client.end(true); },
  };
}

// The seat is kept per tab (survives a reload) and as a fallback per browser (survives closing the tab).
const KEY = 'tfi-banisa-seat';
function save(seat) {
  const text = JSON.stringify(seat);
  try { sessionStorage.setItem(KEY, text); localStorage.setItem(KEY, text); } catch { /* private mode */ }
}
export function savedSeat(store) {
  try { return JSON.parse(store.getItem(KEY)); } catch { return null; }
}
export function forgetSeat() {
  try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch { /* private mode */ }
}
