// How players connect: rooms of 2 to 8, reloads, second tabs, lost signal, sleeping phones and repeated messages.
// Real browser pages talk through a local relay that can cut, silence or repeat any one player's connection.
//   node test/connect.js            all scenarios in Chrome (BROWSER=webkit for Safari's engine)
//   ONLY=signal node test/connect.js   only the scenarios with that word in their name
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import { Duplex } from 'node:stream';
import assert from 'node:assert/strict';
import { Aedes } from 'aedes';
import { WebSocketServer } from 'ws';
import { chromium, webkit } from 'playwright-core';

const OUT = 'dist-connect';
const SITE = 'http://127.0.0.1:8894/';
const isWebkit = process.env.BROWSER === 'webkit';
if (!process.env.NO_BUILD) execSync(`npx vite build --outDir ${OUT}`, { stdio: 'ignore', env: { ...process.env, VITE_BROKERS: 'ws://127.0.0.1:8893' } });

// Every device has its own user agent, which is how the relay knows whose connection it is.
const lines = new Map(); // device -> { cut, sockets }
const line = (device) => {
  if (!lines.has(device)) lines.set(device, { cut: false, sockets: new Set() });
  return lines.get(device);
};
const cut = (device) => { line(device).cut = true; line(device).sockets.forEach((s) => s.terminate()); };
const mend = (device) => { line(device).cut = false; };
// The connection stays open but nothing gets through, as when a phone moves from Wi-Fi to mobile data.
const silence = (device) => line(device).sockets.forEach((s) => { s.silent = true; s.pause(); });

const broker = await Aedes.createBroker();
let repeatRoom = null; // every message in this room arrives twice
const sent = []; // { topic, message }
broker.authorizePublish = (client, packet, done) => {
  if (packet.topic.startsWith('tfibanisa')) {
    sent.push({ topic: packet.topic, message: JSON.parse(packet.payload.toString()) });
    if (repeatRoom && packet.topic.includes(repeatRoom)) {
      setTimeout(() => broker.publish({ topic: packet.topic, payload: packet.payload, qos: 0 }), 30);
    }
  }
  done(null);
};
const ws = new WebSocketServer({ port: 8893, verifyClient: ({ req }) => !line(req.headers['user-agent']).cut });
ws.on('connection', (socket, req) => {
  const { sockets } = line(req.headers['user-agent']);
  sockets.add(socket);
  const stream = new Duplex({
    read() {},
    write(chunk, _, done) { if (!socket.silent && socket.readyState === 1) socket.send(chunk); done(); },
    destroy(error, done) { socket.terminate(); done(error); },
  });
  stream.on('error', () => {});
  socket.on('message', (data) => { if (!socket.silent) stream.push(data); });
  socket.on('error', () => {});
  socket.on('close', () => { sockets.delete(socket); stream.push(null); stream.destroy(); });
  broker.handle(stream);
});
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp' };
const web = createServer(async (req, res) => {
  const path = req.url.split('?')[0].replace(/^\//, '') || 'index.html';
  try {
    const body = await readFile(`${OUT}/${path}`);
    res.writeHead(200, { 'content-type': types[path.split('.').pop()] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404).end(); }
}).listen(8894);

const browser = isWebkit ? await webkit.launch()
  : await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const errors = [];
let devices = 0;

function watch(page) {
  page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  return page;
}
async function phone(url = SITE) {
  const device = `phone-${++devices}`;
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: device });
  const page = watch(await context.newPage());
  page.device = device;
  await page.goto(url);
  return page;
}
// Another tab of the same browser.
async function tab(page, url = SITE) {
  const next = watch(await page.context().newPage());
  next.device = page.device;
  await next.goto(url);
  return next;
}
const invite = (code) => `${SITE}?room=${code}`;
async function join(page, code, name) {
  await page.fill('#name', name);
  await page.click(`text=Join room ${code}`);
}
async function room(names, { screen = false } = {}) {
  const host = await phone();
  if (screen) await host.click('#big-screen');
  else {
    await host.fill('#name', names[0]);
    await host.click('text=Create a room');
  }
  const code = await host.textContent('.room-code');
  const guests = [];
  for (const name of screen ? names : names.slice(1)) {
    const page = await phone(invite(code));
    await join(page, code, name);
    await page.waitForSelector('.lobby');
    guests.push(page);
  }
  await seats(host, names.length);
  return { host, guests, code, players: screen ? guests : [host, ...guests] };
}
const seats = (page, n) => page.waitForFunction((want) => document.querySelectorAll('.players li').length === want, n);
const allReady = async (players, next = '.table') => {
  for (const p of players) await p.click('#ready');
  for (const p of players) await p.waitForSelector(next);
};
const cards = (page) => page.$$eval('.hand .card', (list) => list.map((c) => c.dataset.id));
// The host's own record of the game.
const state = (host) => host.evaluate(() => JSON.parse(localStorage.getItem('tfi-banisa-seat')).game);
// Saves other text as the host's record and reloads in the same step, so that the running game cannot save over it.
const reloadWith = (host, text, stores) => Promise.all([
  host.waitForEvent('load'),
  host.evaluate(([value, names]) => {
    setTimeout(() => {
      for (const name of names) window[name].setItem('tfi-banisa-seat', value);
      location.reload();
    });
  }, [text, stores]),
]);
// Changes the host's record, as if the game had reached that point, and reloads the host.
const edit = async (host, change) => {
  const seat = JSON.parse(await host.evaluate(() => sessionStorage.getItem('tfi-banisa-seat')));
  change(seat.game);
  await reloadWith(host, JSON.stringify(seat), ['sessionStorage', 'localStorage']);
};
const endGame = (host) => edit(host, (game) => { game.gameMinutes = 1; game.gameEndsAt = game.clockAt - 1; });
async function onTurn(players) {
  for (let i = 0; i < 150; i++) {
    for (const p of players) if (await p.locator('#pass:not([disabled])').count()) return p;
    await players[0].waitForTimeout(100);
  }
  throw new Error('nobody has the turn');
}
const total = (game) => game.players.reduce((n, p) => n + p.hand.length, 0) + game.deck.length + game.pile.length;
const until = async (check, what, ms = 15000) => {
  for (const end = Date.now() + ms; Date.now() < end;) {
    if (await check()) return;
    await new Promise((r) => { setTimeout(r, 100); });
  }
  throw new Error(`timed out: ${what}`);
};
const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });

