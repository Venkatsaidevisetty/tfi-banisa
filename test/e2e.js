// Plays a whole game in three real browser pages against a local MQTT broker.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { Aedes } from 'aedes';
import { WebSocketServer, createWebSocketStream } from 'ws';
import { chromium } from 'playwright-core';
import { MOVIES } from '../src/movies.js';

execSync('npx vite build --outDir dist-e2e', { stdio: 'ignore', env: { ...process.env, VITE_BROKERS: 'ws://127.0.0.1:8883' } });

const broker = await Aedes.createBroker();
// Lose a guest's first move, as happens when the host's phone is asleep. The guest must send it again.
let lost = 0;
broker.authorizePublish = (client, packet, done) => {
  if (!lost && packet.topic.endsWith('/host') && /"type":"(play|pass)"/.test(packet.payload.toString())) {
    lost++;
    packet.topic = 'lost';
  }
  done(null);
};
const ws = new WebSocketServer({ port: 8883 });
ws.on('connection', (socket) => broker.handle(createWebSocketStream(socket)));
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const web = createServer(async (req, res) => {
  const path = req.url.split('?')[0].replace(/^\//, '') || 'index.html';
  try {
    const body = await readFile(`dist-e2e/${path}`);
    res.writeHead(200, { 'content-type': types[path.split('.').pop()] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404).end(); }
}).listen(8884);

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const errors = [];
const open = async (url) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.goto(url);
  return page;
};
const shots = process.env.SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const shot = (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png`, fullPage: true });

try {
  const host = await open('http://127.0.0.1:8884/');
  await shot(host, 'home');
  await host.fill('#name', 'Host');
  await host.click('text=Create a room');
  const code = await host.textContent('.room-code');
  const guests = [];
  for (const name of ['Ravi', '<img src=x>']) {
    const page = await open(`http://127.0.0.1:8884/?room=${code}`);
    await page.fill('#name', name);
    await page.click(`text=Join room ${code}`);
    await page.waitForSelector('.lobby');
    guests.push(page);
  }
  const pages = [host, ...guests];
  await host.waitForFunction(() => document.querySelectorAll('.players li').length === 3);
  await shot(host, 'lobby');
  await host.selectOption('#hand-size', '5');
  await host.check('#reuse');
  await host.click('#start');
  for (const page of pages) await page.waitForSelector('.table');
  assert.equal(await host.locator('img').count(), 0, 'a name was treated as HTML');

  // The host switches apps and comes back: the game reconnects.
  const setVisibility = (state) => host.evaluate((value) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => value });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);
  await setVisibility('hidden');
  await host.waitForTimeout(3500);
  await setVisibility('visible');

  // A reload keeps the seat.
  await guests[0].reload();
  await guests[0].waitForSelector('.table');

  const used = new Set();
  let right = 0;
  let wrong = 0;
  let passed = 0;
  let turns = 0;
  while (!(await host.locator('.over').count())) {
    assert.ok(++turns < 400, 'the game did not finish');
    let page;
    await assert.doesNotReject(async () => {
      for (let i = 0; i < 100 && !page; i++) {
        for (const p of pages) if (await p.locator('#play').count()) page = p;
        if (!page) await host.waitForTimeout(100);
      }
      assert.ok(page, 'nobody has the turn');
    });
    const middle = await page.getAttribute('.middle .card', 'data-id');
    const hand = await page.$$eval('.hand .card', (cards) => cards.map((c) => c.dataset.id));
    let move;
    for (const card of hand) {
      const movie = MOVIES.find((m) => !used.has(m.title) && m.cast.includes(card) && m.cast.includes(middle));
      if (movie) { move = { card, movie }; break; }
    }
    const before = await page.textContent('.last');
    if (move) {
      await page.click(`.hand .card[data-id="${move.card}"]`);
      await page.fill('#movie', move.movie.title);
      await page.click('#play');
      used.add(move.movie.title);
      right++;
    } else if (!wrong) {
      // Try one wrong answer on purpose: the card stays and one more is drawn.
      const movie = MOVIES.find((m) => !m.cast.includes(hand[0]));
      await page.click(`.hand .card[data-id="${hand[0]}"]`);
      await page.fill('#movie', movie.title);
      await page.click('#play');
      wrong++;
    } else {
      await page.click('#pass');
      passed++;
    }
    await page.waitForFunction((was) => !document.querySelector('#play') || document.querySelector('.last').textContent !== was
      || document.querySelector('.over'), before);
    if (turns === 2) { await shot(page, 'table-after'); await shot(pages.find((p) => p !== page), 'table'); }
    await host.waitForTimeout(60);
  }
  for (const page of pages) await page.waitForSelector('.over');
  await shot(host, 'winner');
  assert.equal(lost, 1, 'no guest move was dropped, so resending was not tested');
  console.log(`finished in ${turns} turns: ${right} matches, ${wrong} wrong, ${passed} passes; ${await host.textContent('.winner')}`);
  await host.click('#again');
  for (const page of pages) await page.waitForSelector('.lobby');
  assert.deepEqual(errors, []);
  console.log('PASS');
} finally {
  await browser.close();
  web.close();
  ws.close();
  broker.close();
}
process.exit(0);