const scenarios = {};

for (const n of [2, 3, 4, 5, 6, 7, 8]) {
  scenarios[`room of ${n}: join, deal, play, next game`] = async () => {
    const names = Array.from({ length: n }, (_, i) => `P${i + 1}`);
    const host = await phone();
    await host.fill('#name', names[0]);
    await host.click('text=Create a room');
    const code = await host.textContent('.room-code');
    // Everyone joins at the same moment, half by link and half by typing the code in small letters.
    const guests = await Promise.all(names.slice(1).map(async (name, i) => {
      const page = await phone(i % 2 ? SITE : invite(code));
      await page.fill('#name', name);
      if (i % 2) { await page.fill('#code', code.toLowerCase()); await page.click('text="Join"'); } else await page.click(`text=Join room ${code}`);
      await page.waitForSelector('.lobby');
      return page;
    }));
    const players = [host, ...guests];
    for (const p of players) await seats(p, n);
    if (n === 8) {
      const ninth = await phone(invite(code));
      await join(ninth, code, 'P9');
      await ninth.waitForSelector('text=That room is full');
      await ninth.waitForSelector('.home');
    }
    // Everyone taps Ready at once.
    await Promise.all(players.map((p) => p.click('#ready')));
    for (const p of players) await p.waitForSelector('.table');
    const game = await state(host);
    assert.equal(game.players.length, n);
    assert.equal(total(game), new Set([...game.players.flatMap((p) => p.hand), ...game.deck, ...game.pile]).size);
    for (const p of players) assert.equal((await p.locator('.tabletop .players li').count()), n);
    for (let i = 0; i < n + 1; i++) {
      const before = (await state(host)).turnNo;
      await (await onTurn(players)).click('#pass');
      await until(async () => (await state(host)).turnNo > before, 'a pass to count');
    }
    await endGame(host);
    for (const p of players) await p.waitForSelector('.over');
    // The next game starts from the results, once everyone is ready.
    await allReady(players);
    const next = await state(host);
    assert.equal(next.players.length, n);
    assert.ok(next.players.every((p) => p.hand.length >= 5 && !p.place));
  };
}

scenarios['table screen: 8 phones, host holds no cards, screen reloads'] = async () => {
  const { host, players } = await room(Array.from({ length: 8 }, (_, i) => `T${i + 1}`), { screen: true });
  await allReady(players);
  await host.waitForSelector('.table.board');
  assert.equal(await host.locator('.hand .card, #ready').count(), 0);
  const before = (await state(host)).players.map((p) => p.hand);
  await host.reload();
  await host.waitForSelector('.table.board .middle .card');
  assert.deepEqual((await state(host)).players.map((p) => p.hand), before);
  await endGame(host);
  await host.waitForSelector('.over');
  await allReady(players);
  await host.waitForSelector('.table.board');
};

scenarios['table screen: everyone leaves and two of three come back'] = async () => {
  const { host, guests, code } = await room(['A', 'B', 'C'], { screen: true });
  await host.selectOption('#turn-seconds', '0');
  await allReady(guests);
  await host.waitForSelector('.table');
  for (const p of guests) await p.click('#leave');
  await until(async () => (await state(host)).players.every((p) => p.left), 'all to leave');
  const game = await state(host);
  const back = guests.filter((_, i) => i !== game.turn); // the one whose turn it was stays away
  for (const p of back) { await p.goto(invite(code)); await join(p, code, 'x'); await p.waitForSelector('.table'); }
  await onTurn(back);
};

scenarios['host opens their own invite link in a second tab'] = async () => {
  const { host, guests, code } = await room(['Host', 'Ravi']);
  const second = await tab(host, invite(code));
  await join(second, code, 'Host');
  await second.waitForSelector('.lobby #start'); // the host's own seat, not a second player
  await seats(second, 2);
  await host.waitForSelector('text=now running in another tab');
  await allReady([second, guests[0]]);
};

scenarios['guest opens the invite link again in a second tab'] = async () => {
  const { host, guests, code } = await room(['Host', 'Ravi', 'Sita']);
  const second = await tab(guests[0], invite(code));
  await guests[0].close();
  await join(second, code, 'Ravi');
  await second.waitForSelector('.lobby');
  await pause(1000);
  await seats(host, 3);
  await allReady([host, second, guests[1]]);
};

// The same person in another browser, where nothing is saved. The page left behind falls silent or stays hidden.
const hide = (page, value = 'hidden') => page.evaluate((state) => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
  document.dispatchEvent(new Event('visibilitychange'));
}, value);
const names = async (host) => (await state(host)).players.filter((p) => !p.left).map((p) => p.name);
scenarios['a guest moves from WhatsApp to Safari and has one seat'] = async () => {
  const { host, guests: [old, sita], code } = await room(['Host', 'Vicky', 'Sita']);
  await old.click('#ready');
  await old.context().close();
  const safari = await phone(invite(code));
  await join(safari, code, 'vicky ');
  await safari.waitForSelector('.lobby');
  await until(async () => (await names(host)).join() === 'Host,Sita,Vicky', 'one Vicky', 25000);
  await allReady([host, sita, safari]);
  assert.equal((await state(host)).players.length, 3);
};

scenarios['a guest moves to a private tab after Ready, and the old seat is not played'] = async () => {
  const { host, guests: [old, sita], code } = await room(['Host', 'Vicky', 'Sita']);
  for (const p of [host, sita, old]) if (p !== sita) await p.click('#ready');
  await hide(old); // still running in the background
  const next = await phone(invite(code));
  await join(next, code, 'Vicky');
  await next.waitForSelector('.lobby');
  await next.click('#ready');
  await sita.click('#ready');
  await next.waitForSelector('.table');
  await until(async () => (await names(host)).join() === 'Host,Sita,Vicky 2', 'the old seat to be passed over', 25000);
  await pause(6000);
  assert.equal((await names(host)).length, 3, 'the hidden tab came back');
};

scenarios['two people called Vicky both keep their seats'] = async () => {
  const { host, guests: [one, two] } = await room(['Host', 'Vicky', 'Vicky']);
  await pause(24000); // both are here
  await hide(one); // then one of them reads a message
  await pause(22000);
  assert.deepEqual(await names(host), ['Host', 'Vicky', 'Vicky 2']);
  await hide(one, 'visible');
  await allReady([host, one, two]);
};

scenarios['a namesake who arrives while Vicky is away does not get their seat'] = async () => {
  const { host, guests: [vicky], code } = await room(['Host', 'Vicky']);
  await hide(vicky);
  await pause(17000);
  const other = await phone(invite(code));
  await join(other, code, 'Vicky');
  await other.waitForSelector('.lobby');
  await until(async () => (await names(host)).length === 2, 'the silent seat to be given up', 25000);
  await hide(vicky, 'visible'); // the first one was a different person: let back in
  await until(async () => (await names(host)).join() === 'Host,Vicky,Vicky 2', 'both', 15000);
  await allReady([host, vicky, other]);
};

scenarios['host rejoins from a tab opened long ago, without losing moves'] = async () => {
  const { host, guests } = await room(['Host', 'Ravi']);
  await allReady([host, ...guests]);
  const old = await tab(host);
  await old.waitForSelector('text=Rejoin room');
  for (let i = 0; i < 3; i++) {
    const before = (await state(host)).turnNo;
    await (await onTurn([host, ...guests])).click('#pass');
    await until(async () => (await state(host)).turnNo > before, 'a pass to count');
  }
  const { turnNo } = await state(host);
  await old.click('text=Rejoin room');
  await old.waitForSelector('.table');
  assert.ok((await state(old)).turnNo >= turnNo, 'the game went back in time');
};

scenarios['a tab the phone had put away reloads with the newest game'] = async () => {
  const { host, guests } = await room(['Host', 'Ravi']);
  await allReady([host, ...guests]);
  const early = await host.evaluate(() => sessionStorage.getItem('tfi-banisa-seat'));
  for (let i = 0; i < 3; i++) {
    const before = (await state(host)).turnNo;
    await (await onTurn([host, ...guests])).click('#pass');
    await until(async () => (await state(host)).turnNo > before, 'a pass to count');
  }
  const { turnNo } = await state(host);
  await reloadWith(host, early, ['sessionStorage']);
  await host.waitForSelector('.table');
  assert.ok((await state(host)).turnNo >= turnNo, 'the game went back in time');
};

scenarios['a guest who gives up waiting for the host keeps their seat'] = async () => {
  const { host, guests: [ravi, sita], code } = await room(['Host', 'Ravi', 'Sita']);
  await allReady([host, ravi, sita]);
  const dealt = await cards(ravi);
  await ravi.click('#leave');
  await host.waitForSelector('text=Ravi (left)');
  cut(host.device);
  await join(await ravi.goto(invite(code)).then(() => ravi), code, 'Ravi');
  await ravi.waitForSelector('text=Looking for room');
  await ravi.click('text=Cancel');
  mend(host.device);
  await host.waitForSelector('.banner', { state: 'detached' });
  await ravi.goto(invite(code));
  await join(ravi, code, 'Ravi');
  await ravi.waitForSelector('.table');
  const now = await cards(ravi);
  assert.ok(dealt.every((c) => now.includes(c)));
};

scenarios['guest signal: a connection that goes silent is replaced'] = async () => {
  const { host, guests: [ravi] } = await room(['Host', 'Ravi']);
  await allReady([host, ravi]);
  silence(ravi.device);
  await pause(30000);
  assert.equal(await ravi.locator('.banner').count(), 0, 'still cut off after 30 seconds');
  assert.equal(await host.locator('.tabletop .offline').count(), 0, 'the host still sees the guest as away');
};

scenarios['host signal: a connection that goes silent is replaced'] = async () => {
  const { host, guests: [ravi] } = await room(['Host', 'Ravi']);
  await allReady([host, ravi]);
  silence(host.device);
  await pause(33000);
  assert.equal(await ravi.locator('.banner').count(), 0, 'the guest still has no answer after 33 seconds');
};

scenarios['host signal: nobody draws cards while the host is offline'] = async () => {
  const { host, guests } = await room(['Host', 'Ravi', 'Sita']);
  await host.selectOption('#turn-seconds', 'custom');
  await host.fill('#turn-seconds-custom', '8');
  await allReady([host, ...guests]);
  cut(host.device);
  await host.waitForSelector('text=You are offline');
  const before = await state(host);
  await pause(20000);
  const after = await state(host);
  assert.equal(after.turnNo, before.turnNo, 'turns ran out while nobody could play');
  sent.length = 0;
  mend(host.device);
  await host.waitForSelector('.banner', { state: 'detached' });
  await guests[0].waitForSelector('.banner', { state: 'detached' });
  // Old news is not sent again: guests would see the game jump about.
  const { code } = await state(host);
  const views = sent.filter((s) => s.topic.includes(`${code}/p/`) && s.message.type === 'view');
  assert.ok(views.length <= 8, `${views.length} views were sent on reconnecting`);
  await onTurn([host, ...guests]);
};

scenarios['guest signal: a pass made offline counts once, and the buttons come back'] = async () => {
  const { host, guests: [ravi] } = await room(['Host', 'Ravi']);
  await allReady([host, ravi]);
  if (await onTurn([host, ravi]) === host) await host.click('#pass');
  // The host might draw its way past a turn, so wait for the guest's.
  await until(async () => ravi.locator('#pass:not([disabled])').count(), 'the guest to have the turn');
  const before = await state(host);
  cut(ravi.device);
  await ravi.click('#pass');
  await pause(4000);
  await ravi.waitForSelector('text=You are offline');
  mend(ravi.device);
  await until(async () => (await state(host)).turnNo > before.turnNo, 'the pass to arrive');
  await ravi.waitForSelector('.banner', { state: 'detached' });
  assert.equal((await state(host)).log.filter((l) => l.text.startsWith('Ravi passed')).length, 1);
};

scenarios['every message arrives twice'] = async () => {
  const { host, guests, code, players } = await room(['Host', 'Ravi', 'Sita']);
  repeatRoom = code;
  await allReady(players);
  for (let i = 0; i < 6; i++) {
    const before = await state(host);
    const page = await onTurn(players);
    await page.click(i % 2 ? '#pass' : '#hint');
    await until(async () => JSON.stringify((await state(host)).log) !== JSON.stringify(before.log), 'the move to count');
    await pause(150);
    const after = await state(host);
    assert.equal(total(after), total(before));
    if (page !== host && !(i % 2)) assert.equal(after.players[before.turn].hints, before.players[before.turn].hints + 1);
  }
  repeatRoom = null;
  await guests[0].waitForSelector('.table');
};

scenarios['two people act at the same moment'] = async () => {
  const { host, guests, players } = await room(['Host', 'Ravi', 'Sita']);
  await host.selectOption('#turn-seconds', '0'); // the host can skip
  await allReady(players);
  for (let i = 0; i < 6; i++) {
    const page = await onTurn(players);
    if (page !== host) {
      await edit(host, (game) => { game.turnStartedAt -= 60000; }); // long enough into the turn
      await host.waitForSelector('#skip');
    }
    const before = await state(host);
    // Two fast taps, and the host skipping that player at the same time.
    const taps = [page.evaluate(() => { const b = document.getElementById('pass'); b?.click(); b?.click(); document.getElementById('pass')?.click(); })];
    if (page !== host) taps.push(host.evaluate(() => document.getElementById('skip')?.click()));
    await Promise.all(taps);
    await pause(400);
    const after = await state(host);
    assert.equal(total(after), total(before));
    const moves = after.log.slice(-8).filter((l) => / passed|The host skipped/.test(l.text)).length
      - before.log.slice(-8).filter((l) => / passed|The host skipped/.test(l.text)).length;
    assert.ok(moves <= 1, `one turn was ended ${moves} times`);
  }
  await onTurn([host, ...guests]);
};

scenarios['a tap counts even if the screen changes under the finger'] = async () => {
  const { host, guests: [ravi, sita] } = await room(['Host', 'Ravi', 'Sita']);
  const press = async (page, selector, meanwhile) => {
    await page.locator(selector).scrollIntoViewIfNeeded();
    const box = await page.locator(selector).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await meanwhile();
    await pause(250);
    await page.mouse.up();
  };
  await press(ravi, '#ready', () => sita.click('#ready'));
  await host.waitForSelector('text=2 of 3 ready');
  await ravi.waitForSelector('text=2 of 3 ready'); // what arrived during the tap is shown after it
  // What arrives while leaving does not bring the room back.
  await press(ravi, 'text=Leave room', () => sita.click('#ready'));
  await ravi.waitForSelector('.home');
  await pause(500);
  assert.equal(await ravi.locator('.lobby').count(), 0);
  await seats(host, 2);
};

scenarios['reloading at every stage'] = async () => {
  const { host, guests: [ravi, sita] } = await room(['Host', 'Ravi', 'Sita']);
  await ravi.click('#ready');
  await host.waitForSelector('text=1 of 3 ready');
  await Promise.all([host.reload(), ravi.reload()]);
  await host.waitForSelector('text=1 of 3 ready');
  await ravi.waitForSelector('#ready[aria-pressed=true]');
  await host.click('#ready');
  await sita.click('#ready');
  await sita.waitForSelector('text=Dealing');
  await host.reload(); // during the countdown
  for (const p of [host, ravi, sita]) await p.waitForSelector('.table');
  const hand = await cards(sita);
  await Promise.all([host.reload(), ravi.reload(), sita.reload()]);
  await sita.waitForSelector('.table');
  assert.deepEqual(await cards(sita), hand);
  await endGame(host);
  for (const p of [ravi, sita]) await p.waitForSelector('.over');
  await sita.reload();
  await sita.waitForSelector('.over');
  // Someone who leaves after the game is not waited for.
  await sita.click('text=Leave room');
  await allReady([host, ravi]);
  assert.equal((await state(host)).players.length, 2);
};

scenarios['host phone locks for 20 seconds and wakes'] = async () => {
  const { host, guests: [ravi] } = await room(['Host', 'Ravi']);
  await host.selectOption('#turn-seconds', 'custom');
  await host.fill('#turn-seconds-custom', '10');
  await allReady([host, ravi]);
  const before = await state(host);
  silence(host.device);
  // Nothing runs on a locked iPhone, and its connection is dead when it wakes.
  const asleep = host.evaluate(() => {
    const show = (value) => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => value });
      document.dispatchEvent(new Event('visibilitychange'));
    };
    show('hidden');
    for (const end = Date.now() + 22000; Date.now() < end;);
    show('visible');
  });
  await ravi.waitForSelector('text=The host is not answering', { timeout: 22000 });
  await asleep;
  await ravi.waitForSelector('.banner', { state: 'detached', timeout: 6000 });
  assert.equal((await state(host)).turnNo, before.turnNo);
  await (await onTurn([host, ravi])).click('#pass');
  await until(async () => (await state(host)).turnNo > before.turnNo, 'the game to go on');
};

scenarios['leaving a running game does not open the cast list'] = async () => {
  const { host, guests: [ravi, sita], code } = await room(['Host', 'Ravi', 'Sita']);
  await allReady([host, ravi, sita]);
  const open = await tab(ravi, `${SITE}#cast`);
  await ravi.click('#leave');
  await ravi.waitForSelector('.cast-closed');
  await open.waitForSelector('text=closed until your game ends');
  // The same when the goodbye never gets out.
  await join(await ravi.goto(invite(code)).then(() => ravi), code, 'Ravi');
  await ravi.waitForSelector('.table');
  cut(ravi.device);
  await ravi.click('#leave');
  await ravi.waitForSelector('.cast-closed');
  mend(ravi.device);
  // It opens for everyone once the host ends the game.
  await host.click('#leave');
  await sita.waitForSelector('.home');
  assert.equal(await sita.locator('.cast-closed').count(), 0);
};

scenarios['a host who leaves is really gone'] = async () => {
  const { host, guests } = await room(['Host', 'Ravi', 'Sita']);
  await allReady([host, ...guests]);
  await host.click('#leave');
  for (const p of guests) await p.waitForSelector('.home');
  await pause(1000);
  assert.equal(await host.locator('.home').count(), 1);
  assert.equal(await host.evaluate(() => localStorage.getItem('tfi-banisa-seat')), null);
};

scenarios['a host cannot skip people by reloading'] = async () => {
  const { host, guests } = await room(['Host', 'Ravi', 'Sita']);
  await allReady([host, ...guests]);
  if (await onTurn([host, ...guests]) === host) await host.click('#pass');
  await until(async () => (await onTurn([host, ...guests])) !== host, 'a guest to have the turn');
  await host.reload();
  await host.waitForSelector('.table');
  assert.equal(await host.locator('#skip, .players .offline').count(), 0);
};

scenarios['players see the settings they will be dealt'] = async () => {
  const { host, guests: [ravi] } = await room(['Host', 'Ravi']);
  await ravi.click('#ready');
  await host.waitForSelector('text=1 of 2 ready');
  await host.selectOption('#turn-seconds', '30');
  await ravi.waitForSelector('.settings-line:has-text("30 seconds a turn")');
  await ravi.waitForSelector('text=Host changed the settings.');
};

let failed = 0;
const wanted = Object.entries(scenarios).filter(([name]) => name.includes(process.env.ONLY || ''));
for (const [name, run] of wanted) {
  const from = Date.now();
  errors.length = 0;
  try {
    await run();
    assert.deepEqual(errors, []);
    console.log(`ok    ${name} (${Math.round((Date.now() - from) / 1000)}s)`);
  } catch (error) {
    failed++;
    console.log(`FAIL  ${name}\n      ${error.message.split('\n').slice(0, 3).join('\n      ')}`);
  }
  repeatRoom = null;
  lines.forEach((l) => { l.cut = false; });
  await Promise.all(browser.contexts().map((c) => c.close()));
}
console.log(failed ? `${failed} of ${wanted.length} failed` : `PASS: ${wanted.length} scenarios`);
process.exit(failed ? 1 : 0);
